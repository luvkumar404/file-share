import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Check, Copy, ExternalLink, Link2, ShieldOff } from "lucide-react";
import { Button, Chip, FieldError, Input, Modal, PasswordInput } from "../common/UI";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { z } from "zod";
import { getApiError } from "../../api/axios";
import { useCreateShareLink, useRevokeShareLink } from "../../hooks/useShare";
import { formatDate } from "../../utils/formatDate";
import type { StoredFile } from "../../types";

const presets = { "1 hour": 1, "1 day": 24, "7 days": 168 };
type Preset = keyof typeof presets | "Custom";

function localExpiry(preset: keyof typeof presets) {
  const date = new Date(Date.now() + presets[preset] * 3600000);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

const shareSchema = z.object({
  expiresAt: z
    .string()
    .refine((value) => Date.parse(value) > Date.now(), "Choose a future date and time."),
  password: z.union([z.literal(""), z.string().min(8, "Use at least 8 characters.").max(128)]),
});

type ShareFormValues = z.infer<typeof shareSchema>;

export default function ShareModal({ file, onClose }: { file: StoredFile; onClose: () => void }) {
  const [preset, setPreset] = useState<Preset>("1 day");
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const {
    formState: { errors },
    handleSubmit,
    setValue,
    setFocus,
    register,
  } = useForm<ShareFormValues>({
    resolver: zodResolver(shareSchema),
    defaultValues: { expiresAt: localExpiry("1 day"), password: "" },
  });
  const create = useCreateShareLink();
  const revoke = useRevokeShareLink();
  const share = revoke.data ?? create.data;
  const path = share ? `/share/${share.token}` : "";
  const url = window.location.origin + path;

  function submit({ expiresAt, password }: ShareFormValues) {
    create.mutate({
      fileId: file.id,
      data: { expires_at: new Date(expiresAt).toISOString(), password: password || null },
    });
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setCopyError(false);
    } catch {
      setCopyError(true);
    }
  }

  return (
    <Modal
      eyebrow="Share settings"
      title={share?.is_revoked ? "link revoked." : share ? "link ready." : "share file."}
      description={file.original_filename}
      busy={create.isPending || revoke.isPending}
      onClose={onClose}
    >
      {!share ? (
        <form className="form-stack" onSubmit={handleSubmit(submit)}>
          <fieldset className="expiry-presets">
            <legend className="field-label">Link expires in</legend>
            <div className="segmented-control">
              {(Object.keys(presets) as (keyof typeof presets)[]).map((label) => (
                <button
                  type="button"
                  key={label}
                  aria-pressed={preset === label}
                  onClick={() => {
                    setPreset(label);
                    setValue("expiresAt", localExpiry(label), { shouldValidate: true });
                  }}
                >
                  {label}
                </button>
              ))}
              <button
                type="button"
                aria-pressed={preset === "Custom"}
                onClick={() => {
                  setPreset("Custom");
                  setFocus("expiresAt");
                }}
              >
                Custom
              </button>
            </div>
          </fieldset>
          <Input
            label="Expiry date and time"
            id="expiresAt"
            type="datetime-local"
            error={errors.expiresAt?.message}
            {...register("expiresAt", { onChange: () => setPreset("Custom") })}
          />
          <PasswordInput
            label="Password (optional)"
            id="share-password"
            maxLength={128}
            autoComplete="new-password"
            placeholder="Optional password"
            hint="If set, use at least 8 characters."
            error={errors.password?.message}
            {...register("password")}
          />
          {create.isError && (
            <FieldError>{getApiError(create.error, "Could not create share link.")}</FieldError>
          )}
          <Button type="submit" busy={create.isPending}>
            <Link2 size={18} /> {create.isPending ? "Creating…" : "Create share link"}
          </Button>
        </form>
      ) : share.is_revoked ? (
        <div className="form-stack" role="status">
          <p>This link can no longer be used to request downloads.</p>
          <Button onClick={onClose}>Done</Button>
        </div>
      ) : (
        <div className="form-stack">
          <div className="share-status" role="status">
            <Chip tone="success">Active</Chip>
            <Chip>{create.variables?.data.password ? "Password protected" : "No password"}</Chip>
          </div>
          <div>
            <label className="field-label" htmlFor="shareUrl">
              Share link
            </label>
            <div className="copy-row">
              <input
                id="shareUrl"
                className="input-field"
                value={url}
                readOnly
                onFocus={(event) => event.target.select()}
              />
              <Button onClick={copyLink}>
                {copied ? <Check size={17} /> : <Copy size={17} />} {copied ? "Copied" : "Copy"}
              </Button>
            </div>
            {copyError && <FieldError>Select and copy the link manually.</FieldError>}
            <p className="field-hint">Expires {formatDate(share.expires_at)}</p>
          </div>
          <Link className="btn-secondary" to={path} target="_blank" rel="noreferrer">
            <ExternalLink size={18} /> Open download page
          </Link>
          <p className="field-hint">You can revoke this link here until you close this dialog.</p>
          {revoke.isError && (
            <FieldError>{getApiError(revoke.error, "Could not revoke share link.")}</FieldError>
          )}
          <Button variant="danger" onClick={() => revoke.mutate(share.id)} busy={revoke.isPending}>
            <ShieldOff size={18} /> Revoke this link
          </Button>
        </div>
      )}
    </Modal>
  );
}
