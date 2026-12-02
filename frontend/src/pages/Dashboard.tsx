import { useState } from "react";
import { Search } from "lucide-react";
import { Button, PageHeader, StatCard } from "../components/common/UI";
import toast from "react-hot-toast";

import { getApiError } from "../api/axios";
import EmptyState from "../components/common/EmptyState";
import LoadingSkeleton from "../components/common/LoadingSkeleton";

import FileTable from "../components/files/FileTable";
import FileUpload from "../components/files/FileUpload";
import ShareModal from "../components/files/ShareModal";
import { useDeleteFile, useFiles } from "../hooks/useFiles";
import type { StoredFile } from "../types";

export default function Dashboard() {
  const [selectedFile, setSelectedFile] = useState<StoredFile | null>(null);
  const [offset, setOffset] = useState(0);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All files");
  const filesQuery = useFiles(offset);
  const deleteMutation = useDeleteFile();

  function handleDelete(fileId: string) {
    deleteMutation.mutate(fileId, {
      onSuccess: () => toast.success("File deleted."),
      onError: (error) =>
        toast.error(getApiError(error, "Could not delete file.")),
    });
  }

  const files = filesQuery.data || [];

  const visibleFiles = files.filter(
    (file) =>
      file.original_filename.toLowerCase().includes(search.toLowerCase()) &&
      (filter === "All files" ||
        (filter === "Documents"
          ? ["pdf", "docx", "txt"].includes(file.extension.toLowerCase())
          : ["png", "jpg", "jpeg"].includes(file.extension.toLowerCase())))
  );

  return (
    <main className="page-shell workspace-page">
      <PageHeader
        eyebrow="Your workspace"
        title="Everything in your"
        accent="control."
        description="Upload files, review metadata, and create secure share links."
      />
      <section className="stats-row" aria-label="Workspace summary">
        <StatCard
          label="Files on this page"
          value={filesQuery.isLoading ? "—" : files.length}
        />
        <StatCard
          label="Active links"
          value="—"
          hint="Link totals are not available."
        />
        <StatCard
          label="Expiring soon"
          value="—"
          hint="Expiry totals are not available."
        />
      </section>
      <FileUpload />
      <section className="files-section" aria-labelledby="files-heading">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Private storage</p>
            <h2 id="files-heading">Your files</h2>
          </div>
          <p>{files.length} files on this page</p>
        </div>
        <div className="file-filters">
          <div className="search-control">
            <Search size={18} aria-hidden="true" />
            <label className="sr-only" htmlFor="file-search">
              Search files on this page
            </label>
            <input
              id="file-search"
              type="search"
              className="input-field"
              placeholder="Search files on this page"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
          <div className="filter-chips" aria-label="Filter files">
            {["All files", "Documents", "Images"].map((item) => (
              <button
                type="button"
                key={item}
                className={`btn-secondary ${
                  filter === item ? "is-active" : ""
                }`}
                aria-pressed={filter === item}
                onClick={() => setFilter(item)}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
        {filesQuery.isLoading ? (
          <LoadingSkeleton rows={5} />
        ) : filesQuery.isError ? (
          <div className="error-notice" role="alert">
            {getApiError(filesQuery.error, "Could not load files.")}
          </div>
        ) : files.length === 0 ? (
          <EmptyState />
        ) : visibleFiles.length === 0 ? (
          <div className="surface p-8 text-center">
            <h3>No matching files</h3>
            <p className="page-description">Try another name or file type.</p>
            <Button
              variant="secondary"
              className="mt-5"
              onClick={() => {
                setSearch("");
                setFilter("All files");
              }}
            >
              Clear filters
            </Button>
          </div>
        ) : (
          <FileTable
            files={visibleFiles}
            onDelete={handleDelete}
            onShare={setSelectedFile}
            isDeleting={deleteMutation.isPending}
          />
        )}
        <div className="pagination">
          <Button
            variant="secondary"
            disabled={offset === 0 || filesQuery.isFetching}
            onClick={() => setOffset(Math.max(0, offset - 100))}
          >
            Previous
          </Button>
          <span>Page {Math.floor(offset / 100) + 1}</span>
          <Button
            variant="secondary"
            disabled={files.length < 100 || filesQuery.isFetching}
            onClick={() => setOffset(offset + 100)}
          >
            Next
          </Button>
        </div>
      </section>
      {selectedFile && (
        <ShareModal file={selectedFile} onClose={() => setSelectedFile(null)} />
      )}
    </main>
  );
}
