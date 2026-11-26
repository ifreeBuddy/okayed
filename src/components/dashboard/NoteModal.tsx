"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import type { DeliverableSummary, NoteVisibility } from "@/types";

interface NoteModalProps {
  deliverable: DeliverableSummary | null;
  onClose: () => void;
  onNoteSaved: (
    deliverableId: string,
    creatorNote: string | null,
    noteVisibility: NoteVisibility
  ) => void;
}

export function NoteModal({ deliverable, onClose, onNoteSaved }: NoteModalProps) {
  const [note, setNote] = useState(deliverable?.creatorNote ?? "");
  const [visibility, setVisibility] = useState<NoteVisibility>(
    deliverable?.noteVisibility ?? "private"
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!deliverable) return null;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!deliverable) return;
    setError(null);
    setSaving(true);

    try {
      const res = await fetch(`/api/deliverables/${deliverable.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          creatorNote: note.trim() || null,
          noteVisibility: visibility,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to save note.");
      }
      onNoteSaved(deliverable.id, data.creatorNote, data.noteVisibility);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save note.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal open={!!deliverable} onClose={onClose} title="Deliverable Note">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <p className="font-body text-body-sm text-text-secondary truncate">
          {deliverable.title}
        </p>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="creator-note-input"
            className="font-label text-label-sm text-text-primary"
          >
            Note
          </label>
          <textarea
            id="creator-note-input"
            rows={4}
            placeholder="Add context, instructions, or internal reminders..."
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="w-full px-3.5 py-2 bg-subtle border border-outline rounded-lg font-body text-body-md text-text-primary placeholder:text-text-muted focus:bg-surface focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary resize-none"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="font-label text-label-sm text-text-primary">Visibility</span>
          <div
            role="radiogroup"
            aria-label="Note visibility"
            className="grid grid-cols-2 p-1 bg-subtle border border-outline rounded-full gap-1"
          >
            <button
              type="button"
              role="radio"
              aria-checked={visibility === "private"}
              onClick={() => setVisibility("private")}
              className={`px-3 py-1.5 rounded-full font-label text-label-sm inline-flex items-center justify-center gap-1.5 transition-colors duration-state-change cursor-pointer ${
                visibility === "private"
                  ? "bg-surface text-text-primary border border-outline"
                  : "text-text-secondary hover:text-text-primary border border-transparent"
              }`}
            >
              <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                lock
              </span>
              <span>Private</span>
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={visibility === "shared"}
              onClick={() => setVisibility("shared")}
              className={`px-3 py-1.5 rounded-full font-label text-label-sm inline-flex items-center justify-center gap-1.5 transition-colors duration-state-change cursor-pointer ${
                visibility === "shared"
                  ? "bg-surface text-text-primary border border-outline"
                  : "text-text-secondary hover:text-text-primary border border-transparent"
              }`}
            >
              <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                visibility
              </span>
              <span>Shared</span>
            </button>
          </div>
          <p className="font-body text-body-sm text-text-secondary">
            {visibility === "private"
              ? "Only visible to you in the creator dashboard."
              : "Visible to anyone who opens the magic review link."}
          </p>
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
          <Button type="button" variant="secondary" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? "Saving..." : "Save Note"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
