"use client";

import { useState } from "react";

interface FaqItem {
  question: string;
  answer: string;
}

const FAQS: FaqItem[] = [
  {
    question: "Do my clients need to create an account or verify an email?",
    answer:
      "Never. Clients simply open your magic review link, type their display name once, drop pinned or timestamped feedback, and click Approve. Zero passwords or email sign-ups required.",
  },
  {
    question: "How do approval-locked downloads protect my work?",
    answer:
      "When you enable “Lock final download until approved” during upload, clients can inspect the full preview and leave feedback right away, while the source download URL remains locked until they officially click Approve.",
  },
  {
    question: "Can I upload v2 or v3 without sending a new link?",
    answer:
      "Yes. Upload new versions directly onto any deliverable from your dashboard. The same magic link stays active, and clients can switch between versions inside the Review Studio.",
  },
  {
    question: "How does feedback work on multi-page PDFs and videos?",
    answer:
      "Multi-page PDFs render onto scrollable canvases with page-locked pins that stay anchored to the exact spot you clicked. For videos, pausing or clicking Pin Current Time attaches notes to the exact second.",
  },
  {
    question: "What is included in Free vs. Pro?",
    answer:
      "You can start free with up to 5 deliverables and 20 MB per upload—including zero-login magic links, live updates, and approval-gated downloads. Upgrade to Pro anytime for unlimited deliverables and unlimited file sizes.",
  },
];

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="py-20 px-6 bg-canvas scroll-mt-16">
      <div className="max-w-3xl mx-auto">
        <div className="text-center max-w-xl mx-auto mb-10 flex flex-col gap-2">
          <span className="font-mono text-mono-sm text-text-secondary tracking-wider">
            FAQ
          </span>
          <h2 className="font-headline text-headline-lg text-text-primary text-balance">
            Common questions, answered.
          </h2>
        </div>

        <div className="flex flex-col gap-3">
          {FAQS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={item.question}
                className="bg-surface border border-outline rounded-lg overflow-hidden transition-colors duration-state-change"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pin-active"
                >
                  <span className="font-title text-title-sm text-text-primary">
                    {item.question}
                  </span>
                  <span
                    className="font-mono text-title-md text-text-secondary shrink-0 w-5 text-center"
                    aria-hidden="true"
                  >
                    {isOpen ? "−" : "+"}
                  </span>
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 pt-0">
                    <p className="font-body text-body-md text-text-secondary text-pretty">
                      {item.answer}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
