import imageCompression from "browser-image-compression";
import { createClient } from "@/lib/supabase/client";

const IMAGE_OPTIONS = {
  maxSizeMB: 0.5,
  maxWidthOrHeight: 1920,
  useWebWorker: true,
  fileType: "image/webp" as const,
};

const MAX_VIDEO_SIZE = 50 * 1024 * 1024; // 50MB
const MAX_VIDEO_DURATION = 30; // seconds

export async function compressImage(file: File): Promise<File> {
  return imageCompression(file, IMAGE_OPTIONS);
}

export function validateVideo(file: File): { valid: boolean; error?: string } {
  if (file.size > MAX_VIDEO_SIZE) {
    return { valid: false, error: "Video must be under 50MB" };
  }
  return { valid: true };
}

export async function checkVideoDuration(file: File): Promise<{ valid: boolean; error?: string }> {
  return new Promise((resolve) => {
    const video = document.createElement("video");
    video.preload = "metadata";
    video.onloadedmetadata = () => {
      URL.revokeObjectURL(video.src);
      if (video.duration > MAX_VIDEO_DURATION) {
        resolve({ valid: false, error: "Video must be 30 seconds or less" });
      }
      resolve({ valid: true });
    };
    video.src = URL.createObjectURL(file);
  });
}

export async function uploadMedia(file: File, issueId: string): Promise<string> {
  const supabase = createClient();
  const isImage = file.type.startsWith("image/");
  const processed = isImage ? await compressImage(file) : file;
  const ext = isImage ? "webp" : file.name.split(".").pop();
  const path = `${issueId}/${Date.now()}.${ext}`;

  const { error } = await supabase.storage
    .from("issue-media")
    .upload(path, processed, { contentType: processed.type });

  if (error) throw new Error(`Upload failed: ${error.message}`);

  const { data } = supabase.storage.from("issue-media").getPublicUrl(path);
  return data.publicUrl;
}
