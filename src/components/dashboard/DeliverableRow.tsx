"use client";

import { Eye, Lock, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { StatusBadge, VersionBadge } from "@/components/ui/Badge";
import { formatShortDate } from "@/lib/utils";
import type { DeliverableSummary } from "@/types";
import { Copy, NotebookPen } from "lucide-react";

interface DeliverableRowProps {
  deliverable: DeliverableSummary;
  onUploadNewVersion: (deliverable: DeliverableSummary) => void;
  onEditNote: (deliverable: DeliverableSummary) => void;
  onDelete: (deliverable: DeliverableSummary) => void;
}

export function DeliverableRow({
  deliverable,
  onUploadNewVersion,
  onEditNote,
  onDelete,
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
      onMouseEnter={() => router.prefetch(reviewPath)}
      onFocus={() => router.prefetch(reviewPath)}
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
            {deliverable.noteVisibility === "shared" ? (
              <Eye className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            )}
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
          <NotebookPen className="w-4 h-4" />
          <span className="font-label text-label-md">
            {deliverable.creatorNote ? "Note" : "+ Note"}
          </span>
        </button>
        <button
          type="button"
          onClick={handleCopyLink}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-surface border border-outline hover:bg-subtle rounded-full text-text-primary transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pin-active cursor-pointer"
        >
          <Copy className="w-4 h-4" />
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
        <button
          type="button"
          onClick={() => onDelete(deliverable)}
          aria-label={`Delete ${deliverable.title}`}
          title="Delete deliverable"
          className="inline-flex items-center justify-center w-8 h-8 bg-surface border border-outline hover:border-status-changes/40 hover:bg-status-changes-bg text-text-secondary hover:text-status-changes rounded-full transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pin-active cursor-pointer"
        >
          <Trash2 className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}
