"use client";

import { FileUp } from "lucide-react";
import { useRef, useState, type DragEvent, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { formatFileSize } from "@/lib/utils";
import { FREE_MAX_FILE_SIZE_BYTES } from "@/lib/validators";
import type { DeliverableSummary } from "@/types";

interface NewVersionModalProps {
  deliverable: DeliverableSummary | null;
  isPro: boolean;
  onClose: () => void;
  onVersionCreated: (deliverableId: string, newVersionNumber: number) => void;
  onUpgradeRequired: (reason: string) => void;
}

const ACCEPTED_TYPES = "image/*,application/pdf,video/mp4,video/webm,video/quicktime";

export function NewVersionModal({
  deliverable,
  isPro,
  onClose,
  onVersionCreated,
  onUpgradeRequired,
}: NewVersionModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!deliverable) return null;

  const nextVersion = deliverable.currentVersion + 1;

  function handleSelectFile(selected: File | undefined) {
    if (!selected) return;
    setError(null);
    if (!isPro && selected.size > FREE_MAX_FILE_SIZE_BYTES) {
      setError("Free plan is limited to 20 MB per file. Upgrade to Pro for unlimited file sizes.");
      return;
    }
    setFile(selected);
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);
    handleSelectFile(event.dataTransfer.files?.[0]);
  }

  function resetAndClose() {
    setFile(null);
    setError(null);
    onClose();
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file || !deliverable) return;

    setError(null);
    setUploading(true);

    try {
      const presignRes = await fetch("/api/storage/presign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileName: file.name,
          fileType: file.type,
          fileSize: file.size,
        }),
      });
      const presignData = await presignRes.json();
      if (!presignRes.ok) {
        if (presignData.code === "FILE_SIZE_LIMIT_REACHED") {
          resetAndClose();
          onUpgradeRequired(presignData.error);
          return;
        }
        throw new Error(presignData.error || "Failed to prepare upload.");
      }

      const putRes = await fetch(presignData.uploadUrl, {
        method: "PUT",
        headers: { "Content-Type": file.type },
        body: file,
      });
      if (!putRes.ok) {
        throw new Error("Direct storage upload failed.");
      }

      const versionRes = await fetch(`/api/deliverables/${deliverable.id}/versions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileKey: presignData.fileKey,
          fileName: file.name,
          fileType: file.type,
          fileSize: file.size,
        }),
      });
      const versionData = await versionRes.json();
      if (!versionRes.ok) {
        throw new Error(versionData.error || "Failed to append version.");
      }

      onVersionCreated(deliverable.id, versionData.version.versionNumber);
      resetAndClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <Modal open={!!deliverable} onClose={resetAndClose} title={`Upload v${nextVersion}`}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <p className="font-body text-body-sm text-text-secondary">
          Uploading a new version for{" "}
          <span className="font-title text-text-primary">{deliverable.title}</span> keeps the
          same magic review link active and resets status to Pending Review.
        </p>

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              fileInputRef.current?.click();
            }
          }}
          className={`border border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors duration-state-change flex flex-col items-center gap-2 ${
            dragging
              ? "border-pin-active bg-subtle"
              : "border-outline bg-canvas hover:bg-subtle"
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept={ACCEPTED_TYPES}
            className="hidden"
            onChange={(e) => handleSelectFile(e.target.files?.[0])}
          />
          <FileUp className="w-6 h-6 text-text-secondary" aria-hidden="true" />
          {file ? (
            <div className="flex flex-col items-center gap-0.5">
              <span className="font-mono text-mono-sm text-text-primary">{file.name}</span>
              <span className="font-body text-body-sm text-text-secondary">
                {formatFileSize(file.size)}
              </span>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-0.5">
              <span className="font-label text-label-md text-text-primary">
                Drop v{nextVersion} file here
              </span>
              <span className="font-body text-body-sm text-text-secondary">
                {isPro ? "Unlimited file size" : "Max 20 MB"} • Click to browse
              </span>
            </div>
          )}
        </div>

        {error && (
          <p
            role="alert"
            className="px-3.5 py-2 rounded-lg bg-status-changes-bg text-status-changes font-body text-body-sm"
          >
            {error}
          </p>
        )}

        <div className="flex items-center justify-end gap-2 pt-1">
          <Button type="button" variant="secondary" onClick={resetAndClose} disabled={uploading}>
            Cancel
          </Button>
          <Button type="submit" disabled={uploading || !file}>
            {uploading ? "Uploading..." : `Publish v${nextVersion}`}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
