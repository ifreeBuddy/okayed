interface ComparisonRow {
  criteria: string;
  okayed: string;
  frameIo: string;
  filestage: string;
}

const ROWS: ComparisonRow[] = [
  {
    criteria: "Starting Price",
    okayed: "Free ($0/mo)",
    frameIo: "$15/member/mo (Pro)",
    filestage: "€199/mo (Starter, 10 seats)",
  },
  {
    criteria: "Free Plan Limits",
    okayed: "Unlimited deliverables",
    frameIo: "Capped at 2 projects (2 GB)",
    filestage: "Capped at 1 active project & 5 files/mo",
  },
  {
    criteria: "Primary Audience",
    okayed: "Solo freelancers & creators",
    frameIo: "Video & post-production teams",
    filestage: "Agencies & marketing teams",
  },
  {
    criteria: "Client Friction",
    okayed: "Type name only—no email or signup",
    frameIo: "Requires name & email before commenting",
    filestage: "Requires email verification",
  },
  {
    criteria: "Supported Files",
    okayed: "Images, PDFs & review videos",
    frameIo: "Video-first (limited static markup)",
    filestage: "Mixed media & documents",
  },
  {
    criteria: "Approval-Locked Downloads",
    okayed: "Built-in (unlocks on Approve)",
    frameIo: "Locked behind paid Pro tier",
    filestage: "Requires multi-step stage setup",
  },
  {
    criteria: "Setup Time",
    okayed: "30 seconds (1 magic link)",
    frameIo: "Workspaces, folders & seat permissions",
    filestage: "Reviewer groups & routing rules",
  },
];

export function ComparisonSection() {
  return (
    <section id="comparison" className="py-20 px-6 bg-canvas scroll-mt-16">
      <div className="max-w-[1040px] mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-10 flex flex-col items-center gap-3">
          <span className="font-mono text-mono-sm text-text-secondary tracking-wider">
            OKAYED VS COMPETITORS
          </span>
          <h2 className="font-headline text-headline-lg text-text-primary text-balance">
            Built for solo creators, not 20-person agencies.
          </h2>
          <p className="font-body text-body-md text-text-secondary text-pretty max-w-2xl">
            Legacy proofing platforms charge agency retainers and cap free users at one or
            two projects. Okayed gives independent creators unlimited sign-offs without the
            bloat.
          </p>
        </div>

        <div className="bg-surface border border-outline rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[740px]">
              <thead>
                <tr className="border-b border-outline bg-canvas">
                  <th className="py-4 px-5 font-label text-label-sm text-text-secondary w-[22%]">
                    Comparison Criteria
                  </th>
                  <th className="py-4 px-5 font-title text-title-sm text-text-primary bg-status-approved-bg/50 border-x border-outline w-[28%]">
                    <span className="inline-flex flex-wrap items-center gap-2">
                      <span
                        className="w-2 h-2 rounded-full bg-status-approved"
                        aria-hidden="true"
                      />
                      <span>Okayed</span>
                      <span className="px-2 py-0.5 rounded-full bg-status-approved text-on-primary font-label text-label-sm">
                        Recommended
                      </span>
                    </span>
                  </th>
                  <th className="py-4 px-5 font-title text-title-sm text-text-secondary w-[25%]">
                    Frame.io
                  </th>
                  <th className="py-4 px-5 font-title text-title-sm text-text-secondary w-[25%]">
                    Filestage
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline">
                {ROWS.map((row) => (
                  <tr key={row.criteria} className="hover:bg-canvas/60 transition-colors">
                    <td className="py-4 px-5 font-title text-title-sm text-text-primary">
                      {row.criteria}
                    </td>
                    <td className="py-4 px-5 bg-status-approved-bg/25 border-x border-outline font-body text-body-sm text-text-primary">
                      {row.okayed}
                    </td>
                    <td className="py-4 px-5 font-body text-body-sm text-text-secondary">
                      {row.frameIo}
                    </td>
                    <td className="py-4 px-5 font-body text-body-sm text-text-secondary">
                      {row.filestage}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
