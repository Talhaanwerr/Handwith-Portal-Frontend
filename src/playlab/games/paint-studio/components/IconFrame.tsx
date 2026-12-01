import type { ReactNode } from "react";

/**
 * A Library card's picture frame for the painting lessons. The Library page
 * does not load playlab.css (GAME_DEV), so everything here is inline style or
 * a Tailwind utility: a rounded square of the lesson's colour with the
 * drawing filling it, whatever size the card gives it.
 */
export function IconFrame({ bg, children }: { bg: string; children: ReactNode }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none relative aspect-square h-full max-h-full w-full max-w-full overflow-hidden rounded-[22%] [&_svg]:block [&_svg]:h-full [&_svg]:w-full"
      style={{ background: bg }}
    >
      <div style={{ position: "absolute", inset: "8%" }}>{children}</div>
    </div>
  );
}
