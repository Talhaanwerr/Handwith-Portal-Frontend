import Link from "next/link";
import { ROUTES } from "@/constants";
import { GAMES } from "@/constants/games";
import { GAME_SCENE_ICONS } from "@shared/components/icons/GameSceneIcons";
import type { LibraryContentItem } from "../api";
import { TYPE_LABELS, labelOrRaw } from "../labels";
import { cn } from "@/lib/utils";
import { libCard, libChip, libPlanChip } from "../theme";

type Props = {
  item: LibraryContentItem;
  className?: string;
};

/** White card that lifts onto an ink shadow on hover; the picture keeps its own colour. */
export function LibraryContentCard({ item, className }: Props) {
  const skillTags = item.tags.filter((t) => t.category === "SKILL_AREA").slice(0, 3);
  const gameMeta =
    item.type === "GAME" && item.fileId ? GAMES.find((g) => g.id === item.fileId) : undefined;
  const SceneIcon =
    item.fileId && GAME_SCENE_ICONS[item.fileId] ? GAME_SCENE_ICONS[item.fileId] : null;
  const tier = item.tier === "PREMIUM" ? "PREMIUM" : "FREE";

  return (
    <Link
      href={`${ROUTES.LIBRARY_GAME}/${item.id}`}
      className={cn(
        libCard,
        "group hover:border-lib-ink focus-visible:outline-lib-violet flex h-full flex-col overflow-hidden transition duration-200 hover:-translate-y-1 hover:shadow-[0_6px_0_#1b2547] focus-visible:outline-3 focus-visible:outline-offset-2",
        className
      )}
    >
      <div
        className="bg-lib-ink/5 relative aspect-[16/10]"
        style={!item.thumbnailUrl && gameMeta ? { backgroundColor: gameMeta.colors.bg } : undefined}
      >
        {item.thumbnailUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={item.thumbnailUrl}
            alt=""
            className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
          />
        ) : SceneIcon ? (
          <div className="flex h-full items-center justify-center p-4" aria-hidden>
            <div className="aspect-square h-[78%] max-h-28 w-auto transition-transform duration-300 group-hover:scale-105 [&_svg]:block [&_svg]:h-auto [&_svg]:w-full">
              <SceneIcon />
            </div>
          </div>
        ) : gameMeta ? (
          <div className="flex h-full items-center justify-center text-5xl" aria-hidden>
            {gameMeta.glyph}
          </div>
        ) : (
          <div className="text-lib-ink/40 flex h-full items-center justify-center text-xs font-bold tracking-wide uppercase">
            {labelOrRaw(TYPE_LABELS, item.type)}
          </div>
        )}
        <span
          className={cn(
            libChip,
            libPlanChip[tier],
            "border-lib-ink absolute top-2.5 right-2.5 border-2"
          )}
        >
          {tier === "PREMIUM" ? "Premium" : "Free"}
        </span>
      </div>

      <div className="border-lib-ink/10 flex flex-1 flex-col gap-2 border-t-2 p-4">
        <div className="text-lib-ink/50 flex items-center justify-between gap-2 text-[11px] font-extrabold tracking-wide uppercase">
          <span>{labelOrRaw(TYPE_LABELS, item.type)}</span>
          <span>{item.playCount} plays</span>
        </div>
        <h3 className="font-display text-lib-ink group-hover:text-lib-violet text-[17px] leading-snug font-semibold">
          {item.title}
        </h3>
        {item.description && (
          <p className="text-lib-ink/60 line-clamp-2 text-sm">{item.description}</p>
        )}
        {skillTags.length > 0 && (
          <ul className="mt-auto flex flex-wrap gap-1.5 pt-1">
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
