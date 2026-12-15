"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { playClip } from "@shared/audio/voice";
import { centreIn } from "@shared/kits/ng/components/NgKit";

export interface HandPath {
  fx: number;
  fy: number;
  tx: number;
  ty: number;
}

/**
 * Where the idle teaching hand goes, measured against the stage when it
 * appears (and on resize): from `from` to `to`. Shadow Match's `useHandAt`,
 * except that it is SILENT unless `speak` — the first round's hand shows at
 * once (the game's first hint), and a "Watch carefully!" there would talk
 * over the round's own question. Even then it says "Watch carefully!" only the FIRST time it
 * shows in a round (the round remounts the hook), not every time it comes
 * back. `from` and `to` must be stable (useCallback).
 */
export function useHandPath(
  idle: boolean,
  stageRef: RefObject<HTMLDivElement | null>,
  from: () => Element | null | undefined,
  to: () => Element | null | undefined,
  speak: boolean
): HandPath | null {
  const [hand, setHand] = useState<HandPath | null>(null);
  const spoken = useRef(false);
  useEffect(() => {
    if (!idle) return;
    const measure = () => {
      const a = from();
      const b = to();
      if (!a || !b) return;
      const p = centreIn(stageRef.current, a);
      const q = centreIn(stageRef.current, b);
      setHand({ fx: p.x, fy: p.y, tx: q.x, ty: q.y });
    };
    if (speak && !spoken.current) {
      spoken.current = true;
      void playClip("instr-watch-carefully");
    }
    const raf = requestAnimationFrame(measure);
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", measure);
    };
  }, [idle, stageRef, from, to, speak]);
  return idle ? hand : null;
}
