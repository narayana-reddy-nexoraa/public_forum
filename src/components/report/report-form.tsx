"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MediaUpload } from "@/components/media-upload";
import { LocationPicker } from "./location-picker";
import { getCurrentPosition } from "@/lib/geolocation";
import { getDeviceFingerprint } from "@/lib/fingerprint";
import { uploadMedia } from "@/lib/media";
import { createClient } from "@/lib/supabase/client";
import { CATEGORY_LABELS, type IssueCategory } from "@/lib/types/database";
import { Loader2, MapPin } from "lucide-react";
import { toast } from "sonner";
import { containsProfanity } from "@/lib/profanity";

export function ReportForm() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<IssueCategory>("other");
  const [tags, setTags] = useState("");
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);

  // Auto-detect GPS on mount
  useEffect(() => {
    detectLocation();
  }, []);

  async function detectLocation() {
    setGpsLoading(true);
    try {
      const pos = await getCurrentPosition();
      setLatitude(pos.latitude);
      setLongitude(pos.longitude);
    } catch {
      toast.error("Could not detect location. Please drop a pin manually.");
    }
    setGpsLoading(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!latitude || !longitude) { toast.error("Please set a location"); return; }
    if (files.length === 0) { toast.error("At least one photo is required"); return; }
    if (!title.trim()) { toast.error("Please add a title"); return; }

    setSubmitting(true);
    try {
      // Check profanity
      if (containsProfanity(title) || containsProfanity(description)) {
        toast.error("Please remove inappropriate language");
        setSubmitting(false);
        return;
      }

      // Check rate limit
      const rateRes = await fetch("/api/check-rate-limit", { method: "POST" });
      const rateData = await rateRes.json();
      if (!rateData.allowed) {
        toast.error("Daily report limit reached. Try again tomorrow.");
        setSubmitting(false);
        return;
      }

      const fingerprint = await getDeviceFingerprint();
      const supabase = createClient();

      // Create issue first to get ID
      const { data: issue, error } = await supabase
        .from("issues")
        .insert({
          title: title.trim(),
          description: description.trim(),
          category,
          latitude,
          longitude,
          tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
          device_fingerprint: fingerprint,
          ip_hash: rateData.ipHash,
        })
        .select()
        .single();

      if (error || !issue) throw new Error(error?.message || "Failed to create issue");

      // Upload media
      const mediaUrls = await Promise.all(files.map((f) => uploadMedia(f, issue.id)));

      // Update issue with media URLs
      await supabase
        .from("issues")
        .update({ media_urls: mediaUrls })
        .eq("id", issue.id);

      toast.success("Issue reported successfully!");
      router.push(`/issue/${issue.id}`);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to submit report";
      toast.error(message);
    }
    setSubmitting(false);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-w-lg mx-auto p-4">
      <h1 className="text-xl font-bold">Report an Issue</h1>

      <div>
        <label className="text-sm font-medium">Title *</label>
        <Input
          placeholder="e.g. Large pothole on MG Road"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={120}
        />
      </div>

      <div>
        <label className="text-sm font-medium">Category *</label>
        <Select value={category} onValueChange={(v) => setCategory(v as IssueCategory)}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
              <SelectItem key={key} value={key}>{label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div>
        <label className="text-sm font-medium">Description</label>
        <Textarea
          placeholder="Describe the issue in detail..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
        />
      </div>

      <div>
        <label className="text-sm font-medium">Photos / Videos *</label>
        <MediaUpload files={files} onFilesChange={setFiles} />
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-sm font-medium">Location *</label>
          <Button type="button" variant="ghost" size="sm" onClick={detectLocation} disabled={gpsLoading}>
            {gpsLoading ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <MapPin className="h-4 w-4 mr-1" />}
            Detect GPS
          </Button>
        </div>
        <LocationPicker
          latitude={latitude}
          longitude={longitude}
          onLocationChange={(lat, lng) => { setLatitude(lat); setLongitude(lng); }}
        />
        {latitude && longitude && (
          <p className="text-xs text-muted-foreground mt-1">{latitude.toFixed(6)}, {longitude.toFixed(6)}</p>
        )}
      </div>

      <div>
        <label className="text-sm font-medium">Tags (optional)</label>
        <Input
          placeholder="e.g. urgent, near school, main road"
          value={tags}
          onChange={(e) => setTags(e.target.value)}
        />
        <p className="text-xs text-muted-foreground mt-1">Comma-separated</p>
      </div>

      <Button type="submit" className="w-full" disabled={submitting}>
        {submitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
        Submit Report
      </Button>
    </form>
  );
}
