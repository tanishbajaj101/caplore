import { apiBaseUrl } from "./config";

export const ROLE_CATEGORY_OPTIONS = ["Family Offices", "Portfolio Managers", "Founders"];

export type ProfileUpdateInput = {
  headline: string;
  firm: string;
  bio: string;
  roleCategory: string;
  location: string;
};

export type ProfileRecord = {
  id: number;
  username: string;
  name: string;
  headline: string;
  firm: string;
  bio: string;
  location: string;
  roleCategory: string;
  memberSince: string;
  postCount: number;
  connectionCount: number;
};

export async function updateProfile(
  username: string,
  token: string,
  updates: ProfileUpdateInput,
): Promise<ProfileRecord> {
  const response = await fetch(`${apiBaseUrl}/api/profile/${encodeURIComponent(username)}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(updates),
  });

  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(result.error || "Could not update profile.");
  }

  return result.profile as ProfileRecord;
}
