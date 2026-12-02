"use client";

import { Clock } from "lucide-react";
import { useEffect, useRef, type MouseEvent } from "react";
import { PdfCanvasViewer } from "@/components/review/PdfCanvasViewer";
import { PinMarker } from "@/components/review/PinMarker";
import { isPdfMime, isVideoMime } from "@/lib/utils";
import type { CommentRecord, VersionRecord } from "@/types";

interface MediaCanvasProps {
  version: VersionRecord;
  title: string;
  comments: CommentRecord[];
  activeCommentId: string | null;
  onSelectComment: (commentId: string) => void;
  onRequestNewPin: (coords: { xPos: number; yPos: number }) => void;
  onRequestVideoNote: (videoTimestamp: number) => void;
  seekTime: number | null;
}

export function MediaCanvas({
  version,
  title,
  comments,
  activeCommentId,
  onSelectComment,
  onRequestNewPin,
  onRequestVideoNote,
  seekTime,
}: MediaCanvasProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const isVideo = isVideoMime(version.fileType);
  const isPdf = isPdfMime(version.fileType);

  useEffect(() => {
    if (seekTime !== null && videoRef.current) {
      const diff = Math.abs(videoRef.current.currentTime - seekTime);
      if (diff > 0.5) {
        videoRef.current.currentTime = seekTime;
      }
    }
  }, [seekTime]);

  function handleStageClick(event: MouseEvent<HTMLDivElement>) {
    if (isVideo || isPdf) return;
    if (!stageRef.current) return;

    const rect = stageRef.current.getBoundingClientRect();
    const xPos = Number((((event.clientX - rect.left) / rect.width) * 100).toFixed(2));
    const yPos = Number((((event.clientY - rect.top) / rect.height) * 100).toFixed(2));
    onRequestNewPin({
      xPos: Math.min(100, Math.max(0, xPos)),
      yPos: Math.min(100, Math.max(0, yPos)),
    });
  }

  const pinnedComments = comments.filter(
    (c) => c.xPos !== null && c.yPos !== null
  );

  return (
    <div className="w-full flex flex-col items-center">
      <div
        ref={stageRef}
        onClick={handleStageClick}
        title={
          isVideo
            ? "Pause or click Pin Current Time to attach feedback"
            : isPdf
              ? "Click anywhere on a PDF page to drop a feedback pin"
              : "Click anywhere on the deliverable to drop a feedback pin"
        }
        className={`relative max-w-5xl w-full bg-surface border border-outline rounded-lg overflow-hidden stage-shadow select-none ${
          isVideo || isPdf ? "" : "cursor-crosshair"
        }`}
      >
        {isVideo ? (
          <div className="flex flex-col">
            <video
              ref={videoRef}
              src={version.previewUrl}
              controls
              preload="metadata"
              onPause={() => {
                if (videoRef.current) {
                  onRequestVideoNote(Number(videoRef.current.currentTime.toFixed(1)));
                }
              }}
              className="w-full max-h-[75vh] bg-primary block"
            />
            <div className="px-4 py-2.5 bg-canvas border-t border-outline flex items-center justify-between gap-3">
              <span className="font-body text-body-sm text-text-secondary">
                Pause video or click to attach a timestamped note
              </span>
              <button
                type="button"
                onClick={() => {
                  const ts = videoRef.current
                    ? Number(videoRef.current.currentTime.toFixed(1))
                    : 0;
                  onRequestVideoNote(ts);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary text-on-primary hover:bg-primary-hover font-label text-label-sm transition-colors duration-state-change cursor-pointer"
              >
                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Pin Current Time</span>
              </button>
            </div>
          </div>
        ) : isPdf ? (
          <PdfCanvasViewer
            url={version.previewUrl}
            title={title}
            comments={comments}
            activeCommentId={activeCommentId}
            onSelectComment={onSelectComment}
            onRequestNewPin={onRequestNewPin}
          />
        ) : (
          <img
            src={version.previewUrl}
            alt={title}
            decoding="async"
            fetchPriority="high"
            className="w-full h-auto block object-cover pointer-events-none"
          />
        )}

        {!isVideo &&
          !isPdf &&
          pinnedComments.map((comment) => {
            const index = comments.findIndex((c) => c.id === comment.id) + 1;
            return (
              <PinMarker
                key={comment.id}
                pinId={comment.id}
                index={index}
                xPos={comment.xPos!}
                yPos={comment.yPos!}
                active={activeCommentId === comment.id}
                onSelect={() => onSelectComment(comment.id)}
              />
            );
          })}
      </div>
    </div>
  );
}
