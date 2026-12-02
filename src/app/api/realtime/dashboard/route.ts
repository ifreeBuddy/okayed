import { NextResponse } from "next/server";
import { getCreatorSession } from "@/lib/auth";
import { sealDashboardDeliverablesQuery } from "@/lib/realtime";

export async function POST() {
  const session = await getCreatorSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const sealedDeliverables = await sealDashboardDeliverablesQuery(session.user.id);
  if (!sealedDeliverables) {
    return NextResponse.json({ enabled: false }, { status: 200 });
  }

  return NextResponse.json({ enabled: true, sealedDeliverables });
}
