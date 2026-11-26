"use client";

import { useEffect, useState, type FormEvent } from "react";
import { FeedbackSidebar } from "@/components/review/FeedbackSidebar";
import { MediaCanvas } from "@/components/review/MediaCanvas";
import { ReviewHeader } from "@/components/review/ReviewHeader";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import type { CommentRecord, ReviewPayload } from "@/types";

const REVIEWER_NAME_KEY = "okayed_reviewer_name";

interface ReviewStudioProps {
  token: string;
  initialData: ReviewPayload;
}

export function ReviewStudio({ token, initialData }: ReviewStudioProps) {
  const [deliverable, setDeliverable] = useState(initialData.deliverable);
  const [versions, setVersions] = useState(initialData.versions);
  const [comments, setComments] = useState<CommentRecord[]>(initialData.comments);
  const [activeVersionId, setActiveVersionId] = useState(
    initialData.versions[0]?.id ?? ""
  );

  const [activeCommentId, setActiveCommentId] = useState<string | null>(null);
  const [composerOpen, setComposerOpen] = useState(false);
  const [pendingCoords, setPendingCoords] = useState<{
    xPos: number;
    yPos: number;
  } | null>(null);
  const [pendingVideoTimestamp, setPendingVideoTimestamp] = useState<number | null>(null);
  const [seekTime, setSeekTime] = useState<number | null>(null);

  const [reviewerName, setReviewerName] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);
  const [commentError, setCommentError] = useState<string | null>(null);

  const [approveModalOpen, setApproveModalOpen] = useState(false);
  const [approving, setApproving] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(REVIEWER_NAME_KEY);
      if (saved) {
        queueMicrotask(() => setReviewerName(saved));
      }
    } catch {
      // localStorage may be restricted in private contexts
    }
  }, []);

  function updateReviewerName(next: string) {
    setReviewerName(next);
    try {
      localStorage.setItem(REVIEWER_NAME_KEY, next);
    } catch {
      // Ignore storage errors
    }
  }

  const activeVersion =
    versions.find((v) => v.id === activeVersionId) ?? versions[0];
  const versionComments = comments.filter((c) => c.versionId === activeVersion?.id);

  function handleSelectComment(commentId: string | null) {
    setComposerOpen(false);
    setActiveCommentId(commentId);
    if (commentId) {
      const target = comments.find((c) => c.id === commentId);
      if (target && target.videoTimestamp !== null) {
        setSeekTime(target.videoTimestamp);
      }
    }
  }

  async function handleSubmitComment(body: string) {
    if (!activeVersion) return;
    const authorName = reviewerName.trim() || "Guest Reviewer";
    updateReviewerName(authorName);
    setCommentError(null);
    setSubmittingComment(true);

    try {
      const res = await fetch(`/api/review/${token}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "comment",
          versionId: activeVersion.id,
          authorName,
          body,
          xPos: pendingCoords?.xPos ?? null,
          yPos: pendingCoords?.yPos ?? null,
          videoTimestamp: pendingVideoTimestamp,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to post feedback.");
      }

      setComments((prev) => [...prev, data.comment]);
      setDeliverable((prev) => ({ ...prev, status: data.status }));
      setPendingCoords(null);
      setPendingVideoTimestamp(null);
      setComposerOpen(false);
      setActiveCommentId(data.comment.id);
    } catch (err) {
      setCommentError(err instanceof Error ? err.message : "Failed to post feedback.");
    } finally {
      setSubmittingComment(false);
    }
  }

  async function submitApproval(name: string) {
    setApproving(true);
    try {
      const res = await fetch(`/api/review/${token}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "approve",
          approverName: name,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Approval failed.");
      }

      setDeliverable((prev) => ({
        ...prev,
        status: data.deliverable.status,
        approverName: data.deliverable.approverName,
        approvedAt: data.deliverable.approvedAt,
      }));
      setVersions((prev) =>
        prev.map((v) => ({
          ...v,
          downloadUrl: data.downloadUrls?.[v.id] ?? v.downloadUrl,
        }))
      );
      setApproveModalOpen(false);
    } finally {
      setApproving(false);
    }
  }

  function handleApproveClick() {
    if (reviewerName.trim()) {
      void submitApproval(reviewerName.trim());
    } else {
      setApproveModalOpen(true);
    }
  }

  async function handleApproveModalSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = reviewerName.trim();
    if (!trimmed) return;
    updateReviewerName(trimmed);
    await submitApproval(trimmed);
  }

  return (
    <div className="min-h-screen flex flex-col bg-canvas">
      <ReviewHeader
        title={deliverable.title}
        status={deliverable.status}
        lockDownload={deliverable.lockDownload}
        creatorNote={deliverable.creatorNote}
        approverName={deliverable.approverName}
        approvedAt={deliverable.approvedAt}
        versions={versions}
        activeVersionId={activeVersion?.id ?? ""}
        onSelectVersion={(id) => {
          setActiveVersionId(id);
          setActiveCommentId(null);
          setComposerOpen(false);
        }}
        onApproveClick={handleApproveClick}
        approving={approving}
      />

      <main className="flex-1 px-6 pt-2 pb-28 flex flex-col items-center justify-center relative">
        {activeVersion ? (
          <MediaCanvas
            version={activeVersion}
            title={deliverable.title}
            comments={versionComments}
            activeCommentId={activeCommentId}
            onSelectComment={handleSelectComment}
            onRequestNewPin={(coords) => {
              setActiveCommentId(null);
              setPendingVideoTimestamp(null);
              setPendingCoords(coords);
              setComposerOpen(true);
            }}
            onRequestVideoNote={(ts) => {
              setActiveCommentId(null);
              setPendingCoords(null);
              setPendingVideoTimestamp(ts);
              setComposerOpen(true);
            }}
            seekTime={seekTime}
          />
        ) : (
          <p className="font-body text-body-md text-text-secondary">
            No deliverable version available.
          </p>
        )}

        <FeedbackSidebar
          comments={versionComments}
          activeCommentId={activeCommentId}
          composerOpen={composerOpen}
          reviewerName={reviewerName}
          pendingCoords={pendingCoords}
          pendingVideoTimestamp={pendingVideoTimestamp}
          onSelectComment={handleSelectComment}
          onOpenComposer={() => {
            setActiveCommentId(null);
            setPendingCoords(null);
            setPendingVideoTimestamp(null);
            setComposerOpen(true);
          }}
          onCloseComposer={() => {
            setComposerOpen(false);
            setPendingCoords(null);
            setPendingVideoTimestamp(null);
          }}
          onReviewerNameChange={updateReviewerName}
          onSubmitComment={handleSubmitComment}
          submitting={submittingComment}
          error={commentError}
        />
      </main>

      <Modal
        open={approveModalOpen}
        onClose={() => setApproveModalOpen(false)}
        title="Confirm Approval"
      >
        <form onSubmit={handleApproveModalSubmit} className="flex flex-col gap-4">
          <p className="font-body text-body-sm text-text-secondary">
            Enter your name to record official sign-off for{" "}
            <span className="font-title text-text-primary">{deliverable.title}</span>.
          </p>
          <Input
            id="approver-name"
            label="Your Name"
            type="text"
            placeholder="Maya Lin"
            value={reviewerName}
            onChange={(e) => setReviewerName(e.target.value)}
            required
            autoFocus
          />
          <div className="flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setApproveModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="approved" disabled={approving}>
              {approving ? "Approving..." : "Approve Deliverable"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
