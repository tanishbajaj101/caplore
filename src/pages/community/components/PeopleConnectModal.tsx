import { useCallback, useEffect, useRef, useState } from "react";
import { initialsFor } from "../../../utils/person";
import { requestCommunityJson } from "../api";
import type { DiscoverMember } from "../types";
import { CommunityIcon } from "./CommunityIcon";

type PeopleConnectModalProps = {
  isOpen: boolean;
  onClose: () => void;
  token: string;
  onSendConnectionRequest: (receiverUsername: string) => Promise<void>;
  onRespondToRequest?: (requestId: number, nextStatus: "accepted" | "rejected") => Promise<void>;
  busyIds: Set<string>;
};

const CATEGORY_PILLS = [
  { id: "all", label: "All" },
  { id: "connected", label: "Connected" },
  { id: "requests", label: "Requests" },
  { id: "family_offices", label: "Family Offices" },
  { id: "portfolio_managers", label: "Portfolio Managers" },
  { id: "founders", label: "Founders" },
];

const AVATAR_PALETTE = [
  { bg: "#F0E6CB", text: "#8A6A28" },
  { bg: "#CFDADD", text: "#3D6470" },
  { bg: "#C8DDD2", text: "#3D7058" },
  { bg: "#E4D5C8", text: "#7A5A48" },
  { bg: "#DEDAD4", text: "#6B6560" },
];

function getMemberAvatarColors(seed: string) {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  return AVATAR_PALETTE[hash % AVATAR_PALETTE.length];
}

export function PeopleConnectModal({
  isOpen,
  onClose,
  token,
  onSendConnectionRequest,
  onRespondToRequest,
  busyIds,
}: PeopleConnectModalProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [members, setMembers] = useState<DiscoverMember[]>([]);
  const [totalMembers, setTotalMembers] = useState(0);
  const [connectedCount, setConnectedCount] = useState(0);
  const [requestCount, setRequestCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionStates, setActionStates] = useState<Record<string, "pending" | "accepted" | "rejected">>({});

  const isFirstRender = useRef(true);

  const fetchMembers = useCallback(
    async (q: string, category: string, showLoader: boolean = true) => {
      if (!token) return;
      if (showLoader) setLoading(true);
      try {
        const params = new URLSearchParams();
        if (q.trim()) params.append("q", q.trim());
        if (category !== "all") params.append("category", category);

        const queryString = params.toString();
        const endpoint = `/api/community/connections/discover${queryString ? `?${queryString}` : ""}`;

        const result = await requestCommunityJson<{
          members: DiscoverMember[];
          totalMembers: number;
          connectedCount: number;
          requestCount?: number;
        }>(endpoint, token);

        setMembers(result.members ?? []);
        setTotalMembers(result.totalMembers ?? 0);
        setConnectedCount(result.connectedCount ?? 0);
        if (typeof result.requestCount === "number") {
          setRequestCount(result.requestCount);
        }
        setLoadError(null);
      } catch (error) {
        console.error("Could not fetch discover members:", error);
        setLoadError(error instanceof Error ? error.message : "Could not load members.");
      } finally {
        setLoading(false);
      }
    },
    [token],
  );

  // Single unified controller to prevent shuttering/double requests
  useEffect(() => {
    if (!isOpen) {
      isFirstRender.current = true;
      return;
    }

    if (isFirstRender.current) {
      isFirstRender.current = false;
      void fetchMembers(searchQuery, selectedCategory, true);
      return;
    }

    const timer = setTimeout(() => {
      void fetchMembers(searchQuery, selectedCategory, false);
    }, 200);

    return () => clearTimeout(timer);
  }, [isOpen, searchQuery, selectedCategory, fetchMembers]);

  // Escape key listener
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  const handleConnect = async (username: string) => {
    setActionStates((prev) => ({ ...prev, [username]: "pending" }));
    try {
      await onSendConnectionRequest(username);
      void fetchMembers(searchQuery, selectedCategory, false);
    } catch {
      setActionStates((prev) => {
        const next = { ...prev };
        delete next[username];
        return next;
      });
    }
  };

  const handleAccept = async (username: string, connectionId: number) => {
    if (!onRespondToRequest) return;
    setActionStates((prev) => ({ ...prev, [username]: "accepted" }));
    setConnectedCount((prev) => prev + 1);
    setRequestCount((prev) => Math.max(0, prev - 1));
    try {
      await onRespondToRequest(connectionId, "accepted");
      void fetchMembers(searchQuery, selectedCategory, false);
    } catch {
      setActionStates((prev) => {
        const next = { ...prev };
        delete next[username];
        return next;
      });
      setConnectedCount((prev) => Math.max(0, prev - 1));
    }
  };

  const handleReject = async (username: string, connectionId: number) => {
    if (!onRespondToRequest) return;
    setActionStates((prev) => ({ ...prev, [username]: "rejected" }));
    setRequestCount((prev) => Math.max(0, prev - 1));
    try {
      await onRespondToRequest(connectionId, "rejected");
      void fetchMembers(searchQuery, selectedCategory, false);
    } catch {
      setActionStates((prev) => {
        const next = { ...prev };
        delete next[username];
        return next;
      });
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="people-modal-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="presentation"
    >
      <div
        className="people-modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="people-modal-heading"
      >
        {/* Modal Header */}
        <div className="people-modal-head">
          <h2 id="people-modal-heading" className="people-modal-title">
            People to Connect With
          </h2>
          <button
            type="button"
            className="people-modal-close"
            onClick={onClose}
            aria-label="Close dialog"
          >
            <CommunityIcon name="x" size={16} />
          </button>
        </div>

        {/* Search Bar */}
        <div className="people-modal-search-wrap">
          <div className="people-modal-search-box">
            <CommunityIcon name="search" size={14} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, firm, or role"
              autoFocus
            />
            {searchQuery && (
              <button
                type="button"
                className="people-search-clear"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
              >
                <CommunityIcon name="x" size={12} />
              </button>
            )}
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="people-modal-pills">
          {CATEGORY_PILLS.map((pill) => {
            const isRequests = pill.id === "requests";
            const isConnected = pill.id === "connected";
            return (
              <button
                key={pill.id}
                type="button"
                className={`people-pill-btn ${selectedCategory === pill.id ? "active" : ""}`}
                onClick={() => setSelectedCategory(pill.id)}
              >
                <span>{pill.label}</span>
                {isRequests && requestCount > 0 && (
                  <span className="people-pill-badge">{requestCount}</span>
                )}
                {isConnected && connectedCount > 0 && (
                  <span className="people-pill-badge connected-badge">{connectedCount}</span>
                )}
              </button>
            );
          })}
        </div>

        {/* Members List Container */}
        <div className="people-modal-list">
          {loadError ? (
            <div className="people-modal-empty">
              <p>{loadError}</p>
            </div>
          ) : loading && members.length === 0 ? (
            <div className="people-modal-skeleton-wrap">
              {[1, 2, 3, 4].map((idx) => (
                <div className="people-row-skeleton" key={idx}>
                  <div className="skeleton-avatar-circle" />
                  <div className="skeleton-row-details">
                    <div className="skeleton-line skeleton-line-name" />
                    <div className="skeleton-line skeleton-line-role" />
                    <div className="skeleton-line skeleton-line-location" />
                  </div>
                  <div className="skeleton-btn-pill" />
                </div>
              ))}
            </div>
          ) : members.length > 0 ? (
            members.map((member) => {
              const avatar = getMemberAvatarColors(member.username);
              const status = actionStates[member.username] || member.connectionStatus;
              const isBusy = busyIds.has(`connect:${member.username}`) || busyIds.has(`respond:${member.connectionId}`);

              if (status === "rejected") return null;

              return (
                <div className="people-member-row" key={member.id}>
                  {/* Avatar */}
                  <a
                    href={`/profile/${member.username}`}
                    className="people-member-avatar-link"
                    style={{ background: avatar.bg, color: avatar.text }}
                  >
                    <span>{initialsFor(member.name, member.username)}</span>
                  </a>

                  {/* Details */}
                  <div className="people-member-info">
                    <div className="people-member-name-row">
                      <a href={`/profile/${member.username}`} className="people-member-name">
                        <strong>{member.name}</strong>
                      </a>
                      {member.isVerified && (
                        <span className="people-verified-icon" title="Verified Member">
                          <CommunityIcon name="verified-gold" size={13} />
                        </span>
                      )}
                    </div>
                    {member.headline && (
                      <p className="people-member-headline">{member.headline}</p>
                    )}
                    {member.location && (
                      <p className="people-member-location">{member.location}</p>
                    )}
                  </div>

                  {/* Connection Action Button */}
                  <div className="people-member-action">
                    {status === "accepted" ? (
                      <button type="button" className="people-btn-connected" disabled>
                        Connected
                      </button>
                    ) : status === "pending" ? (
                      <button type="button" className="people-btn-pending" disabled>
                        Requested
                      </button>
                    ) : status === "incoming" && member.connectionId ? (
                      <div className="people-action-dual">
                        <button
                          type="button"
                          className="people-btn-connect"
                          disabled={isBusy}
                          onClick={() => void handleAccept(member.username, member.connectionId!)}
                        >
                          Accept
                        </button>
                        <button
                          type="button"
                          className="people-btn-reject"
                          disabled={isBusy}
                          onClick={() => void handleReject(member.username, member.connectionId!)}
                          aria-label="Reject request"
                        >
                          Decline
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        className="people-btn-connect"
                        disabled={isBusy}
                        onClick={() => void handleConnect(member.username)}
                      >
                        {isBusy ? "Connecting…" : "Connect"}
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          ) : (
            <div className="people-modal-empty">
              <p>
                {selectedCategory === "connected"
                  ? "You don't have any connected members yet."
                  : selectedCategory === "requests"
                  ? "No connection requests right now."
                  : "No members found matching your search."}
              </p>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="people-modal-footer">
          <span className="people-footer-total">{totalMembers} members</span>
          <div className="people-footer-stats">
            {requestCount > 0 && (
              <span className="people-footer-requests">{requestCount} requests</span>
            )}
            <span className="people-footer-connected">{connectedCount} connected</span>
          </div>
        </div>
      </div>
    </div>
  );
}
