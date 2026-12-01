"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { Play } from "lucide-react";
import type { TitleCopy } from "../../title-content";
import { CATEGORY_ICONS } from "../../labels";
import { cn } from "@/lib/utils";
import { SafeImage } from "./SafeImage";

type Props = {
  gameName: string;
  category: string;
  thumbnailUrl: string | null;
  heading: string | null;
  about: string[];
  trailer: TitleCopy["trailer"];
};

/**
 * The trailer and About this course side by side, the same height (stacked on a
 * phone). The site's security policy does not allow YouTube frames, so the
 * trailer shows the video's picture and opens it on YouTube. A game with no
 * trailer link yet keeps the box, showing its picture and "Trailer coming soon".
 */
export function TrailerAbout({ gameName, category, thumbnailUrl, heading, about, trailer }: Props) {
  const [expanded, setExpanded] = useState(false);
  // "Read more" only when the clamp actually hides text, or there is more to show
  const textRef = useRef<HTMLDivElement>(null);
  const [clipped, setClipped] = useState(false);
  useLayoutEffect(() => {
    const el = textRef.current;
    if (!el || expanded) return;
    const measure = () => setClipped(el.scrollHeight > el.clientHeight + 1);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [expanded, about]);

  return (
    <section className="grid gap-5 md:grid-cols-2">
      {trailer ? (
        <a
          href={`https://www.youtube.com/watch?v=${trailer.videoId}`}
          target="_blank"
          rel="noopener noreferrer"
          className="group relative block aspect-video overflow-hidden rounded-2xl bg-stone-900 md:aspect-auto md:min-h-[260px]"
          aria-label={`Watch the ${gameName} trailer on YouTube`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`https://i.ytimg.com/vi/${trailer.videoId}/hqdefault.jpg`}
            alt=""
            className="absolute inset-0 h-full w-full object-cover opacity-90 transition group-hover:opacity-100"
          />
          <TrailerChrome gameName={gameName} />
          <span className="absolute top-1/2 left-1/2 grid h-14 w-20 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-2xl bg-red-600 text-white shadow-lg transition group-hover:scale-105">
            <Play className="ml-0.5 h-7 w-7 fill-current" aria-hidden />
          </span>
          <span className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-black/60 px-3 py-1.5 text-xs font-semibold text-white">
            <Play className="h-3 w-3 fill-current" aria-hidden /> Watch on YouTube
          </span>
        </a>
      ) : (
        <div className="relative aspect-video overflow-hidden rounded-2xl bg-stone-800 md:aspect-auto md:min-h-[260px]">
          <SafeImage
            src={thumbnailUrl}
            className="absolute inset-0 h-full w-full object-cover opacity-60"
            fallback={
              <span
                className="absolute inset-0 grid place-items-center text-6xl opacity-40"
                aria-hidden
              >
                {CATEGORY_ICONS[category] ?? "🎮"}
              </span>
            }
          />
          <TrailerChrome gameName={gameName} />
          <span className="absolute bottom-4 left-4 rounded-full bg-black/60 px-3 py-1.5 text-xs font-semibold text-white">
            Trailer coming soon
          </span>
        </div>
      )}

      <div className="flex flex-col justify-center rounded-2xl border border-stone-200 bg-white p-6 sm:p-7">
        <p className="text-[11px] font-semibold tracking-wider text-stone-500 uppercase">
          About this course
        </p>
        <h2 className="mt-2 font-serif text-2xl leading-tight text-stone-900">
          {heading ?? gameName}
        </h2>
        {about.length > 0 && (
          <div
            ref={textRef}
            className={cn(
              "mt-3 space-y-3 text-[15px] leading-relaxed text-stone-700",
              !expanded && "line-clamp-4"
            )}
          >
            {(expanded ? about : about.slice(0, 1)).map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        )}
        {(expanded || about.length > 1 || clipped) && (
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="mt-3 self-start text-sm font-semibold text-stone-900 underline underline-offset-2 hover:text-indigo-700"
          >
            {expanded ? "Show less" : "Read more"}
          </button>
        )}
      </div>
    </section>
  );
}

function TrailerChrome({ gameName }: { gameName: string }) {
  return (
    <>
      <span className="absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-black/40" />
      <span className="absolute top-4 right-4 left-4 truncate text-sm font-semibold text-white">
        {gameName} · course trailer
      </span>
    </>
  );
}
