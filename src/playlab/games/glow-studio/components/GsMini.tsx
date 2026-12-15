"use client";

import { IconFrame } from "@shared/kits/paint-studio/components/IconFrame";
import { BOX, TRACE_SHAPES, type GsModule } from "@games/glow-studio/constants/game";
import { StampArt } from "@games/glow-studio/components/StampRound";

/** Trace & Glow: the star, half its dots lit and its line glowing. */
function TraceMini() {
  const s = TRACE_SHAPES[0];
  return (
    <svg viewBox={`0 0 ${BOX} ${BOX}`} className="ps-mini-pic" aria-hidden="true">
      <path
        d={s.d}
        fill="none"
        stroke={s.glow}
        strokeWidth="16"
        strokeOpacity="0.35"
        strokeLinejoin="round"
      />
      <path
        d={s.d}
        fill="none"
        stroke={s.glow}
        strokeWidth="7"
        strokeLinejoin="round"
        strokeDasharray="420 2000"
      />
      <path
        d={s.d}
        fill="none"
        stroke="#ffffff"
        strokeWidth="2.5"
        strokeLinejoin="round"
        strokeDasharray="420 2000"
      />
      <path
        d={s.d}
        fill="none"
        stroke="#ffffff"
        strokeOpacity="0.55"
        strokeWidth="6"
        strokeDasharray="1 18"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Mirror Magic: a glowing six-way flower. */
function MirrorMini() {
  const c = BOX / 2;
  const petal = "M150,150 Q118,92 150,40 Q182,92 150,150 Z";
  const hues = [320, 20, 50, 140, 190, 260];
  return (
    <svg viewBox={`0 0 ${BOX} ${BOX}`} className="ps-mini-pic" aria-hidden="true">
      {hues.map((h, i) => (
        <path
          key={h}
          d={petal}
          transform={`rotate(${i * 60} ${c} ${c})`}
          fill="none"
          stroke={`hsl(${h}, 100%, 62%)`}
          strokeWidth="9"
          strokeLinejoin="round"
        />
      ))}
      <circle cx={c} cy={c} r="14" fill="#ffffff" />
    </svg>
  );
}

/** Stamp the Night: a moon and some stars. */
function StampMini() {
  const at = [
    ["moon", 26, 30, 30],
    ["star", 66, 24, 20],
    ["star", 50, 62, 16],
    ["firefly", 78, 66, 16],
    ["star", 18, 72, 14],
  ] as const;
  return (
    // inline-styled, so it also draws on the Library card (no playlab.css there)
    <span style={{ position: "absolute", inset: 0 }} aria-hidden="true">
      {at.map(([k, x, y, s], i) => (
        <span
          key={i}
          style={{
            position: "absolute",
            left: `${x}%`,
            top: `${y}%`,
            width: `${s}%`,
            aspectRatio: "1",
            transform: "translate(-50%, -50%)",
          }}
        >
          <StampArt kind={k} />
        </span>
      ))}
    </span>
  );
}

export function GsMini({ id }: { id: GsModule }) {
  return (
    <span className={`ps-mini gs-mini gs-mini--${id}`}>
      {id === "trace" ? <TraceMini /> : id === "mirror" ? <MirrorMini /> : <StampMini />}
    </span>
  );
}

/** The Library card of each lesson: the night board, inline-styled. */
function GsIcon({ id }: { id: GsModule }) {
  return (
    <IconFrame bg="radial-gradient(circle at 50% 45%, #262e70 0%, #11153d 75%)">
      {id === "trace" ? <TraceMini /> : id === "mirror" ? <MirrorMini /> : <StampMini />}
    </IconFrame>
  );
}
export const GlowTraceIcon = () => <GsIcon id="trace" />;
export const GlowMirrorIcon = () => <GsIcon id="mirror" />;
export const GlowStampIcon = () => <GsIcon id="stamp" />;
