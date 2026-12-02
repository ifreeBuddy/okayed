import { NextResponse } from "next/server";
import { getCreatorSession } from "@/lib/auth";
import { checkUploadEntitlement } from "@/lib/billing";
import { createPresignedUploadUrl } from "@/lib/s3";
import { sanitizeFileName } from "@/lib/utils";
import { presignRequestSchema } from "@/lib/validators";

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

  const parsed = presignRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid upload request" },
      { status: 400 }
    );
  }

  const { fileName, fileType, fileSize } = parsed.data;
  const url = new URL(request.url);
  const requireSlot = url.searchParams.get("intent") === "new";

  const entitlement = await checkUploadEntitlement({
    creatorId: session.user.id,
    fileSize,
    requireDeliverableSlot: requireSlot,
  });

  if (!entitlement.ok) {
    return NextResponse.json(
      { error: entitlement.error, code: entitlement.code },
      { status: entitlement.status }
    );
  }

  const fileKey = `deliverables/${session.user.id}/${crypto.randomUUID()}-${sanitizeFileName(fileName)}`;

  try {
    const uploadUrl = await createPresignedUploadUrl({
      key: fileKey,
      contentType: fileType,
      contentLength: fileSize,
    });
    return NextResponse.json({ uploadUrl, fileKey });
  } catch {
    return NextResponse.json(
      { error: "Failed to generate upload URL" },
      { status: 500 }
    );
  }
}
