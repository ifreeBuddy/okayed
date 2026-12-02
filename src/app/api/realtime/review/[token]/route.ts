import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { deliverables, versions } from "@/db/schema";
import { sealReviewQueries } from "@/lib/realtime";

export async function POST(
  _request: Request,
  context: { params: Promise<{ token: string }> }
) {
  const { token } = await context.params;

  const [deliverable] = await db
    .select({ id: deliverables.id })
    .from(deliverables)
    .where(eq(deliverables.magicToken, token));

  if (!deliverable) {
    return NextResponse.json({ error: "Deliverable not found" }, { status: 404 });
  }

  const versionRows = await db
    .select({ id: versions.id })
    .from(versions)
    .where(eq(versions.deliverableId, deliverable.id));

  const sealed = await sealReviewQueries({
    deliverableId: deliverable.id,
    versionIds: versionRows.map((v) => v.id),
  });

  if (!sealed) {
    return NextResponse.json({ enabled: false }, { status: 200 });
  }

  return NextResponse.json({ enabled: true, ...sealed });
}
