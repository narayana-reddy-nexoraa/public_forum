"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ArrowBigUp } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { getDeviceFingerprint } from "@/lib/fingerprint";
import { toast } from "sonner";

interface UpvoteButtonProps {
  issueId: string;
  initialCount: number;
}

export function UpvoteButton({ issueId, initialCount }: UpvoteButtonProps) {
  const [count, setCount] = useState(initialCount);
  const [voted, setVoted] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    (async () => {
      const fp = await getDeviceFingerprint();
      const supabase = createClient();
      const { data } = await supabase
        .from("upvotes")
        .select("id")
        .eq("issue_id", issueId)
        .eq("device_fingerprint", fp)
        .maybeSingle();
      setVoted(!!data);
    })();
  }, [issueId]);

  async function toggleVote() {
    setLoading(true);
    const fp = await getDeviceFingerprint();
    const supabase = createClient();

    if (voted) {
      await supabase.from("upvotes").delete().eq("issue_id", issueId).eq("device_fingerprint", fp);
      setCount((c) => c - 1);
      setVoted(false);
    } else {
      const { error } = await supabase.from("upvotes").insert({ issue_id: issueId, device_fingerprint: fp });
      if (error) { toast.error("Could not upvote"); setLoading(false); return; }
      setCount((c) => c + 1);
      setVoted(true);
    }
    setLoading(false);
  }

  return (
    <Button
      variant={voted ? "default" : "outline"}
      size="lg"
      onClick={toggleVote}
      disabled={loading}
      className="flex items-center gap-2"
    >
      <ArrowBigUp className={`h-5 w-5 ${voted ? "fill-current" : ""}`} />
      <span className="font-bold">{count}</span>
    </Button>
  );
}
