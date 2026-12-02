import FileRow from "./FileRow";
import type { FileRowProps } from "./FileRow";
import type { StoredFile } from "../../types";

export default function FileTable({
  files,
  ...props
}: Omit<FileRowProps, "file"> & { files: StoredFile[] }) {
  return (
    <div className="file-table" role="table" aria-label="Your files">
      <div className="file-table-heading" role="row">
        <span role="columnheader">File</span>
        <span role="columnheader">Uploaded</span>
        <span role="columnheader">Storage</span>
        <span role="columnheader" className="sr-only">
          Actions
        </span>
      </div>
      {files.map((file) => (
        <FileRow key={file.id} file={file} {...props} />
      ))}
    </div>
  );
}
