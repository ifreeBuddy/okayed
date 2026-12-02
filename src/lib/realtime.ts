import { createRealtime, pgParam, rawSql } from "@neon/realtime/server";
import type { DeliverableStatus, NoteVisibility } from "@/types";

export interface LiveDeliverableRow {
  id: string;
  title: string;
  magic_token: string;
  status: DeliverableStatus;
  lock_download: boolean;
  creator_note: string | null;
  note_visibility: NoteVisibility;
  approver_name: string | null;
  approved_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface LiveReviewDeliverableRow {
  id: string;
  status: DeliverableStatus;
  creator_note: string | null;
  note_visibility: NoteVisibility;
  approver_name: string | null;
  approved_at: string | null;
}

export interface LiveCommentRow {
  id: string;
  version_id: string;
  author_name: string;
  body: string;
  x_pos: number | null;
  y_pos: number | null;
  video_timestamp: number | null;
  created_at: string;
}

export function isRealtimeConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_NEON_REALTIME_URL ?? "";
  const secret = process.env.NEON_REALTIME_SECRET ?? "";
  return Boolean(
    secret.length >= 16 &&
      (url.startsWith("wss://") || url.startsWith("ws://"))
  );
}

function getRealtimeInstance() {
  return createRealtime({
    secret: process.env.NEON_REALTIME_SECRET!,
    db: process.env.NEON_REALTIME_DB || "neondb",
  });
}

/**
 * Seals live queries for a creator's dashboard deliverables list.
 */
export async function sealDashboardDeliverablesQuery(creatorId: string) {
  if (!isRealtimeConfigured()) return null;
  const realtime = getRealtimeInstance();
  const query = rawSql<LiveDeliverableRow>(
    `select id, title, magic_token, status, lock_download, creator_note, note_visibility,
            approver_name, approved_at, created_at, updated_at
       from deliverables
      where creator_id = $1
      order by updated_at desc`,
    [creatorId]
  );
  return realtime.seal({ query });
}

/**
 * Seals live queries for a public client review studio (deliverable status + comments).
 */
export async function sealReviewQueries(params: {
  deliverableId: string;
  versionIds: string[];
}) {
  if (!isRealtimeConfigured()) return null;
  const realtime = getRealtimeInstance();

  const deliverableQuery = rawSql<LiveReviewDeliverableRow>(
    `select id, status, creator_note, note_visibility, approver_name, approved_at
       from deliverables
      where id = $1`,
    [pgParam.text("uuid", params.deliverableId)]
  );

  const commentsQuery = rawSql<LiveCommentRow>(
    `select id, version_id, author_name, body, x_pos, y_pos, video_timestamp, created_at
       from comments
      where version_id = any($1)
      order by created_at asc`,
    [pgParam.array("uuid", params.versionIds)]
  );

  const [sealedDeliverable, sealedComments] = await Promise.all([
    realtime.seal({ query: deliverableQuery }),
    realtime.seal({ query: commentsQuery }),
  ]);

  return {
    sealedDeliverable,
    sealedComments,
  };
}
