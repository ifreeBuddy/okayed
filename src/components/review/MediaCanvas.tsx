"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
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
  const [pdfPinMode, setPdfPinMode] = useState(false);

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
    if (isVideo) return;
    if (isPdf && !pdfPinMode) return;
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
      {isPdf && (
        <div className="mb-3 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPdfPinMode((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border font-label text-label-sm transition-colors duration-state-change ${
              pdfPinMode
                ? "bg-pin-active text-on-pin-active border-pin-active"
                : "bg-surface text-text-primary border-outline hover:bg-subtle"
            }`}
          >
            <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
              add_location_alt
            </span>
            <span>{pdfPinMode ? "Pin Mode Active (Click PDF)" : "Enable Pin Mode"}</span>
          </button>
        </div>
      )}

      <div
        ref={stageRef}
        onClick={handleStageClick}
        title={
          isVideo
            ? "Pause or click Add Timestamp Note to attach feedback"
            : "Click anywhere on the deliverable to drop a feedback pin"
        }
        className={`relative max-w-5xl w-full bg-surface border border-outline rounded-lg overflow-hidden stage-shadow select-none ${
          isVideo ? "" : "cursor-crosshair"
        }`}
      >
        {isVideo ? (
          <div className="flex flex-col">
            <video
              ref={videoRef}
              src={version.previewUrl}
              controls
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
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary text-on-primary hover:bg-primary-hover font-label text-label-sm transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                  schedule
                </span>
                <span>Pin Current Time</span>
              </button>
            </div>
          </div>
        ) : isPdf ? (
          <div className="relative w-full h-[75vh] min-h-[600px]">
            <iframe
              src={version.previewUrl}
              title={title}
              className={`w-full h-full border-0 ${pdfPinMode ? "pointer-events-none" : ""}`}
            />
            {pdfPinMode && <div className="absolute inset-0 bg-transparent" />}
          </div>
        ) : (
          <img
            src={version.previewUrl}
            alt={title}
            className="w-full h-auto block object-cover pointer-events-none"
          />
        )}

        {!isVideo &&
          pinnedComments.map((comment) => {
            const index = comments.findIndex((c) => c.id === comment.id) + 1;
            return (
              <PinMarker
                key={comment.id}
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
