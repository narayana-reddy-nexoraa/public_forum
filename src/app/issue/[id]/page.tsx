import { createServerSupabaseClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { CATEGORY_LABELS, CATEGORY_ICONS, type Issue } from "@/lib/types/database";
import { Badge } from "@/components/ui/badge";
import { UpvoteButton } from "@/components/issue/upvote-button";
import { CommentSection } from "@/components/issue/comment-section";
import { FlagButton } from "@/components/issue/flag-button";
import { MapPin, Clock } from "lucide-react";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase.from("issues").select("title, description, category").eq("id", id).single();
  if (!data) return { title: "Issue Not Found | NagaraSetu" };
  return {
    title: `${data.title} | NagaraSetu`,
    description: data.description?.slice(0, 160) || `${CATEGORY_LABELS[data.category as keyof typeof CATEGORY_LABELS]} issue reported in Hyderabad`,
  };
}

export default async function IssueDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createServerSupabaseClient();
  const { data: issue } = await supabase.from("issues").select("*").eq("id", id).eq("hidden", false).single();
  if (!issue) notFound();

  const i = issue as Issue;

  return (
    <div className="max-w-2xl mx-auto p-4 space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-2">
          <span className="text-xl">{CATEGORY_ICONS[i.category]}</span>
          <Badge>{CATEGORY_LABELS[i.category]}</Badge>
          <Badge variant="outline">{i.status}</Badge>
        </div>
        <h1 className="text-2xl font-bold">{i.title}</h1>
        <div className="flex items-center gap-3 mt-2 text-sm text-muted-foreground">
          {i.area && <span className="flex items-center gap-1"><MapPin className="h-4 w-4" />{i.area}</span>}
          <span className="flex items-center gap-1"><Clock className="h-4 w-4" />{new Date(i.created_at).toLocaleDateString()}</span>
        </div>
      </div>

      {/* Media */}
      {i.media_urls.length > 0 && (
        <div className="grid grid-cols-2 gap-2">
          {i.media_urls.map((url, idx) => (
            <img key={idx} src={url} alt="" className="rounded-lg w-full object-cover max-h-[300px]" />
          ))}
        </div>
      )}

      {/* Description */}
      {i.description && <p className="text-muted-foreground">{i.description}</p>}

      {/* Tags */}
      {i.tags.length > 0 && (
        <div className="flex gap-1 flex-wrap">
          {i.tags.map((tag) => <Badge key={tag} variant="secondary">{tag}</Badge>)}
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center gap-3">
        <UpvoteButton issueId={i.id} initialCount={i.upvote_count} />
        <FlagButton issueId={i.id} />
      </div>

      {/* Location */}
      <div className="text-xs text-muted-foreground">
        {i.latitude.toFixed(6)}, {i.longitude.toFixed(6)}
      </div>

      {/* Comments */}
      <CommentSection issueId={i.id} />
    </div>
  );
}
