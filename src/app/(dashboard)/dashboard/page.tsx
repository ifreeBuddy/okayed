import { desc, eq, inArray, sql } from "drizzle-orm";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { DashboardClient } from "@/components/dashboard/DashboardClient";
import { db } from "@/db";
import { comments, deliverables, versions } from "@/db/schema";
import { getCreatorSession } from "@/lib/auth";
import type { DeliverableSummary } from "@/types";

async function DashboardContent() {
  const session = await getCreatorSession();
  if (!session) {
    redirect("/login");
  }

  const rows = await db
    .select()
    .from(deliverables)
    .where(eq(deliverables.creatorId, session.user.id))
    .orderBy(desc(deliverables.updatedAt));

  let summaries: DeliverableSummary[] = [];

  if (rows.length > 0) {
    const deliverableIds = rows.map((r) => r.id);
    const versionRows = await db
      .select({
        id: versions.id,
        deliverableId: versions.deliverableId,
        versionNumber: versions.versionNumber,
      })
      .from(versions)
      .where(inArray(versions.deliverableId, deliverableIds));

    const versionIds = versionRows.map((v) => v.id);
    const commentCounts = new Map<string, number>();

    if (versionIds.length > 0) {
      const counts = await db
        .select({
          versionId: comments.versionId,
          count: sql<number>`count(*)::int`,
        })
        .from(comments)
        .where(inArray(comments.versionId, versionIds))
        .groupBy(comments.versionId);

      for (const c of counts) {
        commentCounts.set(c.versionId, c.count);
      }
    }

    summaries = rows.map((row) => {
      const itemVersions = versionRows.filter((v) => v.deliverableId === row.id);
      const currentVersion = itemVersions.reduce(
        (max, v) => Math.max(max, v.versionNumber),
        1
      );
      const commentCount = itemVersions.reduce(
        (sum, v) => sum + (commentCounts.get(v.id) ?? 0),
        0
      );

      return {
        id: row.id,
        title: row.title,
        magicToken: row.magicToken,
        status: row.status,
        lockDownload: row.lockDownload,
        creatorNote: row.creatorNote,
        noteVisibility: row.noteVisibility,
        approverName: row.approverName,
        approvedAt: row.approvedAt ? row.approvedAt.toISOString() : null,
        currentVersion,
        commentCount,
        createdAt: row.createdAt.toISOString(),
        updatedAt: row.updatedAt.toISOString(),
      };
    });
  }

  const creatorName = session.user.name || session.user.email;
  return <DashboardClient creatorName={creatorName} initialDeliverables={summaries} />;
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-canvas font-label text-label-md text-text-secondary">
          Loading deliverables...
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
