"use client";

import { ChevronDown, CircleUser, LogOut, Plus, Zap } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { authClient } from "@/lib/auth-client";

interface DashboardHeaderProps {
  creatorName: string;
  isPro?: boolean;
  onNewDeliverable?: () => void;
  onUpgradeClick?: () => void;
}

export function DashboardHeader({
  creatorName,
  isPro = false,
  onNewDeliverable,
  onUpgradeClick,
}: DashboardHeaderProps) {
  const router = useRouter();
  const menuRef = useRef<HTMLDivElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    function handleOutsideClick(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    }
    window.addEventListener("mousedown", handleOutsideClick);
    return () => window.removeEventListener("mousedown", handleOutsideClick);
  }, [menuOpen]);

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await authClient.signOut();
      router.push("/login");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <header className="h-16 sticky top-0 z-30 bg-canvas/85 backdrop-blur-sm">
      <div className="max-w-[1040px] mx-auto h-full px-6 flex items-center justify-between gap-4">
        <BrandLogo href="/" />

        <nav
          aria-label="Primary navigation"
          className="inline-flex items-center p-1 bg-subtle border border-outline rounded-full gap-1"
        >
          {onNewDeliverable && (
            <button
              type="button"
              onClick={onNewDeliverable}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pin-active cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>New</span>
            </button>
          )}

          <div ref={menuRef} className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              aria-label="Account menu"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-text-secondary hover:text-text-primary hover:bg-surface font-label text-label-md transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pin-active cursor-pointer"
            >
              <CircleUser className="w-4 h-4" />
              <span className="hidden md:inline">Account</span>
              <ChevronDown className="w-4 h-4" />
            </button>

            {menuOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-48 bg-surface border border-outline rounded-lg p-1.5 stage-shadow flex flex-col gap-1 z-40"
              >
                <div className="px-3 py-1.5 border-b border-outline">
                  <p className="font-label text-label-sm text-text-primary truncate">
                    {creatorName}
                  </p>
                  <p className="font-body text-body-sm text-text-secondary">
                    {isPro ? "Pro Plan • Unlimited" : "Free Plan • 5 max"}
                  </p>
                </div>
                {!isPro && onUpgradeClick && (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      onUpgradeClick();
                    }}
                    className="w-full text-left px-3 py-2 rounded-md font-label text-label-sm text-text-primary hover:bg-subtle transition-colors duration-state-change flex items-center gap-2 cursor-pointer"
                  >
                    <Zap className="w-4 h-4" />
                    <span>Upgrade to Pro</span>
                  </button>
                )}
                <button
                  type="button"
                  role="menuitem"
                  onClick={handleSignOut}
                  disabled={signingOut}
                  className="w-full text-left px-3 py-2 rounded-md font-label text-label-sm text-status-changes hover:bg-status-changes-bg transition-colors duration-state-change flex items-center gap-2 disabled:opacity-50 cursor-pointer"
                >
                  <LogOut className="w-4 h-4" aria-hidden="true" />
                  <span>{signingOut ? "Signing out..." : "Sign Out"}</span>
                </button>
              </div>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
