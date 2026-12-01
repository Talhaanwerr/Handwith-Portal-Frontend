"use client";

import {
  memo,
  useCallback,
  useId,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
} from "react";
import { motion } from "framer-motion";
import { playClickSound, playFanfare, playPlaceSound } from "@shared/audio/sfx";
import { clipText, playClip, playSequence } from "@shared/audio/voice";
import { unit } from "@shared/utils/hash";
import { useIdleHand } from "@shared/hooks/useIdleHand";
import { TeachingHand } from "@shared/components/game/TeachingHand";
import { NgStage } from "@games/number-groups/components/NgStage";
import { lineText } from "@games/paint-studio/components/psKit";
import { centreIn, useRoundCelebration } from "@games/number-groups/components/NgKit";
import type { RoundProps } from "@games/number-groups/components/roundProps";
import { NightWorld } from "@games/paint-studio/components/PsWorlds";
import {
  STAMP_ART,
  STAMP_KINDS,
  STAMP_MAX,
  STAMP_ROUNDS,
  type StampKind,
} from "@games/glow-studio/constants/game";

/** A stamp's glowing drawing: a soft halo (a gradient, not a filter) and
 *  the shape; a planet gets its ring, a firefly its wings. */
export const StampArt = memo(function StampArt({ kind }: { kind: StampKind }) {
  const a = STAMP_ART[kind];
  const id = `gs-halo-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  return (
    <svg viewBox="0 0 100 100" className="gs-stamp-svg" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id={id}>
          <stop offset="0" stopColor={a.glow} stopOpacity="0.75" />
          <stop offset="1" stopColor={a.glow} stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="50" cy="52" r="50" fill={`url(#${id})`} />
      {kind === "firefly" && (
        <>
          <ellipse cx="36" cy="30" rx="15" ry="9" fill="#e9f7ff" opacity="0.8" />
          <ellipse cx="64" cy="30" rx="15" ry="9" fill="#e9f7ff" opacity="0.8" />
        </>
      )}
      {kind === "planet" && (
        <ellipse cx="50" cy="50" rx="46" ry="12" fill="none" stroke="#7df9ff" strokeWidth="6" />
      )}
      <path d={a.d} fill={a.fill} stroke="#ffffff" strokeWidth="3" strokeLinejoin="round" />
      {kind === "planet" && (
        <path
          d="M5,52 Q50,70 95,48"
          fill="none"
          stroke="#7df9ff"
          strokeWidth="6"
          strokeLinecap="round"
        />
      )}
      {kind === "firefly" && <circle cx="44" cy="48" r="5" fill="#ffffff" opacity="0.8" />}
    </svg>
  );
});

interface Placed {
  id: number;
  kind: StampKind;
  /** Where, as a share of the sky's width and height. */
  x: number;
  y: number;
}

/**
 * ONE NIGHT SKY. "Stamp three stars in the sky!" The stamp tray holds a
 * star, a moon, a firefly and a planet (the one asked for is picked and
 * pulses). Tap the sky: the stamp pops in there, glowing and twinkling, and
 * — if it is the kind asked for — the next number is said. Other stamps go
 * in too (it is the child's sky), they just are not counted. When the count
 * is reached the whole sky twinkles and the round is won.
 */
export function StampRound({ round, title, onDone, onHome, onExitPortal }: RoundProps) {
  const spec = STAMP_ROUNDS[round];
  const stageRef = useRef<HTMLDivElement>(null);
  const skyRef = useRef<HTMLDivElement>(null);
  const [kind, setKind] = useState<StampKind>(spec.kind);
  const [placed, setPlaced] = useState<readonly Placed[]>([]);
  const nextId = useRef(0);
  const counted = placed.filter((p) => p.kind === spec.kind).length;
  const done = counted >= spec.count;
  const [line, setLine] = useState<readonly string[]>(() => [spec.clip]);

  const cast = useMemo(
    () =>
      [0, 1].map((i) => (
        <span key={i} className="ng-cast gs-cast">
          <StampArt kind={spec.kind} />
        </span>
      )),
    [spec.kind]
  );
  const { solved, isSolved, finish, say, overlay } = useRoundCelebration({
    cheerSeed: round + 53,
    stageRef,
    cast,
    onDone,
  });

  useEffect(() => {
    const t = setTimeout(() => void playSequence([spec.clip]), 450);
    return () => clearTimeout(t);
  }, [spec.clip]);

  useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => {
      playFanfare();
      finish(skyRef.current);
    }, 900);
    return () => clearTimeout(t);
  }, [done, finish]);

  const pick = useCallback(
    (k: StampKind) => {
      if (isSolved()) return;
      setKind(k);
      playClickSound();
    },
    [isSolved]
  );

  const stamp = (e: MouseEvent<HTMLDivElement>) => {
    if (isSolved() || done) return;
    // a full sky still takes the stamp asked for, so the round can always be
    // won; only other stamps stop at the cap
    if (placed.length >= STAMP_MAX && kind !== spec.kind) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = Math.min(0.94, Math.max(0.06, (e.clientX - r.left) / r.width));
    const y = Math.min(0.92, Math.max(0.08, (e.clientY - r.top) / r.height));
    setPlaced((ps) => [...ps, { id: ++nextId.current, kind, x, y }]);
    playPlaceSound();
    if (kind === spec.kind) {
      const n = counted + 1;
      setLine([`number-${n}`]);
      void playClip(`number-${n}`);
    }
  };

  // the hand: from the asked stamp to an empty spot in the sky
  const idle = useIdleHand(!done && !solved, placed.length);
  const [hand, setHand] = useState<{ fx: number; fy: number; tx: number; ty: number } | null>(null);
  useEffect(() => {
    if (!idle) return;
    const raf = requestAnimationFrame(() => {
      const root = stageRef.current;
      const from = centreIn(root, root?.querySelector(`[data-stamp="${spec.kind}"]`));
      const to = centreIn(root, skyRef.current);
      setHand({ fx: from.x, fy: from.y, tx: to.x, ty: to.y });
    });
    return () => cancelAnimationFrame(raf);
  }, [idle, spec.kind]);

  return (
    <NgStage
      stageRef={stageRef}
      playClass="ps-play gs-play gs-play--stamp"
      world={<NightWorld />}
      round={round}
      solved={solved}
      say={say(lineText(line, clipText))}
      title={title}
      onHome={onHome}
      onExitPortal={onExitPortal}
      overlay={
        <>
          {overlay}
          {idle && hand && <TeachingHand fx={hand.fx} fy={hand.fy} tx={hand.tx} ty={hand.ty} />}
        </>
      }
    >
      <div className="gs-wrap gs-wrap--stamp">
        <div
          ref={skyRef}
          className={`gs-sky ${done ? "is-done" : ""}`}
          onClick={stamp}
          role="button"
          tabIndex={-1}
          aria-label="The night sky: tap to stamp"
        >
          {placed.map((p) => (
            <motion.span
              key={p.id}
              className={`gs-placed gs-placed--${p.kind}`}
              style={{
                left: `${p.x * 100}%`,
                top: `${p.y * 100}%`,
                animationDelay: `${Math.round(unit(p.id * 7) * 1200)}ms`,
              }}
              initial={{ scale: 0, rotate: -30 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 380, damping: 14 }}
            >
              <StampArt kind={p.kind} />
            </motion.span>
          ))}
          <div className="gs-count" aria-label={`${counted} of ${spec.count}`}>
            {Array.from({ length: spec.count }, (_, i) => (
              <span key={i} className={`gs-count-pip ${i < counted ? "is-on" : ""}`}>
                <StampArt kind={spec.kind} />
              </span>
            ))}
          </div>
        </div>
        <div className="gs-tray" role="radiogroup" aria-label="Stamps">
          {STAMP_KINDS.map((k) => (
            <button
              key={k}
              type="button"
              role="radio"
              aria-checked={kind === k}
              aria-label={k}
              data-stamp={k}
              className={`gs-tray-btn ${kind === k ? "is-on" : ""} ${k === spec.kind ? "is-asked" : ""}`}
              onClick={() => pick(k)}
            >
              <StampArt kind={k} />
            </button>
          ))}
        </div>
      </div>
    </NgStage>
  );
}
