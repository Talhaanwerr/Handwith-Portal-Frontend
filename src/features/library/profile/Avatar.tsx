import { cn } from "@/lib/utils";

/**
 * One colour per child (by list position), shared by the header, the profile band and
 * the Children tab: the landing's brights as round stickers with an ink edge.
 */
export const AVATAR_TINTS = [
  "bg-lib-orange text-lib-ink",
  "bg-lib-neon text-lib-ink",
  "bg-lib-lilac-deep text-lib-ink",
  "bg-lib-orange-soft text-lib-ink",
  // no edge on avatars any more, so the fifth tint is pale lilac, not white
  "bg-lib-glance text-lib-ink",
] as const;

/** Tint used for the parent (not a child). */
export const PARENT_TINT = 4;

const SIZES = {
  sm: "h-7 w-7 text-xs",
  md: "h-8 w-8 text-sm",
  lg: "h-12 w-12 text-lg",
  xl: "h-16 w-16 text-2xl",
} as const;

export function Avatar({
  label,
  tint,
  size = "md",
  className,
}: {
  label: string;
  tint: number;
  size?: keyof typeof SIZES;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-grid flex-none place-items-center rounded-full font-[700]",
        AVATAR_TINTS[((tint % AVATAR_TINTS.length) + AVATAR_TINTS.length) % AVATAR_TINTS.length],
        SIZES[size],
        className
      )}
    >
      {label}
    </span>
  );
}
