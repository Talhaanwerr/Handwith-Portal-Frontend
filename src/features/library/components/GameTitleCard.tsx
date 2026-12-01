"use client";

import { useState } from "react";
import Link from "next/link";
import { ROUTES } from "@/constants";
import type { GameTitleCard as GameTitleCardType } from "../api";
import { CATEGORY_LABELS, CATEGORY_ICONS, AGE_LABELS, labelOrRaw } from "../labels";
import { cn } from "@/lib/utils";

type Props = {
  title: GameTitleCardType;
  className?: string;
};

export function GameTitleCard({ title, className }: Props) {
  const [imgFailed, setImgFailed] = useState(false);
  const skillTags = title.tags.filter((t) => t.category === "SKILL_AREA").slice(0, 3);

  const hasFreeLessons = title.freeLessons > 0;
  const hasPaidLessons = title.paidLessons > 0;
  const tierBadge =
    hasFreeLessons && hasPaidLessons ? "Free & Premium" : hasPaidLessons ? "Premium" : "Free";
  const tierClass =
    hasFreeLessons && hasPaidLessons
      ? "bg-sky-100 text-sky-800"
      : hasPaidLessons
        ? "bg-amber-100 text-amber-800"
        : "bg-emerald-100 text-emerald-800";

  const showImg = Boolean(title.thumbnailUrl) && !imgFailed;

  return (
    <Link
      href={`${ROUTES.LIBRARY_TITLE}/${title.id}`}
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-xl border border-stone-200 bg-white transition hover:border-stone-300 hover:shadow-sm",
        className
      )}
    >
      <div className="relative aspect-[16/10] bg-stone-100">
        {showImg ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={title.thumbnailUrl!}
            alt=""
            className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <div className="flex h-full items-center justify-center text-5xl" aria-hidden>
            {CATEGORY_ICONS[title.category] ?? "🎮"}
          </div>
        )}

        <span
          className={cn(
            "absolute top-2 right-2 rounded-md px-2 py-0.5 text-[10px] font-semibold tracking-wide uppercase",
            tierClass
          )}
        >
          {tierBadge}
        </span>

        {title.isFeatured && (
          <span className="absolute top-2 left-2 rounded-md bg-amber-400 px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-white uppercase">
            ★ Featured
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-center justify-between gap-2 text-[11px] font-medium tracking-wide text-stone-500 uppercase">
          <span>{labelOrRaw(CATEGORY_LABELS, title.category)}</span>
          <span>{AGE_LABELS[title.ageRange] ?? title.ageRange}</span>
        </div>

        <h3 className="font-medium text-stone-900 group-hover:text-stone-700">{title.name}</h3>

        {title.description && (
          <p className="line-clamp-2 text-sm text-stone-500">{title.description}</p>
        )}

        <p className="mt-auto text-xs text-stone-500">
          {title.lessonCount} lesson{title.lessonCount !== 1 ? "s" : ""}
          {hasFreeLessons && (
            <span className="ml-1 text-emerald-700">· {title.freeLessons} free</span>
          )}
        </p>

        {skillTags.length > 0 && (
          <ul className="flex flex-wrap gap-1.5 pt-1">
            {skillTags.map((tag) => (
              <li
                key={tag.id}
                className="rounded-md bg-stone-100 px-1.5 py-0.5 text-[11px] text-stone-600"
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
