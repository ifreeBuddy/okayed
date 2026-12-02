import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { DashboardClient } from "@/components/dashboard/DashboardClient";
import { DashboardSkeleton } from "@/components/dashboard/DashboardSkeleton";
import { db } from "@/db";
import { creatorPlans } from "@/db/schema";
import { getCreatorSession } from "@/lib/auth";
import { getCreatorDeliverables } from "@/lib/deliverables";
import { sealDashboardDeliverablesQuery } from "@/lib/realtime";
import { FREE_MAX_DELIVERABLES, FREE_MAX_FILE_SIZE_BYTES } from "@/lib/validators";
import type { CreatorEntitlements } from "@/types";

async function DashboardContent() {
  const session = await getCreatorSession();
  if (!session) {
    redirect("/login");
  }

  // Run deliverables, plan lookup, and realtime sealing in parallel (1 round-trip)
  const [summaries, planRows, sealedDeliverables] = await Promise.all([
    getCreatorDeliverables(session.user.id),
    db
      .select({ plan: creatorPlans.plan })
      .from(creatorPlans)
      .where(eq(creatorPlans.creatorId, session.user.id))
      .limit(1),
    sealDashboardDeliverablesQuery(session.user.id),
  ]);

  const plan = planRows[0]?.plan === "pro" ? "pro" : "free";
  const isPro = plan === "pro";
  const entitlements: CreatorEntitlements = {
    plan,
    isPro,
    maxDeliverables: isPro ? null : FREE_MAX_DELIVERABLES,
    maxFileSizeBytes: isPro ? null : FREE_MAX_FILE_SIZE_BYTES,
    deliverableCount: summaries.length,
  };

  const creatorName = session.user.name || session.user.email;
  return (
    <DashboardClient
      creatorName={creatorName}
      initialDeliverables={summaries}
      initialEntitlements={entitlements}
      sealedDeliverables={sealedDeliverables}
    />
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardContent />
    </Suspense>
  );
}
