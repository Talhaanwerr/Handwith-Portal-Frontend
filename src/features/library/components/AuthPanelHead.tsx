import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { libMarker } from "@/features/library/theme";

const TONES = {
  violet: "bg-lib-violet text-lib-ink",
  neon: "bg-lib-neon text-lib-ink",
  orange: "bg-lib-orange text-lib-ink",
  white: "bg-white text-lib-ink",
} as const;

/** Error box at the top of a sign-in / sign-up form. */
export const authErrorClass =
  "rounded-2xl border-2 border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700";

/**
 * The top of a sign-in, sign-up or email panel: a tilted sticker icon in one of
 * the library colours, the title on a neon marker, and one line under it.
 */
export function AuthPanelHead({
  icon,
  tone,
  title,
  lead,
  as: Heading = "h1",
}: {
  icon: ReactNode;
  tone: keyof typeof TONES;
  title: string;
  lead?: ReactNode;
  as?: "h1" | "h2";
}) {
  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <span
        aria-hidden
        className={cn(
          "border-lib-ink grid h-14 w-14 -rotate-6 place-items-center rounded-2xl border-2 shadow-[0_4px_0_#1b2547]",
          TONES[tone]
        )}
      >
        {icon}
      </span>
      <Heading className="font-heading text-lib-ink text-3xl leading-tight font-semibold">
        <span className={libMarker}>{title}</span>
      </Heading>
      {lead ? <p className="text-lib-ink/65 max-w-sm text-sm leading-relaxed">{lead}</p> : null}
    </div>
  );
}
