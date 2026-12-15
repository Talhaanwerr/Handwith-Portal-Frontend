"use client";

import { memo, useEffect, useId, useRef, type ReactElement } from "react";
import { OUTLINE_INK } from "@shared/art/paintColors";
import { paintFill, potLabel, type PaintId } from "@shared/kits/paint-studio/constants/paints";
import { PatternDefs } from "@shared/kits/paint-studio/components/PatternDefs";

const BLOB =
  "M12,52 Q16,16 60,14 Q104,16 108,52 Q102,66 92,56 Q86,70 76,58 Q68,72 60,58 Q52,72 44,58 Q34,70 28,56 Q18,66 12,52 Z";

/** One paint pot: a glass jar of paint with paint spilling over its lid. */
const Pot = memo(function Pot({
  fill: own,
  paint,
  n,
}: {
  fill?: string;
  paint: string;
  n?: number;
}) {
  const uid = `pot${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const fill = own ?? paintFill(paint as PaintId, uid);
  return (
    <svg viewBox="0 0 120 124" className="ps-pot-svg" aria-hidden="true" focusable="false">
      <PatternDefs uid={uid} span={120} />
      <ellipse cx="60" cy="116" rx="42" ry="7" fill="rgba(30, 30, 60, 0.18)" />
      <rect
        x="18"
        y="42"
        width="84"
        height="72"
        rx="18"
        fill="#f4f7ff"
        stroke={OUTLINE_INK}
        strokeWidth="5"
      />
      <rect x="25" y="56" width="70" height="51" rx="12" fill={fill} />
      <rect x="31" y="62" width="9" height="34" rx="4.5" fill="#ffffff" opacity="0.55" />
      <path d={BLOB} fill={fill} stroke={OUTLINE_INK} strokeWidth="5" strokeLinejoin="round" />
      <ellipse cx="44" cy="30" rx="13" ry="6" fill="#ffffff" opacity="0.6" />
      {n !== undefined && (
        <>
          <circle cx="60" cy="84" r="21" fill="#ffffff" stroke={OUTLINE_INK} strokeWidth="4" />
          <text x="60" y="94" textAnchor="middle" fontSize="28" fontWeight="900" fill={OUTLINE_INK}>
            {n}
          </text>
        </>
      )}
    </svg>
  );
});

/**
 * The paint pots: big jars in a tidy grid beside the picture. The one picked
 * lifts up with a ring round it; `hint` makes the row wiggle (a part was
 * tapped before any pot was picked).
 */
export const PaintPots = memo(function PaintPots<P extends string>({
  pots,
  selected,
  numbers,
  colours,
  hint = 0,
  onPick,
}: {
  pots: readonly P[];
  selected: P | null;
  /** Paint by Number: the number on each pot. */
  numbers?: Readonly<Partial<Record<P, number>>>;
  /** Pots of colours that are not paints (the mosaics' sky, brown, white). */
  colours?: Readonly<Partial<Record<P, string>>>;
  /** Bump to wiggle the pots. */
  hint?: number;
  onPick: (p: P, el: Element) => void;
}) {
  // the wiggle runs on the elements (no remount, no render of the pots)
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!hint) return;
    for (const el of ref.current?.querySelectorAll<HTMLElement>(".ps-pot") ?? [])
      el.animate(
        [
          { transform: "rotate(0deg)" },
          { transform: "rotate(-7deg)" },
          { transform: "rotate(7deg)" },
          { transform: "rotate(0deg)" },
        ],
        { duration: 500, iterations: 2, easing: "ease-in-out" }
      );
  }, [hint]);
  return (
    <div
      ref={ref}
      className={`ps-pots ps-pots--${pots.length > 4 ? "many" : "few"}`}
      role="radiogroup"
      aria-label="Paint pots"
    >
      {pots.map((p) => {
        const n = numbers?.[p];
        return (
          <button
            key={p}
            type="button"
            role="radio"
            aria-checked={selected === p}
            aria-label={n !== undefined ? `number ${n}` : potLabel(p as string as PaintId)}
            className={`ps-pot ${selected === p ? "is-on" : ""}`}
            data-pot={p}
            onClick={(e) => onPick(p, e.currentTarget)}
          >
            <Pot paint={p} fill={colours?.[p]} n={n} />
          </button>
        );
      })}
    </div>
  );
}) as <P extends string>(props: {
  pots: readonly P[];
  selected: P | null;
  numbers?: Readonly<Partial<Record<P, number>>>;
  colours?: Readonly<Partial<Record<P, string>>>;
  hint?: number;
  onPick: (p: P, el: Element) => void;
}) => ReactElement;
