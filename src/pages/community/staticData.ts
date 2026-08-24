export type SubNavTab = {
  key: string;
  label: string;
  icon: string;
  badge?: string;
  badgeAlert?: boolean;
  functional?: boolean;
};

export const SUBNAV_TABS: SubNavTab[] = [
  { key: "feed", label: "Feed", icon: "grid", functional: true },
  { key: "network", label: "My Network", icon: "network", badge: "148" },
  { key: "discussions", label: "Discussions", icon: "discussion", badge: "12" },
  { key: "clubs", label: "Investor Clubs", icon: "club", badge: "5" },
  { key: "events", label: "Events", icon: "calendar" },
  { key: "founders", label: "Founder Connect", icon: "megaphone" },
  { key: "messages", label: "Messages", icon: "message", badge: "4", badgeAlert: true },
];

export const TRENDING_TOPICS = [
  { rank: 1, category: "Pre-IPO", hashtag: "#ABCEngineering", posts: 142 },
  { rank: 2, category: "Listings", hashtag: "#NSEEmerge2025", posts: 98 },
  { rank: 3, category: "Tax & Legal", hashtag: "#CCDStructure", posts: 61 },
];

export const UPCOMING_EVENTS = [
  {
    day: "22",
    month: "MAY",
    title: "Founder Meet — ABC Engineering",
    meta: "3:00 PM · Online",
    status: { label: "Online", tone: "green" as const },
  },
  {
    day: "24",
    month: "MAY",
    title: "SME IPO Pipeline Call",
    meta: "5:30 PM · Zoom",
    status: { label: "LIVE", tone: "red" as const },
  },
];
