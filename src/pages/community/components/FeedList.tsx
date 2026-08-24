import { useEffect, useState, type Dispatch, type SetStateAction } from "react";
import { initialsFor } from "../../../utils/person";
import type { CommunityComment, CommunityPost, CompanySearchResult } from "../types";
import { CategorySelect } from "./CategorySelect";
import { CommentBox } from "./CommentBox";
import { CommunityIcon } from "./CommunityIcon";
import { DeletePostModal } from "./DeletePostModal";
import { MentionTextarea } from "./MentionTextarea";

function formatTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Just now";

  const diff = Date.now() - date.getTime();
  const minute = 60 * 1000;
  const hour = 60 * minute;
  const day = 24 * hour;

  if (diff < minute) return "Just now";
  if (diff < hour) return `${Math.max(1, Math.floor(diff / minute))}m ago`;
  if (diff < day) return `${Math.floor(diff / hour)}h ago`;
  return date.toLocaleDateString(undefined, { day: "numeric", month: "short" });
}

const AVATAR_PALETTE = [
  { bg: "#1B3548", text: "#64AACF" },
  { bg: "#163A28", text: "#3FA24A" },
  { bg: "#FBF2E1", text: "#B8863F" },
];

function avatarColors(seed: string) {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  return AVATAR_PALETTE[hash % AVATAR_PALETTE.length];
}

function categoryTone(category?: string): { label: string; tone: "gold" | "green" | "neutral" } | null {
  if (!category) return null;
  if (category === "deal_insight") return { label: "Deal Insight", tone: "gold" };
  if (category === "market_update") return { label: "Market Insight", tone: "green" };
  if (category === "question") return { label: "Question", tone: "neutral" };
  return { label: category, tone: "neutral" };
}

function renderFormattedBody(text: string, onHashtagClick: (tag: string) => void) {
  if (!text) return null;
  const paragraphs = text.split("\n\n");
  return paragraphs.map((paragraph, pIdx) => {
    const parts = paragraph.split(/(\*\*[^*]+\*\*|#[A-Za-z0-9_]{1,50})/g);
    return (
      <p className="post-text" key={pIdx}>
        {parts.map((part, idx) => {
          if (part.startsWith("**") && part.endsWith("**")) {
            const inner = part.slice(2, -2);
            return (
              <strong key={idx} className="post-highlight">
                {inner}
              </strong>
            );
          }
          if (part.startsWith("#")) {
            const tag = part.slice(1).toLowerCase();
            return (
              <button
                type="button"
                key={idx}
                className="post-hashtag"
                onClick={() => onHashtagClick(tag)}
              >
                {part}
              </button>
            );
          }
          return part;
        })}
      </p>
    );
  });
}

function SkeletonPost() {
  return (
    <article className="feed-card skeleton-post">
      <header className="feed-card-head">
        <i className="skeleton-avatar" />
        <div>
          <div className="skeleton-text skeleton-title" />
          <div className="skeleton-text skeleton-meta" />
        </div>
      </header>
      <div className="skeleton-text skeleton-body-1" />
      <div className="skeleton-text skeleton-body-2" />
    </article>
  );
}

const CATEGORIES = [
  { value: "all", label: "All" },
  { value: "deal_insight", label: "Deal Insight" },
  { value: "market_update", label: "Market Update" },
  { value: "question", label: "Question" },
  { value: "saved", label: "Saved" },
];

const COMPOSER_CATEGORIES = [
  { value: "deal_insight", label: "Deal Insight" },
  { value: "market_update", label: "Market Update" },
  { value: "question", label: "Question" },
];

const PAGE_SIZE = 6;

type PostUpdatePayload = {
  body?: string;
  category?: string;
  taggedCompanyIds?: number[];
};

type FeedListProps = {
  busyIds: Set<string>;
  commentDrafts: Record<number, string>;
  comments: Record<number, CommunityComment[]>;
  loading: boolean;
  posts: CommunityPost[];
  feedCategory: string;
  feedHashtag: string | null;
  hasMore: boolean;
  viewerUsername: string;
  viewerInitials: string;
  token: string;
  setFeedCategory: (category: string) => void;
  setFeedHashtag: (hashtag: string | null) => void;
  setCommentDrafts: Dispatch<SetStateAction<Record<number, string>>>;
  onSubmitComment: (postId: number, parentCommentId?: number | null, customText?: string) => Promise<void>;
  onToggleLike: (postId: number) => Promise<void>;
  onToggleBookmark: (postId: number) => Promise<void>;
  onShare: (postId: number) => Promise<void>;
  onEditPost: (postId: number, updates: PostUpdatePayload) => Promise<void>;
  onDeletePost: (postId: number) => Promise<void>;
  onLoadComments: (postId: number) => Promise<void>;
  onLoadMore: () => void;
};

export function FeedList({
  busyIds,
  commentDrafts,
  comments,
  loading,
  posts,
  feedCategory,
  feedHashtag,
  hasMore,
  viewerUsername,
  viewerInitials,
  token,
  setFeedCategory,
  setFeedHashtag,
  setCommentDrafts,
  onSubmitComment,
  onToggleLike,
  onToggleBookmark,
  onShare,
  onEditPost,
  onDeletePost,
  onLoadComments,
  onLoadMore,
}: FeedListProps) {
  const [visibleLimit, setVisibleLimit] = useState(PAGE_SIZE);
  const [expandedComments, setExpandedComments] = useState<Set<number>>(new Set());
  const [openMenuId, setOpenMenuId] = useState<number | null>(null);
  const [editingPostId, setEditingPostId] = useState<number | null>(null);
  const [editBody, setEditBody] = useState("");
  const [editCategory, setEditCategory] = useState("question");
  const [editTaggedCompanies, setEditTaggedCompanies] = useState<CompanySearchResult[]>([]);
  const [savingEdit, setSavingEdit] = useState(false);
  const [postToDelete, setPostToDelete] = useState<CommunityPost | null>(null);
  const [deletingPost, setDeletingPost] = useState(false);

  useEffect(() => {
    setVisibleLimit(PAGE_SIZE);
  }, [feedCategory, feedHashtag]);

  const displayedPosts = posts.slice(0, visibleLimit);
  const canShowMore = displayedPosts.length < posts.length || hasMore;

  const handleShowMore = () => {
    if (displayedPosts.length < posts.length) {
      setVisibleLimit((prev) => prev + PAGE_SIZE);
    } else if (hasMore) {
      onLoadMore();
      setVisibleLimit((prev) => prev + PAGE_SIZE);
    }
  };

  const startEdit = (post: CommunityPost) => {
    setEditingPostId(post.id);
    setEditBody(post.body);
    setEditCategory(post.category ?? "question");
    setEditTaggedCompanies(post.taggedCompanies ?? []);
    setOpenMenuId(null);
  };

  const cancelEdit = () => {
    setEditingPostId(null);
  };

  const saveEdit = async (postId: number) => {
    if (!editBody.trim() || savingEdit) return;
    setSavingEdit(true);
    try {
      await onEditPost(postId, {
        body: editBody.trim(),
        category: editCategory,
        taggedCompanyIds: editTaggedCompanies.map((company) => company.id),
      });
      setEditingPostId(null);
    } finally {
      setSavingEdit(false);
    }
  };

  const promptDelete = (post: CommunityPost) => {
    setOpenMenuId(null);
    setPostToDelete(post);
  };

  const handleConfirmDelete = async () => {
    if (!postToDelete || deletingPost) return;
    setDeletingPost(true);
    try {
      await onDeletePost(postToDelete.id);
      setPostToDelete(null);
    } finally {
      setDeletingPost(false);
    }
  };

  return (
    <section className="feed-list" aria-label="Community feed">
      <nav className="feed-categories">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.value}
            className={feedCategory === cat.value ? "active" : ""}
            onClick={() => setFeedCategory(cat.value)}
            type="button"
          >
            {cat.label}
          </button>
        ))}
      </nav>

      {feedHashtag && (
        <div className="feed-hashtag-filter">
          <span>Posts tagged <strong>#{feedHashtag}</strong></span>
          <button type="button" onClick={() => setFeedHashtag(null)} aria-label="Clear hashtag filter">
            <CommunityIcon name="x" size={12} />
          </button>
        </div>
      )}

      {displayedPosts.map((post) => {
        const avatar = avatarColors(post.authorUsername);
        const category = categoryTone(post.category);
        const isExpanded = expandedComments.has(post.id);
        const isMine = post.authorUsername === viewerUsername;
        const isEditing = editingPostId === post.id;

        return (
          <article className="feed-card" key={post.id}>
            <header className="feed-card-head">
              <a href={`/profile/${post.authorUsername}`} className="feed-avatar-link">
                <i style={{ background: avatar.bg, color: avatar.text }}>
                  {initialsFor(post.authorName, post.authorUsername)}
                </i>
              </a>
              <div className="feed-card-head-info">
                <div className="feed-card-head-name">
                  <a href={`/profile/${post.authorUsername}`} className="feed-author-name">
                    <strong>{post.authorName}</strong>
                  </a>
                  <span className="feed-verified-badge" title="Verified Member">
                    <CommunityIcon name="verified-check" size={14} />
                  </span>
                  {category && <span className={`category-pill tone-${category.tone}`}>{category.label}</span>}
                </div>
                <div className="feed-card-head-meta">
                  <a href={`/profile/${post.authorUsername}`} className="feed-author-handle">
                    @{post.authorUsername}
                  </a>
                  <span className="meta-dot">·</span>
                  <time>{formatTime(post.createdAt)}</time>
                  {post.editedAt && <span className="post-edited-badge"> · edited</span>}
                </div>
              </div>

              {isMine && !isEditing && (
                <div className="post-owner-menu">
                  <button
                    type="button"
                    className="comment-box-overflow"
                    aria-label="Post options"
                    aria-expanded={openMenuId === post.id}
                    onClick={() => setOpenMenuId((current) => (current === post.id ? null : post.id))}
                  >
                    <CommunityIcon name="more-horizontal" size={18} />
                  </button>
                  {openMenuId === post.id && (
                    <div className="comment-box-menu">
                      <button type="button" onClick={() => startEdit(post)}>
                        Edit post
                      </button>
                      <button type="button" onClick={() => promptDelete(post)}>
                        Delete post
                      </button>
                    </div>
                  )}
                </div>
              )}
            </header>

            {isEditing ? (
              <div className="post-edit-form">
                <MentionTextarea
                  token={token}
                  value={editBody}
                  onChangeValue={setEditBody}
                  taggedCompanies={editTaggedCompanies}
                  onChangeTaggedCompanies={setEditTaggedCompanies}
                  maxLength={4000}
                />
                <div className="post-edit-controls">
                  <CategorySelect value={editCategory} onChange={setEditCategory} options={COMPOSER_CATEGORIES} />
                </div>
                <div className="post-edit-actions">
                  <button type="button" className="post-submit" disabled={savingEdit || !editBody.trim()} onClick={() => void saveEdit(post.id)}>
                    {savingEdit ? "Saving..." : "Save changes"}
                  </button>
                  <button type="button" onClick={cancelEdit} disabled={savingEdit}>
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <>
                {renderFormattedBody(post.body, (tag) => setFeedHashtag(tag))}
                {post.images.length > 0 && (
                  <div className={`post-images count-${Math.min(post.images.length, 4)}`}>
                    {post.images.map((image) => (
                      <figure key={image.id}>
                        <img src={image.url} alt="" />
                      </figure>
                    ))}
                  </div>
                )}

                {post.taggedCompanies && post.taggedCompanies.length > 0 && (
                  <div className="post-deal-card-list">
                    {post.taggedCompanies.map((company) => {
                      const initials =
                        company.name
                          .split(" ")
                          .slice(0, 2)
                          .map((w) => w[0])
                          .join("")
                          .toUpperCase() || company.symbol.slice(0, 2);
                      return (
                        <div className="deal-embed-card" key={company.id}>
                          <div className="deal-embed-logo">
                            <span>{initials}</span>
                          </div>
                          <div className="deal-embed-info">
                            <div className="deal-embed-title">{company.name}</div>
                            <div className="deal-embed-meta">
                              <span>Pre-IPO</span>
                              <span className="dot">·</span>
                              <span>{company.sector || "Industrial Machinery"}</span>
                              <span className="dot">·</span>
                              <span className="deal-embed-score">Caplore Score 86/100</span>
                            </div>
                          </div>
                          <div className="deal-embed-metrics">
                            <div className="deal-embed-val">₹120 Cr</div>
                            <div className="deal-embed-label">Target Raise</div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            )}

            {!isEditing && (() => {
              const postRawComments = comments[post.id] ?? [];
              const repliesMap = new Map<number, CommunityComment[]>();
              const rootList: CommunityComment[] = [];

              postRawComments.forEach((c) => {
                if (c.parentCommentId) {
                  const arr = repliesMap.get(c.parentCommentId) ?? [];
                  arr.push(c);
                  repliesMap.set(c.parentCommentId, arr);
                } else {
                  rootList.push(c);
                }
              });

              const structuredComments = rootList.map((root) => ({
                id: root.id,
                parentCommentId: root.parentCommentId,
                authorUsername: root.authorUsername,
                authorName: root.authorName,
                initials: initialsFor(root.authorName, root.authorUsername),
                timeAgo: formatTime(root.createdAt),
                role: root.role,
                body: root.body,
                acknowledgeCount: root.acknowledgeCount || 0,
                acknowledgedByMe: root.acknowledgedByMe || false,
                replies: (repliesMap.get(root.id) ?? []).map((reply) => ({
                  id: reply.id,
                  parentCommentId: reply.parentCommentId,
                  authorUsername: reply.authorUsername,
                  authorName: reply.authorName,
                  initials: initialsFor(reply.authorName, reply.authorUsername),
                  timeAgo: formatTime(reply.createdAt),
                  role: reply.role,
                  body: reply.body,
                  acknowledgeCount: reply.acknowledgeCount || 0,
                  acknowledgedByMe: reply.acknowledgedByMe || false,
                })),
              }));

              return (
                <CommentBox
                  insightfulCount={post.likeCount}
                  insightfulActive={post.likedByMe}
                  onToggleInsightful={() => void onToggleLike(post.id)}
                  commentCount={post.commentCount}
                  expanded={isExpanded}
                  onToggleComments={() => {
                    const next = new Set(expandedComments);
                    if (next.has(post.id)) {
                      next.delete(post.id);
                    } else {
                      next.add(post.id);
                      if (!comments[post.id]) void onLoadComments(post.id);
                    }
                    setExpandedComments(next);
                  }}
                  onShare={() => void onShare(post.id)}
                  shareCount={post.shareCount}
                  shareActive={post.sharedByMe}
                  bookmarked={post.bookmarkedByMe}
                  onToggleBookmark={() => void onToggleBookmark(post.id)}
                  viewerInitials={viewerInitials}
                  commentDraft={commentDrafts[post.id] ?? ""}
                  onChangeDraft={(value) => setCommentDrafts((drafts) => ({ ...drafts, [post.id]: value }))}
                  onSubmitComment={(parentCommentId, customText) =>
                    onSubmitComment(post.id, parentCommentId, customText)
                  }
                  submitDisabled={busyIds.has(`comment:${post.id}`)}
                  viewerComments={structuredComments}
                />
              );
            })()}
          </article>
        );
      })}

      {loading && (
        <>
          <SkeletonPost />
          <SkeletonPost />
          <SkeletonPost />
        </>
      )}

      {!loading && posts.length === 0 && (
        <p className="empty-feed">
          {feedCategory === "saved"
            ? "You haven't saved any posts yet. Click the bookmark icon on any post to save it here."
            : "Your feed is quiet. Connect with people or share the first post."}
        </p>
      )}

      {!loading && canShowMore && displayedPosts.length > 0 && (
        <div className="feed-load-more-wrap">
          <button className="load-more-btn" onClick={handleShowMore} type="button">
            <span>Show more posts</span>
            <CommunityIcon name="chevron" size={14} />
          </button>
        </div>
      )}

      {!loading && !canShowMore && displayedPosts.length > 0 && (
        <div className="feed-end-banner">
          <CommunityIcon name="badge-check" size={16} />
          <span>You're all caught up</span>
        </div>
      )}

      <DeletePostModal
        isOpen={Boolean(postToDelete)}
        post={postToDelete}
        isDeleting={deletingPost}
        onConfirm={handleConfirmDelete}
        onClose={() => {
          if (!deletingPost) setPostToDelete(null);
        }}
      />
    </section>
  );
}
