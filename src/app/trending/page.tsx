import { createServerSupabaseClient } from "@/lib/supabase/server";
import { IssueCard } from "@/components/feed/issue-card";
import type { Issue } from "@/lib/types/database";

export const metadata = {
  title: "Trending Issues | NagaraSetu",
  description: "Most upvoted civic issues in Hyderabad",
};

export const revalidate = 60; // ISR: refresh every 60s

export default async function TrendingPage() {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("issues")
    .select("*")
    .eq("hidden", false)
    .order("upvote_count", { ascending: false })
    .limit(50);

  const issues = (data as Issue[]) || [];

  return (
    <div className="max-w-2xl mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Trending Issues</h1>
      <div className="space-y-2">
        {issues.map((issue, idx) => (
          <div key={issue.id} className="flex gap-3 items-start">
            <span className="text-2xl font-bold text-muted-foreground w-8 text-right">{idx + 1}</span>
            <div className="flex-1"><IssueCard issue={issue} /></div>
          </div>
        ))}
        {issues.length === 0 && <p className="text-muted-foreground text-center py-8">No issues reported yet.</p>}
      </div>
    </div>
  );
}
