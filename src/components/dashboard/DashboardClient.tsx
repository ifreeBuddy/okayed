"use client";

import { useCallback, useMemo, useState } from "react";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DeleteDeliverableModal } from "@/components/dashboard/DeleteDeliverableModal";
import { DeliverableRow } from "@/components/dashboard/DeliverableRow";
import { NewVersionModal } from "@/components/dashboard/NewVersionModal";
import { NoteModal } from "@/components/dashboard/NoteModal";
import { UpgradeModal } from "@/components/dashboard/UpgradeModal";
import { UploadModal } from "@/components/dashboard/UploadModal";
import { Button } from "@/components/ui/Button";
import type { LiveDeliverableRow } from "@/lib/realtime";
import { useLiveQuery } from "@/lib/realtime-client";
import { FREE_MAX_DELIVERABLES } from "@/lib/validators";
import type {
  CreatorEntitlements,
  DeliverableSummary,
  NoteVisibility,
} from "@/types";
import { Upload, Zap } from "lucide-react";

interface DashboardClientProps {
  creatorName: string;
  initialDeliverables: DeliverableSummary[];
  initialEntitlements: CreatorEntitlements;
  sealedDeliverables?: unknown;
}

export function DashboardClient({
  creatorName,
  initialDeliverables,
  initialEntitlements,
  sealedDeliverables = null,
}: DashboardClientProps) {
  const [deliverables, setDeliverables] = useState<DeliverableSummary[]>(initialDeliverables);
  const [entitlements, setEntitlements] = useState<CreatorEntitlements>(initialEntitlements);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [versionTarget, setVersionTarget] = useState<DeliverableSummary | null>(null);
  const [noteTarget, setNoteTarget] = useState<DeliverableSummary | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DeliverableSummary | null>(null);
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [upgradeReason, setUpgradeReason] = useState<string | null>(null);

  const initialLiveRows = useMemo<LiveDeliverableRow[]>(
    () =>
      initialDeliverables.map((d) => ({
        id: d.id,
        title: d.title,
        magic_token: d.magicToken,
        status: d.status,
        lock_download: d.lockDownload,
        creator_note: d.creatorNote,
        note_visibility: d.noteVisibility,
        approver_name: d.approverName,
        approved_at: d.approvedAt,
        created_at: d.createdAt,
        updated_at: d.updatedAt,
      })),
    [initialDeliverables]
  );

  const refreshSealed = useCallback(async () => {
    const res = await fetch("/api/realtime/dashboard", { method: "POST" });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      enabled: boolean;
      sealedDeliverables?: unknown;
    };
    return (data.sealedDeliverables as never) ?? null;
  }, []);

  const handleLiveRows = useCallback((liveRows: LiveDeliverableRow[]) => {
    setDeliverables((prev) => {
      const existingMap = new Map(prev.map((item) => [item.id, item]));
      return liveRows.map((row) => {
        const prevItem = existingMap.get(row.id);
        return {
          id: row.id,
          title: row.title,
          magicToken: row.magic_token,
          status: row.status,
          lockDownload: row.lock_download,
          creatorNote: row.creator_note,
          noteVisibility: row.note_visibility,
          approverName: row.approver_name,
          approvedAt: row.approved_at,
          currentVersion: prevItem?.currentVersion ?? 1,
          commentCount: prevItem?.commentCount ?? 0,
          createdAt: row.created_at,
          updatedAt: row.updated_at,
        };
      });
    });
  }, []);

  useLiveQuery<LiveDeliverableRow>({
    sealedQuery: (sealedDeliverables as never) ?? null,
    initialData: initialLiveRows,
    onData: handleLiveRows,
    onRefresh: refreshSealed,
  });

  function openNewDeliverable() {
    if (!entitlements.isPro && deliverables.length >= FREE_MAX_DELIVERABLES) {
      setUpgradeReason(
        `Free plan is limited to ${FREE_MAX_DELIVERABLES} deliverables. Upgrade to Pro for unlimited deliverables.`
      );
      setUpgradeOpen(true);
      return;
    }
    setUploadOpen(true);
  }

  function handleCreated(created: DeliverableSummary) {
    setDeliverables((prev) => [created, ...prev]);
    setEntitlements((prev) => ({
      ...prev,
      deliverableCount: prev.deliverableCount + 1,
    }));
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

  function handleUpgraded() {
    setUpgradeReason(null);
    setEntitlements((prev) => ({
      ...prev,
      plan: "pro",
      isPro: true,
      maxDeliverables: null,
      maxFileSizeBytes: null,
    }));
  }

  function handleDeleted(deliverableId: string) {
    setDeliverables((prev) => prev.filter((item) => item.id !== deliverableId));
    setEntitlements((prev) => ({
      ...prev,
      deliverableCount: Math.max(0, prev.deliverableCount - 1),
    }));
  }

  return (
    <div className="min-h-screen flex flex-col">
      <DashboardHeader
        creatorName={creatorName}
        isPro={entitlements.isPro}
        onNewDeliverable={openNewDeliverable}
        onUpgradeClick={() => {
          setUpgradeReason(null);
          setUpgradeOpen(true);
        }}
      />

      <main className="flex-1 w-full max-w-[1040px] mx-auto px-6 py-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <h1 className="font-headline text-headline-md text-text-primary">Deliverables</h1>
            <span className="font-mono text-mono-sm text-text-secondary bg-subtle px-2 py-0.5 rounded-full">
              {deliverables.length}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {entitlements.isPro ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-status-approved-bg text-status-approved font-label text-label-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-status-approved" aria-hidden="true" />
                <span>Pro • Unlimited</span>
              </span>
            ) : (
              <>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-subtle border border-outline text-text-secondary font-mono text-mono-sm">
                  Free • {deliverables.length}/{FREE_MAX_DELIVERABLES}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setUpgradeReason(null);
                    setUpgradeOpen(true);
                  }}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-full bg-primary text-on-primary hover:bg-primary-hover font-label text-label-sm transition-colors duration-state-change cursor-pointer"
                >
                  <Zap className="w-4 h-4" />
                  <span>Upgrade</span>
                </button>
              </>
            )}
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
                onDelete={setDeleteTarget}
              />
            ))}
          </section>
        ) : (
          <section aria-label="Empty deliverables state">
            <div className="bg-surface border border-dashed border-outline rounded-lg p-16 flex flex-col items-center justify-center text-center gap-4">
              <span className="w-10 h-10 rounded-full bg-subtle text-text-secondary inline-flex items-center justify-center">
                <Upload className="w-4 h-4" />
              </span>
              <div className="flex flex-col gap-1">
                <h2 className="font-title text-title-md text-text-primary">
                  No deliverables yet
                </h2>
                <p className="font-body text-body-md text-text-secondary">
                  Upload an image, PDF, or video to share a zero-login magic review link.
                </p>
              </div>
              <Button type="button" onClick={openNewDeliverable} className="mt-2">
                + Upload First Deliverable
              </Button>
            </div>
          </section>
        )}
      </main>

      <UploadModal
        open={uploadOpen}
        isPro={entitlements.isPro}
        onClose={() => setUploadOpen(false)}
        onCreated={handleCreated}
        onUpgradeRequired={(reason) => {
          setUpgradeReason(reason);
          setUpgradeOpen(true);
        }}
      />

      <NewVersionModal
        deliverable={versionTarget}
        isPro={entitlements.isPro}
        onClose={() => setVersionTarget(null)}
        onVersionCreated={handleVersionCreated}
        onUpgradeRequired={(reason) => {
          setUpgradeReason(reason);
          setUpgradeOpen(true);
        }}
      />

      <NoteModal
        key={noteTarget?.id ?? "note-modal"}
        deliverable={noteTarget}
        onClose={() => setNoteTarget(null)}
        onNoteSaved={handleNoteSaved}
      />

      <DeleteDeliverableModal
        deliverable={deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onDeleted={handleDeleted}
      />

      <UpgradeModal
        open={upgradeOpen}
        onClose={() => setUpgradeOpen(false)}
        onUpgraded={handleUpgraded}
        reason={upgradeReason}
      />
    </div>
  );
}
