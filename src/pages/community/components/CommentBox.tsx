import { useEffect, useRef, useState, type FormEvent } from "react";
import { CommunityIcon } from "./CommunityIcon";

export type ViewerComment = {
  id: string | number;
  parentCommentId?: number | null;
  authorUsername?: string;
  authorName: string;
  initials: string;
  timeAgo: string;
  role?: string;
  body: string;
  acknowledgeCount?: number;
  acknowledgedByMe?: boolean;
  replies?: ViewerComment[];
};

type CommentBoxProps = {
  insightfulCount: number;
  insightfulActive?: boolean;
  onToggleInsightful?: () => void;
  commentCount: number;
  expanded: boolean;
  onToggleComments?: () => void;
  onShare?: () => void;
  shareCount: number;
  shareActive?: boolean;
  bookmarked?: boolean;
  onToggleBookmark?: () => void;
  sortLabel?: string;
  viewerInitials: string;
  commentDraft: string;
  onChangeDraft: (value: string) => void;
  onSubmitComment: (parentCommentId?: number | null, customText?: string) => Promise<void> | void;
  submitDisabled?: boolean;
  viewerComments?: ViewerComment[];
  onLoadMoreComments?: () => void;
  hasMoreComments?: boolean;
};

const SORT_OPTIONS = [
  { value: "relevant", label: "Most relevant" },
  { value: "newest", label: "Newest" },
  { value: "oldest", label: "Oldest" },
];

export function CommentBox({
  insightfulCount,
  insightfulActive,
  onToggleInsightful,
  commentCount,
  expanded,
  onToggleComments,
  onShare,
  shareCount,
  shareActive,
  bookmarked,
  onToggleBookmark,
  viewerInitials,
  commentDraft,
  onChangeDraft,
  onSubmitComment,
  submitDisabled,
  viewerComments = [],
  onLoadMoreComments,
  hasMoreComments,
}: CommentBoxProps) {
  const [replyingToId, setReplyingToId] = useState<string | number | null>(null);
  const [replyDrafts, setReplyDrafts] = useState<Record<string | number, string>>({});
  const [sortOrder, setSortOrder] = useState<string>("relevant");
  const [sortOpen, setSortOpen] = useState(false);
  const [acknowledgedState, setAcknowledgedState] = useState<Record<string | number, boolean>>({});
  const [followingState, setFollowingState] = useState<Record<string, boolean>>({});

  const toggleAcknowledge = (id: string | number) => {
    setAcknowledgedState((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleFollow = (usernameOrId: string) => {
    setFollowingState((prev) => ({ ...prev, [usernameOrId]: !prev[usernameOrId] }));
  };

  const handleReplySubmit = async (parentId: string | number) => {
    const text = (replyDrafts[parentId] ?? "").trim();
    if (!text) return;
    const parentNum = typeof parentId === "number" ? parentId : Number.parseInt(String(parentId), 10);
    await onSubmitComment(Number.isNaN(parentNum) ? null : parentNum, text);
    setReplyDrafts((prev) => ({ ...prev, [parentId]: "" }));
    setReplyingToId(null);
  };

  const sortWrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!sortOpen) return;
    const handleOutsideClick = (event: MouseEvent) => {
      if (sortWrapRef.current && !sortWrapRef.current.contains(event.target as Node)) {
        setSortOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [sortOpen]);

  const currentSortLabel = SORT_OPTIONS.find((s) => s.value === sortOrder)?.label || "Most relevant";

  // Sort top-level comments based on selected option
  const sortedComments = [...viewerComments].sort((a, b) => {
    if (sortOrder === "newest") {
      return Number(b.id) - Number(a.id);
    }
    if (sortOrder === "oldest") {
      return Number(a.id) - Number(b.id);
    }
    return 0; // Default relevant order
  });

  return (
    <div className="comment-box">
      {!expanded && (
        <>
          <div className="comment-box-header">
            <div className="comment-box-reactions">
              <button
                type="button"
                className={`reaction-btn ${insightfulActive ? "active" : ""}`}
                onClick={onToggleInsightful}
                title={insightfulActive ? "Unlike" : "Like"}
              >
                <CommunityIcon name="heart" size={14} />
                <span>{insightfulCount}</span>
              </button>

              <button
                type="button"
                className="reaction-btn"
                onClick={onToggleComments}
                title="Comments"
              >
                <CommunityIcon name="comment" size={14} />
                <span>{commentCount} {commentCount === 1 ? "Comment" : "Comments"}</span>
              </button>

              <button
                type="button"
                className={`reaction-btn ${shareActive ? "active" : ""}`}
                onClick={onShare}
                title="Share post"
              >
                <CommunityIcon name="share" size={14} />
                <span>Share</span>
              </button>

              <button
                type="button"
                className={`reaction-btn ${bookmarked ? "active" : ""}`}
                onClick={onToggleBookmark}
                title={bookmarked ? "Saved" : "Save post"}
              >
                <CommunityIcon name="bookmark" size={14} />
                <span>{bookmarked ? "Saved" : "Save"}</span>
              </button>
            </div>
          </div>

          {viewerComments.length > 0 && (
            <div
              className="comment-preview-list"
              onClick={onToggleComments}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onToggleComments?.();
                }
              }}
              title="Click to view all comments and reply"
            >
              {viewerComments.slice(0, 2).map((comment) => (
                <div key={comment.id} className="comment-preview-item">
                  <p className="comment-preview-text">
                    <strong className="comment-preview-author">{comment.authorName}</strong>
                    <span>{comment.body}</span>
                  </p>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {expanded && (
        <div className="comment-expanded-section">
          {/* Top Bar Counters with Close button */}
          <div className="comment-expanded-topbar">
            <div className="comment-expanded-counters">
              <span className="expanded-counter-item">
                <CommunityIcon name="sparkle" size={13} />
                <b>Insightful</b> {insightfulCount}
              </span>
              <span className="expanded-counter-item">
                <CommunityIcon name="comment" size={13} />
                <b>Comments</b> {commentCount}
              </span>
              <span className="expanded-counter-item">
                <CommunityIcon name="share" size={13} />
                <b>Shares</b> {shareCount}
              </span>
            </div>
            <button
              type="button"
              className="comment-close-btn"
              onClick={onToggleComments}
              aria-label="Close comments"
              title="Close comments"
            >
              <CommunityIcon name="x" size={15} />
            </button>
          </div>

          <div className="comment-topbar-divider" />

          {/* Endorsement Tagline */}
          {insightfulCount > 0 && (
            <div className="comment-endorsed-banner">
              <CommunityIcon name="sparkle" size={12} />
              <span>Endorsed by {insightfulCount} {insightfulCount === 1 ? "member" : "members"} in your network</span>
            </div>
          )}

          {/* Main Comment Composer */}
          <form
            className="comment-composer-row"
            onSubmit={(event: FormEvent<HTMLFormElement>) => {
              event.preventDefault();
              void onSubmitComment();
            }}
          >
            <i className="comment-composer-avatar" style={{ background: "#A67C43", color: "#FFFFFF" }}>
              {viewerInitials}
            </i>
            <div className="comment-composer-input">
              <input
                value={commentDraft}
                onChange={(event) => onChangeDraft(event.target.value)}
                placeholder="Add a comment or ask a question..."
                maxLength={1200}
              />
              <button type="submit" disabled={submitDisabled || !commentDraft.trim()} aria-label="Post comment">
                <CommunityIcon name="send" size={15} />
              </button>
            </div>
          </form>

          {/* Sort Selector Dropdown (only when comments exist) */}
          {sortedComments.length > 0 && (
            <div className="comment-sort-wrap" ref={sortWrapRef}>
              <button
                type="button"
                className="comment-sort-btn"
                onClick={() => setSortOpen(!sortOpen)}
                aria-expanded={sortOpen}
              >
                <span>{currentSortLabel}</span>
                <CommunityIcon name="chevron" size={11} />
              </button>
              {sortOpen && (
                <div className="comment-sort-menu">
                  {SORT_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      className={`comment-sort-menu-item ${sortOrder === opt.value ? "active" : ""}`}
                      onClick={() => {
                        setSortOrder(opt.value);
                        setSortOpen(false);
                      }}
                    >
                      {opt.label}
                      {sortOrder === opt.value && <CommunityIcon name="check" size={12} />}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Comment Thread List */}
          {sortedComments.length > 0 && (
            <div className="comment-thread-list">
              {sortedComments.map((comment, index) => {
                const isAcked = acknowledgedState[comment.id] ?? Boolean(comment.acknowledgedByMe);
                const ackCount = (comment.acknowledgeCount || 0) + (isAcked && !comment.acknowledgedByMe ? 1 : 0);
                const isFollowing = followingState[comment.authorUsername || String(comment.id)] ?? false;
                const isReplying = replyingToId === comment.id;

                return (
                  <div key={comment.id} className="comment-thread-block">
                    <div className="comment-item-root">
                      <i className="comment-item-avatar">
                        {comment.initials}
                      </i>
                      <div className="comment-item-main">
                        <div className="comment-item-head">
                          <div className="comment-author-info">
                            <span className="comment-author-name">
                              <strong>{comment.authorName}</strong>
                              <span className="comment-verified-icon" title="Verified Member">
                                <CommunityIcon name="verified-gold" size={13} />
                              </span>
                            </span>
                            {comment.role && (
                              <span className="comment-author-role">{comment.role}</span>
                            )}
                          </div>
                          <div className="comment-head-actions">
                            <time className="comment-time">{comment.timeAgo}</time>
                            <button
                              type="button"
                              className={`comment-follow-btn ${isFollowing ? "following" : ""}`}
                              onClick={() => toggleFollow(comment.authorUsername || String(comment.id))}
                            >
                              {isFollowing ? "Following" : "Follow"}
                            </button>
                          </div>
                        </div>

                        <p className="comment-item-text">{comment.body}</p>

                        <div className="comment-item-actions">
                          <button
                            type="button"
                            className={`comment-action-ack ${isAcked ? "active" : ""}`}
                            onClick={() => toggleAcknowledge(comment.id)}
                          >
                            <CommunityIcon name="check" size={12} />
                            <span>Acknowledge{ackCount > 0 ? ` ${ackCount}` : ""}</span>
                          </button>
                          <button
                            type="button"
                            className="comment-action-reply"
                            onClick={() => setReplyingToId(isReplying ? null : comment.id)}
                          >
                            Reply
                          </button>
                        </div>

                        {/* Inline Reply Composer */}
                        {isReplying && (
                          <div className="comment-reply-composer">
                            <div className="comment-reply-input-wrap">
                              <input
                                autoFocus
                                value={replyDrafts[comment.id] ?? ""}
                                onChange={(e) =>
                                  setReplyDrafts((prev) => ({ ...prev, [comment.id]: e.target.value }))
                                }
                                placeholder={`Reply to ${comment.authorName}...`}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter" && !e.shiftKey) {
                                    e.preventDefault();
                                    void handleReplySubmit(comment.id);
                                  }
                                }}
                              />
                              <div className="comment-reply-actions">
                                <button
                                  type="button"
                                  className="comment-reply-cancel"
                                  onClick={() => setReplyingToId(null)}
                                >
                                  Cancel
                                </button>
                                <button
                                  type="button"
                                  className="comment-reply-send"
                                  disabled={!(replyDrafts[comment.id] ?? "").trim()}
                                  onClick={() => void handleReplySubmit(comment.id)}
                                >
                                  Reply
                                </button>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Nested Replies */}
                        {comment.replies && comment.replies.length > 0 && (
                          <div className="comment-replies-list">
                            {comment.replies.map((reply) => {
                              const replyAcked = acknowledgedState[reply.id] ?? Boolean(reply.acknowledgedByMe);
                              const replyAckCount = (reply.acknowledgeCount || 0) + (replyAcked && !reply.acknowledgedByMe ? 1 : 0);

                              return (
                                <div key={reply.id} className="comment-reply-item">
                                  <i className="comment-reply-avatar">
                                    {reply.initials}
                                  </i>
                                  <div className="comment-reply-main">
                                    <div className="comment-item-head">
                                      <div className="comment-author-info">
                                        <span className="comment-author-name">
                                          <strong>{reply.authorName}</strong>
                                          <span className="comment-verified-icon" title="Verified Member">
                                            <CommunityIcon name="verified-gold" size={13} />
                                          </span>
                                        </span>
                                        {reply.role && (
                                          <span className="comment-author-role">{reply.role}</span>
                                        )}
                                      </div>
                                      <time className="comment-time">{reply.timeAgo}</time>
                                    </div>

                                    <p className="comment-item-text">{reply.body}</p>

                                    <div className="comment-item-actions">
                                      <button
                                        type="button"
                                        className={`comment-action-ack ${replyAcked ? "active" : ""}`}
                                        onClick={() => toggleAcknowledge(reply.id)}
                                      >
                                        <CommunityIcon name="check" size={12} />
                                        <span>{replyAckCount > 0 ? replyAckCount : "Acknowledge"}</span>
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>

                    {index < sortedComments.length - 1 && <div className="comment-thread-divider" />}
                  </div>
                );
              })}
            </div>
          )}

          {/* See more comments footer */}
          {(hasMoreComments || (commentCount > sortedComments.length && sortedComments.length > 0)) && (
            <div className="comment-see-more-wrap">
              <button
                type="button"
                className="comment-see-more-btn"
                onClick={onLoadMoreComments}
              >
                See {Math.max(1, commentCount - sortedComments.length)} more comments
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
