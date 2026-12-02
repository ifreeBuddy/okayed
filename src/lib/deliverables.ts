import { desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { comments, deliverables, versions } from "@/db/schema";
import type { DeliverableSummary } from "@/types";

/**
 * Fetches all deliverables for a creator with latest version number and total comment count
 * in a single aggregated SQL round-trip.
 */
export async function getCreatorDeliverables(
  creatorId: string
): Promise<DeliverableSummary[]> {
  const rows = await db
    .select({
      id: deliverables.id,
      title: deliverables.title,
      magicToken: deliverables.magicToken,
      status: deliverables.status,
      lockDownload: deliverables.lockDownload,
      creatorNote: deliverables.creatorNote,
      noteVisibility: deliverables.noteVisibility,
      approverName: deliverables.approverName,
      approvedAt: deliverables.approvedAt,
      createdAt: deliverables.createdAt,
      updatedAt: deliverables.updatedAt,
      currentVersion: sql<number>`coalesce(max(${versions.versionNumber}), 1)::int`,
      commentCount: sql<number>`count(${comments.id})::int`,
    })
    .from(deliverables)
    .leftJoin(versions, eq(versions.deliverableId, deliverables.id))
    .leftJoin(comments, eq(comments.versionId, versions.id))
    .where(eq(deliverables.creatorId, creatorId))
    .groupBy(deliverables.id)
    .orderBy(desc(deliverables.updatedAt));

  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    magicToken: row.magicToken,
    status: row.status,
    lockDownload: row.lockDownload,
    creatorNote: row.creatorNote,
    noteVisibility: row.noteVisibility,
    approverName: row.approverName,
    approvedAt: row.approvedAt ? row.approvedAt.toISOString() : null,
    currentVersion: row.currentVersion,
    commentCount: row.commentCount,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }));
}
