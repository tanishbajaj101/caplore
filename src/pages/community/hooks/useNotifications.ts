import { useState, useEffect, useCallback, useRef } from "react";
import type { CommunityNotification } from "../types";
import { requestCommunityJson } from "../api";

export function useNotifications(token: string | null) {
  const [notifications, setNotifications] = useState<CommunityNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [hasMore, setHasMore] = useState(false);

  const eventSourceRef = useRef<EventSource | null>(null);

  const fetchNotifications = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const data = await requestCommunityJson<{
        notifications: CommunityNotification[];
        unreadCount: number;
        hasMore: boolean;
      }>("/api/community/notifications?limit=25", token);

      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
      setHasMore(data.hasMore || false);
    } catch (error) {
      console.error("Failed to fetch notifications:", error);
    } finally {
      setLoading(false);
    }
  }, [token]);

  // Initial fetch on mount / token change
  useEffect(() => {
    void fetchNotifications();
  }, [fetchNotifications]);

  // Real-time Server-Sent Events (SSE) stream listener
  useEffect(() => {
    if (!token) return;

    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
    }

    const sseUrl = `/api/community/notifications/stream?token=${encodeURIComponent(token)}`;
    const es = new EventSource(sseUrl);
    eventSourceRef.current = es;

    es.addEventListener("connected", (e) => {
      try {
        const payload = JSON.parse((e as MessageEvent).data) as { unreadCount: number };
        if (typeof payload.unreadCount === "number") {
          setUnreadCount(payload.unreadCount);
        }
      } catch (err) {
        console.error("Error parsing SSE connected payload:", err);
      }
    });

    es.addEventListener("notification", (e) => {
      try {
        const payload = JSON.parse((e as MessageEvent).data) as {
          notification: CommunityNotification;
          unreadCount: number;
        };

        if (payload.notification) {
          setNotifications((prev) => {
            // Deduplicate if already present
            const exists = prev.some((n) => n.id === payload.notification.id);
            if (exists) return prev;
            return [payload.notification, ...prev];
          });
        }
        if (typeof payload.unreadCount === "number") {
          setUnreadCount(payload.unreadCount);
        }
      } catch (err) {
        console.error("Error parsing SSE notification event:", err);
      }
    });

    es.addEventListener("unread_count", (e) => {
      try {
        const payload = JSON.parse((e as MessageEvent).data) as { unreadCount: number };
        if (typeof payload.unreadCount === "number") {
          setUnreadCount(payload.unreadCount);
        }
      } catch (err) {
        console.error("Error parsing SSE unread_count event:", err);
      }
    });

    es.onerror = () => {
      // Reconnection handled automatically by browser EventSource
    };

    return () => {
      es.close();
      eventSourceRef.current = null;
    };
  }, [token]);

  const markAsRead = useCallback(
    async (id: number) => {
      if (!token) return;
      // Optimistic update
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)),
      );
      setUnreadCount((prev) => Math.max(prev - 1, 0));

      try {
        await requestCommunityJson<{ success: boolean; unreadCount: number }>(
          `/api/community/notifications/${id}/read`,
          token,
          { method: "POST" },
        );
      } catch (error) {
        console.error(`Failed to mark notification ${id} as read:`, error);
      }
    },
    [token],
  );

  const markAllAsRead = useCallback(async () => {
    if (!token) return;
    // Optimistic update
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnreadCount(0);

    try {
      await requestCommunityJson<{ success: boolean; unreadCount: number }>(
        "/api/community/notifications/read-all",
        token,
        { method: "POST" },
      );
    } catch (error) {
      console.error("Failed to mark all notifications as read:", error);
    }
  }, [token]);

  const toggleDropdown = useCallback(() => {
    setDropdownOpen((prev) => !prev);
  }, []);

  const closeDropdown = useCallback(() => {
    setDropdownOpen(false);
  }, []);

  return {
    notifications,
    unreadCount,
    loading,
    hasMore,
    dropdownOpen,
    toggleDropdown,
    closeDropdown,
    markAsRead,
    markAllAsRead,
    refreshNotifications: fetchNotifications,
  };
}
