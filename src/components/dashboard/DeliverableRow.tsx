"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { StatusBadge, VersionBadge } from "@/components/ui/Badge";
import { formatShortDate } from "@/lib/utils";
import type { DeliverableSummary } from "@/types";

interface DeliverableRowProps {
  deliverable: DeliverableSummary;
  onUploadNewVersion: (deliverable: DeliverableSummary) => void;
  onEditNote: (deliverable: DeliverableSummary) => void;
}

export function DeliverableRow({
  deliverable,
  onUploadNewVersion,
  onEditNote,
}: DeliverableRowProps) {
  const router = useRouter();
  const [copied, setCopied] = useState(false);

  const reviewPath = `/r/${deliverable.magicToken}`;
  const commentLabel =
    deliverable.commentCount === 1
      ? "1 comment"
      : `${deliverable.commentCount} comments`;

  const metaText =
    deliverable.status === "approved" && deliverable.approvedAt
      ? `Approved ${formatShortDate(deliverable.approvedAt)} • ${commentLabel}`
      : `Updated ${formatShortDate(deliverable.updatedAt)} • ${commentLabel}`;

  async function handleCopyLink() {
    const url = `${window.location.origin}${reviewPath}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // Clipboard API may be unavailable in non-HTTPS contexts
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <article
      role="button"
      tabIndex={0}
      onClick={() => router.push(reviewPath)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          router.push(reviewPath);
        }
      }}
      className="bg-surface border border-outline hover:border-primary/40 rounded-lg p-4 flex flex-wrap items-center justify-between gap-4 transition-colors duration-state-change cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pin-active"
    >
      <div className="flex flex-wrap items-center gap-3 min-w-0">
        <h2 className="font-title text-title-sm text-text-primary">
          {deliverable.title}
        </h2>
        <VersionBadge version={deliverable.currentVersion} />
        <StatusBadge status={deliverable.status} />
        {deliverable.creatorNote && (
          <span
            title={deliverable.creatorNote}
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-subtle text-text-secondary border border-outline font-label text-label-sm"
          >
            <span className="material-symbols-outlined text-[13px]" aria-hidden="true">
              {deliverable.noteVisibility === "shared" ? "visibility" : "lock"}
            </span>
            <span>
              {deliverable.noteVisibility === "shared" ? "Shared note" : "Private note"}
            </span>
          </span>
        )}
        <span className="font-body text-body-sm text-text-secondary tabular-nums">
          {metaText}
        </span>
      </div>

      <div
        className="flex items-center gap-2"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => onEditNote(deliverable)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-surface border border-outline hover:bg-subtle rounded-full text-text-primary transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pin-active cursor-pointer"
        >
          <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
            sticky_note_2
          </span>
          <span className="font-label text-label-md">
            {deliverable.creatorNote ? "Note" : "+ Note"}
          </span>
        </button>
        <button
          type="button"
          onClick={handleCopyLink}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-surface border border-outline hover:bg-subtle rounded-full text-text-primary transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pin-active cursor-pointer"
        >
          <span className="font-label text-label-md">
            {copied ? "Copied!" : "Copy Link"}
          </span>
        </button>
        <button
          type="button"
          onClick={() => onUploadNewVersion(deliverable)}
          className="inline-flex items-center px-3.5 py-1.5 bg-subtle hover:bg-outline rounded-full text-text-primary transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pin-active cursor-pointer"
        >
          <span className="font-mono text-mono-sm">
            + v{deliverable.currentVersion + 1}
          </span>
        </button>
      </div>
    </article>
  );
}
