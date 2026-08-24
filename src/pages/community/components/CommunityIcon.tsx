import type { ReactNode } from "react";

export type CommunityIconName =
  | "search"
  | "bell"
  | "chevron"
  | "image"
  | "heart"
  | "comment"
  | "check"
  | "x"
  | "bookmark"
  | "share"
  | "badge-check"
  | "verified-check"
  | "verified-gold"
  | "star"
  | "grid"
  | "network"
  | "discussion"
  | "club"
  | "calendar"
  | "megaphone"
  | "message"
  | "sparkle"
  | "more-horizontal"
  | "thumbs-up"
  | "send"
  | "trash"
  | "edit";

export function CommunityIcon({ name, size = 16 }: { name: CommunityIconName; size?: number }) {
  const paths: Record<CommunityIconName, ReactNode> = {
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></>,
    chevron: <path d="m8 10 4 4 4-4" />,
    image: <><rect x="3" y="5" width="18" height="14" rx="2" /><circle cx="8" cy="10" r="1.5" /><path d="m21 16-5-5L5 19" /></>,
    heart: <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z" />,
    comment: <path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z" />,
    check: <path d="m5 12 4 4L19 6" />,
    x: <><path d="M18 6 6 18" /><path d="m6 6 12 12" /></>,
    bookmark: <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" />,
    share: <><path d="m15 14 5-5-5-5" /><path d="M4 20v-7a4 4 0 0 1 4-4h12" /></>,
    "badge-check": <><path d="M12 2 4.5 4.5v6c0 5 3.4 8.4 7.5 9.5 4.1-1.1 7.5-4.5 7.5-9.5v-6z" /><path d="m9 12 2 2 4-4" /></>,
    "verified-check": <><circle cx="12" cy="12" r="10" fill="#2E8B42" stroke="#2E8B42" /><path d="m8 12 3 3 5-5" fill="none" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></>,
    "verified-gold": <><circle cx="12" cy="12" r="10" fill="#C9A464" stroke="#C9A464" /><path d="m8 12 3 3 5-5" fill="none" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></>,
    star: <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" fill="currentColor" />,
    grid: <><rect x="3" y="3" width="8" height="8" rx="1.5" /><rect x="13" y="3" width="8" height="8" rx="1.5" /><rect x="3" y="13" width="8" height="8" rx="1.5" /><rect x="13" y="13" width="8" height="8" rx="1.5" /></>,
    network: <><circle cx="12" cy="5" r="2.5" /><circle cx="5" cy="19" r="2.5" /><circle cx="19" cy="19" r="2.5" /><path d="M12 7.5v6M12 13.5 5 16.7M12 13.5l7 3.2" /></>,
    discussion: <><path d="M4 5h13a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H10l-4.5 3.5V16H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z" /></>,
    club: <><rect x="3" y="8" width="18" height="12" rx="1.5" /><path d="M8 8V6a4 4 0 0 1 8 0v2" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M8 3v4M16 3v4M3 10h18" /></>,
    megaphone: <><path d="M3 10v4a1 1 0 0 0 1 1h2l1.5 5.5" /><path d="M6 10 17 5v14L6 14" /><path d="M17 8a3 3 0 0 1 0 6" /></>,
    message: <><path d="M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H8l-5 4V6a1 1 0 0 1 1-1z" /></>,
    sparkle: <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z" />,
    "more-horizontal": <><circle cx="5" cy="12" r="1.4" /><circle cx="12" cy="12" r="1.4" /><circle cx="19" cy="12" r="1.4" /></>,
    "thumbs-up": <><path d="M7 11v9H4a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1h3z" /><path d="M7 11l4.5-7a2 2 0 0 1 3.8 1l-1 5H19a2 2 0 0 1 2 2.4l-1.4 6A2 2 0 0 1 17.6 20H10a3 3 0 0 1-3-3v-6z" /></>,
    send: <path d="m3 11 18-8-8 18-2-8-8-2z" />,
    trash: (
      <>
        <polyline points="3 6 5 6 21 6" />
        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
        <line x1="10" y1="11" x2="10" y2="17" />
        <line x1="14" y1="11" x2="14" y2="17" />
      </>
    ),
    edit: (
      <>
        <path d="M12 20h9" />
        <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z" />
      </>
    ),
  };

  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}
