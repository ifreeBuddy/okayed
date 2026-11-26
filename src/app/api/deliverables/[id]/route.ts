import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { deliverables } from "@/db/schema";
import { getCreatorSession } from "@/lib/auth";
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
