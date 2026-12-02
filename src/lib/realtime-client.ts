"use client";

import {
  createRealtimeClient,
  type LiveQueryState,
  type RealtimeClient,
} from "@neon/realtime/client";
import { useEffect, useRef, useState } from "react";

let sharedClient: RealtimeClient | null = null;

export function getRealtimeClient(): RealtimeClient | null {
  const url = process.env.NEXT_PUBLIC_NEON_REALTIME_URL;
  if (!url || (!url.startsWith("wss://") && !url.startsWith("ws://"))) {
    return null;
  }
  if (!sharedClient) {
    sharedClient = createRealtimeClient({ url });
  }
  return sharedClient;
}

type SealedQueryParam<Row> = Parameters<RealtimeClient["subscribe"]>[0] & {
  readonly __rowType?: Row;
};

interface UseLiveQueryOptions<Row> {
  sealedQuery: SealedQueryParam<Row> | null;
  initialData: Row[];
  onData: (rows: Row[]) => void;
  onRefresh?: () => Promise<SealedQueryParam<Row> | null>;
}

/**
 * Subscribes to a sealed Neon Realtime query, invoking `onData` when live updates arrive
 * and automatically renewing expired capabilities.
 */
export function useLiveQuery<Row>({
  sealedQuery,
  initialData,
  onData,
  onRefresh,
}: UseLiveQueryOptions<Row>) {
  const [status, setStatus] = useState<LiveQueryState["status"]>(
    sealedQuery ? "connecting" : "closed"
  );
  const onDataRef = useRef(onData);
  const onRefreshRef = useRef(onRefresh);
  const initialDataRef = useRef(initialData);

  useEffect(() => {
    onDataRef.current = onData;
  }, [onData]);

  useEffect(() => {
    onRefreshRef.current = onRefresh;
  }, [onRefresh]);

  useEffect(() => {
    initialDataRef.current = initialData;
  }, [initialData]);

  useEffect(() => {
    if (!sealedQuery) return;
    const client = getRealtimeClient();
    if (!client) return;

    const subscription = client.subscribe(sealedQuery, {
      initialData: initialDataRef.current as never,
    });

    let renewing = false;
    const stop = subscription.onChange((snapshot) => {
      setStatus(snapshot.status);
      if (snapshot.data) {
        onDataRef.current(snapshot.data as Row[]);
      }
      if (snapshot.status === "stale" && !renewing && onRefreshRef.current) {
        renewing = true;
        void onRefreshRef
          .current()
          .then((nextQuery) => {
            if (nextQuery) {
              return subscription.renew(nextQuery as never);
            }
          })
          .catch(() => {})
          .finally(() => {
            renewing = false;
          });
      }
    });

    return () => {
      stop();
      subscription.unsubscribe();
    };
  }, [sealedQuery]);

  return { status };
}
