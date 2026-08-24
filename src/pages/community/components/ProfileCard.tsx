import { useState } from "react";
import type { ProfileUpdateInput } from "../../../api/profile";
import type { UserProfile } from "../types";
import { CommunityIcon } from "./CommunityIcon";
import { EditProfileModal } from "./EditProfileModal";

export function ProfileCard({
  profile,
  displayName,
  initials,
  onUpdateProfile,
}: {
  profile?: UserProfile | null;
  displayName: string;
  initials: string;
  onUpdateProfile: (updates: ProfileUpdateInput) => Promise<unknown>;
}) {
  const [editOpen, setEditOpen] = useState(false);

  const headline = profile?.headline || "HNI Investor";
  const location = profile?.location || "Pune";
  const memberSince = profile?.memberSince || "—";
  const subtitle = `${headline} · ${location} · Member since ${memberSince}`;

  const connections = profile?.connectionCount ?? 0;
  const posts = profile?.postCount ?? 0;

  return (
    <section className="profile-card">
      <div className="profile-cover" />
      <button type="button" className="profile-edit-btn" onClick={() => setEditOpen(true)}>
        <CommunityIcon name="edit" size={13} />
        Edit Profile
      </button>
      <i className="profile-avatar-circle">{initials}</i>
      <div className="profile-body">
        <h2>{profile?.name || displayName}</h2>
        <p className="profile-subtext">{subtitle}</p>

        <div className="profile-badges">
          <span className="tone-gold">★ Premium</span>
          <span className="tone-green">✓ Verified</span>
          <span className="tone-dark">Caplore+ Member</span>
        </div>
      </div>

      <dl className="profile-stats-grid profile-stats-grid-2">
        <div>
          <dt>{connections}</dt>
          <dd>Connections</dd>
        </div>
        <div>
          <dt>{posts}</dt>
          <dd>Posts</dd>
        </div>
      </dl>

      <EditProfileModal
        isOpen={editOpen}
        profile={profile}
        onClose={() => setEditOpen(false)}
        onSave={onUpdateProfile}
      />
    </section>
  );
}

export function SkeletonProfile() {
  return (
    <section className="profile-card skeleton-profile">
      <div className="profile-cover" />
      <div className="skeleton-avatar" style={{ margin: "-22px 0 10px 20px" }} />
      <div className="profile-body" style={{ padding: "8px 20px 16px" }}>
        <div className="skeleton-text skeleton-title" style={{ width: "65%", height: "18px", marginBottom: "8px" }} />
        <div className="skeleton-text skeleton-meta" style={{ width: "85%", height: "12px", marginBottom: "16px" }} />
        <div style={{ display: "flex", gap: "6px" }}>
          <div className="skeleton-text" style={{ width: "70px", height: "24px", borderRadius: "12px" }} />
          <div className="skeleton-text" style={{ width: "65px", height: "24px", borderRadius: "12px" }} />
        </div>
      </div>
      <dl className="profile-stats-grid profile-stats-grid-2">
        <div>
          <div className="skeleton-text" style={{ width: "32px", height: "20px", margin: "0 auto 6px" }} />
          <div className="skeleton-text" style={{ width: "55px", height: "10px", margin: "0 auto" }} />
        </div>
        <div>
          <div className="skeleton-text" style={{ width: "32px", height: "20px", margin: "0 auto 6px" }} />
          <div className="skeleton-text" style={{ width: "35px", height: "10px", margin: "0 auto" }} />
        </div>
      </dl>
    </section>
  );
}
