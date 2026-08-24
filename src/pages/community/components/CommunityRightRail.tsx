import { initialsFor } from "../../../utils/person";
import { UPCOMING_EVENTS } from "../staticData";
import type { ConnectionRequest, Suggestion, TrendingTopic } from "../types";
import { CommunityIcon } from "./CommunityIcon";
import { Panel } from "./Panel";

type CommunityRightRailProps = {
  busyIds: Set<string>;
  requests: ConnectionRequest[];
  suggestions: Suggestion[];
  trendingTopics?: TrendingTopic[];
  onRespondToRequest: (requestId: number, nextStatus: "accepted" | "rejected") => Promise<void>;
  onSendConnectionRequest: (receiverUsername: string) => Promise<void>;
  onSelectHashtag?: (hashtag: string) => void;
  onOpenConnectModal?: () => void;
};

export function CommunityRightRail({
  busyIds,
  requests,
  suggestions,
  trendingTopics = [],
  onRespondToRequest,
  onSendConnectionRequest,
  onSelectHashtag,
  onOpenConnectModal,
}: CommunityRightRailProps) {
  return (
    <aside className="community-right-rail">
      {requests.length > 0 && (
        <Panel title="Connection Requests">
          <div className="request-list">
            {requests.map((request) => (
              <article key={request.id}>
                <a href={`/profile/${request.fromUser.username}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                  <i>{initialsFor(request.fromUser.name, request.fromUser.username)}</i>
                </a>
                <div>
                  <a href={`/profile/${request.fromUser.username}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                    <strong>{request.fromUser.name}</strong>
                  </a>
                  <span>wants to connect</span>
                </div>
                <div className="request-actions">
                  <button
                    type="button"
                    aria-label="Accept request"
                    disabled={busyIds.has(`respond:${request.id}`)}
                    onClick={() => void onRespondToRequest(request.id, "accepted")}
                  >
                    <CommunityIcon name="check" size={13} />
                  </button>
                  <button
                    className="reject"
                    type="button"
                    aria-label="Reject request"
                    disabled={busyIds.has(`respond:${request.id}`)}
                    onClick={() => void onRespondToRequest(request.id, "rejected")}
                  >
                    <CommunityIcon name="x" size={13} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </Panel>
      )}

      <Panel title="Trending in Community">
        <div className="trending-list">
          {trendingTopics.length > 0 ? (
            trendingTopics.map((topic) => (
              <div
                className="trending-row"
                key={`${topic.category}-${topic.tag}`}
                onClick={() => onSelectHashtag?.(topic.tag)}
                style={{ cursor: onSelectHashtag ? "pointer" : "default" }}
                title={`Filter feed by #${topic.tag}`}
              >
                <div className="trending-info">
                  <span className="trending-rank">
                    {topic.rank} · {topic.categoryLabel || topic.category}
                  </span>
                  <span className="trending-tag">{topic.hashtag}</span>
                </div>
                <span className="trending-count">
                  {topic.postCount} {topic.postCount === 1 ? "post" : "posts"}
                </span>
              </div>
            ))
          ) : (
            <p className="community-status" style={{ padding: "8px 0" }}>
              No trending hashtags this week. Add #hashtags in your posts to start a trend!
            </p>
          )}
        </div>
      </Panel>

      <Panel
        title="People to Connect With"
        action={
          <button className="text-action" type="button" onClick={onOpenConnectModal}>
            See All
          </button>
        }
      >
        <div className="people-list">
          {suggestions.map((person) => (
            <article key={person.username}>
              <a href={`/profile/${person.username}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                <i>{initialsFor(person.name, person.username)}</i>
              </a>
              <div>
                <a href={`/profile/${person.username}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                  <strong>{person.name}</strong>
                </a>
                <span><a href={`/profile/${person.username}`} style={{ textDecoration: 'none', color: 'inherit' }}>@{person.username}</a></span>
              </div>
              <button
                type="button"
                disabled={busyIds.has(`connect:${person.username}`)}
                onClick={() => void onSendConnectionRequest(person.username)}
              >
                Connect
              </button>
            </article>
          ))}
          {suggestions.length === 0 && <p className="community-status">No suggestions right now.</p>}
        </div>
      </Panel>

      <Panel title="Upcoming Events" action={<button className="text-action" type="button">View All</button>}>
        <div className="events-list">
          {UPCOMING_EVENTS.map((event) => (
            <div className="event-row" key={event.title}>
              <div className="event-date-box">
                <span className="event-day">{event.day}</span>
                <span className="event-month">{event.month}</span>
              </div>
              <div className="event-info">
                <span className="event-title">{event.title}</span>
                <span className="event-meta">{event.meta}</span>
              </div>
              <span className={`event-status tone-${event.status.tone}`}>{event.status.label}</span>
            </div>
          ))}
        </div>
      </Panel>
    </aside>
  );
}
