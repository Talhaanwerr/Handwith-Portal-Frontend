"use client";

import { Input } from "@/components/ui/input";
import { FormField } from "@/components/ui/form-field";
import { youtubeEmbedUrl, youtubeUrlErrorMessage } from "@/features/library/youtube";

type Props = {
  value: string;
  onChange: (url: string) => void;
  label?: string;
};

/**
 * Optional YouTube URL with validation + live embed preview (title form).
 */
export function YoutubeUrlField({ value, onChange, label = "YouTube video URL" }: Props) {
  const error = youtubeUrlErrorMessage(value);
  const embed = !error && value.trim() ? youtubeEmbedUrl(value) : null;

  return (
    <FormField label={label}>
      <div className="space-y-3">
        <div className="space-y-1">
          <Input
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="https://www.youtube.com/watch?v=…"
            aria-invalid={!!error}
          />
          {error ? (
            <p role="alert" className="text-xs text-red-600">
              {error}
            </p>
          ) : (
            <p className="text-xs text-slate-500">
              Optional. Shown on the family title page. YouTube links only.
            </p>
          )}
        </div>

        {embed ? (
          <div className="aspect-video overflow-hidden rounded-lg border border-slate-200 bg-black">
            <iframe
              key={embed}
              src={embed}
              title="YouTube preview"
              className="h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        ) : null}
      </div>
    </FormField>
  );
}
