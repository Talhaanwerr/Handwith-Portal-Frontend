"use client";

import { useState } from "react";
import { CATEGORY_ICONS } from "@/features/library/labels";
import { cn } from "@/lib/utils";

type Props = {
  thumbnailUrl?: string | null;
  category?: string;
  className?: string;
  fallbackClassName?: string;
};

/** Title banner thumb with category icon fallback when URL missing/broken. */
export function TitleThumb({ thumbnailUrl, category, className, fallbackClassName }: Props) {
  const [failed, setFailed] = useState(false);
  const showImg = Boolean(thumbnailUrl) && !failed;

  if (showImg && thumbnailUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={thumbnailUrl}
        alt=""
        className={cn("object-cover", className)}
        onError={() => setFailed(true)}
      />
    );
  }

  return (
    <div
      className={cn(
        "flex items-center justify-center",
        className,
        fallbackClassName ?? "bg-lib-ink/5 text-lib-ink/40"
      )}
      aria-hidden
    >
      {CATEGORY_ICONS[category ?? ""] ?? "🎮"}
    </div>
  );
}
