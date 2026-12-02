export type DeliverableStatus = "pending" | "changes_requested" | "approved";
export type NoteVisibility = "private" | "shared";
export type CreatorPlan = "free" | "pro";

export interface CreatorEntitlements {
  plan: CreatorPlan;
  isPro: boolean;
  maxDeliverables: number | null;
  maxFileSizeBytes: number | null;
  deliverableCount: number;
}

export interface DeliverableSummary {
  id: string;
  title: string;
  magicToken: string;
  status: DeliverableStatus;
  lockDownload: boolean;
  creatorNote: string | null;
  noteVisibility: NoteVisibility;
  approverName: string | null;
  approvedAt: string | null;
  currentVersion: number;
  commentCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface VersionRecord {
  id: string;
  deliverableId: string;
  versionNumber: number;
  fileName: string;
  fileType: string;
  fileSize: number;
  createdAt: string;
  previewUrl: string;
  downloadUrl: string | null;
}

export interface CommentRecord {
  id: string;
  versionId: string;
  authorName: string;
  body: string;
  xPos: number | null;
  yPos: number | null;
  videoTimestamp: number | null;
  createdAt: string;
}

export interface ReviewPayload {
  deliverable: {
    id: string;
    title: string;
    magicToken: string;
    status: DeliverableStatus;
    lockDownload: boolean;
    creatorNote: string | null;
    approverName: string | null;
    approvedAt: string | null;
  };
  versions: VersionRecord[];
  comments: CommentRecord[];
}
