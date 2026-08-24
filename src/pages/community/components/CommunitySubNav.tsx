import { SUBNAV_TABS } from "../staticData";
import { CommunityIcon, type CommunityIconName } from "./CommunityIcon";

type CommunitySubNavProps = {
  activeTab: string;
  onSelectTab: (key: string) => void;
};

export function CommunitySubNav({ activeTab, onSelectTab }: CommunitySubNavProps) {
  return (
    <nav className="community-subnav" aria-label="Community sections">
      {SUBNAV_TABS.map((tab) => (
        <button
          key={tab.key}
          type="button"
          className={`subnav-tab ${activeTab === tab.key ? "active" : ""}`}
          onClick={() => onSelectTab(tab.key)}
        >
          <CommunityIcon name={tab.icon as CommunityIconName} size={16} />
          <span>{tab.label}</span>
          {tab.badge && <b className={tab.badgeAlert ? "badge-alert" : ""}>{tab.badge}</b>}
        </button>
      ))}
    </nav>
  );
}
