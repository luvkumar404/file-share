import { useEffect, useMemo, useRef, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Check, Copy, Link2, ShieldOff } from "lucide-react";
import { Button, Chip, Input, Modal, PasswordInput } from "../common/UI";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { z } from "zod";

import { getApiError } from "../../api/axios";
import { useCreateShareLink, useRevokeShareLink } from "../../hooks/useShare";
import type { Share, StoredFile } from "../../types";

const shareSchema = z.object({
  expiresAt: z.string().min(1, "Choose an expiry date and time."),
  password: z
    .union([
      z.literal(""),
      z.string().min(8, "Use at least 8 characters.").max(128),
    ])
    .optional(),
});

type ShareFormValues = z.infer<typeof shareSchema>;

export default function ShareModal({
  file,
  onClose,
}: {
  file: StoredFile;
  onClose: () => void;
}) {
  const [createdShare, setCreatedShare] = useState<Share | null>(null);
  const [copied, setCopied] = useState(false);
  const copyTimeout = useRef<ReturnType<typeof setTimeout>>();
  useEffect(() => () => clearTimeout(copyTimeout.current), []);

  const defaultExpiry = useMemo(() => {
    const date = new Date(Date.now() + 24 * 60 * 60 * 1000);
    return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 16);
  }, []);

  const {
    formState: { errors },
    handleSubmit,
    setValue,
    watch,
    register,
  } = useForm<ShareFormValues>({
    resolver: zodResolver(shareSchema),
    defaultValues: { expiresAt: defaultExpiry, password: "" },
  });

  const shareUrl = createdShare
    ? `${window.location.origin}/share/${createdShare.token}`
    : "";

  const createMutation = useCreateShareLink();
  const revokeMutation = useRevokeShareLink();
  const expiryHours =
    (new Date(watch("expiresAt")).getTime() - Date.now()) / 3600000;

  function handleCreateShare(values: ShareFormValues) {
    createMutation.mutate(
      {
        fileId: file.id,
        data: {
          expires_at: new Date(values.expiresAt).toISOString(),
          password: values.password || null,
        },
      },
      {
        onSuccess: (share) => {
          setCreatedShare(share);
          toast.success("Share link created.");
        },
        onError: (error) =>
          toast.error(getApiError(error, "Could not create share link.")),
      }
    );
  }

  function handleRevokeShare() {
    if (!createdShare) return;
    revokeMutation.mutate(createdShare.id, {
      onSuccess: (share) => {
        setCreatedShare(share);
        toast.success("Share link revoked.");
      },
      onError: (error) =>
        toast.error(getApiError(error, "Could not revoke share link.")),
    });
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      toast.success("Share link copied.");
      setCopied(true);
      clearTimeout(copyTimeout.current);
      copyTimeout.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Could not copy. Select and copy the link manually.");
    }
  }

  return (
    <Modal
      title="Share file"
      description={file.original_filename}
      onClose={onClose}
    >
      <form className="form-stack" onSubmit={handleSubmit(handleCreateShare)}>
        <fieldset className="expiry-presets">
          <legend className="field-label">Quick expiry</legend>
          <div className="segmented-control">
            {[
              ["1 hour", 1],
              ["1 day", 24],
              ["7 days", 168],
            ].map(([label, hours]) => (
              <button
                type="button"
                key={label}
                aria-pressed={Math.abs(expiryHours - Number(hours)) < 1 / 60}
                onClick={() => {
                  const date = new Date(Date.now() + Number(hours) * 3600000);
                  setValue(
                    "expiresAt",
                    new Date(date.getTime() - date.getTimezoneOffset() * 60000)
                      .toISOString()
                      .slice(0, 16),
                    { shouldValidate: true }
                  );
                }}
              >
                {label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => document.getElementById("expiresAt")?.focus()}
            >
              Custom
            </button>
          </div>
        </fieldset>
        <Input
          label="Expiry time"
          id="expiresAt"
          type="datetime-local"
          error={errors.expiresAt?.message}
          {...register("expiresAt")}
        />
        <PasswordInput
          label="Optional password"
          id="share-password"
          placeholder="Leave empty for no password"
          hint="Optional. If set, use at least 8 characters."
          error={errors.password?.message}
          {...register("password")}
        />
        <div className="modal-actions">
          <Button type="submit" busy={createMutation.isPending}>
            <Link2 size={17} />
            {createMutation.isPending ? "Creating..." : "Create share link"}
          </Button>
        </div>
      </form>
      {createdShare && (
        <div className="generated-link">
          <label className="field-label" htmlFor="shareUrl">
            Share link
          </label>
          <div className="copy-row">
            <input
              id="shareUrl"
              className="input-field"
              value={shareUrl}
              readOnly
            />
            <Button type="button" variant="secondary" onClick={copyLink}>
              {copied ? <Check size={17} /> : <Copy size={17} />}
              {copied ? "Copied" : "Copy"}
            </Button>
          </div>
          <div className="feature-chips">
            <Chip tone={createdShare.is_revoked ? "danger" : "success"}>
              {createdShare.is_revoked ? "Revoked" : "Active"}
            </Chip>
            {createdShare.expires_at && (
              <Chip>
                Expires {new Date(createdShare.expires_at).toLocaleString()}
              </Chip>
            )}
            <Chip>
              {createMutation.variables?.data.password
                ? "Password protected"
                : "No password"}
            </Chip>
          </div>
          <Button
            type="button"
            variant="danger"
            className="mt-5"
            onClick={handleRevokeShare}
            disabled={createdShare.is_revoked}
            busy={revokeMutation.isPending}
          >
            <ShieldOff size={16} />
            {createdShare.is_revoked ? "Link revoked" : "Revoke this link"}
          </Button>
        </div>
      )}
    </Modal>
  );
}
