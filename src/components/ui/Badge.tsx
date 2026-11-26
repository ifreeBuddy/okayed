import type { DeliverableStatus } from "@/types";

const STATUS_CONFIG: Record<
  DeliverableStatus,
  { label: string; bgClass: string; textClass: string; dotClass: string }
> = {
  approved: {
    label: "Approved",
    bgClass: "bg-status-approved-bg",
    textClass: "text-status-approved",
    dotClass: "bg-status-approved",
  },
  pending: {
    label: "Pending Review",
    bgClass: "bg-status-pending-bg",
    textClass: "text-status-pending",
    dotClass: "bg-status-pending",
  },
  changes_requested: {
    label: "Changes Requested",
    bgClass: "bg-status-changes-bg",
    textClass: "text-status-changes",
    dotClass: "bg-status-changes",
  },
};

export function StatusBadge({ status }: { status: DeliverableStatus }) {
  const cfg = STATUS_CONFIG[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full ${cfg.bgClass} ${cfg.textClass}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dotClass}`} aria-hidden="true" />
      <span className="font-label text-label-sm">{cfg.label}</span>
    </span>
  );
}

export function VersionBadge({ version }: { version: number }) {
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-subtle text-text-secondary border border-outline font-mono text-mono-sm shrink-0">
      v{version}
    </span>
  );
}
