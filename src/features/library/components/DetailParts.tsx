import { Lock, Play } from "lucide-react";
import { cn } from "@/lib/utils";
import { libChip, libEyebrow, libPlanChip } from "@/features/library/theme";

/*
 * Pieces shared by the lesson page and the content-item page: the sticky play
 * card on the right, a Free/Premium chip, small fact tiles and a notice box.
 */

/** The play card: white, ink edge and ink lift; it stays in view on wide screens. */
export const playCardClass =
  "space-y-4 rounded-[28px] border-2 border-lib-ink bg-white p-6 shadow-[0_5px_0_#1b2547] md:sticky md:top-24";

/** A short message (an error, or why a lesson cannot play) inside the play card. */
export const detailNoticeClass =
  "rounded-2xl border-2 border-lib-ink/10 bg-lib-orange-soft px-3.5 py-2.5 text-sm font-semibold text-lib-ink";

export function DetailPlanChip({ tier }: { tier: string }) {
  const premium = tier === "PREMIUM";
  return (
    <span
      className={cn(
        libChip,
        "border-lib-ink border-2",
        premium ? libPlanChip.PREMIUM : libPlanChip.FREE
      )}
    >
      {premium ? "Premium" : "Free"}
    </span>
  );
}

/** One small fact tile (age, difficulty, plays). */
export function DetailFact({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-lib-ink/10 rounded-2xl border-2 bg-white px-3 py-2.5">
      <dt className={libEyebrow}>{label}</dt>
      <dd className="font-heading text-lib-ink mt-0.5 text-base leading-tight font-semibold sm:text-lg">
        {value}
      </dd>
    </div>
  );
}

/** The play card's title, with a violet Play sticker or an orange Premium lock. */
export function PlayCardHead({ icon, title }: { icon: "play" | "lock"; title: string }) {
  return (
    <div className="flex items-center gap-3">
      <span
        aria-hidden
        className={cn(
          "border-lib-ink grid h-11 w-11 flex-none -rotate-6 place-items-center rounded-2xl border-2",
          icon === "play" ? "bg-lib-violet text-white" : "bg-lib-orange text-lib-ink"
        )}
      >
        {icon === "play" ? <Play className="h-5 w-5 fill-current" /> : <Lock className="h-5 w-5" />}
      </span>
      <h2 className="font-heading text-lib-ink text-2xl font-semibold">{title}</h2>
    </div>
  );
}
