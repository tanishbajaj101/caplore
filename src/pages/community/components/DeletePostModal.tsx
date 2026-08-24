import { useEffect } from "react";
import type { CommunityPost } from "../types";
import { CommunityIcon } from "./CommunityIcon";

type DeletePostModalProps = {
  isOpen: boolean;
  post: CommunityPost | null;
  isDeleting: boolean;
  onConfirm: () => void | Promise<void>;
  onClose: () => void;
};

export function DeletePostModal({
  isOpen,
  post,
  isDeleting,
  onConfirm,
  onClose,
}: DeletePostModalProps) {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isDeleting) {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isDeleting, onClose]);

  if (!isOpen || !post) return null;

  const snippet = post.body.trim().slice(0, 140);
  const isTruncated = post.body.trim().length > 140;

  return (
    <div
      className="delete-modal-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isDeleting) {
          onClose();
        }
      }}
      role="presentation"
    >
      <div
        className="delete-modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-post-title"
        aria-describedby="delete-post-desc"
      >
        <button
          type="button"
          className="delete-modal-close-btn"
          onClick={onClose}
          disabled={isDeleting}
          aria-label="Close modal"
        >
          <CommunityIcon name="x" size={16} />
        </button>

        <div className="delete-modal-icon-badge">
          <CommunityIcon name="trash" size={22} />
        </div>

        <h3 id="delete-post-title" className="delete-modal-title">
          Delete Post?
        </h3>

        <p id="delete-post-desc" className="delete-modal-description">
          Are you sure you want to delete this post? This action is permanent and cannot be undone.
        </p>

        {snippet && (
          <div className="delete-modal-preview">
            <span className="delete-modal-preview-label">Post Preview</span>
            <p className="delete-modal-preview-text">
              "{snippet}
              {isTruncated ? "…" : ""}"
            </p>
          </div>
        )}

        <div className="delete-modal-actions">
          <button
            type="button"
            className="delete-modal-btn-cancel"
            onClick={onClose}
            disabled={isDeleting}
          >
            Cancel
          </button>
          <button
            type="button"
            className="delete-modal-btn-delete"
            onClick={() => void onConfirm()}
            disabled={isDeleting}
          >
            {isDeleting ? (
              <>
                <span className="delete-modal-spinner" />
                Deleting…
              </>
            ) : (
              <>
                <CommunityIcon name="trash" size={15} />
                Delete Post
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
