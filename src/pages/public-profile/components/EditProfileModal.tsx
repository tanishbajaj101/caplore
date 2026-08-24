import { useEffect, useState, type FormEvent } from "react";
import { ROLE_CATEGORY_OPTIONS, type ProfileUpdateInput } from "../../../api/profile";
import type { PublicProfile } from "../types";

const HEADLINE_MAX = 160;
const FIRM_MAX = 120;
const LOCATION_MAX = 80;
const BIO_MAX = 500;

type EditProfileModalProps = {
  isOpen: boolean;
  profile: PublicProfile | null;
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
      className="pub-edit-overlay"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget && !saving) onClose();
      }}
    >
      <form
        className="pub-edit-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="pub-edit-title"
        onSubmit={(event) => void handleSubmit(event)}
      >
        <div className="pub-edit-head">
          <h2 id="pub-edit-title">Edit Profile</h2>
          <button type="button" className="pub-edit-close" onClick={onClose} disabled={saving} aria-label="Close">
            ×
          </button>
        </div>

        <div className="pub-edit-body">
          <label className="pub-edit-field">
            <span>Headline</span>
            <input
              type="text"
              value={headline}
              maxLength={HEADLINE_MAX}
              placeholder="e.g. Managing Director · Alpha Meridian Capital"
              onChange={(event) => setHeadline(event.target.value)}
            />
          </label>

          <label className="pub-edit-field">
            <span>Firm</span>
            <input
              type="text"
              value={firm}
              maxLength={FIRM_MAX}
              placeholder="e.g. Alpha Meridian Capital"
              onChange={(event) => setFirm(event.target.value)}
            />
          </label>

          <label className="pub-edit-field">
            <span>Role category</span>
            <select value={roleCategory} onChange={(event) => setRoleCategory(event.target.value)}>
              {ROLE_CATEGORY_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>

          <label className="pub-edit-field">
            <span>Location</span>
            <input
              type="text"
              value={location}
              maxLength={LOCATION_MAX}
              placeholder="e.g. San Francisco, CA"
              onChange={(event) => setLocation(event.target.value)}
            />
          </label>

          <label className="pub-edit-field">
            <span>Bio</span>
            <textarea
              value={bio}
              maxLength={BIO_MAX}
              rows={4}
              placeholder="Tell your network a bit about yourself"
              onChange={(event) => setBio(event.target.value)}
            />
            <em className="pub-edit-counter">{bio.length}/{BIO_MAX}</em>
          </label>

          {error && <p className="pub-edit-error">{error}</p>}
        </div>

        <div className="pub-edit-actions">
          <button type="button" className="pub-btn pub-btn-secondary" onClick={onClose} disabled={saving}>
            Cancel
          </button>
          <button type="submit" className="pub-btn pub-btn-primary" disabled={saving}>
            {saving ? "Saving…" : "Save changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
