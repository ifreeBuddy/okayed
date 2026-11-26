import { and, asc, desc, eq, inArray } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { comments, deliverables, versions } from "@/db/schema";
import { createPresignedDownloadUrl, createPresignedPreviewUrl } from "@/lib/s3";
import { reviewActionSchema } from "@/lib/validators";
import type { ReviewPayload } from "@/types";

export async function GET(
  _request: Request,
  context: { params: Promise<{ token: string }> }
) {
  const { token } = await context.params;

  const [deliverable] = await db
    .select()
    .from(deliverables)
    .where(eq(deliverables.magicToken, token));

  if (!deliverable) {
    return NextResponse.json({ error: "Deliverable not found" }, { status: 404 });
  }

  const versionRows = await db
    .select()
    .from(versions)
    .where(eq(versions.deliverableId, deliverable.id))
    .orderBy(desc(versions.versionNumber));

  const versionIds = versionRows.map((v) => v.id);
  const commentRows =
    versionIds.length > 0
      ? await db
          .select()
          .from(comments)
          .where(inArray(comments.versionId, versionIds))
          .orderBy(asc(comments.createdAt))
      : [];

  const canDownload = !deliverable.lockDownload || deliverable.status === "approved";

  const hydratedVersions = await Promise.all(
    versionRows.map(async (v) => ({
      id: v.id,
      deliverableId: v.deliverableId,
      versionNumber: v.versionNumber,
      fileName: v.fileName,
      fileType: v.fileType,
      fileSize: v.fileSize,
      createdAt: v.createdAt.toISOString(),
      previewUrl: await createPresignedPreviewUrl(v.fileKey),
      downloadUrl: canDownload
        ? await createPresignedDownloadUrl(v.fileKey, v.fileName)
        : null,
    }))
  );

  const payload: ReviewPayload = {
    deliverable: {
      id: deliverable.id,
      title: deliverable.title,
      magicToken: deliverable.magicToken,
      status: deliverable.status,
      lockDownload: deliverable.lockDownload,
      creatorNote:
        deliverable.noteVisibility === "shared" ? deliverable.creatorNote : null,
      approverName: deliverable.approverName,
      approvedAt: deliverable.approvedAt ? deliverable.approvedAt.toISOString() : null,
    },
    versions: hydratedVersions,
    comments: commentRows.map((c) => ({
      id: c.id,
      versionId: c.versionId,
      authorName: c.authorName,
      body: c.body,
      xPos: c.xPos,
      yPos: c.yPos,
      videoTimestamp: c.videoTimestamp,
      createdAt: c.createdAt.toISOString(),
    })),
  };

  return NextResponse.json(payload);
}

export async function POST(
  request: Request,
  context: { params: Promise<{ token: string }> }
) {
  const { token } = await context.params;

  const [deliverable] = await db
    .select()
    .from(deliverables)
    .where(eq(deliverables.magicToken, token));

  if (!deliverable) {
    return NextResponse.json({ error: "Deliverable not found" }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = reviewActionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid review action" },
      { status: 400 }
    );
  }

  const data = parsed.data;

  if (data.action === "comment") {
    const [targetVersion] = await db
      .select({ id: versions.id })
      .from(versions)
      .where(
        and(
          eq(versions.id, data.versionId),
          eq(versions.deliverableId, deliverable.id)
        )
      );

    if (!targetVersion) {
      return NextResponse.json({ error: "Version not found" }, { status: 404 });
    }

    const [createdComment] = await db
      .insert(comments)
      .values({
        versionId: data.versionId,
        authorName: data.authorName,
        body: data.body,
        xPos: data.xPos ?? null,
        yPos: data.yPos ?? null,
        videoTimestamp: data.videoTimestamp ?? null,
      })
      .returning();

    const nextStatus =
      deliverable.status === "approved" ? "approved" : "changes_requested";

    if (deliverable.status !== "approved") {
      await db
        .update(deliverables)
        .set({ status: "changes_requested", updatedAt: new Date() })
        .where(eq(deliverables.id, deliverable.id));
    }

    return NextResponse.json(
      {
        comment: {
          id: createdComment.id,
          versionId: createdComment.versionId,
          authorName: createdComment.authorName,
          body: createdComment.body,
          xPos: createdComment.xPos,
          yPos: createdComment.yPos,
          videoTimestamp: createdComment.videoTimestamp,
          createdAt: createdComment.createdAt.toISOString(),
        },
        status: nextStatus,
      },
      { status: 201 }
    );
  }

  // Approve action: record sign-off metadata and unlock download URLs
  const now = new Date();
  const [updated] = await db
    .update(deliverables)
    .set({
      status: "approved",
      approverName: data.approverName,
      approvedAt: now,
      updatedAt: now,
    })
    .where(eq(deliverables.id, deliverable.id))
    .returning();

  const versionRows = await db
    .select()
    .from(versions)
    .where(eq(versions.deliverableId, deliverable.id))
    .orderBy(desc(versions.versionNumber));

  const downloadUrls: Record<string, string> = {};
  for (const v of versionRows) {
    downloadUrls[v.id] = await createPresignedDownloadUrl(v.fileKey, v.fileName);
  }

  return NextResponse.json({
    deliverable: {
      id: updated.id,
      status: updated.status,
      approverName: updated.approverName,
      approvedAt: updated.approvedAt ? updated.approvedAt.toISOString() : null,
    },
    downloadUrls,
  });
}
