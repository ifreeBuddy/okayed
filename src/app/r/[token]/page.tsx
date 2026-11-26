import { asc, desc, eq, inArray } from "drizzle-orm";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ReviewStudio } from "@/components/review/ReviewStudio";
import { db } from "@/db";
import { comments, deliverables, versions } from "@/db/schema";
import { createPresignedDownloadUrl, createPresignedPreviewUrl } from "@/lib/s3";
import type { ReviewPayload } from "@/types";

async function ReviewLoader({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const [deliverable] = await db
    .select()
    .from(deliverables)
    .where(eq(deliverables.magicToken, token));

  if (!deliverable) {
    notFound();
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

  const initialData: ReviewPayload = {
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

  return <ReviewStudio token={token} initialData={initialData} />;
}

export default function ReviewPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-canvas font-label text-label-md text-text-secondary">
          Loading review studio...
        </div>
      }
    >
      <ReviewLoader params={params} />
    </Suspense>
  );
}
