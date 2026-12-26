# <img src="frontend/public/folder.svg" alt="" width="40"> SecureShare

Share a private file through an expiring link. Recipients can download it without creating an account.

[Objective](#objective) · [Tech stack](#tech-stack) · [Architecture](#architecture) · [Folder structure](#folder-structure) · [Local setup](#local-development) · [Deployment](#production-deployment) · [API](#api-reference) · [Contributing](#contributing) · [License](#license)

## Objective

SecureShare lets a file owner decide how long a download stays available and whether the recipient needs a password. The service checks each upload for malware before storing it and keeps a record of sharing activity.

- **Upload** a PDF, DOCX, TXT, PNG, JPG, or JPEG file up to 10 MiB by default. The API checks the extension and file contents, then runs ClamAV.
- **Share** a link with an expiry time and an optional password. Each successful access check returns a temporary download URL.
- **Revoke** a link to stop new download URLs from being issued, or delete the file from the dashboard. An existing download URL can still work until it expires.

## Tech stack

| Layer | Technologies | Role |
| --- | --- | --- |
| 🖥️ Frontend | React, TypeScript, Vite, Tailwind CSS | Dashboard, upload forms, and public download page |
| 🔄 Client data | React Router, TanStack Query, Axios | Navigation, API requests, and caching |
| ⚡ Backend | Bun, Hono, TypeScript | HTTP routes, file validation, and sharing |
| 🔐 Authentication | JWT, Bun password hashing, Zod | Sign-in, access control, and request validation |
| 🗄️ Database | PostgreSQL, Prisma | Users, file metadata, share links, access logs, and rate limits |
| 🛡️ Malware scanning | ClamAV, FreshClam | Upload scans and signature updates |
| ☁️ File storage | Cloudinary | Authenticated assets and signed downloads |
| 🐳 Deployment | Docker Compose, Nginx | Service orchestration, static hosting, and API proxying |
| 🧪 Automation | Bun test, ESLint, GitHub Actions | Tests, linting, type checks, and container builds |

## Architecture

In production, a TLS reverse proxy forwards requests to Nginx. Nginx serves the React app and forwards `/api` requests to Hono. In local development, Vite serves the app and the browser calls the API directly.

![SecureShare architecture showing the React client, Nginx, the Bun and Hono API, ClamAV, PostgreSQL, and direct signed downloads from Cloudinary](docs/architecture.png)

[View full size](docs/architecture.png) · [Editable Excalidraw file](docs/architecture.excalidraw) — download the file and open it in [Excalidraw](https://excalidraw.com/).

1. **Upload.** The [files route](backend/src/routes/files.ts) authenticates the owner and validates the file. The [scanner](backend/src/services/malware.ts) rejects infected files. If scanning fails, the API returns `503` and stops the upload.
2. **Storage.** The API sends clean files to [Cloudinary](backend/src/services/cloudinary.ts) and saves their identifiers, metadata, and upload events in [PostgreSQL](backend/prisma/schema.prisma).
3. **Download.** The [shares route](backend/src/routes/shares.ts) checks the token, expiry, revocation status, and optional password. It logs the request and returns a signed URL valid for up to 60 seconds by default, capped by the share expiry. The browser downloads the file directly from Cloudinary.

## Folder structure

```text
file-share/
├── .github/workflows/ci.yml     # Automated checks and container builds
├── .env.example                 # Shared environment template
├── compose.yaml                 # Production services and volumes
├── backend/
│   ├── index.ts                 # Bun server entry point
│   ├── prisma/                  # Schema and versioned migrations
│   ├── src/
│   │   ├── app.ts               # Hono app and health endpoints
│   │   ├── config/              # Environment validation
│   │   ├── lib/                 # Prisma client
│   │   ├── middleware/          # Authentication, errors, and rate limits
│   │   ├── routes/              # Auth, files, and shares
│   │   ├── schemas/             # Request schemas
│   │   ├── services/            # File checks, ClamAV, and Cloudinary
│   │   └── utils/               # Tokens, passwords, and validation
│   └── tests/                   # Security and database integration tests
├── frontend/
│   ├── nginx.conf               # Production web server and API proxy
│   ├── public/                  # Static assets and fonts
│   └── src/
│       ├── api/                 # HTTP client and API calls
│       ├── components/          # Reusable UI and file controls
│       ├── context/             # Authentication state
│       ├── hooks/               # Auth, file, and share operations
│       ├── pages/               # Dashboard, sign-in, and download screens
│       ├── routes/              # Client-side routing
│       ├── styles/              # Design tokens and page styles
│       └── utils/               # Constants and formatting
└── docs/
    ├── architecture.excalidraw  # Editable diagram
    └── architecture.png         # README preview
```

## Local development

Use Bun 1.3.14 for the API, Node.js 22.12+ and npm for the frontend, PostgreSQL 16, and ClamAV with current signatures. You also need Cloudinary credentials.

### Configure the project

Create an empty PostgreSQL database. From the repository root, copy the [environment template](.env.example) if you do not already have a `.env` file.

```sh
cp -n .env.example .env
```

Set `DATABASE_URL`, fill in the three `CLOUDINARY_*` values, and set `JWT_SECRET_KEY` to a cryptographically random secret of at least 32 characters. Keep `FRONTEND_URL=http://localhost:5173` for local development. The origin must have no trailing slash.

### Set up ClamAV

Install ClamAV and run `freshclam` to download its signature databases. On Windows, set `CLAMSCAN_PATH` to the absolute path of `clamscan.exe`.

On macOS with Homebrew, run these commands to set up scanning. The API runs `clamscan` for each upload, so it does not require a running `clamd` service.

```sh
brew install clamav
config="$(brew --prefix)/etc/clamav/freshclam.conf"
if [ ! -f "$config" ]; then
  sed '/^Example$/d' "$config.sample" > "$config"
fi
freshclam
clamscan --no-summary README.md
```

Run `freshclam` regularly to keep signatures current. If the API cannot find `clamscan`, set `CLAMSCAN_PATH` in the root `.env` to the path printed by `command -v clamscan` and restart the API.

### Start the API and frontend

From the repository root, install the backend dependencies, apply the migrations to the empty database, and start the API.

```sh
cd backend
bun install --frozen-lockfile
bun run db:generate
bun run db:deploy
bun run dev
```

In a second terminal, start the frontend from the repository root.

```sh
cd frontend
npm ci
npm run dev
```

Open `http://localhost:5173`, register an account, and upload a supported file after ClamAV is ready. Check the local API at `http://localhost:8000/health` and `http://localhost:8000/ready`.

The API, Prisma scripts, and Vite read the same root `.env`. To change the local API address, set `VITE_API_BASE_URL` there and restart Vite. Only use the `VITE_` prefix for public values because Vite includes them in the browser bundle.

## Production deployment

`compose.yaml` provides PostgreSQL persistence, a migration job, a ClamAV signature updater, the API, and an Nginx frontend. The database and API have no published host ports. The web port binds to `127.0.0.1:8080`.

1. Copy root `.env.example` to `.env` and set a random **alphanumeric** `POSTGRES_PASSWORD`. Compose uses this in a database URL.
2. In the same `.env`, configure Cloudinary, set a random `JWT_SECRET_KEY` of at least 32 characters, and set `FRONTEND_URL=https://your-domain.example`. Compose sets `NODE_ENV=production`, the database URL, and the API port.
3. Put a TLS reverse proxy in front of `127.0.0.1:8080`. Disable URL access logging for share routes and preserve the real client address only from trusted proxies. The included Nginx overwrites `X-Real-IP` and `X-Forwarded-For`; never expose the backend directly. If there is another proxy in front of Nginx, configure Nginx `set_real_ip_from` with only that proxy's actual IP ranges and `real_ip_header` appropriately. Without that, users share the outer proxy's rate limit.
4. Run `docker compose config --quiet`, then `docker compose up --build -d`. Initial ClamAV signature download can take several minutes. Inspect `docker compose ps` and `docker compose logs signatures migrate backend`.
5. Verify `/api/health` and `/api/ready`, then register, log in, upload a clean file, create a password-protected share, download it, revoke it, and check that new download requests fail. Check scanner rejection using the official harmless EICAR antivirus test file in a staging environment.

The Compose frontend uses `/api`. Its Docker build does not read the root `.env`. For separate hosting, set `VITE_API_BASE_URL` at build time, adjust the frontend CSP `connect-src`, allow the exact frontend origin in the backend, and retain a trusted proxy in front of the API. Vite preview is for local verification, not production hosting.

### Existing databases

Do **not** apply the initial migration directly to a populated database previously managed with `prisma db push`. Back it up and test a restore first. The initial migration records the original schema; the second adds indexes and rate limiting. For an existing database that exactly matches the original schema, run `bun --env-file=../.env run prisma migrate resolve --applied 20261127000000_initial`, then `bun run db:deploy`. Resolve any schema drift in staging first. Never use `migrate reset` in production.

### Configuration

See [`.env.example`](.env.example) for all settings. JWT signing is restricted to HS256. Passwords are bounded to 128 characters; registration and optional share passwords require at least eight. API bodies are bounded before parsing; the upload setting defaults to 10 MiB. If increasing it, update Nginx `client_max_body_size` too. JSON auth/share bodies are limited to 4 KiB.

| Variable | Default / requirement |
| --- | --- |
| `DATABASE_URL` | Required PostgreSQL connection URL; Compose supplies its internal URL. |
| `JWT_SECRET_KEY` | Required secret of at least 32 characters. |
| `JWT_ALGORITHM` | `HS256`; other algorithms are rejected. |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | `60`; integer from 1 to 1440. |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | All required for authenticated asset storage and signed downloads. |
| `MAX_FILE_SIZE_MB` | `10`; integer from 1 to 100, measured in MiB. |
| `FRONTEND_URL` | `http://localhost:5173`; exact origin, HTTPS required in production. |
| `PORT` | `8000`; API listening port. |
| `NODE_ENV` | `development`; also accepts `test` and `production`. |
| `CLAMSCAN_PATH` | `clamscan`; executable name or absolute path. |
| `SCAN_TIMEOUT_MS` | `60000`; positive integer, at most 300000. |
| `DOWNLOAD_URL_TTL_SECONDS` | `60`; integer from 10 to 300, also capped by share expiry. |
| `VITE_API_BASE_URL` | Frontend setting: `http://localhost:8000` in development, `/api` in production. Set before building. |
| `POSTGRES_PASSWORD` | Root Compose setting; required random alphanumeric database password. |

`GET /files?offset=0` returns up to 100 files, newest first; the dashboard provides page controls. Login, registration and public download requests are limited with atomic counters in PostgreSQL, shared across replicas. Nginx additionally limits API request frequency. Health reports process liveness; readiness verifies database connectivity. Scanner failures reject uploads even if readiness is healthy.

Download URLs expire after `DOWNLOAD_URL_TTL_SECONDS` (default 60, maximum 300), or share expiry, whichever comes first. Revoking a share blocks new URLs immediately. URLs issued before revocation can work until their short expiry. JWT logout clears browser state; an already issued bearer token remains valid until its expiry. Protect the frontend with HTTPS and the included CSP; tokens are stored in browser localStorage.

### Operations

- Back up PostgreSQL on a schedule, encrypt backups, and practice restoration. Back up Cloudinary assets according to your retention requirements.
- Monitor `/api/ready`, scanner signature update failures, 5xx rates, latency, Cloudinary storage usage, and database size. Application logs contain request IDs, methods, status and duration without share tokens or query strings.
- Apply schema migrations as a release step before starting new API replicas. A failed migration prevents Compose from starting the API.
- Review dependency audits and rebuild container images regularly for OS fixes. CI runs checks, database integration tests, and container builds on pull requests.
- Apply a retention policy to `access_logs`. Rate-limit rows can be pruned daily with `DELETE FROM rate_limits WHERE bucket < floor(extract(epoch from now()) / 300)::integer - 1440;` (all current windows are at most 300 seconds; this conservatively retains at least five days). Do not prune active buckets.
- Uploads are removed from Cloudinary if database persistence fails. If that cleanup also fails, an orphan asset identifier is logged for operator cleanup. Storage and PostgreSQL do not share a transaction; reconcile orphan assets periodically. Deleting a file removes storage before its metadata; retry an interrupted deletion to finish cleanup.

## API reference

Paths below are relative to `http://localhost:8000` during local development. Through the production Nginx proxy, prefix them with `/api`. Protected endpoints require `Authorization: Bearer <access_token>` from login.

| Method | Path | Authentication | Purpose |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | Public | Register with JSON `email` and `password`. |
| `POST` | `/auth/login` | Public | Submit JSON `email` and `password`; receive `access_token` and `token_type`. |
| `GET` | `/auth/me` | Bearer token | Get the current user's profile. |
| `POST` | `/files` | Bearer token | Upload multipart form data using the field `upload`. |
| `GET` | `/files?offset=0` | Bearer token | List up to 100 owned files. |
| `GET` | `/files/:file_id` | Bearer token | Get an owned file's metadata. |
| `DELETE` | `/files/:file_id` | Bearer token | Delete an owned file; returns 204 on success. |
| `POST` | `/shares/files/:file_id` | Bearer token | Create a share with JSON `expires_at` and optional `password`. |
| `POST` | `/shares/:share_id/revoke` | Bearer token | Revoke a share owned by the current user. |
| `POST` | `/shares/:token/download` | Public | Submit JSON `{}` or `{"password":"..."}`; receive `file_name` and `download_url`. |
| `GET` | `/health` | Public | Check process liveness. |
| `GET` | `/ready` | Public | Check database connectivity; returns 503 when unavailable. |

Share expiry must be a future ISO 8601 datetime, such as `2027-01-01T12:00:00Z`. The recipient-facing page is `/share/:token` on the frontend. The download endpoint returns a URL; the recipient follows that URL to retrieve the file.

Application rate limits apply per client address: registration allows 5 requests per 5 minutes, login and uploads each allow 10 per 5 minutes, and public downloads allow 20 per minute. Responses over the limit return 429 with `Retry-After`; production Nginx also applies its own API limit.

## Troubleshooting

- **API exits with invalid environment variables:** check the root `.env` against the configuration table and start the API from `backend/`. Cloudinary settings are required at startup.
- **Upload returns 503:** verify `CLAMSCAN_PATH`, signature availability, and scanner execution permissions. In Compose, inspect `docker compose logs signatures backend`.
  For a local Windows installation in `backend/.local/clamav`, set `CLAMSCAN_PATH` in the root `.env` to the absolute `clamscan.exe` path and restart the API. Keep the signature database current by running `freshclam.exe --config-file=freshclam.conf` from that installation directory. In `freshclam.conf`, use a Windows path such as `DatabaseDirectory "C:\path\to\file-share\backend\.local\clamav\database"`; forward-slash database paths are rejected by the Windows scanner. The installation and signatures are ignored by Git.
  A cold Windows scan can take about a minute to load its signatures. If it reaches the default 60-second limit, set `SCAN_TIMEOUT_MS="90000"` locally and restart the API; keep scanning enforced rather than accepting unscanned files.
- **Upload returns 413:** check for an empty file or a file exceeding the size limit. Also check the Nginx body limit in production.
- **Browser requests fail because of CORS:** set `FRONTEND_URL` to the exact frontend origin, including its port, and restart the backend.
- **API returns 429:** wait for the `Retry-After` interval. Direct local requests share one rate-limit identity; production requires the trusted proxy configuration described above.
- **Compose API does not start:** inspect `docker compose ps -a` and `docker compose logs migrate signatures backend` for migration or scanner startup failures.

## Verification

```sh
cd backend
bun run db:generate
bun run typecheck
bun test
# Against an isolated PostgreSQL database after applying migrations:
RUN_DB_TESTS=true bun test

cd ../frontend
npm run lint
npm run typecheck
npm run build
npm audit
```

On PowerShell set `$env:RUN_DB_TESTS="true"` before `bun test`. Tests use an isolated database URL supplied through `DATABASE_URL`; never point integration tests at production. They create and remove their own test users and metadata. Tests do not upload to Cloudinary. Container startup and actual scanning/downloads must also pass the staging smoke test above before launch.

## Contributing

1. Fork the repository, clone your fork, and create a branch for one change, such as `git switch -c fix/share-expiry`.
2. Follow [local development](#local-development). Keep credentials in the root `.env` and document any new settings in [`.env.example`](.env.example) using placeholders.
3. Add a regression test for a bug fix. For database changes, include a Prisma migration. For architecture changes, update the Excalidraw source and export the PNG alongside it.
4. Run the relevant [verification checks](#verification). Use an isolated PostgreSQL database for integration tests.
5. Open a pull request describing the problem, the change, and what you tested. Include screenshots for visual changes and remove any private file names, tokens, or credentials.

## References

- [Hono request body limits](https://hono.dev/docs/middleware/builtin/body-limit)
- [Hono security headers](https://hono.dev/docs/middleware/builtin/secure-headers)
- [Cloudinary authenticated media and time-limited downloads](https://cloudinary.com/documentation/control_access_to_media)

## License

This repository does not specify a license for the application code. The bundled Inter font has its own [SIL Open Font License 1.1](frontend/public/fonts/Inter-LICENSE.txt).
