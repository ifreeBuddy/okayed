import Link from "next/link";
import { ComparisonSection } from "@/components/marketing/ComparisonSection";
import { LandingShowcase } from "@/components/marketing/LandingShowcase";
import { BrandLogo } from "@/components/ui/BrandLogo";

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Nav (64px) */}
      <header className="h-16 sticky top-0 z-30 bg-canvas/85 backdrop-blur-sm">
        <div className="max-w-[1040px] mx-auto h-full px-6 flex items-center justify-between gap-4">
          <BrandLogo href="/" />

          <nav
            aria-label="Primary navigation"
            className="hidden md:inline-flex items-center p-1 bg-subtle border border-outline rounded-full gap-1"
          >
            <Link
              href="/"
              aria-current="page"
              className="px-4 py-1.5 rounded-full bg-surface text-text-primary border border-outline font-label text-label-md transition-colors duration-state-change"
            >
              Home
            </Link>
            <Link
              href="/dashboard"
              className="px-4 py-1.5 rounded-full text-text-secondary hover:text-text-primary font-label text-label-md transition-colors duration-state-change"
            >
              Dashboard
            </Link>
            <Link
              href="/login"
              className="px-4 py-1.5 rounded-full text-text-secondary hover:text-text-primary font-label text-label-md transition-colors duration-state-change"
            >
              Sign In
            </Link>
            <Link
              href="/signup"
              className="px-4 py-1.5 rounded-full bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pin-active"
            >
              Sign Up
            </Link>
          </nav>

          <div className="flex md:hidden items-center gap-2">
            <Link
              href="/login"
              className="px-3.5 py-1.5 rounded-full text-text-secondary hover:text-text-primary font-label text-label-sm"
            >
              Sign In
            </Link>
            <Link
              href="/signup"
              className="px-3.5 py-1.5 rounded-full bg-primary text-on-primary font-label text-label-sm"
            >
              Sign Up
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* SECTION 1 — HERO & LIVE PRODUCT PREVIEW */}
        <section className="pt-14 pb-20 px-6">
          <div className="max-w-[700px] mx-auto text-center flex flex-col items-center gap-5">
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-surface border border-outline text-text-secondary">
              <span className="w-1.5 h-1.5 rounded-full bg-status-approved" aria-hidden="true" />
              <span className="font-label text-label-sm">
                Client sign-off without the login wall
              </span>
            </span>

            <h1 className="font-display text-display-lg-mobile md:text-display-lg text-text-primary text-balance">
              Send one link. Get your work approved.
            </h1>

            <p className="font-body text-body-md text-text-secondary text-pretty max-w-xl">
              Stop chasing client sign-off across scattered emails and chat threads. Upload your
              deliverable, share a magic link, and let clients leave pinned feedback or click
              Approve—no account required.
            </p>

            <div className="pt-2 flex flex-col items-center gap-3">
              <Link
                href="/signup"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-primary text-on-primary hover:bg-primary-hover rounded-full transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pin-active"
              >
                <span className="font-label text-label-md">Create a Free Review Link</span>
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  arrow_forward
                </span>
              </Link>
            </div>
          </div>

          <LandingShowcase />
        </section>

        {/* SECTION 2 — PROBLEM VS. SOLUTION COMPARISON */}
        <ComparisonSection />

        {/* SECTION 3 — HOW IT WORKS (3-STEP WORKFLOW) */}
        <section className="py-20 px-6 border-t border-outline bg-canvas">
          <div className="max-w-[1040px] mx-auto">
            <div className="text-center max-w-xl mx-auto mb-12 flex flex-col gap-2">
              <span className="font-mono text-mono-sm text-text-secondary tracking-wider">
                WORKFLOW
              </span>
              <h2 className="font-headline text-headline-lg text-text-primary text-balance">
                From upload to sign-off in three steps
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
              <article className="bg-surface border border-outline rounded-lg p-6 flex flex-col justify-between gap-5 h-full">
                <div className="bg-canvas border border-dashed border-outline rounded-lg p-4 flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2 bg-surface border border-outline rounded-lg px-3 py-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="material-symbols-outlined text-[16px] text-text-secondary"
                        aria-hidden="true"
                      >
                        image
                      </span>
                      <span className="font-mono text-mono-sm text-text-primary truncate">
                        hero-mockup.png
                      </span>
                    </div>
                    <span
                      className="material-symbols-outlined text-[16px] text-status-approved"
                      aria-hidden="true"
                    >
                      check_circle
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 px-1">
                    <span className="font-label text-label-sm text-text-secondary truncate">
                      Lock download until approved
                    </span>
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-status-approved-bg text-status-approved font-mono text-mono-sm shrink-0">
                      ON
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <h3 className="font-title text-title-md text-text-primary">
                    01 / Upload your deliverable
                  </h3>
                  <p className="font-body text-body-md text-text-secondary text-pretty">
                    Drag and drop images, PDFs, or review clips and choose whether to lock final
                    downloads.
                  </p>
                </div>
              </article>

              <article className="bg-surface border border-outline rounded-lg p-6 flex flex-col justify-between gap-5 h-full">
                <div className="bg-canvas border border-outline rounded-lg p-4 flex flex-col justify-center gap-3 min-h-[104px]">
                  <div className="flex items-center justify-between gap-2 bg-surface border border-outline rounded-full pl-3 pr-1.5 py-1.5">
                    <span className="font-mono text-mono-sm text-text-secondary truncate">
                      okayed.app/r/9f3c2a...
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-primary text-on-primary font-label text-label-sm shrink-0">
                      <span>Copied</span>
                      <span className="material-symbols-outlined text-[13px]" aria-hidden="true">
                        check
                      </span>
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <h3 className="font-title text-title-md text-text-primary">
                    02 / Share one magic link
                  </h3>
                  <p className="font-body text-body-md text-text-secondary text-pretty">
                    Paste a single link into your client&apos;s email or chat. No passwords or guest
                    invites.
                  </p>
                </div>
              </article>

              <article className="bg-surface border border-outline rounded-lg p-6 flex flex-col justify-between gap-5 h-full">
                <div className="bg-canvas border border-outline rounded-lg p-4 flex flex-col justify-center gap-2.5 min-h-[104px]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-status-pending-bg text-status-pending font-label text-label-sm">
                      <span
                        className="w-1.5 h-1.5 rounded-full bg-status-pending"
                        aria-hidden="true"
                      />
                      <span>Pending Review</span>
                    </span>
                    <span
                      className="material-symbols-outlined text-[16px] text-text-secondary"
                      aria-hidden="true"
                    >
                      arrow_forward
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-status-approved-bg text-status-approved font-label text-label-sm">
                      <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                        verified
                      </span>
                      <span>Approved by Alex</span>
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <h3 className="font-title text-title-md text-text-primary">
                    03 / Collect pins &amp; sign-off
                  </h3>
                  <p className="font-body text-body-md text-text-secondary text-pretty">
                    Clients drop numbered pins for edits or click Approve to unlock the final file.
                  </p>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* SECTION 4 — CORE FEATURES BENTO GRID */}
        <section className="py-20 px-6 border-t border-outline bg-surface">
          <div className="max-w-[1040px] mx-auto">
            <div className="text-center max-w-xl mx-auto mb-12 flex flex-col gap-2">
              <span className="font-mono text-mono-sm text-text-secondary tracking-wider">
                BUILT FOR CLARITY
              </span>
              <h2 className="font-headline text-headline-lg text-text-primary text-balance">
                Everything you need for sign-off. Nothing you don&apos;t.
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
              <article className="bg-surface border border-outline rounded-lg p-6 flex flex-col justify-between gap-5 h-full">
                <div className="bg-canvas border border-outline rounded-lg p-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-pin-active text-on-pin-active inline-flex items-center justify-center font-label text-label-sm">
                      1
                    </span>
                    <span className="w-6 h-6 rounded-full bg-pin-active text-on-pin-active inline-flex items-center justify-center font-label text-label-sm">
                      2
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface border border-outline font-mono text-mono-sm text-text-primary">
                    <span
                      className="material-symbols-outlined text-[14px] text-pin-active"
                      aria-hidden="true"
                    >
                      schedule
                    </span>
                    <span>01:14</span>
                  </span>
                </div>
                <div className="flex flex-col gap-2">
                  <h3 className="font-title text-title-md text-text-primary">
                    Pinpoint &amp; Timestamped Notes
                  </h3>
                  <p className="font-body text-body-md text-text-secondary text-pretty">
                    Replace vague revision emails with exact coordinates on images and PDFs, and
                    precise timestamps on videos.
                  </p>
                </div>
              </article>

              <article className="bg-surface border border-outline rounded-lg p-6 flex flex-col justify-between gap-5 h-full">
                <div className="bg-canvas border border-outline rounded-lg p-3 flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-surface border border-outline">
                    <span className="font-mono text-mono-sm text-text-secondary">
                      v1 — Changes Requested
                    </span>
                    <span className="w-2 h-2 rounded-full bg-status-changes" aria-hidden="true" />
                  </div>
                  <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-surface border border-status-approved">
                    <span className="font-mono text-mono-sm text-text-primary">
                      v2 — Current • Approved
                    </span>
                    <span className="w-2 h-2 rounded-full bg-status-approved" aria-hidden="true" />
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  <h3 className="font-title text-title-md text-text-primary">
                    Version History on One URL
                  </h3>
                  <p className="font-body text-body-md text-text-secondary text-pretty">
                    Upload v2 or v3 right on top of the deliverable without ever changing or
                    resending the client&apos;s magic link.
                  </p>
                </div>
              </article>

              <article className="bg-surface border border-outline rounded-lg p-6 flex flex-col justify-between gap-5 h-full">
                <div className="bg-canvas border border-outline rounded-lg p-4 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface border border-outline text-text-secondary font-label text-label-sm">
                    <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                      lock
                    </span>
                    <span>Locked</span>
                  </span>
                  <span
                    className="material-symbols-outlined text-[16px] text-text-secondary"
                    aria-hidden="true"
                  >
                    arrow_forward
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-status-approved text-on-primary font-label text-label-sm">
                    <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                      download
                    </span>
                    <span>Download</span>
                  </span>
                </div>
                <div className="flex flex-col gap-2">
                  <h3 className="font-title text-title-md text-text-primary">
                    Approval-Gated Downloads
                  </h3>
                  <p className="font-body text-body-md text-text-secondary text-pretty">
                    Share full-quality previews safely while keeping downloadable source files
                    locked until official client approval.
                  </p>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* SECTION 5 — CREATOR USE CASES & FINAL CTA */}
        <section className="py-20 px-6 border-t border-outline bg-canvas">
          <div className="max-w-[1040px] mx-auto flex flex-col gap-16">
            <div className="flex flex-col gap-6">
              <h2 className="font-headline text-headline-md text-text-primary text-center">
                Built for independent creators
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
                <article className="bg-surface border border-outline rounded-lg p-5 flex flex-col gap-2 h-full">
                  <span
                    className="material-symbols-outlined text-[20px] text-text-primary"
                    aria-hidden="true"
                  >
                    palette
                  </span>
                  <h3 className="font-title text-title-sm text-text-primary">
                    UI &amp; Brand Designers
                  </h3>
                  <p className="font-body text-body-sm text-text-secondary">
                    Mockups, logos, brand guides
                  </p>
                </article>

                <article className="bg-surface border border-outline rounded-lg p-5 flex flex-col gap-2 h-full">
                  <span
                    className="material-symbols-outlined text-[20px] text-text-primary"
                    aria-hidden="true"
                  >
                    movie
                  </span>
                  <h3 className="font-title text-title-sm text-text-primary">Video Editors</h3>
                  <p className="font-body text-body-sm text-text-secondary">
                    Rough cuts, reels, motion graphics
                  </p>
                </article>

                <article className="bg-surface border border-outline rounded-lg p-5 flex flex-col gap-2 h-full">
                  <span
                    className="material-symbols-outlined text-[20px] text-text-primary"
                    aria-hidden="true"
                  >
                    code
                  </span>
                  <h3 className="font-title text-title-sm text-text-primary">Web Developers</h3>
                  <p className="font-body text-body-sm text-text-secondary text-balance">
                    Staging builds, architecture specs
                  </p>
                </article>

                <article className="bg-surface border border-outline rounded-lg p-5 flex flex-col gap-2 h-full">
                  <span
                    className="material-symbols-outlined text-[20px] text-text-primary"
                    aria-hidden="true"
                  >
                    description
                  </span>
                  <h3 className="font-title text-title-sm text-text-primary">
                    Writers &amp; Consultants
                  </h3>
                  <p className="font-body text-body-sm text-text-secondary">
                    Pitch decks, proposals, PDFs
                  </p>
                </article>
              </div>
            </div>

            <div className="bg-surface border border-outline rounded-lg p-12 text-center flex flex-col items-center gap-4">
              <h2 className="font-headline text-headline-lg text-text-primary text-balance">
                Ready to get your next deliverable Okayed?
              </h2>
              <p className="font-body text-body-md text-text-secondary max-w-md">
                Create your first review link in under 30 seconds. Completely free.
              </p>
              <div className="pt-2">
                <Link
                  href="/signup"
                  className="inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-primary text-on-primary hover:bg-primary-hover rounded-full transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pin-active"
                >
                  <span className="font-label text-label-md">Start Free Now</span>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Minimal Footer */}
      <footer className="bg-surface border-t border-outline py-6 px-6">
        <div className="max-w-[1040px] mx-auto flex flex-wrap items-center justify-between gap-4">
          <span className="font-title text-title-sm text-text-primary">Okayed</span>
          <div className="flex items-center gap-6">
            <Link
              href="/login"
              className="font-label text-label-sm text-text-secondary hover:text-text-primary"
            >
              Sign In
            </Link>
            <Link
              href="/signup"
              className="font-label text-label-sm text-text-secondary hover:text-text-primary"
            >
              Create Account
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
