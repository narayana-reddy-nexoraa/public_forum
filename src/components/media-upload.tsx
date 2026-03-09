"use client";

import { useCallback, useState } from "react";
import { validateVideo, checkVideoDuration } from "@/lib/media";
import { X, Camera, Video } from "lucide-react";

interface MediaUploadProps {
  files: File[];
  onFilesChange: (files: File[]) => void;
  maxFiles?: number;
}

export function MediaUpload({ files, onFilesChange, maxFiles = 5 }: MediaUploadProps) {
  const [error, setError] = useState<string | null>(null);

  const handleFileSelect = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      setError(null);
      const selected = Array.from(e.target.files || []);

      if (files.length + selected.length > maxFiles) {
        setError(`Maximum ${maxFiles} files allowed`);
        return;
      }

      for (const file of selected) {
        if (file.type.startsWith("video/")) {
          const sizeCheck = validateVideo(file);
          if (!sizeCheck.valid) { setError(sizeCheck.error!); return; }
          const durationCheck = await checkVideoDuration(file);
          if (!durationCheck.valid) { setError(durationCheck.error!); return; }
        }
        if (file.type.startsWith("image/") && file.size > 10 * 1024 * 1024) {
          setError("Image must be under 10MB");
          return;
        }
      }

      onFilesChange([...files, ...selected]);
    },
    [files, onFilesChange, maxFiles]
  );

  const removeFile = (index: number) => {
    onFilesChange(files.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <label className="cursor-pointer inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-sm font-medium hover:bg-accent transition-colors">
          <Camera className="h-4 w-4" />
          Photo
          <input
            type="file"
            accept="image/*"
            capture="environment"
            multiple
            className="hidden"
            onChange={handleFileSelect}
          />
        </label>
        <label className="cursor-pointer inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-sm font-medium hover:bg-accent transition-colors">
          <Video className="h-4 w-4" />
          Video
          <input
            type="file"
            accept="video/*"
            capture="environment"
            className="hidden"
            onChange={handleFileSelect}
          />
        </label>
      </div>

      {error && <p className="text-sm text-red-500">{error}</p>}

      {files.length > 0 && (
        <div className="flex gap-2 flex-wrap">
          {files.map((file, i) => (
            <div key={i} className="relative w-20 h-20 rounded-lg overflow-hidden border">
              {file.type.startsWith("image/") ? (
                <img
                  src={URL.createObjectURL(file)}
                  alt=""
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-muted flex items-center justify-center">
                  <Video className="h-6 w-6 text-muted-foreground" />
                </div>
              )}
              <button
                type="button"
                onClick={() => removeFile(i)}
                className="absolute top-0.5 right-0.5 bg-black/60 text-white rounded-full p-0.5"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      {files.length === 0 && (
        <p className="text-sm text-muted-foreground">At least one photo is required</p>
      )}
    </div>
  );
}
