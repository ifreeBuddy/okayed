"use client";

import { useState } from "react";

type ActiveScreen = "review" | "dashboard";

export function LandingShowcase() {
  const [active, setActive] = useState<ActiveScreen>("review");

  const isReviewTop = active === "review";

  return (
    <div className="max-w-[1040px] mx-auto mt-12 flex flex-col gap-5">
      <div className="grid w-full items-start">
        {/* Client Review Studio Layer */}
        <div
          role="button"
          tabIndex={0}
          aria-pressed={isReviewTop}
          aria-label="Bring Client Review Studio preview to front"
          onClick={() => setActive("review")}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setActive("review");
            }
          }}
          className={`[grid-area:1/1] justify-self-start w-[88%] sm:w-[80%] bg-surface border rounded-lg overflow-hidden transition-all duration-300 ease-out cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pin-active ${isReviewTop
              ? "z-20 opacity-100 scale-100 border-primary/30"
              : "z-10 opacity-75 hover:opacity-95 scale-[0.98] border-outline"
            }`}
        >
          <div className="h-9 px-3.5 bg-canvas border-b border-outline flex items-center justify-between gap-3">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="w-2 h-2 rounded-full bg-outline" />
              <span className="w-2 h-2 rounded-full bg-outline" />
              <span className="w-2 h-2 rounded-full bg-outline" />
            </div>
            <span className="font-mono text-mono-sm text-text-secondary truncate">
              okayed.app/r/client-review-link
            </span>
          </div>
          <img
            src="/review.png"
            alt="Okayed Client Review Studio showing pinned feedback on a design deliverable"
            decoding="async"
            fetchPriority="high"
            className="w-full h-auto block object-cover"
          />
        </div>

        {/* Creator Dashboard Layer */}
        <div
          role="button"
          tabIndex={0}
          aria-pressed={!isReviewTop}
          aria-label="Bring Creator Dashboard preview to front"
          onClick={() => setActive("dashboard")}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setActive("dashboard");
            }
          }}
          className={`[grid-area:1/1] justify-self-end mt-8 sm:mt-14 w-[88%] sm:w-[80%] bg-surface border rounded-lg overflow-hidden transition-all duration-300 ease-out cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pin-active ${!isReviewTop
              ? "z-20 opacity-100 scale-100 border-primary/30"
              : "z-10 opacity-75 hover:opacity-95 scale-[0.98] border-outline"
            }`}
        >
          <div className="h-9 px-3.5 bg-canvas border-b border-outline flex items-center justify-between gap-3">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="w-2 h-2 rounded-full bg-outline" />
              <span className="w-2 h-2 rounded-full bg-outline" />
              <span className="w-2 h-2 rounded-full bg-outline" />
            </div>
            <span className="font-mono text-mono-sm text-text-secondary truncate">
              okayed.app/dashboard
            </span>
          </div>
          <img
            src="/dash.png"
            alt="Okayed Creator Dashboard listing deliverables, versions, notes, and live review statuses"
            decoding="async"
            fetchPriority="high"
            className="w-full h-auto block object-cover"
          />
        </div>
      </div>
    </div>
  );
}
