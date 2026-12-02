import { asc, desc, eq, inArray } from "drizzle-orm";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ReviewSkeleton } from "@/components/review/ReviewSkeleton";
import { ReviewStudio } from "@/components/review/ReviewStudio";
import { db } from "@/db";
import { comments, deliverables, versions } from "@/db/schema";
import { sealReviewQueries } from "@/lib/realtime";
import { createPresignedDownloadUrl, createPresignedPreviewUrl } from "@/lib/s3";
import type { ReviewPayload } from "@/types";

async function ReviewLoader({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;

  // Fetch deliverable + all its versions in 1 joined query
  const joinedRows = await db
    .select({
      deliverable: deliverables,
      version: versions,
    })
    .from(deliverables)
    .leftJoin(versions, eq(versions.deliverableId, deliverables.id))
    .where(eq(deliverables.magicToken, token))
    .orderBy(desc(versions.versionNumber));

  const deliverable = joinedRows[0]?.deliverable;
  if (!deliverable) {
    notFound();
  }

  const versionRows = joinedRows
    .map((r) => r.version)
    .filter((v): v is NonNullable<typeof v> => v !== null);

  const versionIds = versionRows.map((v) => v.id);
  const canDownload = !deliverable.lockDownload || deliverable.status === "approved";

  // Fetch comments, presigned URLs, and realtime capabilities in parallel
  const [commentRows, hydratedVersions, initialRealtime] = await Promise.all([
    versionIds.length > 0
      ? db
          .select()
          .from(comments)
          .where(inArray(comments.versionId, versionIds))
          .orderBy(asc(comments.createdAt))
      : Promise.resolve([]),
    Promise.all(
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
    ),
    sealReviewQueries({
      deliverableId: deliverable.id,
      versionIds,
    }),
  ]);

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

  return (
    <ReviewStudio
      token={token}
      initialData={initialData}
      initialRealtime={initialRealtime}
    />
  );
}

export default function ReviewPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  return (
    <Suspense fallback={<ReviewSkeleton />}>
      <ReviewLoader params={params} />
    </Suspense>
  );
}
