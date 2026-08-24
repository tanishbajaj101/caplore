import { useEffect, useState } from "react";
import { clearStoredUser } from "../../auth/storage";
import { AppSidebar } from "../../components/navigation/AppSidebar";
import { useSidebarState } from "../../hooks/useSidebarState";
import { initialsFor } from "../../utils/person";
import { CommunityRightRail } from "./components/CommunityRightRail";
import { CommunitySubNav } from "./components/CommunitySubNav";
import { AppTopbar } from "../../components/navigation/AppTopbar";
import { PasswordDialog } from "../../components/auth/PasswordDialog";
import { useChangePassword } from "../../hooks/useChangePassword";
import { FeedList } from "./components/FeedList";
import { PeopleConnectModal } from "./components/PeopleConnectModal";
import { PostComposer } from "./components/PostComposer";
import { ProfileCard, SkeletonProfile } from "./components/ProfileCard";
import { useCommunity } from "./hooks/useCommunity";

export default function CommunityApp() {
  const [sidebarOpen, setSidebarOpen] = useSidebarState();
  const [accountOpen, setAccountOpen] = useState(false);
  const [peopleModalOpen, setPeopleModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("feed");
  const community = useCommunity();
  const displayName = community.user.name || community.user.username || "Investor";
  const initials = initialsFor(community.user.name, community.user.username);
  const {
    passwordOpen,
    passwordSubmitting,
    passwordStatus,
    setPasswordOpen,
    openPasswordForm,
    closePasswordForm,
    changePassword,
  } = useChangePassword(community.user, () => setAccountOpen(false));

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (passwordOpen) setPasswordOpen(false);
        setSidebarOpen(false);
      }
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [passwordOpen, setSidebarOpen]);

  const logout = () => {
    clearStoredUser();
    window.location.assign("/");
  };

  return (
    <div className={`community-app ${sidebarOpen ? "sidebar-open" : "sidebar-closed"}`}>
      <AppSidebar activeItem="community" open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="community-shell app-page-shell">
        <AppTopbar
          accountOpen={accountOpen}
          title={<h1>Community</h1>}
          initials={initials}
          requestCount={community.requests.length}
          sidebarOpen={sidebarOpen}
          user={community.user}
          onLogout={logout}
          onOpenPasswordForm={openPasswordForm}
          onToggleAccount={() => setAccountOpen((open) => !open)}
          onToggleSidebar={() => setSidebarOpen((open) => !open)}
        />

        {passwordOpen && (
          <PasswordDialog
            status={passwordStatus}
            submitting={passwordSubmitting}
            onClose={closePasswordForm}
            onSubmit={changePassword}
          />
        )}

        <main className="community-workspace">
          <CommunitySubNav activeTab={activeTab} onSelectTab={setActiveTab} />

          <div className="community-columns">
            <aside className="community-left-rail">
              {community.profileLoading ? (
                <SkeletonProfile />
              ) : (
                <ProfileCard
                  profile={community.profile}
                  displayName={community.profile?.name || displayName}
                  initials={initialsFor(community.profile?.name || displayName, community.profile?.username || community.user.username)}
                  onUpdateProfile={community.updateProfile}
                />
              )}
            </aside>

            <section className="community-feed-column">
              {community.status.message && (
                <p className={`community-status ${community.status.state}`}>{community.status.message}</p>
              )}

              {activeTab === "feed" ? (
                <>
                  <PostComposer
                    initials={initials}
                    token={community.token}
                    postFiles={community.postFiles}
                    postText={community.postText}
                    postCategory={community.postCategory}
                    postTaggedCompanies={community.postTaggedCompanies}
                    posting={community.posting}
                    previews={community.previews}
                    onChangeText={community.setPostText}
                    onChangeCategory={community.setPostCategory}
                    onChangeTaggedCompanies={community.setPostTaggedCompanies}
                    onFilesChange={community.handleFiles}
                    onRemoveImage={community.removeImage}
                    onSubmit={community.createPost}
                  />

                  <FeedList
                    busyIds={community.busyIds}
                    commentDrafts={community.commentDrafts}
                    comments={community.comments}
                    loading={community.loading}
                    posts={community.posts}
                    feedCategory={community.feedCategory}
                    feedHashtag={community.feedHashtag}
                    hasMore={community.hasMore}
                    viewerUsername={community.user.username ?? ""}
                    viewerInitials={initials}
                    token={community.token}
                    setFeedCategory={community.setFeedCategory}
                    setFeedHashtag={community.setFeedHashtag}
                    setCommentDrafts={community.setCommentDrafts}
                    onSubmitComment={community.submitComment}
                    onToggleLike={community.toggleLike}
                    onToggleBookmark={community.toggleBookmark}
                    onShare={community.sharePost}
                    onEditPost={community.editPost}
                    onDeletePost={community.deletePost}
                    onLoadComments={community.loadComments}
                    onLoadMore={community.loadMore}
                  />
                </>
              ) : (
                <p className="empty-feed">This section is coming soon.</p>
              )}
            </section>

            <CommunityRightRail
              busyIds={community.busyIds}
              requests={community.requests}
              suggestions={community.suggestions}
              trendingTopics={community.trendingTopics}
              onRespondToRequest={community.respondToRequest}
              onSendConnectionRequest={community.sendConnectionRequest}
              onSelectHashtag={(tag) => community.setFeedHashtag(tag)}
              onOpenConnectModal={() => setPeopleModalOpen(true)}
            />
          </div>
        </main>
      </div>

      <PeopleConnectModal
        isOpen={peopleModalOpen}
        onClose={() => setPeopleModalOpen(false)}
        token={community.token}
        onSendConnectionRequest={community.sendConnectionRequest}
        onRespondToRequest={community.respondToRequest}
        busyIds={community.busyIds}
      />
    </div>
  );
}
