import { useEffect, useRef } from "react";
import type { CommunityNotification, NotificationType } from "../../pages/community/types";
import { AppIcon } from "./AppIcon";

function formatRelativeTime(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffSec = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diffSec < 45) return "Just now";
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  if (diffSec < 604800) return `${Math.floor(diffSec / 86400)}d ago`;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function initialsFor(name?: string, username?: string): string {
  return (name || username || "?")
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function renderNotificationBody(notification: CommunityNotification) {
  const actorName = notification.actor?.name || notification.actor?.username || "A member";
  const snippet = notification.metadata?.snippet
    ? typeof notification.metadata.snippet === "string"
      ? notification.metadata.snippet
      : ""
    : "";

  switch (notification.type) {
    case "comment":
      return (
        <>
          <strong>{actorName}</strong> commented:{" "}
          <span className="notif-snippet">{snippet ? `"${snippet}"` : "on your post"}</span>
        </>
      );
    case "acknowledge":
      return (
        <>
          <strong>{actorName}</strong> acknowledged your post.
        </>
      );
    case "connection_request":
      return (
        <>
          <strong>{actorName}</strong> sent you a connection request.
        </>
      );
    case "connection_accepted":
      return (
        <>
          <strong>{actorName}</strong> accepted your connection request.
        </>
      );
    case "mention":
      return (
        <>
          <strong>{actorName}</strong> mentioned you in a post:{" "}
          <span className="notif-snippet">{snippet ? `"${snippet}"` : ""}</span>
        </>
      );
    default:
      return <strong>{actorName} interacted with you.</strong>;
  }
}

function getNotificationTypeBadge(type: NotificationType) {
  switch (type) {
    case "comment":
      return <span className="notif-badge-icon badge-comment">💬</span>;
    case "acknowledge":
      return <span className="notif-badge-icon badge-ack">★</span>;
    case "connection_request":
      return <span className="notif-badge-icon badge-connect">👤</span>;
    case "connection_accepted":
      return <span className="notif-badge-icon badge-accepted">✓</span>;
    case "mention":
      return <span className="notif-badge-icon badge-mention">@</span>;
  }
}

export function NotificationDropdown({
  notifications,
  unreadCount,
  loading,
  isOpen,
  onClose,
  onMarkAsRead,
  onMarkAllAsRead,
}: {
  notifications: CommunityNotification[];
  unreadCount: number;
  loading: boolean;
  isOpen: boolean;
  onClose: () => void;
  onMarkAsRead: (id: number) => void;
  onMarkAllAsRead: () => void;
}) {
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close when clicking outside
  useEffect(() => {
    if (!isOpen) return;

    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        onClose();
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="notif-dropdown-card" ref={dropdownRef}>
      <div className="notif-dropdown-header">
        <div className="notif-header-title">
          <h3>Notifications</h3>
          {unreadCount > 0 && <span className="notif-unread-pill">{unreadCount} new</span>}
        </div>
        {unreadCount > 0 && (
          <button
            type="button"
            className="notif-mark-all-btn"
            onClick={onMarkAllAsRead}
          >
            Mark all as read
          </button>
        )}
      </div>

      <div className="notif-dropdown-list">
        {loading && notifications.length === 0 ? (
          <div className="notif-loading">
            <div className="notif-loading-spinner" />
            <span>Loading notifications...</span>
          </div>
        ) : notifications.length === 0 ? (
          <div className="notif-empty">
            <div className="notif-empty-icon">
              <AppIcon name="bell" size={24} />
            </div>
            <p>You&apos;re all caught up!</p>
            <small>No new notifications right now.</small>
          </div>
        ) : (
          notifications.map((notif) => (
            <div
              key={notif.id}
              className={`notif-item ${!notif.isRead ? "unread" : ""}`}
              onClick={() => {
                if (!notif.isRead) {
                  onMarkAsRead(notif.id);
                }
              }}
            >
              <div className="notif-avatar-wrap">
                <span className="notif-avatar">
                  {initialsFor(notif.actor?.name, notif.actor?.username)}
                </span>
                {getNotificationTypeBadge(notif.type)}
              </div>

              <div className="notif-content">
                <p className="notif-text">{renderNotificationBody(notif)}</p>
                <span className="notif-time">{formatRelativeTime(notif.createdAt)}</span>
              </div>

              {!notif.isRead && <span className="notif-unread-dot" title="Unread" />}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
