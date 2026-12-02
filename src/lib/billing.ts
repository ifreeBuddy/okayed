import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { creatorPlans, deliverables } from "@/db/schema";
import { FREE_MAX_DELIVERABLES, FREE_MAX_FILE_SIZE_BYTES } from "@/lib/validators";
import type { CreatorEntitlements } from "@/types";

/**
 * Loads the creator's authoritative plan and current deliverable usage from PostgreSQL.
 */
export async function getCreatorEntitlements(
  creatorId: string
): Promise<CreatorEntitlements> {
  const [[planRow], [countRow]] = await Promise.all([
    db
      .select({ plan: creatorPlans.plan })
      .from(creatorPlans)
      .where(eq(creatorPlans.creatorId, creatorId))
      .limit(1),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(deliverables)
      .where(eq(deliverables.creatorId, creatorId)),
  ]);

  const plan = planRow?.plan === "pro" ? "pro" : "free";
  const isPro = plan === "pro";

  return {
    plan,
    isPro,
    maxDeliverables: isPro ? null : FREE_MAX_DELIVERABLES,
    maxFileSizeBytes: isPro ? null : FREE_MAX_FILE_SIZE_BYTES,
    deliverableCount: countRow?.count ?? 0,
  };
}

export type EntitlementCheckResult =
  | { ok: true; entitlements: CreatorEntitlements }
  | { ok: false; status: number; code: string; error: string };

/**
 * Server-side guard enforcing Free tier caps (5 deliverables, 20 MB max) while allowing
 * unlimited deliverables and file sizes for Pro creators.
 */
export async function checkUploadEntitlement(params: {
  creatorId: string;
  fileSize: number;
  requireDeliverableSlot: boolean;
}): Promise<EntitlementCheckResult> {
  const entitlements = await getCreatorEntitlements(params.creatorId);
  if (entitlements.isPro) {
    return { ok: true, entitlements };
  }

  if (
    params.requireDeliverableSlot &&
    entitlements.deliverableCount >= FREE_MAX_DELIVERABLES
  ) {
    return {
      ok: false,
      status: 403,
      code: "PLAN_LIMIT_REACHED",
      error: `Free plan is limited to ${FREE_MAX_DELIVERABLES} deliverables. Upgrade to Pro for unlimited deliverables.`,
    };
  }

  if (params.fileSize > FREE_MAX_FILE_SIZE_BYTES) {
    return {
      ok: false,
      status: 403,
      code: "FILE_SIZE_LIMIT_REACHED",
      error: "Free plan is limited to 20 MB per file. Upgrade to Pro for unlimited file sizes.",
    };
  }

  return { ok: true, entitlements };
}

/**
 * Marks a creator as Pro in PostgreSQL (idempotent).
 */
export async function upgradeCreatorToPro(creatorId: string): Promise<void> {
  const now = new Date();
  await db
    .insert(creatorPlans)
    .values({
      creatorId,
      plan: "pro",
      upgradedAt: now,
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: creatorPlans.creatorId,
      set: {
        plan: "pro",
        upgradedAt: now,
        updatedAt: now,
      },
    });
}
