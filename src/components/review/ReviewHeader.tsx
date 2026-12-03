"use client";

import {
    BadgeCheck,
    CheckCircle2,
    Download,
    Lock,
    StickyNote,
    X,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { StatusBadge } from "@/components/ui/Badge";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { formatShortDate } from "@/lib/utils";
import type { DeliverableStatus, VersionRecord } from "@/types";

interface ReviewHeaderProps {
    title: string;
    status: DeliverableStatus;
    lockDownload: boolean;
    creatorNote: string | null;
    approverName: string | null;
    approvedAt: string | null;
    versions: VersionRecord[];
    activeVersionId: string;
    onSelectVersion: (versionId: string) => void;
    onApproveClick: () => void;
    approving: boolean;
}

export function ReviewHeader({
    title,
    status,
    lockDownload,
    creatorNote,
    approverName,
    approvedAt,
    versions,
    activeVersionId,
    onSelectVersion,
    onApproveClick,
    approving,
}: ReviewHeaderProps) {
    const [noteOpen, setNoteOpen] = useState(false);
    const activeVersion =
        versions.find((v) => v.id === activeVersionId) ?? versions[0];
    const isApproved = status === "approved";
    const downloadUnlocked = !lockDownload || isApproved;

    return (
        <header className="h-16 sticky top-0 z-30 bg-canvas/85 backdrop-blur-sm px-6">
            <div className="max-w-5xl mx-auto h-full flex items-center justify-between gap-4">
                {/* Logo + Deliverable Details in place of brand label */}
                <div className="flex items-center gap-2.5 min-w-0">
                    <BrandLogo href="/" iconOnly />

                    <h1
                        title={title}
                        className="font-title text-title-sm text-text-primary truncate max-w-[160px] sm:max-w-[260px]"
                    >
                        {title}
                    </h1>

                    <select
                        aria-label="Select version"
                        value={activeVersionId}
                        onChange={(e) => onSelectVersion(e.target.value)}
                        className="bg-subtle border border-outline rounded-full pl-2.5 pr-6 py-0.5 font-mono text-mono-sm text-text-primary focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none cursor-pointer shrink-0"
                    >
                        {versions.map((v) => (
                            <option key={v.id} value={v.id}>
                                v{v.versionNumber}
                            </option>
                        ))}
                    </select>

                    <div className="hidden md:inline-flex items-center gap-2 shrink-0">
                        <StatusBadge status={status} />

                        {creatorNote && (
                            <div className="relative">
                                <button
                                    type="button"
                                    onClick={() => setNoteOpen((prev) => !prev)}
                                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-subtle border border-outline hover:bg-outline/40 text-text-primary font-label text-label-sm transition-colors duration-state-change cursor-pointer"
                                >
                                    <StickyNote
                                        className="w-3.5 h-3.5"
                                        aria-hidden="true"
                                    />
                                    <span>Note</span>
                                </button>
                                {noteOpen && (
                                    <div
                                        role="dialog"
                                        aria-label="Creator note"
                                        className="absolute left-0 mt-2 w-72 bg-surface border border-outline rounded-lg p-3.5 stage-shadow z-40 flex flex-col gap-1.5"
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="font-label text-label-sm text-text-primary">
                                                Creator Note
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setNoteOpen(false)
                                                }
                                                aria-label="Close note"
                                                className="text-text-secondary hover:text-text-primary cursor-pointer"
                                            >
                                                <X
                                                    className="w-4 h-4"
                                                    aria-hidden="true"
                                                />
                                            </button>
                                        </div>
                                        <p className="font-body text-body-sm text-text-secondary whitespace-pre-wrap">
                                            {creatorNote}
                                        </p>
                                    </div>
                                )}
                            </div>
                        )}

                        {isApproved && approverName && (
                            <span
                                title={`Approved by ${approverName}${approvedAt ? ` • ${formatShortDate(approvedAt)}` : ""}`}
                                className="hidden lg:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-status-approved-bg text-status-approved font-label text-label-sm"
                            >
                                <BadgeCheck
                                    className="w-3.5 h-3.5"
                                    aria-hidden="true"
                                />
                                <span>{approverName}</span>
                            </span>
                        )}

                        {!downloadUnlocked && (
                            <span
                                title="Download locked until approved"
                                className="inline-flex items-center gap-1 text-text-secondary font-label text-label-sm"
                            >
                                <Lock
                                    className="w-3.5 h-3.5"
                                    aria-hidden="true"
                                />
                            </span>
                        )}

                        {downloadUnlocked && activeVersion?.downloadUrl && (
                            <a
                                href={activeVersion.downloadUrl}
                                download={activeVersion.fileName}
                                className="inline-flex items-center gap-1 px-3 py-1 bg-surface border border-outline hover:bg-subtle rounded-full text-text-primary transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pin-active cursor-pointer"
                            >
                                <Download
                                    className="w-3.5 h-3.5"
                                    aria-hidden="true"
                                />
                                <span className="font-label text-label-sm">
                                    Download
                                </span>
                            </a>
                        )}
                    </div>
                </div>

                {/* Right Pill Nav */}
                <nav
                    aria-label="Studio navigation"
                    className="inline-flex items-center p-1 bg-subtle border border-outline rounded-full gap-1 shrink-0"
                >
                    <Link
                        href="/"
                        className="hidden sm:inline-flex px-3.5 py-1.5 rounded-full text-text-secondary hover:text-text-primary font-label text-label-md transition-colors duration-state-change cursor-pointer"
                    >
                        Home
                    </Link>
                    <span
                        aria-current="page"
                        className="hidden sm:inline-flex px-3.5 py-1.5 rounded-full bg-surface text-text-primary border border-outline font-label text-label-md"
                    >
                        Review Studio
                    </span>
                    <button
                        type="button"
                        disabled={approving || isApproved}
                        onClick={onApproveClick}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-status-approved text-on-primary hover:opacity-90 rounded-full font-label text-label-md transition-opacity duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pin-active disabled:opacity-80 cursor-pointer disabled:cursor-default"
                    >
                        <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                        <span>
                            {approving
                                ? "Approving..."
                                : isApproved
                                  ? "Approved"
                                  : "Approve"}
                        </span>
                    </button>
                </nav>
            </div>
        </header>
    );
}
