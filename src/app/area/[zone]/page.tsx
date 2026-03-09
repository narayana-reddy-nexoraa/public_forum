import { createServerSupabaseClient } from "@/lib/supabase/server";
import { IssueCard } from "@/components/feed/issue-card";
import type { Issue } from "@/lib/types/database";

export async function generateMetadata({ params }: { params: Promise<{ zone: string }> }) {
  const { zone } = await params;
  const name = decodeURIComponent(zone);
  return {
    title: `${name} Issues | NagaraSetu`,
    description: `Civic issues reported in ${name}, Hyderabad`,
  };
}

export default async function AreaPage({ params }: { params: Promise<{ zone: string }> }) {
  const { zone } = await params;
  const name = decodeURIComponent(zone);
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("issues")
    .select("*")
    .eq("hidden", false)
    .ilike("area", `%${name}%`)
    .order("created_at", { ascending: false })
    .limit(100);

  const issues = (data as Issue[]) || [];

  return (
    <div className="max-w-2xl mx-auto p-4">
      <h1 className="text-2xl font-bold mb-1">{name}</h1>
      <p className="text-muted-foreground mb-4">{issues.length} issues reported</p>
      <div className="space-y-2">
        {issues.map((issue) => <IssueCard key={issue.id} issue={issue} />)}
        {issues.length === 0 && <p className="text-muted-foreground text-center py-8">No issues in this area.</p>}
      </div>
    </div>
  );
}
