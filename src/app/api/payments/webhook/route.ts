import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { payments } from "@/db/schema";
import { upgradeCreatorToPro } from "@/lib/billing";
import { verifyRazorpayWebhookSignature } from "@/lib/razorpay";

interface RazorpayWebhookPayload {
  event?: string;
  payload?: {
    payment?: {
      entity?: {
        id?: string;
        order_id?: string;
      };
    };
    order?: {
      entity?: {
        id?: string;
      };
    };
  };
}

export async function POST(request: Request) {
  const signature = request.headers.get("x-razorpay-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing webhook signature" }, { status: 400 });
  }

  const rawBody = await request.text();
  if (!verifyRazorpayWebhookSignature({ rawBody, signature })) {
    return NextResponse.json({ error: "Invalid webhook signature" }, { status: 401 });
  }

  let eventPayload: RazorpayWebhookPayload;
  try {
    eventPayload = JSON.parse(rawBody) as RazorpayWebhookPayload;
  } catch {
    return NextResponse.json({ error: "Invalid webhook JSON" }, { status: 400 });
  }

  const eventName = eventPayload.event;
  if (eventName === "payment.captured" || eventName === "order.paid") {
    const orderId =
      eventPayload.payload?.payment?.entity?.order_id ??
      eventPayload.payload?.order?.entity?.id;
    const paymentId = eventPayload.payload?.payment?.entity?.id;

    if (orderId) {
      const [paymentRow] = await db
        .select()
        .from(payments)
        .where(eq(payments.razorpayOrderId, orderId))
        .limit(1);

      if (paymentRow) {
        await db
          .update(payments)
          .set({
            status: "paid",
            razorpayPaymentId: paymentId ?? paymentRow.razorpayPaymentId,
            updatedAt: new Date(),
          })
          .where(eq(payments.id, paymentRow.id));

        await upgradeCreatorToPro(paymentRow.creatorId);
      }
    }
  }

  return NextResponse.json({ received: true });
}
