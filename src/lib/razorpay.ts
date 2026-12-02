import crypto from "node:crypto";
import Razorpay from "razorpay";

export function isRazorpayConfigured(): boolean {
  const keyId = process.env.RAZORPAY_KEY_ID ?? "";
  const keySecret = process.env.RAZORPAY_KEY_SECRET ?? "";
  return (
    keyId.startsWith("rzp_") &&
    !keyId.includes("replace_with") &&
    keySecret.length > 0 &&
    !keySecret.includes("replace_with")
  );
}

export function getRazorpayClient(): Razorpay {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret || !isRazorpayConfigured()) {
    throw new Error(
      "Razorpay API credentials INVALID."
    );
  }
  return new Razorpay({
    key_id: keyId,
    key_secret: keySecret,
  });
}

export function getProPlanConfig() {
  const parsedAmount = Number(process.env.RAZORPAY_PRO_AMOUNT ?? "49900");
  const amount =
    Number.isFinite(parsedAmount) && parsedAmount > 0 ? Math.round(parsedAmount) : 49900;
  const currency = (process.env.RAZORPAY_PRO_CURRENCY || "INR").toUpperCase();
  return { amount, currency };
}

function safeCompareHex(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Verifies Razorpay Standard Checkout HMAC-SHA256 signature on the server.
 */
export function verifyRazorpayPaymentSignature(params: {
  orderId: string;
  paymentId: string;
  signature: string;
}): boolean {
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret) return false;
  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${params.orderId}|${params.paymentId}`)
    .digest("hex");
  return safeCompareHex(expected, params.signature);
}

/**
 * Verifies Razorpay Webhook HMAC-SHA256 signature against the raw request body.
 */
export function verifyRazorpayWebhookSignature(params: {
  rawBody: string;
  signature: string;
}): boolean {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret || secret.includes("replace_with")) return false;
  const expected = crypto
    .createHmac("sha256", secret)
    .update(params.rawBody)
    .digest("hex");
  return safeCompareHex(expected, params.signature);
}
