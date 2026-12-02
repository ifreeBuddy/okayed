import { NextResponse } from "next/server";
import { db } from "@/db";
import { payments } from "@/db/schema";
import { getCreatorSession } from "@/lib/auth";
import { getCreatorEntitlements } from "@/lib/billing";
import { getProPlanConfig, getRazorpayClient } from "@/lib/razorpay";

export async function POST() {
  const session = await getCreatorSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const entitlements = await getCreatorEntitlements(session.user.id);
  if (entitlements.isPro) {
    return NextResponse.json(
      { error: "You are already on the Pro plan." },
      { status: 400 }
    );
  }

  try {
    const razorpay = getRazorpayClient();
    const { amount, currency } = getProPlanConfig();
    const receipt = `ok_${Date.now()}_${session.user.id.slice(0, 8)}`;

    const order = await razorpay.orders.create({
      amount,
      currency,
      receipt,
      notes: {
        creatorId: session.user.id,
        plan: "pro",
      },
    });

    await db.insert(payments).values({
      creatorId: session.user.id,
      razorpayOrderId: order.id,
      amount,
      currency,
      status: "created",
    });

    return NextResponse.json({
      orderId: order.id,
      amount,
      currency,
      keyId: process.env.RAZORPAY_KEY_ID!,
      creatorEmail: session.user.email,
      creatorName: session.user.name || session.user.email,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Could not create Razorpay order.",
      },
      { status: 500 }
    );
  }
}
