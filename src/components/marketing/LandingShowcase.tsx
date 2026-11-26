"use client";

import Link from "next/link";
import { useState } from "react";

export function LandingShowcase() {
  const [hoveredPin, setHoveredPin] = useState<string | null>(null);
  const [approved, setApproved] = useState(false);

  return (
    <div className="max-w-5xl mx-auto mt-12 bg-surface border border-outline rounded-lg overflow-hidden stage-shadow">
      {/* Mockup Top Bar */}
      <div className="h-14 px-5 bg-surface border-b border-outline flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <span className="font-title text-title-sm text-text-primary truncate">
            Brand_Identity_Final.png
          </span>
          <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-subtle text-text-secondary border border-outline shrink-0 font-mono text-mono-sm">
            v2
          </span>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {!approved ? (
            <span className="hidden sm:inline-flex items-center gap-1.5 text-text-secondary">
              <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                lock
              </span>
              <span className="font-label text-label-sm">Approve to unlock download</span>
            </span>
          ) : (
            <button
              type="button"
              onClick={() => setApproved(false)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-surface border border-outline hover:bg-subtle rounded-full text-text-primary transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                download
              </span>
              <span className="font-label text-label-md">Download</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setApproved((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-status-approved text-on-primary hover:opacity-90 rounded-full transition-opacity duration-state-change"
          >
            <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
              check_circle
            </span>
            <span className="font-label text-label-md">
              {approved ? "Approved" : "Approve Deliverable"}
            </span>
          </button>
        </div>
      </div>

      {/* Mockup Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Media Stage */}
        <div className="lg:col-span-8 bg-canvas p-8 flex items-center justify-center relative min-h-[380px]">
          <div className="relative max-w-md w-full bg-surface rounded-sm overflow-hidden stage-shadow cursor-crosshair">
            <img
              src="/demo-poster.svg"
              alt="Brand_Identity_Final.png deliverable preview"
              className="w-full h-auto block object-cover"
            />
            <button
              type="button"
              aria-label="Highlight feedback pin 1"
              onMouseEnter={() => setHoveredPin("1")}
              onMouseLeave={() => setHoveredPin(null)}
              style={{ left: "28%", top: "34%" }}
              className="absolute -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-pin-active text-on-pin-active ring-2 ring-surface flex items-center justify-center transition-transform duration-state-change hover:scale-110"
            >
              <span className="font-label text-label-sm">1</span>
            </button>
            <button
              type="button"
              aria-label="Highlight feedback pin 2"
              onMouseEnter={() => setHoveredPin("2")}
              onMouseLeave={() => setHoveredPin(null)}
              style={{ left: "68%", top: "62%" }}
              className="absolute -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-pin-active text-on-pin-active ring-2 ring-surface flex items-center justify-center transition-transform duration-state-change hover:scale-110"
            >
              <span className="font-label text-label-sm">2</span>
            </button>
          </div>
        </div>

        {/* Feedback Sidebar */}
        <aside className="lg:col-span-4 bg-surface border-t lg:border-t-0 lg:border-l border-outline p-5 flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="font-title text-title-sm text-text-primary">Feedback (2)</span>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full ${
                  approved
                    ? "bg-status-approved-bg text-status-approved"
                    : "bg-status-pending-bg text-status-pending"
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    approved ? "bg-status-approved" : "bg-status-pending"
                  }`}
                  aria-hidden="true"
                />
                <span className="font-label text-label-sm">
                  {approved ? "Approved" : "Pending Review"}
                </span>
              </span>
            </div>

            {approved && (
              <div className="flex px-3 py-2 rounded-lg bg-status-approved-bg text-status-approved items-center gap-2">
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  verified
                </span>
                <span className="font-label text-label-sm">Approved by Alex • Nov 25</span>
              </div>
            )}

            <article
              className={`rounded-lg p-3.5 flex flex-col gap-1.5 border transition-colors duration-state-change ${
                hoveredPin === "1"
                  ? "border-pin-active bg-subtle"
                  : "border-outline bg-surface"
              }`}
            >
              <header className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-pin-active text-on-pin-active font-label text-label-sm">
                    1
                  </span>
                  <span className="font-title text-title-sm text-text-primary">Alex</span>
                </div>
                <span className="font-mono text-mono-sm text-text-secondary">10:14</span>
              </header>
              <p className="font-body text-body-sm text-text-secondary">
                Grid alignment on the upper block feels super crisp now.
              </p>
            </article>

            <article
              className={`rounded-lg p-3.5 flex flex-col gap-1.5 border transition-colors duration-state-change ${
                hoveredPin === "2"
                  ? "border-pin-active bg-subtle"
                  : "border-outline bg-surface"
              }`}
            >
              <header className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-pin-active text-on-pin-active font-label text-label-sm">
                    2
                  </span>
                  <span className="font-title text-title-sm text-text-primary">Alex</span>
                </div>
                <span className="font-mono text-mono-sm text-text-secondary">10:19</span>
              </header>
              <p className="font-body text-body-sm text-text-secondary text-balance">
                Ready for final export as soon as we sign off.
              </p>
            </article>
          </div>

          <div className="pt-3 border-t border-outline flex items-center gap-2">
            <input
              type="text"
              placeholder="Add a note..."
              aria-label="Preview comment input"
              className="flex-1 px-3.5 py-1.5 bg-subtle border border-outline rounded-full font-body text-body-sm text-text-primary placeholder:text-text-muted focus:bg-surface focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            />
            <Link
              href="/signup"
              className="px-3.5 py-1.5 bg-primary text-on-primary hover:bg-primary-hover rounded-full font-label text-label-sm transition-colors duration-state-change shrink-0"
            >
              Post
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
