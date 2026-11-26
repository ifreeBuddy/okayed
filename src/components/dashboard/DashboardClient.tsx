"use client";

import { useState } from "react";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DeliverableRow } from "@/components/dashboard/DeliverableRow";
import { NewVersionModal } from "@/components/dashboard/NewVersionModal";
import { NoteModal } from "@/components/dashboard/NoteModal";
import { UploadModal } from "@/components/dashboard/UploadModal";
import { Button } from "@/components/ui/Button";
import type { DeliverableSummary, NoteVisibility } from "@/types";

interface DashboardClientProps {
  creatorName: string;
  initialDeliverables: DeliverableSummary[];
}

export function DashboardClient({
  creatorName,
  initialDeliverables,
}: DashboardClientProps) {
  const [deliverables, setDeliverables] = useState<DeliverableSummary[]>(initialDeliverables);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [versionTarget, setVersionTarget] = useState<DeliverableSummary | null>(null);
  const [noteTarget, setNoteTarget] = useState<DeliverableSummary | null>(null);

  function handleCreated(created: DeliverableSummary) {
    setDeliverables((prev) => [created, ...prev]);
  }

  function handleVersionCreated(deliverableId: string, newVersionNumber: number) {
    const nowIso = new Date().toISOString();
    setDeliverables((prev) =>
      prev.map((item) =>
        item.id === deliverableId
          ? {
              ...item,
              currentVersion: newVersionNumber,
              status: "pending",
              approverName: null,
              approvedAt: null,
              updatedAt: nowIso,
            }
          : item
      )
    );
  }

  function handleNoteSaved(
    deliverableId: string,
    creatorNote: string | null,
    noteVisibility: NoteVisibility
  ) {
    const nowIso = new Date().toISOString();
    setDeliverables((prev) =>
      prev.map((item) =>
        item.id === deliverableId
          ? { ...item, creatorNote, noteVisibility, updatedAt: nowIso }
          : item
      )
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <DashboardHeader
        creatorName={creatorName}
        onNewDeliverable={() => setUploadOpen(true)}
      />

      <main className="flex-1 w-full max-w-[1040px] mx-auto px-6 py-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <h1 className="font-headline text-headline-md text-text-primary">Deliverables</h1>
            <span className="font-mono text-mono-sm text-text-secondary bg-subtle px-2 py-0.5 rounded-full">
              {deliverables.length}
            </span>
          </div>
        </div>

        {deliverables.length > 0 ? (
          <section aria-label="Deliverables list" className="flex flex-col gap-3">
            {deliverables.map((item) => (
              <DeliverableRow
                key={item.id}
                deliverable={item}
                onUploadNewVersion={setVersionTarget}
                onEditNote={setNoteTarget}
              />
            ))}
          </section>
        ) : (
          <section aria-label="Empty deliverables state">
            <div className="bg-surface border border-dashed border-outline rounded-lg p-16 flex flex-col items-center justify-center text-center gap-4">
              <span className="w-10 h-10 rounded-full bg-subtle text-text-secondary inline-flex items-center justify-center">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  upload_file
                </span>
              </span>
              <div className="flex flex-col gap-1">
                <h2 className="font-title text-title-md text-text-primary">
                  No deliverables yet
                </h2>
                <p className="font-body text-body-md text-text-secondary">
                  Upload an image, PDF, or video to share a zero-login magic review link.
                </p>
              </div>
              <Button type="button" onClick={() => setUploadOpen(true)} className="mt-2">
                + Upload First Deliverable
              </Button>
            </div>
          </section>
        )}
      </main>

      <UploadModal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        onCreated={handleCreated}
      />

      <NewVersionModal
        deliverable={versionTarget}
        onClose={() => setVersionTarget(null)}
        onVersionCreated={handleVersionCreated}
      />

      <NoteModal
        key={noteTarget?.id ?? "note-modal"}
        deliverable={noteTarget}
        onClose={() => setNoteTarget(null)}
        onNoteSaved={handleNoteSaved}
      />
    </div>
  );
}
