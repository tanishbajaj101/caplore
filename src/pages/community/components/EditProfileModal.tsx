import { useEffect, useState, type FormEvent } from "react";
import { ROLE_CATEGORY_OPTIONS, type ProfileUpdateInput } from "../../../api/profile";
import type { UserProfile } from "../types";
import { CategorySelect } from "./CategorySelect";
import { CommunityIcon } from "./CommunityIcon";

const ROLE_CATEGORY_SELECT_OPTIONS = ROLE_CATEGORY_OPTIONS.map((label) => ({ value: label, label }));

const HEADLINE_MAX = 160;
const FIRM_MAX = 120;
const LOCATION_MAX = 80;
const BIO_MAX = 500;

type EditProfileModalProps = {
  isOpen: boolean;
  profile?: UserProfile | null;
  onClose: () => void;
  onSave: (updates: ProfileUpdateInput) => Promise<unknown>;
};

export function EditProfileModal({ isOpen, profile, onClose, onSave }: EditProfileModalProps) {
  const [headline, setHeadline] = useState("");
  const [firm, setFirm] = useState("");
  const [roleCategory, setRoleCategory] = useState(ROLE_CATEGORY_OPTIONS[0]);
  const [location, setLocation] = useState("");
  const [bio, setBio] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setHeadline(profile?.headline ?? "");
    setFirm(profile?.firm ?? "");
    setRoleCategory(
      profile?.roleCategory && ROLE_CATEGORY_OPTIONS.includes(profile.roleCategory)
        ? profile.roleCategory
        : ROLE_CATEGORY_OPTIONS[0],
    );
    setLocation(profile?.location ?? "");
    setBio(profile?.bio ?? "");
    setError(null);
  }, [isOpen, profile]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !saving) onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, saving, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    setError(null);
    try {
      await onSave({
        headline: headline.trim(),
        firm: firm.trim(),
        bio: bio.trim(),
        roleCategory,
        location: location.trim(),
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update your profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="edit-profile-overlay"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget && !saving) onClose();
      }}
    >
      <form
        className="edit-profile-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-profile-title"
        onSubmit={(event) => void handleSubmit(event)}
      >
        <div className="edit-profile-head">
          <h2 id="edit-profile-title">Edit Profile</h2>
          <button type="button" className="edit-profile-close" onClick={onClose} disabled={saving} aria-label="Close">
            <CommunityIcon name="x" size={16} />
          </button>
        </div>

        <div className="edit-profile-body">
          <label className="edit-profile-field">
            <span>Headline</span>
            <input
              type="text"
              value={headline}
              maxLength={HEADLINE_MAX}
              placeholder="e.g. Managing Director · Alpha Meridian Capital"
              onChange={(event) => setHeadline(event.target.value)}
            />
          </label>

          <label className="edit-profile-field">
            <span>Firm</span>
            <input
              type="text"
              value={firm}
              maxLength={FIRM_MAX}
              placeholder="e.g. Alpha Meridian Capital"
              onChange={(event) => setFirm(event.target.value)}
            />
          </label>

          <label className="edit-profile-field">
            <span>Role category</span>
            <CategorySelect value={roleCategory} onChange={setRoleCategory} options={ROLE_CATEGORY_SELECT_OPTIONS} />
          </label>

          <label className="edit-profile-field">
            <span>Location</span>
            <input
              type="text"
              value={location}
              maxLength={LOCATION_MAX}
              placeholder="e.g. San Francisco, CA"
              onChange={(event) => setLocation(event.target.value)}
            />
          </label>

          <label className="edit-profile-field">
            <span>Bio</span>
            <textarea
              value={bio}
              maxLength={BIO_MAX}
              rows={4}
              placeholder="Tell your network a bit about yourself"
              onChange={(event) => setBio(event.target.value)}
            />
            <em className="edit-profile-counter">{bio.length}/{BIO_MAX}</em>
          </label>

          {error && <p className="edit-profile-error">{error}</p>}
        </div>

        <div className="edit-profile-actions">
          <button type="button" className="edit-profile-btn-cancel" onClick={onClose} disabled={saving}>
            Cancel
          </button>
          <button type="submit" className="edit-profile-btn-save" disabled={saving}>
            {saving ? "Saving…" : "Save changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
