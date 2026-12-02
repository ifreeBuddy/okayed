import { NextResponse } from "next/server";
import { db } from "@/db";
import { deliverables, versions } from "@/db/schema";
import { getCreatorSession } from "@/lib/auth";
import { checkUploadEntitlement } from "@/lib/billing";
import { getCreatorDeliverables } from "@/lib/deliverables";
import { generateMagicToken } from "@/lib/utils";
import { createDeliverableSchema } from "@/lib/validators";
import type { DeliverableSummary } from "@/types";

export async function GET() {
  const session = await getCreatorSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const summaries = await getCreatorDeliverables(session.user.id);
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

  const entitlement = await checkUploadEntitlement({
    creatorId: session.user.id,
    fileSize,
    requireDeliverableSlot: true,
  });
  if (!entitlement.ok) {
    return NextResponse.json(
      { error: entitlement.error, code: entitlement.code },
      { status: entitlement.status }
    );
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
