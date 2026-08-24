import type { ChangeEvent, FormEvent } from "react";
import { CommunityIcon } from "./CommunityIcon";
import { CategorySelect } from "./CategorySelect";
import { MentionTextarea } from "./MentionTextarea";
import type { CompanySearchResult } from "../types";

type PostComposerProps = {
  initials: string;
  token: string;
  postFiles: File[];
  postText: string;
  postCategory: string;
  postTaggedCompanies: CompanySearchResult[];
  posting: boolean;
  previews: string[];
  onChangeText: (text: string) => void;
  onChangeCategory: (category: string) => void;
  onChangeTaggedCompanies: (companies: CompanySearchResult[]) => void;
  onFilesChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onRemoveImage: (index: number) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
};

export function PostComposer({
  initials,
  token,
  postFiles,
  postText,
  postCategory,
  postTaggedCompanies,
  posting,
  previews,
  onChangeText,
  onChangeCategory,
  onChangeTaggedCompanies,
  onFilesChange,
  onRemoveImage,
  onSubmit,
}: PostComposerProps) {
  return (
    <form className="composer-card" onSubmit={onSubmit}>
      <div className="composer-main-row">
        <i>{initials}</i>
        <MentionTextarea
          token={token}
          value={postText}
          onChangeValue={onChangeText}
          taggedCompanies={postTaggedCompanies}
          onChangeTaggedCompanies={onChangeTaggedCompanies}
          placeholder="Share a deal insight, market update, or question with your network... Type @ to tag a company"
          maxLength={4000}
        />
      </div>

      {postFiles.length > 0 && (
        <div className="composer-preview">
          {postFiles.map((file, index) => (
            <figure key={`${file.name}-${index}`}>
              <img src={previews[index]} alt={file.name} />
              <button type="button" aria-label="Remove image" onClick={() => onRemoveImage(index)}>
                <CommunityIcon name="x" size={12} />
              </button>
            </figure>
          ))}
        </div>
      )}
      <footer>
        <div className="composer-tools">
          <label>
            <CommunityIcon name="image" size={14} />
            Image
            <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple onChange={onFilesChange} />
          </label>
          <CategorySelect
            value={postCategory}
            onChange={onChangeCategory}
            options={[
              { value: "deal_insight", label: "Deal Insight" },
              { value: "market_update", label: "Market Update" },
              { value: "question", label: "Question" },
            ]}
          />
        </div>
        <button className="post-submit" type="submit" disabled={posting || !postText.trim()}>
          {posting ? "Posting..." : "Post"}
        </button>
      </footer>
    </form>
  );
}
