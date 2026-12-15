"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { Play } from "lucide-react";
import { CATEGORY_ICONS } from "../../labels";
import { cn } from "@/lib/utils";
import { SafeImage } from "./SafeImage";
import { libEyebrow, libLink, libTone } from "../../theme";

type Props = {
  gameName: string;
  category: string;
  thumbnailUrl: string | null;
  heading: string | null;
  about: string[];
  /** YouTube video id of the trailer (from the game's YouTube field), if any */
  videoId: string | null;
};

/**
 * The trailer and About this course side by side, the same height (stacked on a
 * phone). The site's security policy does not allow YouTube frames, so the
 * trailer shows the video's picture and opens it on YouTube. A game with no
 * trailer link yet keeps the box, showing its picture and "Trailer coming soon".
 */
export function TrailerAbout({ gameName, category, thumbnailUrl, heading, about, videoId }: Props) {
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
      {videoId ? (
        <a
          href={`https://www.youtube.com/watch?v=${videoId}`}
          target="_blank"
          rel="noopener noreferrer"
          className="group border-lib-ink bg-lib-ink relative block aspect-video overflow-hidden rounded-3xl border-2 shadow-[0_5px_0_#1b2547] transition hover:-translate-y-1 hover:shadow-[0_8px_0_#1b2547] md:aspect-auto md:min-h-[260px]"
          aria-label={`Watch the ${gameName} trailer on YouTube`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`}
            alt=""
            className="absolute inset-0 h-full w-full object-cover opacity-90 transition group-hover:opacity-100"
          />
          <TrailerChrome gameName={gameName} />
          <span className="border-lib-ink bg-lib-violet absolute top-1/2 left-1/2 grid h-16 w-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 text-white shadow-[0_4px_0_#1b2547] transition group-hover:scale-110">
            <Play className="ml-0.5 h-7 w-7 fill-current" aria-hidden />
          </span>
          <span className="bg-lib-ink/80 absolute bottom-4 left-4 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold text-white">
            <Play className="h-3 w-3 fill-current" aria-hidden /> Watch on YouTube
          </span>
        </a>
      ) : (
        <div className="border-lib-ink bg-lib-ink relative aspect-video overflow-hidden rounded-3xl border-2 shadow-[0_5px_0_#1b2547] md:aspect-auto md:min-h-[260px]">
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
          <span className="bg-lib-ink/80 absolute bottom-4 left-4 rounded-full px-3 py-1.5 text-xs font-bold text-white">
            Trailer coming soon
          </span>
        </div>
      )}

      <div className={cn(libTone.lilac, "flex flex-col justify-center p-6 sm:p-7")}>
        <p className={libEyebrow}>About this course</p>
        <h2 className="font-heading text-lib-ink mt-2 text-2xl leading-tight font-semibold">
          {heading ?? gameName}
        </h2>
        {about.length > 0 && (
          <div
            ref={textRef}
            className={cn(
              "text-lib-ink/75 mt-3 space-y-3 text-[15px] leading-relaxed",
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
            className={cn(libLink, "mt-3 self-start text-sm")}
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
      <span className="from-lib-ink/60 to-lib-ink/50 absolute inset-0 bg-gradient-to-b via-transparent" />
      <span className="absolute top-4 right-4 left-4 truncate text-sm font-bold text-white">
        {gameName} · course trailer
      </span>
    </>
  );
}
