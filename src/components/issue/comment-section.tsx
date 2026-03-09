"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { createClient } from "@/lib/supabase/client";
import { getDeviceFingerprint } from "@/lib/fingerprint";
import { Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import { containsProfanity } from "@/lib/profanity";
import type { Comment } from "@/lib/types/database";

interface CommentSectionProps {
  issueId: string;
}

function timeAgo(date: string): string {
  const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (seconds < 60) return "just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return `${Math.floor(seconds / 86400)}d ago`;
}

export function CommentSection({ issueId }: CommentSectionProps) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [body, setBody] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const fetchComments = useCallback(async () => {
    const supabase = createClient();
    const { data } = await supabase
      .from("comments")
      .select("*")
      .eq("issue_id", issueId)
      .order("created_at", { ascending: true });
    setComments((data as Comment[]) || []);
  }, [issueId]);

  useEffect(() => { fetchComments(); }, [fetchComments]);

  // Realtime comments
  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel(`comments-${issueId}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "comments", filter: `issue_id=eq.${issueId}` }, () => {
        fetchComments();
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [issueId, fetchComments]);

  async function handleSubmit() {
    if (!body.trim()) return;
    if (containsProfanity(body)) {
      toast.error("Please remove inappropriate language");
      return;
    }
    setSubmitting(true);
    const fp = await getDeviceFingerprint();
    const supabase = createClient();
    const { error } = await supabase.from("comments").insert({
      issue_id: issueId,
      body: body.trim(),
      device_fingerprint: fp,
    });
    if (error) { toast.error("Could not post comment"); }
    else { setBody(""); }
    setSubmitting(false);
  }

  return (
    <div className="space-y-4">
      <h3 className="font-semibold">Comments ({comments.length})</h3>

      <div className="space-y-3">
        {comments.map((c) => (
          <div key={c.id} className="bg-muted/50 rounded-lg p-3">
            <p className="text-sm">{c.body}</p>
            <p className="text-xs text-muted-foreground mt-1">{timeAgo(c.created_at)}</p>
          </div>
        ))}
        {comments.length === 0 && (
          <p className="text-sm text-muted-foreground">No comments yet. Be the first.</p>
        )}
      </div>

      <div className="flex gap-2">
        <Textarea
          placeholder="Add a comment..."
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={2}
          className="flex-1"
        />
        <Button onClick={handleSubmit} disabled={submitting || !body.trim()} size="icon">
          {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        </Button>
      </div>
    </div>
  );
}
