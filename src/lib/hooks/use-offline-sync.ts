"use client";

import { useEffect, useState } from "react";
import { getDrafts, deleteDraft } from "@/lib/offline-queue";
import { uploadMedia } from "@/lib/media";
import { getDeviceFingerprint } from "@/lib/fingerprint";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";

export function useOfflineSync() {
  const [pendingCount, setPendingCount] = useState(0);

  useEffect(() => {
    async function syncDrafts() {
      if (!navigator.onLine) return;

      const drafts = await getDrafts();
      setPendingCount(drafts.length);
      if (drafts.length === 0) return;

      const fp = await getDeviceFingerprint();
      const supabase = createClient();

      for (const draft of drafts) {
        try {
          const { data: issue, error } = await supabase
            .from("issues")
            .insert({
              title: draft.title,
              description: draft.description,
              category: draft.category,
              latitude: draft.latitude,
              longitude: draft.longitude,
              tags: draft.tags,
              device_fingerprint: fp,
            })
            .select()
            .single();

          if (error || !issue) continue;

          const mediaUrls = await Promise.all(draft.files.map((f) => uploadMedia(f, issue.id)));
          await supabase.from("issues").update({ media_urls: mediaUrls }).eq("id", issue.id);

          await deleteDraft(draft.id);
          setPendingCount((c) => c - 1);

          const time = new Date(draft.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
          toast.success(`Your report from ${time} has been posted`);
        } catch {
          // Will retry next time
        }
      }
    }

    syncDrafts();
    window.addEventListener("online", syncDrafts);
    return () => window.removeEventListener("online", syncDrafts);
  }, []);

  return { pendingCount };
}
