"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import type { DeliverableSummary } from "@/types";

interface DeleteDeliverableModalProps {
  deliverable: DeliverableSummary | null;
  onClose: () => void;
  onDeleted: (deliverableId: string) => void;
}

export function DeleteDeliverableModal({
  deliverable,
  onClose,
  onDeleted,
}: DeleteDeliverableModalProps) {
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!deliverable) return null;

  async function handleConfirmDelete() {
    if (!deliverable) return;
    setError(null);
    setDeleting(true);

    try {
      const res = await fetch(`/api/deliverables/${deliverable.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to delete deliverable.");
      }
      onDeleted(deliverable.id);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete deliverable.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <Modal open={!!deliverable} onClose={onClose} title="Delete Deliverable">
      <div className="flex flex-col gap-4">
        <p className="font-body text-body-md text-text-secondary">
          Are you sure you want to delete{" "}
          <span className="font-title text-text-primary">{deliverable.title}</span>? This
          will permanently remove all versions, feedback pins, and disable its magic
          review link.
        </p>

        {error && (
          <p
            role="alert"
            className="px-3.5 py-2 rounded-lg bg-status-changes-bg text-status-changes font-body text-body-sm"
          >
            {error}
          </p>
        )}

        <div className="flex items-center justify-end gap-2 pt-1">
          <Button type="button" variant="secondary" onClick={onClose} disabled={deleting}>
            Cancel
          </Button>
          <button
            type="button"
            onClick={handleConfirmDelete}
            disabled={deleting}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-status-changes text-on-primary hover:opacity-90 font-label text-label-md transition-opacity duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pin-active disabled:opacity-50 cursor-pointer"
          >
            {deleting ? "Deleting..." : "Delete Deliverable"}
          </button>
        </div>
      </div>
    </Modal>
  );
}
