"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";

interface RazorpaySuccessResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayInstance {
  open: () => void;
  on: (event: string, handler: (resp: { error?: { description?: string } }) => void) => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => RazorpayInstance;
  }
}

interface UpgradeModalProps {
  open: boolean;
  onClose: () => void;
  onUpgraded: () => void;
  reason?: string | null;
}

function loadRazorpayScript(): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);

  return new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function UpgradeModal({
  open,
  onClose,
  onUpgraded,
  reason,
}: UpgradeModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleCheckout() {
    setError(null);
    setLoading(true);

    try {
      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        throw new Error("Could not load Razorpay Checkout. Check your connection.");
      }

      const orderRes = await fetch("/api/payments/create-order", {
        method: "POST",
      });
      const orderData = await orderRes.json();
      if (!orderRes.ok) {
        throw new Error(orderData.error || "Failed to initialize payment.");
      }

      const razorpay = new window.Razorpay({
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "Okayed",
        description: "Okayed Pro — Unlimited Deliverables & File Sizes",
        order_id: orderData.orderId,
        prefill: {
          name: orderData.creatorName,
          email: orderData.creatorEmail,
        },
        theme: {
          color: "#18181B",
        },
        modal: {
          ondismiss: () => setLoading(false),
        },
        handler: async (response: RazorpaySuccessResponse) => {
          try {
            const verifyRes = await fetch("/api/payments/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(response),
            });
            const verifyData = await verifyRes.json();
            if (!verifyRes.ok) {
              throw new Error(verifyData.error || "Payment verification failed.");
            }
            onUpgraded();
            onClose();
          } catch (err) {
            setError(
              err instanceof Error ? err.message : "Payment verification failed."
            );
          } finally {
            setLoading(false);
          }
        },
      });

      razorpay.on("payment.failed", (resp) => {
        setError(resp.error?.description || "Payment failed. Please try again.");
        setLoading(false);
      });

      razorpay.open();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Checkout failed.");
      setLoading(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Upgrade to Okayed Pro">
      <div className="flex flex-col gap-4">
        {reason && (
          <p className="px-3.5 py-2 rounded-lg bg-status-pending-bg text-status-pending font-body text-body-sm">
            {reason}
          </p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="p-4 rounded-lg bg-canvas border border-outline flex flex-col gap-2">
            <span className="font-label text-label-sm text-text-secondary">Free</span>
            <ul className="flex flex-col gap-1.5 font-body text-body-sm text-text-secondary">
              <li>• Up to 5 deliverables</li>
              <li>• 20 MB max per file</li>
              <li>• Zero-login magic links</li>
            </ul>
          </div>

          <div className="p-4 rounded-lg bg-surface border border-primary flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="font-title text-title-sm text-text-primary">Pro</span>
              <span className="px-2 py-0.5 rounded-full bg-status-approved-bg text-status-approved font-label text-label-sm">
                Unlimited
              </span>
            </div>
            <ul className="flex flex-col gap-1.5 font-body text-body-sm text-text-primary">
              <li>• Unlimited deliverables</li>
              <li>• Unlimited file size</li>
              <li>• Priority live sync</li>
            </ul>
          </div>
        </div>

        {error && (
          <p
            role="alert"
            className="px-3.5 py-2 rounded-lg bg-status-changes-bg text-status-changes font-body text-body-sm"
          >
            {error}
          </p>
        )}

        <div className="flex items-center justify-end gap-2 pt-1">
          <Button type="button" variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="button" onClick={handleCheckout} disabled={loading}>
            {loading ? "Opening Razorpay..." : "Pay with Razorpay"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
