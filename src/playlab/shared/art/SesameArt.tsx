"use client";

import { SA_COLORS } from "@shared/art/sesame-activities/content";

/**
 * Play Street Pals' own cast and props — original flat-cartoon SVG in the
 * portal's house style (soft rounded shapes, no realism), invented for this
 * game only. None of these designs, names or poses reference any existing
 * TV puppet: Percy the chick, Ruby (red, little cream horns, heart nose) and
 * Bo (blue, round ears, a hair tuft and freckles) are original characters.
 *
 * Only the things nothing shared ships are drawn here: the three pals, the
 * glossy balls, the park tree and ledge, a bush and a plate. Food and
 * animals come from the shared `Picture` (Twemoji) and `AnimalArt` sets.
 */

export type PalMood = "idle" | "happy";

function Eye({ x, y, r = 11 }: { x: number; y: number; r?: number }) {
  return (
    <g>
      <ellipse cx={x} cy={y} rx={r} ry={r * 1.15} fill="#FFFFFF" />
      <circle cx={x + 1.5} cy={y + 2} r={r * 0.5} fill="#2B2B3A" />
      <circle cx={x + 3.5} cy={y - 1} r={r * 0.2} fill="#FFFFFF" />
    </g>
  );
}

/** Percy — an original round yellow chick with a three-feather crest.
 *  `happy` opens the beak and lifts a wing. (Name kept as `BirdArt`: the
 *  Library card icon imports it.) */
export function BirdArt({ happy = false }: { happy?: boolean }) {
  return (
    <svg viewBox="0 0 140 150" className="h-full w-full" aria-hidden="true">
      {/* tail */}
      <path d="M26 104 L4 96 L12 112 L2 120 L28 118 Z" fill="#EDB321" />
      {/* legs + feet */}
      <path
        d="M56 128 V142 M84 128 V142 M48 146 L56 142 L64 146 M76 146 L84 142 L92 146"
        stroke="#F08A24"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      {/* crest */}
      <path d="M62 36 Q54 16 64 8 Q68 22 70 34 Z" fill="#F2B823" />
      <path d="M70 34 Q70 10 82 6 Q80 22 76 36 Z" fill="#F7C62E" />
      <path d="M76 38 Q84 20 96 22 Q88 30 82 40 Z" fill="#F2B823" />
      {/* body */}
      <ellipse cx="70" cy="84" rx="50" ry="52" fill="#FAD53C" />
      <ellipse cx="72" cy="104" rx="31" ry="27" fill="#FFF1A6" />
      {/* wing */}
      {happy ? (
        <path d="M24 84 Q2 58 10 40 Q30 56 38 82 Z" fill="#F2BF2A" />
      ) : (
        <ellipse cx="28" cy="94" rx="13" ry="24" fill="#F2BF2A" transform="rotate(14 28 94)" />
      )}
      <ellipse cx="114" cy="94" rx="12" ry="22" fill="#F2BF2A" transform="rotate(-14 114 94)" />
      {/* face */}
      <Eye x={55} y={66} r={10} />
      <Eye x={85} y={66} r={10} />
      <ellipse cx="42" cy="84" rx="7" ry="4.5" fill="#FF9E7A" opacity="0.7" />
      <ellipse cx="98" cy="84" rx="7" ry="4.5" fill="#FF9E7A" opacity="0.7" />
      {happy ? (
        <g>
          <path d="M58 80 L70 72 L82 80 Z" fill="#F08A24" />
          <path d="M60 83 L70 98 L80 83 Z" fill="#E0661B" />
          <path d="M63 83 L77 83 L70 92 Z" fill="#B8323A" />
        </g>
      ) : (
        <path d="M58 80 L70 73 L82 80 L70 92 Z" fill="#F08A24" />
      )}
    </svg>
  );
}

/** Ruby — an original red furry pal, a clay figure to match the landing cast
 *  (public/games/asset/cast/ruby.webp, waving). The picture keeps the old
 *  drawing's 140×162 box, feet on its bottom edge, so every scene that sizes
 *  Ruby still lays out the same; mood and wave are the scenes' to animate. */
export function RubyArt(_props: { mood?: PalMood; wave?: boolean }) {
  return <PalPic src="/games/asset/cast/ruby.webp" />;
}

/** Bo — an original blue furry pal, a clay figure to match the landing cast
 *  (public/games/asset/cast/bo.webp). Same box as Ruby. */
export function BoArt(_props: { mood?: PalMood }) {
  return <PalPic src="/games/asset/cast/bo.webp" />;
}

/** A pal's cut-out picture in the 140×162 box the drawings used. */
function PalPic({ src }: { src: string }) {
  return (
    <span className="pl-pal-pic" aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element -- a fixed local cut-out */}
      <img src={src} alt="" draggable={false} />
    </span>
  );
}

/** A big glossy ball for Percy's matching game. */
export function GlossyBall({ colorKey }: { colorKey: string }) {
  const c = SA_COLORS[colorKey] ?? SA_COLORS.red;
  const gid = `sa-ball-${colorKey}`;
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
      <defs>
        <radialGradient id={gid} cx="36%" cy="30%" r="74%">
          <stop offset="0" stopColor={c.light} />
          <stop offset="0.5" stopColor={c.fill} />
          <stop offset="1" stopColor={c.edge} />
        </radialGradient>
      </defs>
      <ellipse cx="50" cy="95" rx="30" ry="4.5" fill="rgba(20,40,10,0.22)" />
      <circle cx="50" cy="50" r="43" fill={`url(#${gid})`} />
      <path
        d="M14 58 Q50 76 86 58"
        stroke="rgba(255,255,255,0.35)"
        strokeWidth="5"
        fill="none"
        strokeLinecap="round"
      />
      <ellipse
        cx="35"
        cy="28"
        rx="13"
        ry="8"
        fill="#FFFFFF"
        opacity="0.75"
        transform="rotate(-28 35 28)"
      />
      <circle cx="56" cy="20" r="3" fill="#FFFFFF" opacity="0.6" />
    </svg>
  );
}

/** A chunky red cross for a tried-and-wrong choice. */
export function CrossMark() {
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
      <path
        d="M24 24 L76 76 M76 24 L24 76"
        stroke="#FFFFFF"
        strokeWidth="22"
        strokeLinecap="round"
      />
      <path
        d="M24 24 L76 76 M76 24 L24 76"
        stroke="#E5484D"
        strokeWidth="13"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** The park tree Percy perches on — its long branch reaches right. Drawn
 *  on the scene set's own grid: 10 viewBox units per set unit. */
export function PerchTreeArt() {
  return (
    <svg viewBox="0 0 360 500" className="h-full w-full" aria-hidden="true">
      <path d="M40 500 Q52 380 58 250 L100 250 Q100 380 118 500 Z" fill="#9B6B43" />
      <path d="M70 500 Q76 400 78 260 L92 262 Q92 400 100 500 Z" fill="#B7835A" />
      <path
        d="M80 268 Q200 252 352 238"
        stroke="#9B6B43"
        strokeWidth="22"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M200 254 Q226 226 250 214"
        stroke="#9B6B43"
        strokeWidth="9"
        strokeLinecap="round"
        fill="none"
      />
      <ellipse cx="258" cy="208" rx="22" ry="13" fill="#4FAE5A" />
      <ellipse cx="338" cy="230" rx="18" ry="11" fill="#5DBE68" />
      <circle cx="40" cy="140" r="96" fill="#4FAE5A" />
      <circle cx="140" cy="96" r="90" fill="#5DBE68" />
      <circle cx="96" cy="200" r="70" fill="#4FAE5A" />
      <circle cx="204" cy="150" r="62" fill="#5DBE68" />
      <circle cx="120" cy="70" r="46" fill="#79D17F" opacity="0.8" />
      <circle cx="60" cy="100" r="34" fill="#79D17F" opacity="0.6" />
      <g fill="#F2665A">
        <circle cx="150" cy="140" r="7" />
        <circle cx="76" cy="176" r="7" />
        <circle cx="204" cy="118" r="7" />
        <circle cx="30" cy="96" r="7" />
      </g>
    </svg>
  );
}

/** The grassy ledge Percy's balls sit on. */
export function GrassLedgeArt() {
  return (
    <svg
      viewBox="0 0 600 120"
      preserveAspectRatio="none"
      className="h-full w-full"
      aria-hidden="true"
    >
      <path
        d="M14 44 Q300 18 586 44 Q600 100 560 114 Q300 126 40 114 Q0 100 14 44 Z"
        fill="#A8744A"
      />
      <path
        d="M30 84 Q300 72 570 84 Q566 104 548 110 Q300 120 52 110 Q34 104 30 84 Z"
        fill="#8A5A36"
      />
      <g fill="#C99466" opacity="0.7">
        <ellipse cx="110" cy="80" rx="16" ry="7" />
        <ellipse cx="300" cy="92" rx="20" ry="8" />
        <ellipse cx="470" cy="78" rx="14" ry="6" />
      </g>
      <path
        d="M0 44 Q300 2 600 44 L600 52 Q585 68 570 54 Q555 70 540 56 Q520 72 500 58 Q480 72 460 58 Q440 72 420 58 Q400 72 380 58 Q360 72 340 58 Q320 72 300 58 Q280 72 260 58 Q240 72 220 58 Q200 72 180 58 Q160 72 140 58 Q120 72 100 58 Q80 72 60 58 Q45 70 30 56 Q15 68 0 52 Z"
        fill="#5DBB5D"
      />
      <path
        d="M24 38 Q300 6 576 38"
        stroke="#8FDC86"
        strokeWidth="7"
        fill="none"
        strokeLinecap="round"
      />
      <g>
        <circle cx="70" cy="36" r="7" fill="#FFFFFF" />
        <circle cx="70" cy="36" r="3" fill="#F7CB3F" />
        <circle cx="540" cy="34" r="7" fill="#FFB3D1" />
        <circle cx="540" cy="34" r="3" fill="#F7CB3F" />
      </g>
    </svg>
  );
}

/** A white plate a food picture sits on. */
export function PlateArt() {
  return (
    <svg viewBox="0 0 140 60" className="h-full w-full" aria-hidden="true">
      <ellipse cx="70" cy="34" rx="66" ry="24" fill="#D9CCE8" />
      <ellipse cx="70" cy="30" rx="66" ry="24" fill="#FFFFFF" />
      <ellipse cx="70" cy="30" rx="46" ry="15" fill="#F3EEF8" />
    </svg>
  );
}
