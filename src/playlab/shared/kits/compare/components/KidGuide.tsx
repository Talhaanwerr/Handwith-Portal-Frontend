"use client";

import { memo, useState, type ComponentType } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { GuideProps } from "@shared/kits/ng/components/NgGuide";

/**
 * THE CLAY KIDS AS GUIDES — the brand's children (the Library landing's
 * cast) stand in the guide's corner of the newer thinking and maths games:
 * Zara in Look & Compare, Ayaan in Measure It!, Mei in Sort & Spot. One
 * picture each (a cut-out on transparent), so a hop on every win and a slow
 * breath in between is all the motion there is.
 *
 * The figure uses the teacher's `dc-teacher*` classes, so the kit's slot
 * places it — and its bubble, which the guided layout hides — exactly as it
 * places the teacher.
 */
export type KidId = "zara" | "ayaan" | "mei";

export const KID_SRC: Readonly<Record<KidId, string>> = {
  zara: "/games/asset/kids/zara.webp",
  ayaan: "/games/asset/kids/ayaan.webp",
  mei: "/games/asset/kids/mei.webp",
};

/** Two hops, the second smaller; keyframes, so a tween (a spring takes two). */
const HOP = { y: ["0%", "-14%", "0%", "-7%", "0%"], rotate: [0, -3, 3, -1, 0] };
const BREATHE = { y: ["0%", "-1.5%", "0%"], rotate: 0 };
const SHADOW_HOP = { scaleX: [1, 0.72, 1, 0.84, 1], opacity: [1, 0.55, 1, 0.7, 1] };
const SHADOW_STILL = { scaleX: 1, opacity: 1 };

function KidFigure({ who, cheer, say }: GuideProps & { who: KidId }) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  const timing = cheer
    ? { duration: 1.1, ease: "easeOut" as const }
    : { duration: 3.4, repeat: Infinity, ease: "easeInOut" as const };
  return (
    <div className={`dc-teacher cmp-kid cmp-kid--${who}`}>
      <AnimatePresence>
        {say && (
          <motion.span
            className="dc-teacher-says font-rounded font-black"
            initial={{ opacity: 0, y: 8, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ type: "spring", stiffness: 300, damping: 18 }}
          >
            {say}
          </motion.span>
        )}
      </AnimatePresence>
      <motion.span
        className="dc-teacher-shadow cmp-kid-shadow"
        animate={cheer ? SHADOW_HOP : SHADOW_STILL}
        transition={timing}
        aria-hidden="true"
      />
      <motion.img
        src={KID_SRC[who]}
        alt=""
        className="cmp-kid-img"
        animate={cheer ? HOP : BREATHE}
        transition={timing}
        onError={() => setFailed(true)}
        draggable={false}
      />
    </div>
  );
}

const GUIDES = new Map<KidId, ComponentType<GuideProps>>();

/** The guide component for one kid — made once, so the figure never remounts. */
export function kidGuide(who: KidId): ComponentType<GuideProps> {
  const known = GUIDES.get(who);
  if (known) return known;
  const Guide = memo(function KidGuide(props: GuideProps) {
    return <KidFigure {...props} who={who} />;
  });
  GUIDES.set(who, Guide);
  return Guide;
}
