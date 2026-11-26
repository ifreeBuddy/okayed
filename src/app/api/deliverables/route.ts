import { desc, eq, inArray, sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { comments, deliverables, versions } from "@/db/schema";
import { getCreatorSession } from "@/lib/auth";
import { generateMagicToken } from "@/lib/utils";
import { createDeliverableSchema } from "@/lib/validators";
import type { DeliverableSummary } from "@/types";

export async function GET() {
  const session = await getCreatorSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rows = await db
    .select()
    .from(deliverables)
    .where(eq(deliverables.creatorId, session.user.id))
    .orderBy(desc(deliverables.updatedAt));

  if (rows.length === 0) {
    return NextResponse.json({ deliverables: [] });
  }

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
  const commentCountsByVersion = new Map<string, number>();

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
      commentCountsByVersion.set(c.versionId, c.count);
    }
  }

  const summaries: DeliverableSummary[] = rows.map((row) => {
    const itemVersions = versionRows.filter((v) => v.deliverableId === row.id);
    const currentVersion = itemVersions.reduce(
      (max, v) => Math.max(max, v.versionNumber),
      1
    );
    const commentCount = itemVersions.reduce(
      (sum, v) => sum + (commentCountsByVersion.get(v.id) ?? 0),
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

  return NextResponse.json({ deliverables: summaries });
}

export async function POST(request: Request) {
  const session = await getCreatorSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = createDeliverableSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid deliverable payload" },
      { status: 400 }
    );
  }

  const {
    title,
    lockDownload,
    creatorNote,
    noteVisibility,
    fileKey,
    fileName,
    fileType,
    fileSize,
  } = parsed.data;
  const expectedPrefix = `deliverables/${session.user.id}/`;
  if (!fileKey.startsWith(expectedPrefix)) {
    return NextResponse.json({ error: "Invalid file key scope" }, { status: 403 });
  }

  const magicToken = generateMagicToken();
  const normalizedNote = creatorNote && creatorNote.length > 0 ? creatorNote : null;

  const [created] = await db
    .insert(deliverables)
    .values({
      creatorId: session.user.id,
      title,
      magicToken,
      lockDownload,
      creatorNote: normalizedNote,
      noteVisibility,
      status: "pending",
    })
    .returning();

  await db.insert(versions).values({
    deliverableId: created.id,
    versionNumber: 1,
    fileKey,
    fileName,
    fileType,
    fileSize,
  });

  const summary: DeliverableSummary = {
    id: created.id,
    title: created.title,
    magicToken: created.magicToken,
    status: created.status,
    lockDownload: created.lockDownload,
    creatorNote: created.creatorNote,
    noteVisibility: created.noteVisibility,
    approverName: created.approverName,
    approvedAt: created.approvedAt ? created.approvedAt.toISOString() : null,
    currentVersion: 1,
    commentCount: 0,
    createdAt: created.createdAt.toISOString(),
    updatedAt: created.updatedAt.toISOString(),
  };

  return NextResponse.json({ deliverable: summary }, { status: 201 });
}
