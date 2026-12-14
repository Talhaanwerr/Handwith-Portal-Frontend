"use client";

import { useEffect, useRef } from "react";
import { sayAfter } from "@shared/audio/voice";

/**
 * The end of a painting round, as Magic Fill and Glow Studio do it: a moment
 * after the last stroke the picture is named (`onName`, then its clip is
 * said), and once the name has been heard — but never sooner than `minMs`
 * after it began, nor later than `latestMs` if it cannot be heard — `onGo`
 * wins the round. The callbacks may change between renders.
 */
export function useNamedFinish({
  done,
  clip,
  onName,
  onGo,
  nameMs = 700,
  minMs = 1500,
  latestMs = 3800,
}: {
  done: boolean;
  clip: string;
  onName: () => void;
  onGo: () => void;
  nameMs?: number;
  minMs?: number;
  latestMs?: number;
}) {
  const cb = useRef({ onName, onGo });
  useEffect(() => {
    cb.current = { onName, onGo };
  });
  useEffect(() => {
    if (!done) return;
    let gone = false;
    let went = false;
    let said = false;
    let shown = false;
    const go = () => {
      if (gone || went) return;
      went = true;
      cb.current.onGo();
    };
    const show = setTimeout(() => {
      cb.current.onName();
      void sayAfter(clip).then(() => {
        said = true;
        if (shown) go();
      });
    }, nameMs);
    const least = setTimeout(() => {
      shown = true;
      if (said) go();
    }, nameMs + minMs);
    const latest = setTimeout(go, nameMs + latestMs);
    return () => {
      gone = true;
      clearTimeout(show);
      clearTimeout(least);
      clearTimeout(latest);
    };
  }, [done, clip, nameMs, minMs, latestMs]);
}
