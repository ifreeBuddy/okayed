import { NextResponse } from "next/server";
import { getCreatorSession } from "@/lib/auth";
import { getCreatorEntitlements } from "@/lib/billing";

export async function GET() {
  const session = await getCreatorSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const entitlements = await getCreatorEntitlements(session.user.id);
  return NextResponse.json({ entitlements });
}
