import { useState } from "react";
import { Search } from "lucide-react";
import { getApiError } from "../api/axios";
import { Button, PageHeader } from "../components/common/UI";
import EmptyState from "../components/common/EmptyState";
import LoadingSkeleton from "../components/common/LoadingSkeleton";
import DeleteModal from "../components/files/DeleteModal";
import FileTable from "../components/files/FileTable";
import FileUpload from "../components/files/FileUpload";
import ShareModal from "../components/files/ShareModal";
import { useFiles } from "../hooks/useFiles";
import type { StoredFile } from "../types";

const filters = ["All files", "Documents", "Images"];
const pageSize = 100;

export default function Dashboard() {
  const [action, setAction] = useState<{ kind: "share" | "delete"; file: StoredFile } | null>(null);
  const [offset, setOffset] = useState(0);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState(filters[0]);
  const filesQuery = useFiles(offset);
  const files = filesQuery.data ?? [];
  const paginated = offset > 0 || files.length === pageSize;

  const visibleFiles = files.filter((file) => {
    const isDocument = ["pdf", "docx", "txt"].includes(file.extension.toLowerCase());
    return (
      file.original_filename.toLowerCase().includes(search.trim().toLowerCase()) &&
      (filter === "All files" || (isDocument ? filter === "Documents" : filter === "Images"))
    );
  });

  function clearFilters() {
    setSearch("");
    setFilter(filters[0]);
  }

  return (
    <main className="page-shell workspace-page">
      <PageHeader eyebrow="Private workspace" title="my files." />
      <div className="workspace-grid">
        <FileUpload
          onUploaded={() => {
            setOffset(0);
            clearFilters();
          }}
        />
        <section className="files-panel surface" aria-label="File library">
          <div className="file-filters">
            <label className="search-control">
              <Search size={19} aria-hidden="true" />
              <span className="sr-only">Search files on this page</span>
              <input
                type="search"
                className="input-field"
                placeholder={paginated ? "Search files on this page" : "Search files"}
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </label>
            <div className="segmented-control" role="group" aria-label="Filter files">
              {filters.map((item) => (
                <button
                  type="button"
                  key={item}
                  aria-pressed={filter === item}
                  onClick={() => setFilter(item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
          {filesQuery.isLoading ? (
            <LoadingSkeleton rows={4} />
          ) : filesQuery.isError ? (
            <div className="empty-state" role="alert">
              <p>{getApiError(filesQuery.error, "Could not load files.")}</p>
              <Button
                variant="secondary"
                onClick={() => filesQuery.refetch()}
                busy={filesQuery.isFetching}
              >
                Retry
              </Button>
            </div>
          ) : files.length === 0 && !offset ? (
            <EmptyState />
          ) : visibleFiles.length === 0 ? (
            <div className="empty-state">
              <h3>{files.length ? "No matching files" : "No more files"}</h3>
              {files.length > 0 && (
                <Button variant="secondary" onClick={clearFilters}>
                  Clear filters
                </Button>
              )}
            </div>
          ) : (
            <FileTable
              files={visibleFiles}
              onShare={(file) => setAction({ kind: "share", file })}
              onDelete={(file) => setAction({ kind: "delete", file })}
            />
          )}
          {paginated && (
            <div className="pagination">
              <Button
                variant="secondary"
                disabled={!offset || filesQuery.isFetching}
                onClick={() => setOffset(offset - pageSize)}
              >
                Previous
              </Button>
              <span>Page {offset / pageSize + 1}</span>
              <Button
                variant="secondary"
                disabled={files.length < pageSize || filesQuery.isFetching}
                onClick={() => setOffset(offset + pageSize)}
              >
                Next
              </Button>
            </div>
          )}
        </section>
      </div>
      {action?.kind === "share" && (
        <ShareModal file={action.file} onClose={() => setAction(null)} />
      )}
      {action?.kind === "delete" && (
        <DeleteModal file={action.file} onClose={() => setAction(null)} />
      )}
    </main>
  );
}
