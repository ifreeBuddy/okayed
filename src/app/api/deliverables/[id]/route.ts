import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { deliverables, versions } from "@/db/schema";
import { getCreatorSession } from "@/lib/auth";
import { deleteStorageObjects } from "@/lib/s3";
import { updateDeliverableNoteSchema } from "@/lib/validators";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getCreatorSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = updateDeliverableNoteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid note payload" },
      { status: 400 }
    );
  }

  const normalizedNote =
    parsed.data.creatorNote && parsed.data.creatorNote.length > 0
      ? parsed.data.creatorNote
      : null;

  const [updated] = await db
    .update(deliverables)
    .set({
      creatorNote: normalizedNote,
      noteVisibility: parsed.data.noteVisibility,
      updatedAt: new Date(),
    })
    .where(
      and(eq(deliverables.id, id), eq(deliverables.creatorId, session.user.id))
    )
    .returning();

  if (!updated) {
    return NextResponse.json({ error: "Deliverable not found" }, { status: 404 });
  }

  return NextResponse.json({
    creatorNote: updated.creatorNote,
    noteVisibility: updated.noteVisibility,
    updatedAt: updated.updatedAt.toISOString(),
  });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getCreatorSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;

  const [existing] = await db
    .select({ id: deliverables.id })
    .from(deliverables)
    .where(
      and(eq(deliverables.id, id), eq(deliverables.creatorId, session.user.id))
    )
    .limit(1);

  if (!existing) {
    return NextResponse.json({ error: "Deliverable not found" }, { status: 404 });
  }

  const versionRows = await db
    .select({ fileKey: versions.fileKey })
    .from(versions)
    .where(eq(versions.deliverableId, id));

  await db
    .delete(deliverables)
    .where(
      and(eq(deliverables.id, id), eq(deliverables.creatorId, session.user.id))
    );

  // Best-effort cleanup of stored files in Neon Object Storage
  try {
    await deleteStorageObjects(versionRows.map((v) => v.fileKey));
  } catch {
    // DB deletion already succeeded; ignore transient storage cleanup errors
  }

  return NextResponse.json({ ok: true, id });
}
