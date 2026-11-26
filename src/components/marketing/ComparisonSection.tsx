"use client";

import { useState } from "react";

type CompareMode = "both" | "before" | "after";

const COMPARISON_PAIRS = [
  {
    id: "1",
    beforeTitle: '"Please create an account to comment"',
    beforeBody: "Clients bounce the second they hit a password or sign-up wall.",
    afterTitle: "Open. Type name. Review.",
    afterBody: "One magic link works instantly on any device—zero logins required.",
  },
  {
    id: "2",
    beforeTitle: '"Wait, which chat thread was that?"',
    beforeBody: "Edits get buried across email, WhatsApp, and DMs with zero context.",
    afterTitle: "Every note pinned to the pixel",
    afterBody: "Numbered pins on images and PDFs, plus exact timestamps on video.",
  },
  {
    id: "3",
    beforeTitle: '"Is v3_final_FINAL.png the latest?"',
    beforeBody: "No proof of who approved what, or which file is safe to ship.",
    afterTitle: "Locked until they click Approve",
    afterBody: "Source downloads stay gated until official client sign-off is logged.",
  },
] as const;

export function ComparisonSection() {
  const [mode, setMode] = useState<CompareMode>("both");
  const [activePair, setActivePair] = useState<string | null>(null);

  const modes: { id: CompareMode; label: string }[] = [
    { id: "both", label: "Side by Side" },
    { id: "before", label: "Without Okayed" },
    { id: "after", label: "With Okayed" },
  ];

  return (
    <section id="problem-section" className="py-20 px-6 border-t border-outline bg-surface">
      <div className="max-w-[1040px] mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-10 flex flex-col items-center gap-3">
          <span className="font-mono text-mono-sm text-text-secondary tracking-wider">
            THE FEEDBACK TAX
          </span>
          <h2 className="font-headline text-headline-lg text-text-primary text-balance">
            Your work is ready. The approval loop isn&apos;t.
          </h2>
          <p className="font-body text-body-md text-text-secondary text-pretty max-w-xl">
            Click any friction point below to see how one magic link eliminates the back-and-forth.
          </p>

          <div
            role="tablist"
            aria-label="Comparison view mode"
            className="mt-2 inline-flex items-center p-1 bg-subtle border border-outline rounded-full gap-1"
          >
            {modes.map((item) => {
              const selected = mode === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setMode(item.id)}
                  className={`px-4 py-1.5 rounded-full font-label text-label-sm transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pin-active ${
                    selected
                      ? "bg-surface text-text-primary border border-outline"
                      : "text-text-secondary hover:text-text-primary border border-transparent"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
          {/* Left Card: Without Okayed */}
          <article
            className={`bg-canvas border border-outline rounded-lg p-6 flex flex-col justify-between gap-5 h-full transition-opacity duration-state-change ${
              mode === "after" ? "opacity-40" : ""
            }`}
          >
            <div className="flex flex-col gap-5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="w-2 h-2 rounded-full bg-status-changes" aria-hidden="true" />
                  <h3 className="font-title text-title-md text-text-primary">Without Okayed</h3>
                </div>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-status-changes-bg text-status-changes font-label text-label-sm">
                  3 Bottlenecks
                </span>
              </div>

              <div className="flex flex-col gap-2.5">
                {COMPARISON_PAIRS.map((pair) => {
                  const isActive = activePair === pair.id;
                  const dimmed = activePair !== null && !isActive;
                  return (
                    <button
                      key={pair.id}
                      type="button"
                      onClick={() => setActivePair(isActive ? null : pair.id)}
                      className={`w-full text-left p-3.5 rounded-lg bg-surface border transition-colors duration-state-change flex items-start gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pin-active ${
                        isActive
                          ? "border-status-changes ring-1 ring-pin-active"
                          : "border-outline hover:border-status-changes"
                      } ${dimmed ? "opacity-55" : ""}`}
                    >
                      <span className="w-5 h-5 rounded-full bg-status-changes-bg text-status-changes inline-flex items-center justify-center shrink-0 mt-0.5">
                        <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                          close
                        </span>
                      </span>
                      <div className="flex flex-col gap-0.5">
                        <span className="font-title text-title-sm text-text-primary">
                          {pair.beforeTitle}
                        </span>
                        <span className="font-body text-body-sm text-text-secondary">
                          {pair.beforeBody}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-3 border-t border-outline flex items-center justify-between gap-2">
              <span className="font-mono text-mono-sm text-text-secondary">AVG. SIGN-OFF</span>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-status-changes-bg text-status-changes font-mono text-mono-sm">
                4–6 days of chasing
              </span>
            </div>
          </article>

          {/* Right Card: With Okayed */}
          <article
            className={`bg-surface border border-primary rounded-lg p-6 flex flex-col justify-between gap-5 h-full transition-opacity duration-state-change ${
              mode === "before" ? "opacity-40" : ""
            }`}
          >
            <div className="flex flex-col gap-5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="w-2 h-2 rounded-full bg-status-approved" aria-hidden="true" />
                  <h3 className="font-title text-title-md text-text-primary">With Okayed</h3>
                </div>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-status-approved-bg text-status-approved font-label text-label-sm">
                  One Link, Clear Sign-Off
                </span>
              </div>

              <div className="flex flex-col gap-2.5">
                {COMPARISON_PAIRS.map((pair) => {
                  const isActive = activePair === pair.id;
                  const dimmed = activePair !== null && !isActive;
                  return (
                    <button
                      key={pair.id}
                      type="button"
                      onClick={() => setActivePair(isActive ? null : pair.id)}
                      className={`w-full text-left p-3.5 rounded-lg bg-canvas border transition-colors duration-state-change flex items-start gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pin-active ${
                        isActive
                          ? "border-status-approved ring-1 ring-pin-active"
                          : "border-outline hover:border-status-approved"
                      } ${dimmed ? "opacity-55" : ""}`}
                    >
                      <span className="w-5 h-5 rounded-full bg-status-approved-bg text-status-approved inline-flex items-center justify-center shrink-0 mt-0.5">
                        <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                          check
                        </span>
                      </span>
                      <div className="flex flex-col gap-0.5">
                        <span className="font-title text-title-sm text-text-primary">
                          {pair.afterTitle}
                        </span>
                        <span className="font-body text-body-sm text-text-secondary">
                          {pair.afterBody}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-3 border-t border-outline flex items-center justify-between gap-2">
              <span className="font-mono text-mono-sm text-text-secondary">AVG. SIGN-OFF</span>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-status-approved-bg text-status-approved font-mono text-mono-sm">
                Under 15 minutes
              </span>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
