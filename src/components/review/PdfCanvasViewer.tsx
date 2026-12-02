"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { PinMarker } from "@/components/review/PinMarker";
import type { CommentRecord } from "@/types";

interface PdfCanvasViewerProps {
  url: string;
  title: string;
  comments: CommentRecord[];
  activeCommentId: string | null;
  onSelectComment: (commentId: string) => void;
  onRequestNewPin: (coords: { xPos: number; yPos: number }) => void;
}

export function PdfCanvasViewer({
  url,
  title,
  comments,
  activeCommentId,
  onSelectComment,
  onRequestNewPin,
}: PdfCanvasViewerProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const pagesStageRef = useRef<HTMLDivElement>(null);
  const pagesWrapperRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);
  const [pageCount, setPageCount] = useState(0);
  const [fallbackIframe, setFallbackIframe] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function renderPdf() {
      setLoading(true);
      setFallbackIframe(false);

      try {
        const pdfjs = await import("pdfjs-dist");
        pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

        const loadingTask = pdfjs.getDocument({ url, withCredentials: false });
        const pdf = await loadingTask.promise;
        if (cancelled) return;

        setPageCount(pdf.numPages);
        const wrapper = pagesWrapperRef.current;
        if (!wrapper) return;
        wrapper.innerHTML = "";

        const containerWidth = wrapper.clientWidth || 920;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);

        for (let pageNum = 1; pageNum <= pdf.numPages; pageNum += 1) {
          if (cancelled) return;
          const page = await pdf.getPage(pageNum);
          const unscaledViewport = page.getViewport({ scale: 1 });
          const cssScale = containerWidth / unscaledViewport.width;
          const renderViewport = page.getViewport({ scale: cssScale * dpr });

          const canvas = document.createElement("canvas");
          canvas.width = Math.floor(renderViewport.width);
          canvas.height = Math.floor(renderViewport.height);
          canvas.style.width = "100%";
          canvas.style.height = "auto";
          canvas.className = "block bg-surface";

          const context = canvas.getContext("2d");
          if (context) {
            await page.render({
              canvasContext: context,
              viewport: renderViewport,
              canvas,
            }).promise;
          }

          if (!cancelled) {
            wrapper.appendChild(canvas);
          }
        }
      } catch {
        if (!cancelled) {
          setFallbackIframe(true);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void renderPdf();
    return () => {
      cancelled = true;
    };
  }, [url]);

  // Smoothly scroll the selected pin into view inside the PDF scroll container
  useEffect(() => {
    if (!activeCommentId || !pagesStageRef.current) return;
    const pinEl = pagesStageRef.current.querySelector(
      `[data-pin-id="${activeCommentId}"]`
    );
    if (pinEl) {
      pinEl.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [activeCommentId]);

  function handleStageClick(event: MouseEvent<HTMLDivElement>) {
    if (!pagesStageRef.current) return;
    const rect = pagesStageRef.current.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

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

  if (fallbackIframe) {
    return (
      <div className="w-full h-[75vh] min-h-[600px]">
        <iframe src={url} title={title} className="w-full h-full border-0" />
      </div>
    );
  }

  return (
    <div className="relative w-full flex flex-col">
      {pageCount > 0 && (
        <div className="px-4 py-2 bg-canvas border-b border-outline flex items-center justify-between text-text-secondary font-label text-label-sm">
          <span>
            {pageCount} {pageCount === 1 ? "page" : "pages"} • Click anywhere on a page to pin feedback
          </span>
        </div>
      )}

      <div
        ref={scrollContainerRef}
        className="w-full max-h-[76vh] min-h-[540px] overflow-y-auto bg-subtle"
      >
        {loading && (
          <div className="w-full h-[540px] flex items-center justify-center font-label text-label-md text-text-secondary">
            Rendering PDF...
          </div>
        )}

        {/* Pins are positioned relative to the full stacked PDF pages so they scroll with the document */}
        <div
          ref={pagesStageRef}
          onClick={handleStageClick}
          className="relative w-full cursor-crosshair select-none"
        >
          <div ref={pagesWrapperRef} className="flex flex-col gap-2" />

          {!loading &&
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
    </div>
  );
}
