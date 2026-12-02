import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { payments } from "@/db/schema";
import { getCreatorSession } from "@/lib/auth";
import { upgradeCreatorToPro } from "@/lib/billing";
import { verifyRazorpayPaymentSignature } from "@/lib/razorpay";
import { verifyPaymentSchema } from "@/lib/validators";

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

  const parsed = verifyPaymentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid payment verification payload" },
      { status: 400 }
    );
  }

  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = parsed.data;

  const [paymentRow] = await db
    .select()
    .from(payments)
    .where(
      and(
        eq(payments.razorpayOrderId, razorpay_order_id),
        eq(payments.creatorId, session.user.id)
      )
    )
    .limit(1);

  if (!paymentRow) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  const isValid = verifyRazorpayPaymentSignature({
    orderId: razorpay_order_id,
    paymentId: razorpay_payment_id,
    signature: razorpay_signature,
  });

  if (!isValid) {
    await db
      .update(payments)
      .set({ status: "failed", updatedAt: new Date() })
      .where(eq(payments.id, paymentRow.id));

    return NextResponse.json(
      { error: "Payment signature verification failed" },
      { status: 400 }
    );
  }

  await db
    .update(payments)
    .set({
      razorpayPaymentId: razorpay_payment_id,
      razorpaySignature: razorpay_signature,
      status: "paid",
      updatedAt: new Date(),
    })
    .where(eq(payments.id, paymentRow.id));

  await upgradeCreatorToPro(session.user.id);

  return NextResponse.json({ ok: true, plan: "pro" });
}
