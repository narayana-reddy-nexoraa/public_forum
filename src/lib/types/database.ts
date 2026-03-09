export type IssueCategory =
  | "roads"
  | "drainage"
  | "water"
  | "garbage"
  | "streetlights"
  | "safety"
  | "vehicle_breakdown"
  | "pipe_leakage"
  | "other";

export type IssueStatus = "open" | "trending" | "stale" | "resolved";
export type FlagReason = "spam" | "duplicate" | "inappropriate" | "fake";

export interface Issue {
  id: string;
  title: string;
  description: string;
  category: IssueCategory;
  latitude: number;
  longitude: number;
  area: string | null;
  status: IssueStatus;
  upvote_count: number;
  media_urls: string[];
  tags: string[];
  device_fingerprint: string | null;
  ip_hash: string | null;
  flag_count: number;
  hidden: boolean;
  created_at: string;
}

export interface Comment {
  id: string;
  issue_id: string;
  body: string;
  media_urls: string[];
  device_fingerprint: string | null;
  created_at: string;
}

export interface Upvote {
  id: string;
  issue_id: string;
  device_fingerprint: string;
  created_at: string;
}

export interface Flag {
  id: string;
  issue_id: string;
  reason: FlagReason;
  device_fingerprint: string;
  created_at: string;
}

export const CATEGORY_LABELS: Record<IssueCategory, string> = {
  roads: "Roads & Potholes",
  drainage: "Drainage & Sewage",
  water: "Water Supply",
  garbage: "Garbage & Sanitation",
  streetlights: "Street Lights",
  safety: "Public Safety",
  vehicle_breakdown: "Vehicle Breakdown",
  pipe_leakage: "Pipe Leakage",
  other: "Other",
};

export const CATEGORY_ICONS: Record<IssueCategory, string> = {
  roads: "\u{1f6e3}\ufe0f",
  drainage: "\u{1f6b0}",
  water: "\u{1f4a7}",
  garbage: "\u{1f5d1}\ufe0f",
  streetlights: "\u{1f4a1}",
  safety: "\u26a0\ufe0f",
  vehicle_breakdown: "\u{1f697}",
  pipe_leakage: "\u{1f527}",
  other: "\u{1f4cc}",
};
