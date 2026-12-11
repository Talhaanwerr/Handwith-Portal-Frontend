"use client";

import { useState } from "react";
import Link from "next/link";
import { Star } from "lucide-react";
import { ROUTES } from "@/constants";
import type { GameTitleCard as GameTitleCardType } from "../api";
import { CATEGORY_LABELS, CATEGORY_ICONS, AGE_LABELS, labelOrRaw } from "../labels";
import { cn } from "@/lib/utils";
import { libCard, libChip, libPlanChip } from "../theme";

type Props = {
  title: GameTitleCardType;
  className?: string;
};

/** A game on a white card that lifts onto an ink shadow; the picture keeps its own colour. */
export function GameTitleCard({ title, className }: Props) {
  const [imgFailed, setImgFailed] = useState(false);
  const skillTags = title.tags.filter((t) => t.category === "SKILL_AREA").slice(0, 3);

  const hasFreeLessons = title.freeLessons > 0;
  const hasPaidLessons = title.paidLessons > 0;
  // fixed plan colours: a game with both gets both chips
  const tiers: ("FREE" | "PREMIUM")[] = [
    ...(hasFreeLessons || !hasPaidLessons ? (["FREE"] as const) : []),
    ...(hasPaidLessons ? (["PREMIUM"] as const) : []),
  ];

  const showImg = Boolean(title.thumbnailUrl) && !imgFailed;

  return (
    <Link
      href={`${ROUTES.LIBRARY_TITLE}/${title.id}`}
      className={cn(
        libCard,
        "group hover:border-lib-ink focus-visible:outline-lib-violet flex h-full flex-col overflow-hidden transition duration-200 hover:-translate-y-1 hover:shadow-[0_6px_0_#1b2547] focus-visible:outline-3 focus-visible:outline-offset-2",
        className
      )}
    >
      <div className="bg-lib-ink/5 relative aspect-[16/10]">
        {showImg ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={title.thumbnailUrl!}
            alt=""
            className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <div className="flex h-full items-center justify-center text-5xl" aria-hidden>
            {CATEGORY_ICONS[title.category] ?? "🎮"}
          </div>
        )}

        <span className="absolute top-2.5 right-2.5 flex gap-1">
          {tiers.map((tier) => (
            <span key={tier} className={cn(libChip, libPlanChip[tier], "border-lib-ink border-2")}>
              {tier === "PREMIUM" ? "Premium" : "Free"}
            </span>
          ))}
        </span>

        {title.isFeatured && (
          <span className={cn(libChip, "bg-lib-ink text-lib-neon absolute top-2.5 left-2.5")}>
            <Star aria-hidden className="h-3 w-3 fill-current" />
            Featured
          </span>
        )}
      </div>

      <div className="border-lib-ink/10 flex flex-1 flex-col gap-2 border-t-2 p-4">
        <div className="text-lib-ink/50 flex items-center justify-between gap-2 text-[11px] font-extrabold tracking-wide uppercase">
          <span>{labelOrRaw(CATEGORY_LABELS, title.category)}</span>
          <span>{AGE_LABELS[title.ageRange] ?? title.ageRange}</span>
        </div>

        <h3 className="font-display text-lib-ink group-hover:text-lib-violet text-[17px] leading-snug font-semibold">
          {title.name}
        </h3>

        {title.description && (
          <p className="text-lib-ink/60 line-clamp-2 text-sm">{title.description}</p>
        )}

        <p className="text-lib-ink/60 mt-auto text-xs font-semibold">
          {title.lessonCount} lesson{title.lessonCount !== 1 ? "s" : ""}
          {hasFreeLessons && <span className="text-lib-ink ml-1">· {title.freeLessons} free</span>}
        </p>

        {skillTags.length > 0 && (
          <ul className="flex flex-wrap gap-1.5 pt-1">
            {skillTags.map((tag) => (
              <li
                key={tag.id}
                className="bg-lib-cream text-lib-ink/70 rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
              >
                {tag.label}
              </li>
            ))}
          </ul>
        )}
      </div>
    </Link>
  );
}
