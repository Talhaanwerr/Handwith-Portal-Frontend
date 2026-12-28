"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useStopVoiceOnLeave } from "@shared/hooks/useStopVoiceOnLeave";
import { motion, AnimatePresence } from "framer-motion";
import { NavPillButton } from "@shared/components/ui/NavPillButton";
import { ProgressBar } from "@shared/components/ui/ProgressBar";
import { CelebrationOverlay } from "@shared/components/game/CelebrationOverlay";
import { useElementSize } from "@shared/hooks/useElementSize";
import { useScheduler } from "@shared/hooks/useScheduler";
import { cssVars } from "@shared/styles/cssVars";
import { TeachingHand } from "@shared/components/game/TeachingHand";
import { handDelay, markHandShown } from "@shared/hooks/useIdleHand";
import { playClickSound, playStarPop, playIncorrectSound } from "@shared/audio/sfx";
import { playClip, playSequence, preloadClips, clipText, stopVoice } from "@shared/audio/voice";
import { unit } from "@shared/utils/hash";
import {
  GROUPS,
  TOTAL_GROUPS,
  LOWERCASE,
  caseLetter,
  letterClipId,
} from "@games/magnet-match/constants/letters";
import { useMagnetStore } from "@games/magnet-match/store/magnetStore";
import {
  SoupPot,
  ChefArt,
  OwlArt,
  PuzzleMagnet as Magnet,
} from "@games/magnet-match/components/MagnetArt";
import { TotWorld } from "@shared/kits/tot-kit/components/TotArt";
import { MagnetWin } from "@games/magnet-match/components/MagnetWin";

interface MagnetLevelProps {
  groupIndex: number;
  onGroupComplete: () => void;
}

/** Generous drop tolerance around each gray target (px) */
const DROP_SLOP_PX = 30;
/** The group's magnets and holes have settled by now: a teaching hand shown
 *  sooner is measured again then. */
const HAND_SETTLED_MS = 1900;
/** Celebration length before auto-advancing to the next group — long enough
 *  for the soup to fountain, the big magnet to swing in and the letters to
 *  snap on (see MagnetWin), without the child waiting on it. */
const GROUP_DONE_MS = 3800;

interface DragState {
  letter: string;
  /** where the drag started — the ghost then moves without React state */
  x: number;
  y: number;
}

/** How long the correct-drop flight takes; landing also runs on a timer
 *  this long plus a margin, in case the animation never reports done. */
const FLIGHT_S = 0.28;

/** The tray's order for a group: a fixed hash of the group, never
 *  Math.random at render, and never the same order as the pot's slots. */
function trayOrder(group: readonly string[], groupIndex: number): string[] {
  const order = group
    .map((l, i) => ({ l, k: unit(groupIndex * 97 + i) }))
    .sort((a, b) => a.k - b.k)
    .map((x) => x.l);
  return order.every((l, i) => l === group[i]) ? [...order.slice(1), order[0]] : order;
}

export function MagnetLevel({ groupIndex, onGroupComplete }: MagnetLevelProps) {
  const group = GROUPS[groupIndex];
  // Uppercase: letter names. Lowercase: phonics sounds. Never mixed.
  const letterCase = useMagnetStore((s) => s.letterCase);
  const setScreen = useMagnetStore((s) => s.setScreen);

  /** letters already matched into the pot this group */
  const [matched, setMatched] = useState<string[]>([]);
  // magnets on the tray, in a mixed order fixed per group (component
  // remounts per group via key)
  const tray = useMemo(() => trayOrder(group, groupIndex), [group, groupIndex]);
  const [drag, setDrag] = useState<DragState | null>(null);
  /** a correctly-dropped magnet mid-flight from the drop point to its slot */
  const [flying, setFlying] = useState<{
    id: number;
    letter: string;
    fx: number;
    fy: number;
    tx: number;
    ty: number;
  } | null>(null);
  /** slot currently under the dragged magnet — glows as a "drop here" cue */
  const [hoverSlot, setHoverSlot] = useState<string | null>(null);
  /** Ghost hand shown until the child drags anything (see TeachingHand). */
  const [hint, setHint] = useState<{ fx: number; fy: number; tx: number; ty: number } | null>(null);
  // every pick-up hides the hand and starts its 10 s wait again
  const [pickups, setPickups] = useState(0);
  /** slot that just received a wrong magnet — shakes gently */
  const [wrongSlot, setWrongSlot] = useState<string | null>(null);
  /** slot that just got filled — shows the landing ring/sparkle burst */
  const [burstSlot, setBurstSlot] = useState<string | null>(null);
  const [celebrating, setCelebrating] = useState(false);
  const [chefHappy, setChefHappy] = useState(false);
  const [owlHop, setOwlHop] = useState(false);

  const [rootRef, dims] = useElementSize();
  const targetRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const trayRefs = useRef<Map<string, HTMLDivElement>>(new Map());

  // every timer tracked + cleared on unmount — no stale advances/audio
  const schedule = useScheduler();
  useStopVoiceOnLeave();

  // Group intro narration: full instruction on the very first group, then
  // just the group's letter names — always ending with the letters so the
  // child hears exactly what to look for.
  useEffect(() => {
    const letterClips = group.map((l) => letterClipId(l, letterCase));
    preloadClips(["magnet-intro", "magnet-excellent", ...letterClips]);
    let cancelled = false;
    const t = setTimeout(() => {
      if (cancelled) return;
      void playSequence(groupIndex === 0 ? ["magnet-intro", ...letterClips] : letterClips, 280);
    }, 600);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [groupIndex]);

  // ── drag engine (root-relative, pointer capture — the shark pattern) ──
  const toRoot = useCallback(
    (cx: number, cy: number) => {
      const r = rootRef.current?.getBoundingClientRect();
      return { x: cx - (r?.left ?? 0), y: cy - (r?.top ?? 0) };
    },
    [rootRef]
  );

  // Teaching nudge: a ghost hand demonstrates the very first move — press
  // this magnet, carry it to that hole — at once if it is the game's first
  // hint, otherwise after 10 s. It measures the REAL elements through the
  // same toRoot() the drag engine uses, so it always points at where things
  // actually are. It loops until the child touches a magnet; after that it
  // comes back only when the child has not picked one up for 10 s.
  useEffect(() => {
    const place = () => {
      const letter = tray.find((l) => !matched.includes(l));
      if (!letter) return false;
      const from = trayRefs.current.get(letter);
      const to = targetRefs.current.get(letter);
      if (!from || !to) return false;
      const f = from.getBoundingClientRect();
      const g = to.getBoundingClientRect();
      const a = toRoot(f.left + f.width / 2, f.top + f.height / 2);
      const b = toRoot(g.left + g.width / 2, g.top + g.height / 2);
      setHint({ fx: a.x, fy: a.y, tx: b.x, ty: b.y });
      return true;
    };
    const wait = handDelay();
    let shown = false;
    const t = setTimeout(() => {
      shown = place();
      if (shown) markHandShown();
    }, wait);
    // measured again once the group has settled
    const settle = setTimeout(
      () => {
        if (shown) place();
      },
      Math.max(wait, HAND_SETTLED_MS)
    );
    return () => {
      clearTimeout(t);
      clearTimeout(settle);
    };
  }, [tray, matched, toRoot, pickups]);

  // The ghost follows the finger with no React render per move: the
  // position goes straight into its CSS variables. State changes only when
  // the hovered slot changes, and when the drag starts and ends.
  const ghostRef = useRef<HTMLDivElement>(null);
  const movedRef = useRef(false);

  const startDrag = useCallback(
    (e: React.PointerEvent<HTMLElement>, letter: string) => {
      if (celebrating || drag || flying || matched.includes(letter)) return;
      setPickups((n) => n + 1); // the hand waits 10 s again from here
      setHint(null);
      e.currentTarget.setPointerCapture(e.pointerId);
      playClickSound(); // soft pickup
      const p = toRoot(e.clientX, e.clientY);
      movedRef.current = false;
      setDrag({ letter, x: p.x, y: p.y });
    },
    [celebrating, drag, flying, matched, toRoot]
  );

  const moveDrag = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!drag) return;
      const p = toRoot(e.clientX, e.clientY);
      if (Math.hypot(p.x - drag.x, p.y - drag.y) > 6) movedRef.current = true;
      ghostRef.current?.style.setProperty("--pl-x", `${p.x}px`);
      ghostRef.current?.style.setProperty("--pl-y", `${p.y}px`);
      // anticipation cue: which unmatched slot is under the magnet right now?
      let over: string | null = null;
      let best = Infinity;
      for (const [l, el] of targetRefs.current) {
        if (matched.includes(l)) continue;
        const r = el.getBoundingClientRect();
        const inside =
          e.clientX >= r.left - DROP_SLOP_PX &&
          e.clientX <= r.right + DROP_SLOP_PX &&
          e.clientY >= r.top - DROP_SLOP_PX &&
          e.clientY <= r.bottom + DROP_SLOP_PX;
        if (!inside) continue;
        const d = Math.hypot(
          e.clientX - (r.left + r.width / 2),
          e.clientY - (r.top + r.height / 2)
        );
        if (d < best) {
          best = d;
          over = l;
        }
      }
      if (over !== hoverSlot) setHoverSlot(over);
    },
    [drag, toRoot, matched, hoverSlot]
  );

  /** the flight has landed — NOW the plop, the cheer, and the state flip,
   *  so the audio is synced to the visual landing instead of the release */
  const land = useCallback(
    (letter: string) => {
      setFlying(null);
      playStarPop();
      // The star pop already says "that was right" — a spoken "Yoo hoo!" on
      // TOP of it, 26 times a game, was celebrating the same event twice and
      // pushing the letter name (the only part that teaches anything) later.
      // SFX for the verdict, voice for the letter.
      void playClip(letterClipId(letter, letterCase));
      setBurstSlot(letter);
      schedule(() => setBurstSlot(null), 650);
      const now = [...matched, letter];
      setMatched(now);
      setChefHappy(true);
      schedule(() => setChefHappy(false), 900);
      if (now.length >= group.length) {
        schedule(() => {
          setCelebrating(true);
          setOwlHop(true);
          // One line at group end, and it is the praise.
          void playClip("magnet-excellent");
        }, 700);
        schedule(onGroupComplete, 700 + GROUP_DONE_MS);
      }
    },
    [matched, group, onGroupComplete, schedule, letterCase]
  );

  /** Land a flight exactly once — by its animation finishing or by the
   *  timer, whichever comes first. */
  const flightRef = useRef(0);
  const landedRef = useRef(0);
  const landFlight = useCallback(
    (id: number, letter: string) => {
      if (landedRef.current >= id) return;
      landedRef.current = id;
      land(letter);
    },
    [land]
  );

  const endDrag = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!drag) return;
      const letter = drag.letter;
      setDrag(null);
      setHoverSlot(null);
      // a tap (no real movement) is not a drop
      const moved = movedRef.current;
      movedRef.current = false;
      if (!moved) return;

      // nearest hit target among inflated rects (nearest-center wins where
      // the generous zones overlap)
      let hit: string | null = null;
      let best = Infinity;
      for (const [l, el] of targetRefs.current) {
        const r = el.getBoundingClientRect();
        const inside =
          e.clientX >= r.left - DROP_SLOP_PX &&
          e.clientX <= r.right + DROP_SLOP_PX &&
          e.clientY >= r.top - DROP_SLOP_PX &&
          e.clientY <= r.bottom + DROP_SLOP_PX;
        if (!inside) continue;
        const d = Math.hypot(
          e.clientX - (r.left + r.width / 2),
          e.clientY - (r.top + r.height / 2)
        );
        if (d < best) {
          best = d;
          hit = l;
        }
      }

      if (!hit) return; // dropped on open counter — magnet just returns

      setHoverSlot(null);
      if (hit === letter) {
        // CORRECT: the magnet FLIES from the drop point into its slot; the
        // plop/cheer fire on landing (see land()), synced to the visual snap
        const el = targetRefs.current.get(letter);
        const root = rootRef.current?.getBoundingClientRect();
        if (el && root) {
          const r = el.getBoundingClientRect();
          const p = toRoot(e.clientX, e.clientY);
          const id = ++flightRef.current;
          schedule(() => landFlight(id, letter), FLIGHT_S * 1000 + 150);
          setFlying({
            id,
            letter,
            fx: p.x,
            fy: p.y,
            tx: r.left + r.width / 2 - root.left,
            ty: r.top + r.height / 2 - root.top,
          });
        } else {
          land(letter); // refs unavailable (shouldn't happen) — land instantly
        }
      } else {
        // WRONG: gentle two-note "oops" + a soft shake on the slot that was
        // tried, then the magnet simply returns. Never harsh.
        playIncorrectSound();
        setWrongSlot(hit);
        schedule(() => setWrongSlot(null), 500);
      }
    },
    [drag, toRoot, land, landFlight, schedule, rootRef]
  );

  // Both sizes are live multiples of --mm-pot, which .mm-stage defines on
  // this screen's root (see magnet-match.css). Everything the child sees is
  // therefore the same number scaled — a magnet cannot end up bigger than
  // the hole it drops into, at any viewport, the way independently-tuned
  // clamp()s in mixed units allowed. Both carry the same fallback the
  // stylesheet uses, so a missing variable degrades instead of collapsing.
  const magnetSize = "var(--mm-magnet, 77px)";
  const slotSize = "var(--mm-slot, 46px)";
  const lettersDone = Math.min(groupIndex * 3, 26);

  return (
    <div
      ref={rootRef}
      className="mm-stage relative flex h-full w-full flex-col items-center overflow-hidden px-4 py-3"
      onPointerMove={moveDrag}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
    >
      <TotWorld scene="kitchen" />

      {/* ── top bar: back · alphabet progress · owl ── */}
      <div className="relative z-10 flex w-full max-w-2xl items-center gap-2">
        <NavPillButton
          label="Back"
          ariaLabel="Back to the start screen"
          tone="kitchen"
          surface="strong"
          onClick={() => {
            playClickSound();
            stopVoice();
            // straight to the splash (router.back() did nothing in a fresh
            // tab) — a lesson's home too
            setScreen("splash");
          }}
        />

        {/* alphabet-wide progress — never resets between groups */}
        <div
          className="min-w-0 flex-1"
          role="status"
          aria-label={`${lettersDone} of 26 letters in the soup`}
        >
          <ProgressBar
            value={lettersDone / LOWERCASE.length}
            trackClassName="h-3.5 w-full rounded-full bg-white/70 shadow-soft"
            fillClassName="mm-progress-fill h-full rounded-full"
          />
        </div>

        <motion.div
          className="h-11 w-11"
          animate={owlHop ? { y: [0, -10, 0, -6, 0] } : { y: 0 }}
          transition={{ duration: 0.7 }}
          onAnimationComplete={() => setOwlHop(false)}
        >
          <OwlArt />
        </motion.div>
      </div>

      {/* instruction — same text as the spoken clip */}
      <p className="hide-on-short font-rounded text-kitchen-ink shadow-soft relative z-10 mt-1.5 max-w-xl rounded-full bg-white/85 px-4 py-1.5 text-center text-xs font-bold md:text-sm">
        {clipText("magnet-intro")}
      </p>

      {/* ── main play area: chef standing beside the white cooking-station
             card; the card holds the pot + magnet tray (the reference's
             FULL KITCHEN → WHITE CARD → POT+LETTERS hierarchy) ── */}
      <div className="mm-play-row relative z-10 flex w-full flex-1 items-center justify-center py-[2vh]">
        {/* the chef, on the counter beside the station — gentle idle
            breathing, bigger bounce on a correct match */}
        <motion.div
          className="mm-chef-level shrink-0"
          animate={chefHappy ? { y: [0, -10, 0] } : { y: [0, -3, 0] }}
          transition={
            chefHappy ? { duration: 0.5 } : { duration: 4, repeat: Infinity, ease: "easeInOut" }
          }
          aria-hidden="true"
        >
          <ChefArt happy={chefHappy} />
        </motion.div>

        {/* the white cooking-station card */}
        <div className="mm-station mm-station--level shadow-card relative flex items-center rounded-[2rem] bg-white/95">
          {/* the pot with its gray targets */}
          <div className="mm-pot relative">
            {/* living soup: two tiny bubbles + a steam wisp over the rim */}
            <motion.span
              className="absolute top-[6%] left-[38%] z-10 h-2 w-2 rounded-full bg-white/70"
              initial={{ y: 0, opacity: 0 }}
              animate={{ y: -16, opacity: [0, 0.8, 0] }}
              transition={{ duration: 3.2, repeat: Infinity, ease: "easeOut" }}
              aria-hidden="true"
            />
            <motion.span
              className="absolute top-[8%] left-[58%] z-10 h-1.5 w-1.5 rounded-full bg-white/70"
              initial={{ y: 0, opacity: 0 }}
              animate={{ y: -12, opacity: [0, 0.7, 0] }}
              transition={{ duration: 2.6, repeat: Infinity, ease: "easeOut", delay: 1.2 }}
              aria-hidden="true"
            />
            <div className="mm-pot-art">
              <SoupPot />
            </div>
            {/* target slots — staggered inside the pot like the reference */}
            <div className="mm-slot-column absolute inset-x-0 flex flex-col items-center">
              {group.map((l, i) => {
                const isMatched = matched.includes(l);
                return (
                  <motion.div
                    key={l}
                    ref={(el) => {
                      if (el) targetRefs.current.set(l, el);
                      else targetRefs.current.delete(l);
                    }}
                    className="mm-slot relative"
                    style={cssVars({ "--pl-ml": `${(i % 2 === 0 ? -1 : 1) * 14}%` })}
                    animate={wrongSlot === l ? { x: [-6, 6, -4, 4, 0] } : { x: 0 }}
                    transition={{ duration: 0.45 }}
                    role="img"
                    aria-label={
                      isMatched
                        ? `${caseLetter(l, letterCase)} — matched!`
                        : `gray target letter ${caseLetter(l, letterCase)}`
                    }
                  >
                    {/* halo while dragging; brighter + swollen when the magnet
                      is hovering right over this slot */}
                    {drag && !isMatched && (
                      <motion.div
                        className="mm-slot-halo absolute -inset-2 rounded-3xl"
                        animate={{
                          opacity: hoverSlot === l ? 1 : 0.5,
                          scale: hoverSlot === l ? 1.12 : 1,
                        }}
                        transition={{ duration: 0.15 }}
                        aria-hidden="true"
                      />
                    )}
                    {/* landing burst: expanding ring + four sparkle dots */}
                    {burstSlot === l && (
                      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
                        <motion.div
                          className="mm-burst-ring absolute inset-0 rounded-2xl"
                          initial={{ opacity: 0.8, scale: 1 }}
                          animate={{ opacity: 0, scale: 1.9 }}
                          transition={{ duration: 0.55, ease: "easeOut" }}
                        />
                        {[
                          [-1, -1],
                          [1, -1],
                          [-1, 1],
                          [1, 1],
                        ].map(([dx, dy], k) => (
                          <motion.span
                            key={k}
                            className="bg-kitchen-amber absolute top-1/2 left-1/2 h-2 w-2 rounded-full"
                            initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
                            animate={{ x: dx * 34, y: dy * 30, opacity: 0, scale: 0.4 }}
                            transition={{ duration: 0.5, ease: "easeOut" }}
                          />
                        ))}
                      </div>
                    )}
                    {/* popLayout, not mode="wait": the gray magnet leaves
                        out of flow while the coloured one lands */}
                    <AnimatePresence mode="popLayout" initial={false}>
                      {isMatched ? (
                        <motion.div
                          key="filled"
                          initial={{ scale: 1.35 }}
                          animate={{ scale: 1 }}
                          transition={{ type: "spring", stiffness: 300, damping: 16 }}
                        >
                          <Magnet letter={l} colorIndex={group.indexOf(l)} size={slotSize} />
                        </motion.div>
                      ) : (
                        <motion.div key="gray" exit={{ opacity: 0 }}>
                          <Magnet letter={l} colorIndex={0} gray size={slotSize} />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* the magnet tray */}
          <div className="mm-tray flex flex-col items-center">
            {tray.map((l) => {
              const gone = matched.includes(l);
              const beingDragged = drag?.letter === l;
              return (
                <AnimatePresence key={l} mode="popLayout">
                  {!gone && (
                    <motion.div
                      ref={(el) => {
                        if (el) trayRefs.current.set(l, el);
                        else trayRefs.current.delete(l);
                      }}
                      className={`touch-none ${beingDragged ? "cursor-grabbing opacity-25" : "cursor-grab"}`}
                      initial={{ scale: 0, x: 30 }}
                      animate={{ scale: 1, x: 0 }}
                      exit={{ scale: 0, opacity: 0 }}
                      transition={{ type: "spring", stiffness: 260, damping: 18 }}
                      onPointerDown={(e) => startDrag(e, l)}
                      role="button"
                      tabIndex={0}
                      aria-label={`magnet letter ${caseLetter(l, letterCase)} — drag it onto the gray ${caseLetter(l, letterCase)} in the pot`}
                    >
                      <Magnet letter={l} colorIndex={group.indexOf(l)} size={magnetSize} />
                    </motion.div>
                  )}
                </AnimatePresence>
              );
            })}
          </div>
        </div>
      </div>

      {/* the ghost hand demonstrating the first move — visual instructions
          first, so a child who cannot read can still start unaided */}
      {hint && !drag && !flying && !celebrating && (
        <TeachingHand fx={hint.fx} fy={hint.fy} tx={hint.tx} ty={hint.ty} />
      )}

      {/* correct-drop flight: the magnet arcs from the drop point into its
          slot, shrinking from hand-size to slot-size, then land() fires */}
      {flying && (
        <motion.div
          className="pointer-events-none absolute top-0 left-0 z-40"
          initial={{ x: flying.fx, y: flying.fy }}
          animate={{ x: flying.tx, y: flying.ty }}
          transition={{ duration: FLIGHT_S, ease: [0.2, 0.8, 0.3, 1] }}
          onAnimationComplete={() => landFlight(flying.id, flying.letter)}
          aria-hidden="true"
        >
          <div className="pl-center-self">
            <motion.div
              initial={{ scale: 1.25, rotate: -4 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ duration: 0.28 }}
            >
              <Magnet
                letter={flying.letter}
                colorIndex={group.indexOf(flying.letter)}
                size={slotSize}
              />
            </motion.div>
          </div>
        </motion.div>
      )}

      {/* drag ghost — root-relative absolute (never position:fixed) */}
      {drag && (
        <div
          ref={ghostRef}
          className="mm-ghost pl-at pointer-events-none absolute z-40"
          style={cssVars({ "--pl-x": `${drag.x}px`, "--pl-y": `${drag.y}px` })}
          aria-hidden="true"
        >
          <Magnet letter={drag.letter} colorIndex={group.indexOf(drag.letter)} size={magnetSize} />
        </div>
      )}

      {/* ── group complete — auto-advancing celebration ── */}
      <AnimatePresence>
        {celebrating && (
          <CelebrationOverlay tintClassName="mm-celebrate-tint" size={dims} sparkles={false}>
            {/* The kitchen's own celebration — the soup boils over and the
                big magnet collects the letters. See MagnetWin. */}
            <MagnetWin letters={GROUPS[groupIndex]} groupIndex={groupIndex} total={TOTAL_GROUPS} />
          </CelebrationOverlay>
        )}
      </AnimatePresence>
    </div>
  );
}
