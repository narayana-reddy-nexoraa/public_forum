"use client";

import { useState, useEffect, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Issue, IssueCategory } from "@/lib/types/database";

interface Bounds {
  north: number;
  south: number;
  east: number;
  west: number;
}

interface UseIssuesOptions {
  category?: IssueCategory | "all";
  timeFilter?: "7d" | "30d" | "all";
  sortBy?: "recent" | "upvotes";
  bounds?: Bounds;
}

export function useIssues(options: UseIssuesOptions = {}) {
  const { category = "all", timeFilter = "all", sortBy = "recent", bounds } = options;
  const [issues, setIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchIssues = useCallback(async () => {
    const supabase = createClient();
    let query = supabase
      .from("issues")
      .select("*")
      .eq("hidden", false);

    if (category !== "all") query = query.eq("category", category);

    if (timeFilter !== "all") {
      const days = timeFilter === "7d" ? 7 : 30;
      const since = new Date(Date.now() - days * 86400000).toISOString();
      query = query.gte("created_at", since);
    }

    if (bounds) {
      query = query
        .gte("latitude", bounds.south)
        .lte("latitude", bounds.north)
        .gte("longitude", bounds.west)
        .lte("longitude", bounds.east);
    }

    query = sortBy === "upvotes"
      ? query.order("upvote_count", { ascending: false })
      : query.order("created_at", { ascending: false });

    query = query.limit(200);

    const { data } = await query;
    setIssues((data as Issue[]) || []);
    setLoading(false);
  }, [category, timeFilter, sortBy, bounds?.north, bounds?.south, bounds?.east, bounds?.west]);

  useEffect(() => { fetchIssues(); }, [fetchIssues]);

  // Realtime subscription
  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel("issues-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "issues" }, () => {
        fetchIssues();
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [fetchIssues]);

  return { issues, loading, refetch: fetchIssues };
}
