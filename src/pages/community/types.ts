export type PostImage = { id: number; url: string };

export type NotificationType =
  | "comment"
  | "acknowledge"
  | "connection_request"
  | "connection_accepted"
  | "mention";

export type CommunityNotification = {
  id: number;
  userId: number;
  type: NotificationType;
  postId?: number | null;
  commentId?: number | null;
  connectionId?: number | null;
  metadata?: {
    snippet?: string;
    isReply?: boolean;
    [key: string]: unknown;
  };
  isRead: boolean;
  createdAt: string;
  actor: {
    id: number;
    username: string;
    name: string;
    headline?: string;
  };
};

export type UserProfile = {
  id?: number;
  name: string;
  username: string;
  email?: string;
  firm?: string;
  bio?: string;
  headline?: string;
  location?: string;
  roleCategory?: string;
  memberSince?: string;
  postCount?: number;
  connectionCount?: number;
};

export type TaggedCompany = {
  id: number;
  symbol: string;
  name: string;
  sector?: string | null;
};

export type CompanySearchResult = {
  id: number;
  symbol: string;
  name: string;
  sector?: string | null;
};

export type CommunityPost = {
  id: number;
  authorUsername: string;
  authorName: string;
  body: string;
  category?: string;
  createdAt: string;
  editedAt?: string | null;
  images: PostImage[];
  likeCount: number;
  commentCount: number;
  shareCount: number;
  likedByMe: boolean;
  sharedByMe?: boolean;
  bookmarkedByMe?: boolean;
  taggedCompanies?: TaggedCompany[];
  hashtags?: string[];
};

export type CommunityComment = {
  id: number;
  parentCommentId?: number | null;
  authorUsername: string;
  authorName: string;
  body: string;
  createdAt: string;
  role?: string;
  acknowledgeCount?: number;
  acknowledgedByMe?: boolean;
};

export type Connection = {
  username: string;
  name: string;
  connectedSince: string;
};

export type ConnectionRequest = {
  id: number;
  createdAt: string;
  fromUser: { username: string; name: string };
};

export type Suggestion = {
  id?: number;
  username: string;
  name: string;
  headline?: string;
  roleCategory?: string;
  location?: string;
  isVerified?: boolean;
};

export type DiscoverMember = {
  id: number;
  username: string;
  name: string;
  headline: string;
  roleCategory: string;
  location: string;
  isVerified: boolean;
  connectionStatus: "none" | "pending" | "accepted" | "incoming";
  connectionId?: number | null;
};

export type CommunityStatus = {
  state: "" | "error" | "info";
  message: string;
};

export type TrendingTopic = {
  rank: number;
  tag: string;
  hashtag: string;
  category: string;
  categoryLabel: string;
  postCount: number;
};

export type TrendingCategoryGroup = {
  category: string;
  label: string;
  hashtags: {
    rank: number;
    tag: string;
    hashtag: string;
    postCount: number;
  }[];
};


