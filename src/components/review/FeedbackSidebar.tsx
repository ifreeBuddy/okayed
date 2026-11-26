"use client";

import { useState, type FormEvent } from "react";
import { formatTimeOnly, formatVideoTimestamp } from "@/lib/utils";
import type { CommentRecord } from "@/types";

interface FeedbackSidebarProps {
  comments: CommentRecord[];
  activeCommentId: string | null;
  composerOpen: boolean;
  reviewerName: string;
  pendingCoords: { xPos: number; yPos: number } | null;
  pendingVideoTimestamp: number | null;
  onSelectComment: (commentId: string | null) => void;
  onOpenComposer: () => void;
  onCloseComposer: () => void;
  onReviewerNameChange: (name: string) => void;
  onSubmitComment: (body: string) => Promise<void>;
  submitting: boolean;
  error: string | null;
}

export function FeedbackSidebar({
  comments,
  activeCommentId,
  composerOpen,
  reviewerName,
  pendingCoords,
  pendingVideoTimestamp,
  onSelectComment,
  onOpenComposer,
  onCloseComposer,
  onReviewerNameChange,
  onSubmitComment,
  submitting,
  error,
}: FeedbackSidebarProps) {
  const [note, setNote] = useState("");

  const activeIndex = comments.findIndex((c) => c.id === activeCommentId);
  const activeComment = activeIndex >= 0 ? comments[activeIndex] : null;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = note.trim();
    if (!trimmed) return;
    await onSubmitComment(trimmed);
    setNote("");
  }

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center gap-3 w-[calc(100%-3rem)] max-w-md pointer-events-none">
      {/* Expandable Point Detail Popover */}
      {activeComment && !composerOpen && (
        <div
          role="dialog"
          aria-label="Pin feedback details"
          className="w-full bg-surface border border-outline rounded-lg p-4 stage-shadow pointer-events-auto flex flex-col gap-2.5"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-pin-active text-on-pin-active font-label text-label-sm shrink-0">
                {activeIndex + 1}
              </span>
              <span className="font-title text-title-sm text-text-primary truncate">
                {activeComment.authorName}
              </span>
              <span className="font-mono text-mono-sm text-text-secondary shrink-0">
                {activeComment.videoTimestamp !== null
                  ? formatVideoTimestamp(activeComment.videoTimestamp)
                  : formatTimeOnly(activeComment.createdAt)}
              </span>
            </div>
            <button
              type="button"
              onClick={() => onSelectComment(null)}
              aria-label="Close feedback details"
              className="w-7 h-7 rounded-full bg-subtle hover:bg-outline text-text-secondary hover:text-text-primary inline-flex items-center justify-center transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pin-active shrink-0"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                close
              </span>
            </button>
          </div>
          <p className="font-body text-body-md text-text-secondary">{activeComment.body}</p>
        </div>
      )}

      {/* Expandable New Comment Composer Popover */}
      {composerOpen && (
        <form
          onSubmit={handleSubmit}
          className="w-full bg-surface border border-outline rounded-lg p-4 stage-shadow pointer-events-auto flex flex-col gap-3"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="font-title text-title-sm text-text-primary">
                Add Feedback Pin
              </span>
              {pendingVideoTimestamp !== null && (
                <span className="px-2 py-0.5 rounded-full bg-subtle border border-outline font-mono text-mono-sm text-text-secondary">
                  {formatVideoTimestamp(pendingVideoTimestamp)}
                </span>
              )}
              {pendingCoords && (
                <span className="px-2 py-0.5 rounded-full bg-subtle border border-outline font-mono text-mono-sm text-text-secondary">
                  {Math.round(pendingCoords.xPos)}%, {Math.round(pendingCoords.yPos)}%
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={onCloseComposer}
              aria-label="Close new pin form"
              className="w-7 h-7 rounded-full bg-subtle hover:bg-outline text-text-secondary hover:text-text-primary inline-flex items-center justify-center transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pin-active"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                close
              </span>
            </button>
          </div>

          <input
            type="text"
            placeholder="Your name (e.g. Maya Lin)"
            aria-label="Your name"
            value={reviewerName}
            onChange={(e) => onReviewerNameChange(e.target.value)}
            required
            className="w-full px-3.5 py-1.5 bg-subtle border border-outline rounded-full font-body text-body-sm text-text-primary placeholder:text-text-muted focus:bg-surface focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          />

          <div className="flex items-center gap-2">
            <input
              type="text"
              placeholder="Write your note..."
              aria-label="Feedback note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              required
              autoFocus
              className="flex-1 px-3.5 py-1.5 bg-subtle border border-outline rounded-full font-body text-body-sm text-text-primary placeholder:text-text-muted focus:bg-surface focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            />
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-1.5 bg-primary text-on-primary hover:bg-primary-hover rounded-full font-label text-label-sm transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pin-active shrink-0 disabled:opacity-50"
            >
              {submitting ? "..." : "Post"}
            </button>
          </div>

          {error && (
            <p role="alert" className="font-body text-body-sm text-status-changes">
              {error}
            </p>
          )}
        </form>
      )}

      {/* Center-Bottom Numbers-Only Dock */}
      <div
        role="toolbar"
        aria-label="Feedback pin numbers"
        className="pointer-events-auto inline-flex items-center p-1.5 bg-surface border border-outline rounded-full gap-1.5 stage-shadow max-w-full overflow-x-auto"
      >
        <div className="inline-flex items-center gap-1.5">
          {comments.map((comment, idx) => {
            const isSelected = activeCommentId === comment.id && !composerOpen;
            return (
              <button
                key={comment.id}
                type="button"
                aria-label={`View pin ${idx + 1} details`}
                onClick={() =>
                  onSelectComment(isSelected ? null : comment.id)
                }
                className={`w-8 h-8 rounded-full font-label text-label-sm inline-flex items-center justify-center transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pin-active shrink-0 ${
                  isSelected
                    ? "bg-pin-active text-on-pin-active"
                    : "bg-subtle hover:bg-pin-active hover:text-on-pin-active text-text-primary"
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>

        {comments.length > 0 && (
          <span className="w-px h-4 bg-outline mx-0.5 shrink-0" aria-hidden="true" />
        )}

        <button
          type="button"
          onClick={onOpenComposer}
          aria-label="Add new feedback pin"
          className="w-8 h-8 rounded-full bg-primary text-on-primary hover:bg-primary-hover inline-flex items-center justify-center transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pin-active shrink-0"
        >
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
            add
          </span>
        </button>
      </div>
    </div>
  );
}
