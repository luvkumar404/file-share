import { Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { getApiError } from "../../api/axios";
import { useDeleteFile } from "../../hooks/useFiles";
import type { StoredFile } from "../../types";
import { Button, FieldError, Modal } from "../common/UI";

export default function DeleteModal({
  file,
  onClose,
  onDeleted,
}: {
  file: StoredFile;
  onClose: () => void;
  onDeleted?: () => void;
}) {
  const deletion = useDeleteFile();

  function confirm() {
    deletion.mutate(file.id, {
      onSuccess: () => {
        toast.success("File deleted.");
        onClose();
        onDeleted?.();
      },
    });
  }

  return (
    <Modal
      eyebrow="Permanent action"
      title="delete file?"
      description={file.original_filename}
      busy={deletion.isPending}
      onClose={onClose}
    >
      <p>This will permanently delete the file and disable its share links.</p>
      {deletion.isError && (
        <FieldError>{getApiError(deletion.error, "Could not delete file.")}</FieldError>
      )}
      <div className="action-row">
        <Button variant="secondary" disabled={deletion.isPending} onClick={onClose}>
          Cancel
        </Button>
        <Button variant="danger" busy={deletion.isPending} onClick={confirm}>
          <Trash2 size={17} /> Delete file
        </Button>
      </div>
    </Modal>
  );
}
