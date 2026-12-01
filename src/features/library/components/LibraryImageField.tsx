"use client";

import { useRef, useState } from "react";
import { Link2, Loader2, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/ui/form-field";
import { useToast } from "@/components/ui/toast";
import { getSafeErrorMessage } from "@/lib/safe-error";
import { adminGameTitlesApi } from "@/lib/admin-game-titles-api";
import { normalizePublicFileUrl } from "@/lib/public-file-url";
import { imageUrlErrorMessage } from "@/features/library/image-url";
import { cn } from "@/lib/utils";

type Props = {
  label?: string;
  value: string;
  onChange: (url: string) => void;
  /** Shown when URL is empty or image fails to load */
  fallback?: React.ReactNode;
  className?: string;
};

/**
 * Banner / thumbnail picker: Image URL or Upload, with validation + live preview.
 */
export function LibraryImageField({
  label = "Banner / thumbnail",
  value,
  onChange,
  fallback,
  className,
}: Props) {
  const { toast } = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<"url" | "upload">(
    value && !value.includes("/library/media/") ? "url" : "upload"
  );
  const [uploading, setUploading] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const urlError = mode === "url" ? imageUrlErrorMessage(value) : null;

  async function handleUpload(file: File) {
    if (!file.type.startsWith("image/")) {
      toast({
        title: "Invalid file",
        description: "Choose a JPEG, PNG, WebP, or GIF.",
        variant: "error",
      });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast({ title: "File too large", description: "Max 5 MB.", variant: "error" });
      return;
    }
    setUploading(true);
    try {
      const res = await adminGameTitlesApi.uploadMedia(file);
      const url = normalizePublicFileUrl(res.data?.url) ?? res.data?.url ?? "";
      if (!url) throw new Error("Upload returned no URL");
      setImgFailed(false);
      onChange(url);
      toast({ title: "Image uploaded", variant: "success" });
    } catch (err) {
      toast({
        title: "Upload failed",
        description: getSafeErrorMessage(err),
        variant: "error",
      });
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  const showPreviewImg = Boolean(value.trim()) && !urlError && !imgFailed;

  return (
    <FormField label={label} className={className}>
      <div className="space-y-3">
        <div className="flex gap-2">
          <Button
            type="button"
            size="sm"
            variant={mode === "url" ? "default" : "outline"}
            onClick={() => setMode("url")}
          >
            <Link2 className="mr-1 h-3.5 w-3.5" />
            Image URL
          </Button>
          <Button
            type="button"
            size="sm"
            variant={mode === "upload" ? "default" : "outline"}
            onClick={() => setMode("upload")}
          >
            <Upload className="mr-1 h-3.5 w-3.5" />
            Upload
          </Button>
        </div>

        {mode === "url" ? (
          <div className="space-y-1">
            <Input
              value={value}
              onChange={(e) => {
                setImgFailed(false);
                onChange(e.target.value);
              }}
              placeholder="https://cdn.example.com/banner.png"
              aria-invalid={!!urlError}
            />
            {urlError && (
              <p role="alert" className="text-xs text-red-600">
                {urlError}
              </p>
            )}
          </div>
        ) : (
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="sr-only"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void handleUpload(f);
                }}
              />
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={uploading}
                onClick={() => fileRef.current?.click()}
              >
                {uploading ? (
                  <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Upload className="mr-1 h-3.5 w-3.5" />
                )}
                {uploading ? "Uploading…" : value ? "Replace image" : "Choose image"}
              </Button>
              <span className="text-xs text-slate-400">JPEG, PNG, WebP, GIF · max 5 MB</span>
            </div>
            {value ? (
              <p className="truncate text-xs text-slate-500" title={value}>
                Saved: {value}
              </p>
            ) : null}
          </div>
        )}

        <div className="flex items-start gap-3">
          <div
            className={cn(
              "flex h-24 w-36 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50"
            )}
          >
            {showPreviewImg ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={value}
                src={value}
                alt="Banner preview"
                className="h-full w-full object-cover"
                onError={() => setImgFailed(true)}
              />
            ) : (
              (fallback ?? (
                <span className="px-2 text-center text-xs text-slate-400">No image yet</span>
              ))
            )}
          </div>
          <div className="min-w-0 flex-1 space-y-1">
            <p className="text-xs text-slate-500">
              Live preview for URL and upload. Use a direct image link, or upload a file.
            </p>
            {value ? (
              <button
                type="button"
                className="inline-flex items-center gap-1 text-xs text-red-600 hover:underline"
                onClick={() => {
                  setImgFailed(false);
                  onChange("");
                }}
              >
                <X className="h-3 w-3" /> Clear image
              </button>
            ) : null}
            {imgFailed && value && !urlError ? (
              <p role="alert" className="text-xs text-amber-700">
                Image failed to load — check the link or upload a file instead.
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </FormField>
  );
}

export { imageUrlErrorMessage };
