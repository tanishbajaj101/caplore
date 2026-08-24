import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { requestCommunityJson } from "../api";
import type { CompanySearchResult } from "../types";

type HashtagSuggestion = {
  tag: string;
  hashtag: string;
  postCount: number;
};

type MentionTextareaProps = {
  token: string;
  value: string;
  onChangeValue: (value: string) => void;
  taggedCompanies: CompanySearchResult[];
  onChangeTaggedCompanies: (companies: CompanySearchResult[]) => void;
  placeholder?: string;
  maxLength?: number;
  className?: string;
};

const MENTION_PATTERN = /(?:^|\s)@([A-Za-z0-9._&-]{0,40})$/;
const HASHTAG_PATTERN = /(?:^|\s)#([A-Za-z0-9_]{0,50})$/;

export function MentionTextarea({
  token,
  value,
  onChangeValue,
  taggedCompanies,
  onChangeTaggedCompanies,
  placeholder,
  maxLength,
  className,
}: MentionTextareaProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Mention (@) state
  const [mentionQuery, setMentionQuery] = useState<string | null>(null);
  const [mentionStart, setMentionStart] = useState<number | null>(null);
  const [mentionResults, setMentionResults] = useState<CompanySearchResult[]>([]);
  const [mentionLoading, setMentionLoading] = useState(false);

  // Hashtag (#) state
  const [hashtagQuery, setHashtagQuery] = useState<string | null>(null);
  const [hashtagStart, setHashtagStart] = useState<number | null>(null);
  const [hashtagResults, setHashtagResults] = useState<HashtagSuggestion[]>([]);
  const [hashtagLoading, setHashtagLoading] = useState(false);

  const detectTriggers = (text: string, cursor: number) => {
    const textBeforeCursor = text.slice(0, cursor);

    const mentionMatch = MENTION_PATTERN.exec(textBeforeCursor);
    if (mentionMatch) {
      setMentionQuery(mentionMatch[1]);
      setMentionStart(cursor - mentionMatch[1].length - 1);
      setHashtagQuery(null);
      setHashtagStart(null);
      return;
    } else {
      setMentionQuery(null);
      setMentionStart(null);
    }

    const hashtagMatch = HASHTAG_PATTERN.exec(textBeforeCursor);
    if (hashtagMatch) {
      setHashtagQuery(hashtagMatch[1]);
      setHashtagStart(cursor - hashtagMatch[1].length - 1);
      setMentionQuery(null);
      setMentionStart(null);
      return;
    } else {
      setHashtagQuery(null);
      setHashtagStart(null);
    }
  };

  const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    const text = event.target.value;
    onChangeValue(text);
    detectTriggers(text, event.target.selectionStart ?? text.length);
  };

  const syncFromCursor = () => {
    const el = textareaRef.current;
    if (!el) return;
    detectTriggers(el.value, el.selectionStart ?? el.value.length);
  };

  // Company mentions search
  useEffect(() => {
    if (mentionQuery === null) {
      setMentionResults([]);
      return;
    }
    let cancelled = false;
    setMentionLoading(true);
    const timer = setTimeout(() => {
      requestCommunityJson<{ companies: CompanySearchResult[] }>(
        `/api/companies?q=${encodeURIComponent(mentionQuery)}&limit=6`,
        token,
      )
        .then((result) => {
          if (!cancelled) setMentionResults(result.companies);
        })
        .catch(() => {
          if (!cancelled) setMentionResults([]);
        })
        .finally(() => {
          if (!cancelled) setMentionLoading(false);
        });
    }, 150);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [mentionQuery, token]);

  // Hashtag suggestions search
  useEffect(() => {
    if (hashtagQuery === null) {
      setHashtagResults([]);
      return;
    }
    let cancelled = false;
    setHashtagLoading(true);
    const timer = setTimeout(() => {
      requestCommunityJson<{ suggestions: HashtagSuggestion[] }>(
        `/api/community/hashtags/suggest?q=${encodeURIComponent(hashtagQuery)}&limit=6`,
        token,
      )
        .then((result) => {
          if (!cancelled) setHashtagResults(result.suggestions ?? []);
        })
        .catch(() => {
          if (!cancelled) setHashtagResults([]);
        })
        .finally(() => {
          if (!cancelled) setHashtagLoading(false);
        });
    }, 150);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [hashtagQuery, token]);

  const selectCompany = (company: CompanySearchResult) => {
    if (mentionStart === null) return;
    const el = textareaRef.current;
    const cursor = el?.selectionStart ?? value.length;
    const before = value.slice(0, mentionStart);
    const after = value.slice(cursor);
    const insertion = `@${company.name} `;
    onChangeValue(`${before}${insertion}${after}`);

    if (!taggedCompanies.some((entry) => entry.id === company.id)) {
      onChangeTaggedCompanies([...taggedCompanies, company]);
    }

    setMentionQuery(null);
    setMentionStart(null);
    setMentionResults([]);

    requestAnimationFrame(() => {
      if (el) {
        const pos = before.length + insertion.length;
        el.focus();
        el.setSelectionRange(pos, pos);
      }
    });
  };

  const selectHashtag = (suggestion: HashtagSuggestion) => {
    if (hashtagStart === null) return;
    const el = textareaRef.current;
    const cursor = el?.selectionStart ?? value.length;
    const before = value.slice(0, hashtagStart);
    const after = value.slice(cursor);
    const insertion = `#${suggestion.tag} `;
    onChangeValue(`${before}${insertion}${after}`);

    setHashtagQuery(null);
    setHashtagStart(null);
    setHashtagResults([]);

    requestAnimationFrame(() => {
      if (el) {
        const pos = before.length + insertion.length;
        el.focus();
        el.setSelectionRange(pos, pos);
      }
    });
  };

  const removeCompany = (id: number) => {
    onChangeTaggedCompanies(taggedCompanies.filter((entry) => entry.id !== id));
  };

  return (
    <div className="mention-textarea-wrap">
      <textarea
        ref={textareaRef}
        className={className}
        value={value}
        onChange={handleChange}
        onKeyUp={syncFromCursor}
        onClick={syncFromCursor}
        onBlur={() =>
          window.setTimeout(() => {
            setMentionQuery(null);
            setHashtagQuery(null);
          }, 150)
        }
        placeholder={placeholder}
        maxLength={maxLength}
      />

      {mentionQuery !== null && (
        <ul className="company-tag-dropdown mention-dropdown">
          {mentionLoading && <li className="company-tag-empty">Searching companies…</li>}
          {!mentionLoading && mentionResults.length === 0 && (
            <li className="company-tag-empty">Keep typing a company name…</li>
          )}
          {!mentionLoading &&
            mentionResults.map((company) => (
              <li
                key={company.id}
                onMouseDown={(event) => {
                  event.preventDefault();
                  selectCompany(company);
                }}
              >
                <strong>{company.name}</strong>
                <span>
                  {company.symbol}
                  {company.sector ? ` · ${company.sector}` : ""}
                </span>
              </li>
            ))}
        </ul>
      )}

      {hashtagQuery !== null && (
        <ul className="company-tag-dropdown mention-dropdown hashtag-dropdown">
          {hashtagLoading && <li className="company-tag-empty">Searching hashtags…</li>}
          {!hashtagLoading && hashtagResults.length === 0 && (
            <li className="company-tag-empty">No matching hashtags yet</li>
          )}
          {!hashtagLoading &&
            hashtagResults.map((suggestion) => (
              <li
                key={suggestion.tag}
                onMouseDown={(event) => {
                  event.preventDefault();
                  selectHashtag(suggestion);
                }}
              >
                <strong className="hashtag-tag">{suggestion.hashtag}</strong>
                <span className="hashtag-count">
                  {suggestion.postCount} {suggestion.postCount === 1 ? "post" : "posts"}
                </span>
              </li>
            ))}
        </ul>
      )}

      {taggedCompanies.length > 0 && (
        <div className="company-tag-chips">
          {taggedCompanies.map((company) => (
            <span className="company-tag-chip" key={company.id}>
              @{company.name}
              <button
                type="button"
                onClick={() => removeCompany(company.id)}
                aria-label={`Remove ${company.name}`}
              >
                ×
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
