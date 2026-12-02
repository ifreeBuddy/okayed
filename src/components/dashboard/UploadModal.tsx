"use client";

import { Eye, FileUp, Lock } from "lucide-react";
import { useRef, useState, type DragEvent, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { formatFileSize } from "@/lib/utils";
import { FREE_MAX_FILE_SIZE_BYTES } from "@/lib/validators";
import type { DeliverableSummary, NoteVisibility } from "@/types";

interface UploadModalProps {
  open: boolean;
  isPro: boolean;
  onClose: () => void;
  onCreated: (deliverable: DeliverableSummary) => void;
  onUpgradeRequired: (reason: string) => void;
}

const ACCEPTED_TYPES = "image/*,application/pdf,video/mp4,video/webm,video/quicktime";

export function UploadModal({
  open,
  isPro,
  onClose,
  onCreated,
  onUpgradeRequired,
}: UploadModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [title, setTitle] = useState("");
  const [lockDownload, setLockDownload] = useState(true);
  const [creatorNote, setCreatorNote] = useState("");
  const [noteVisibility, setNoteVisibility] = useState<NoteVisibility>("private");
  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleSelectFile(selected: File | undefined) {
    if (!selected) return;
    setError(null);
    if (!isPro && selected.size > FREE_MAX_FILE_SIZE_BYTES) {
      setError("Free plan is limited to 20 MB per file. Upgrade to Pro for unlimited file sizes.");
      return;
    }
    setFile(selected);
    if (!title.trim()) {
      setTitle(selected.name.replace(/\.[^.]+$/, ""));
    }
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);
    handleSelectFile(event.dataTransfer.files?.[0]);
  }

  function resetAndClose() {
    setTitle("");
    setLockDownload(true);
    setCreatorNote("");
    setNoteVisibility("private");
    setFile(null);
    setError(null);
    onClose();
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file) {
      setError("Please select a file to upload.");
      return;
    }

    setError(null);
    setUploading(true);

    try {
      // 1. Request a short-lived presigned PUT URL from the server
      const presignRes = await fetch("/api/storage/presign?intent=new", {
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
        if (
          presignData.code === "PLAN_LIMIT_REACHED" ||
          presignData.code === "FILE_SIZE_LIMIT_REACHED"
        ) {
          resetAndClose();
          onUpgradeRequired(presignData.error);
          return;
        }
        throw new Error(presignData.error || "Failed to prepare upload.");
      }

      // 2. Upload file bytes directly to Neon Object Storage
      const putRes = await fetch(presignData.uploadUrl, {
        method: "PUT",
        headers: { "Content-Type": file.type },
        body: file,
      });
      if (!putRes.ok) {
        throw new Error("Direct storage upload failed.");
      }

      // 3. Persist deliverable metadata and v1 record
      const createRes = await fetch("/api/deliverables", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          lockDownload,
          creatorNote: creatorNote.trim() || null,
          noteVisibility,
          fileKey: presignData.fileKey,
          fileName: file.name,
          fileType: file.type,
          fileSize: file.size,
        }),
      });
      const createData = await createRes.json();
      if (!createRes.ok) {
        throw new Error(createData.error || "Failed to save deliverable.");
      }

      onCreated(createData.deliverable);
      resetAndClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <Modal open={open} onClose={resetAndClose} title="New Deliverable">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Input
          id="deliverable-title"
          label="Deliverable Title"
          type="text"
          placeholder="Q4 Brand Guidelines — Poster Series"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />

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
                Drop image, PDF, or video here
              </span>
              <span className="font-body text-body-sm text-text-secondary">
                {isPro ? "Unlimited file size" : "Max 20 MB"} • Click to browse
              </span>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="upload-creator-note"
              className="font-label text-label-sm text-text-primary"
            >
              Note (Optional)
            </label>
            <div
              role="radiogroup"
              aria-label="Note visibility"
              className="inline-flex p-0.5 bg-subtle border border-outline rounded-full gap-0.5"
            >
              <button
                type="button"
                role="radio"
                aria-checked={noteVisibility === "private"}
                onClick={() => setNoteVisibility("private")}
                className={`px-2.5 py-0.5 rounded-full font-label text-label-sm inline-flex items-center gap-1 transition-colors duration-state-change cursor-pointer ${
                  noteVisibility === "private"
                    ? "bg-surface text-text-primary border border-outline"
                    : "text-text-secondary hover:text-text-primary border border-transparent"
                }`}
              >
                <Lock className="w-3 h-3" aria-hidden="true" />
                <span>Private</span>
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={noteVisibility === "shared"}
                onClick={() => setNoteVisibility("shared")}
                className={`px-2.5 py-0.5 rounded-full font-label text-label-sm inline-flex items-center gap-1 transition-colors duration-state-change cursor-pointer ${
                  noteVisibility === "shared"
                    ? "bg-surface text-text-primary border border-outline"
                    : "text-text-secondary hover:text-text-primary border border-transparent"
                }`}
              >
                <Eye className="w-3 h-3" aria-hidden="true" />
                <span>Shared</span>
              </button>
            </div>
          </div>
          <textarea
            id="upload-creator-note"
            rows={2}
            placeholder={
              noteVisibility === "private"
                ? "Private reminder for yourself..."
                : "Shared note visible to your client..."
            }
            value={creatorNote}
            onChange={(e) => setCreatorNote(e.target.value)}
            className="w-full px-3.5 py-2 bg-subtle border border-outline rounded-lg font-body text-body-sm text-text-primary placeholder:text-text-muted focus:bg-surface focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary resize-none"
          />
        </div>

        <label className="flex items-center justify-between gap-3 p-3 rounded-lg bg-canvas border border-outline cursor-pointer">
          <div className="flex flex-col">
            <span className="font-label text-label-md text-text-primary">
              Lock final download until approved
            </span>
            <span className="font-body text-body-sm text-text-secondary">
              Clients can preview and pin feedback before downloading.
            </span>
          </div>
          <input
            type="checkbox"
            checked={lockDownload}
            onChange={(e) => setLockDownload(e.target.checked)}
            className="h-4 w-4 rounded border-outline text-primary focus:ring-pin-active"
          />
        </label>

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
            {uploading ? "Uploading..." : "Create Magic Link"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
