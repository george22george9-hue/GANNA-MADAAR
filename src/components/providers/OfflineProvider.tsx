"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { useToast } from "./ToastProvider";

interface QueuedAction {
  id: string;
  url: string;
  method: string;
  body: unknown;
  createdAt: number;
}

interface OfflineContextValue {
  isOnline: boolean;
  pendingCount: number;
  safeMutate: (url: string, method: string, body: unknown) => Promise<Response | null>;
  syncNow: () => Promise<void>;
}

const STORAGE_KEY = "noura_offline_queue_v1";

const OfflineContext = createContext<OfflineContextValue>({
  isOnline: true,
  pendingCount: 0,
  safeMutate: async () => null,
  syncNow: async () => {},
});

export function OfflineProvider({ children }: { children: React.ReactNode }) {
  const [isOnline, setIsOnline] = useState(true);
  const [pendingCount, setPendingCount] = useState(0);
  const { showToast } = useToast();

  const readQueue = (): QueuedAction[] => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  };

  const writeQueue = (q: QueuedAction[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(q));
      setPendingCount(q.length);
    } catch {
      // ignore storage quota errors
    }
  };

  const syncNow = useCallback(async () => {
    if (!navigator.onLine) return;
    const queue = readQueue();
    if (queue.length === 0) return;

    const remaining: QueuedAction[] = [];
    let synced = 0;

    for (const item of queue) {
      try {
        const res = await fetch(item.url, {
          method: item.method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(item.body),
        });
        if (res.ok) {
          synced++;
        } else if (res.status >= 500) {
          remaining.push(item);
        }
      } catch {
        remaining.push(item);
      }
    }

    writeQueue(remaining);
    if (synced > 0) {
      showToast(`تمت مزامنة ${synced} تحديثًا بأمان`, "success");
    }
  }, [showToast]);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
    setIsOnline(navigator.onLine);
    setPendingCount(readQueue().length);

    const handleOnline = () => {
      setIsOnline(true);
      syncNow();
    };
    const handleOffline = () => {
      setIsOnline(false);
      showToast("أنتِ الآن دون اتصال — سيتم حفظ التغييرات ومزامنتها تلقائيًا", "info");
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    if (navigator.onLine) {
      syncNow();
    }

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [syncNow, showToast]);

  const safeMutate = useCallback(
    async (url: string, method: string, body: unknown): Promise<Response | null> => {
      if (!navigator.onLine) {
        const q = readQueue();
        q.push({
          id: Math.random().toString(36).slice(2),
          url,
          method,
          body,
          createdAt: Date.now(),
        });
        writeQueue(q);
        return null;
      }

      try {
        return await fetch(url, {
          method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
      } catch {
        const q = readQueue();
        q.push({
          id: Math.random().toString(36).slice(2),
          url,
          method,
          body,
          createdAt: Date.now(),
        });
        writeQueue(q);
        return null;
      }
    },
    []
  );

  return (
    <OfflineContext.Provider value={{ isOnline, pendingCount, safeMutate, syncNow }}>
      {children}
    </OfflineContext.Provider>
  );
}

export const useOffline = () => useContext(OfflineContext);
