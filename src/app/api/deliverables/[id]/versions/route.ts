import { and, desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { deliverables, versions } from "@/db/schema";
import { getCreatorSession } from "@/lib/auth";
import { checkUploadEntitlement } from "@/lib/billing";
import { createVersionSchema } from "@/lib/validators";

export async function POST(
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

  const parsed = createVersionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid version payload" },
      { status: 400 }
    );
  }

  const { fileKey, fileName, fileType, fileSize } = parsed.data;
  if (!fileKey.startsWith(`deliverables/${session.user.id}/`)) {
    return NextResponse.json({ error: "Invalid file key scope" }, { status: 403 });
  }

  const entitlement = await checkUploadEntitlement({
    creatorId: session.user.id,
    fileSize,
    requireDeliverableSlot: false,
  });
  if (!entitlement.ok) {
    return NextResponse.json(
      { error: entitlement.error, code: entitlement.code },
      { status: entitlement.status }
    );
  }

  const [deliverable] = await db
    .select()
    .from(deliverables)
    .where(and(eq(deliverables.id, id), eq(deliverables.creatorId, session.user.id)));

  if (!deliverable) {
    return NextResponse.json({ error: "Deliverable not found" }, { status: 404 });
  }

  const [latest] = await db
    .select({ versionNumber: versions.versionNumber })
    .from(versions)
    .where(eq(versions.deliverableId, id))
    .orderBy(desc(versions.versionNumber))
    .limit(1);

  const nextVersionNumber = (latest?.versionNumber ?? 0) + 1;

  const [newVersion] = await db
    .insert(versions)
    .values({
      deliverableId: id,
      versionNumber: nextVersionNumber,
      fileKey,
      fileName,
      fileType,
      fileSize,
    })
    .returning();

  // Reset review status to pending when a new revision is uploaded
  await db
    .update(deliverables)
    .set({
      status: "pending",
      approverName: null,
      approvedAt: null,
      updatedAt: new Date(),
    })
    .where(eq(deliverables.id, id));

  return NextResponse.json(
    {
      version: {
        id: newVersion.id,
        versionNumber: newVersion.versionNumber,
        fileName: newVersion.fileName,
        fileType: newVersion.fileType,
        fileSize: newVersion.fileSize,
        createdAt: newVersion.createdAt.toISOString(),
      },
    },
    { status: 201 }
  );
}
