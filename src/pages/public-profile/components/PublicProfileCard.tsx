import { useState } from "react";
import type { ProfileUpdateInput } from "../../../api/profile";
import type { PublicProfile } from "../types";
import { EditProfileModal } from "./EditProfileModal";

function initialsFor(name?: string, username?: string) {
  return (name || username || "?")
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function formatMemberSince(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not available";
  return date.toLocaleDateString(undefined, { month: "long", year: "numeric" });
}

type PublicProfileCardProps = {
  profile: PublicProfile;
  isOwnProfile: boolean;
  isLoggedIn: boolean;
  isConnected: boolean;
  connectBusy: boolean;
  connectError: string | null;
  copied: boolean;
  onConnect: () => void;
  onCopyShareLink: () => void;
  onUpdateProfile: (updates: ProfileUpdateInput) => Promise<unknown>;
};

export function PublicProfileCard({
  profile,
  isOwnProfile,
  isLoggedIn,
  isConnected,
  connectBusy,
  connectError,
  copied,
  onConnect,
  onCopyShareLink,
  onUpdateProfile,
}: PublicProfileCardProps) {
  const initials = initialsFor(profile.name, profile.username);
  const [editOpen, setEditOpen] = useState(false);

  const headlineLine = [profile.headline, profile.firm].filter(Boolean).join(" · ");

  return (
    <div className="pub-profile-card">
      <div className="pub-profile-cover" />
      <i className="pub-profile-avatar">{initials}</i>

      <div className="pub-profile-body">
        <h1>{profile.name}</h1>
        <p className="pub-profile-username">@{profile.username}</p>
        {headlineLine && <p className="pub-profile-headline">{headlineLine}</p>}
        {profile.location && <p className="pub-profile-location">{profile.location}</p>}
        <p className="pub-profile-since">Member since {formatMemberSince(profile.memberSince)}</p>
        {profile.bio && <p className="pub-profile-bio">{profile.bio}</p>}

        <div className="pub-profile-actions">
          {isOwnProfile && (
            <>
              <button
                id="edit-profile-btn"
                type="button"
                className="pub-btn pub-btn-primary"
                onClick={() => setEditOpen(true)}
              >
                Edit Profile
              </button>
              <button
                id="share-profile-btn"
                type="button"
                className={`pub-btn pub-btn-secondary ${copied ? "copied" : ""}`}
                onClick={() => void onCopyShareLink()}
              >
                {copied ? "Link copied" : "Share Profile"}
              </button>
            </>
          )}
          {isLoggedIn && !isOwnProfile && !isConnected && (
            <button
              id="connect-btn"
              type="button"
              className="pub-btn pub-btn-primary"
              onClick={() => void onConnect()}
              disabled={connectBusy}
            >
              {connectBusy ? "Sending..." : "Connect"}
            </button>
          )}
        </div>

        {connectError && <p className="pub-profile-error-inline">{connectError}</p>}
      </div>

      {isOwnProfile && (
        <EditProfileModal
          isOpen={editOpen}
          profile={profile}
          onClose={() => setEditOpen(false)}
          onSave={onUpdateProfile}
        />
      )}

      <dl className="pub-profile-stats">
        <div className="pub-stat-cell">
          <dt>{profile.postCount}</dt>
          <dd>Posts</dd>
        </div>
        <div className="pub-stat-cell">
          <dt>{profile.connectionCount}</dt>
          <dd>Connections</dd>
        </div>
        <div className="pub-stat-cell">
          <dt>{formatMemberSince(profile.memberSince)}</dt>
          <dd>Joined</dd>
        </div>
      </dl>
    </div>
  );
}
