"use client";

/**
 * The playroom's furniture — original flat SVG, drawn only for things no
 * other game already ships (a rug and an easel). Every drawing fills its
 * own box and is placed and sized by the stylesheet, never by itself.
 *
 * All decorative: aria-hidden, never tappable.
 */

/* ── A round braided rug ─────────────────────────────────────────────────── */

export function Rug() {
  const rings = [
    { rx: 150, ry: 30, fill: "#F4553D" },
    { rx: 132, ry: 26, fill: "#FFC93C" },
    { rx: 114, ry: 22, fill: "#3DA5F4" },
    { rx: 96, ry: 18, fill: "#5FCB52" },
    { rx: 78, ry: 14, fill: "#FFF3DA" },
  ];
  return (
    <svg viewBox="0 0 304 64" aria-hidden="true">
      <ellipse cx="152" cy="36" rx="150" ry="28" fill="#5a3310" opacity="0.14" />
      {rings.map((r) => (
        <ellipse key={r.rx} cx="152" cy="32" rx={r.rx} ry={r.ry} fill={r.fill} />
      ))}
      {rings.slice(0, 4).map((r) => (
        <ellipse
          key={`s${r.rx}`}
          cx="152"
          cy="32"
          rx={r.rx - 9}
          ry={r.ry - 2}
          fill="none"
          stroke="#ffffff"
          strokeOpacity="0.45"
          strokeWidth="1.4"
          strokeDasharray="4 5"
        />
      ))}
    </svg>
  );
}

/* ── An artist's easel (the Shapes module) ────────────────────────────────────────── */

/** The easel behind one of the three big shapes. The canvas itself is the
 *  tappable tile, laid over the easel by the stylesheet so its bottom rests
 *  on the ledge drawn here at y = 104 of 170. */
export function EaselArt() {
  return (
    <svg viewBox="0 0 100 170" preserveAspectRatio="none" aria-hidden="true">
      <ellipse cx="50" cy="166" rx="40" ry="3.4" fill="#3a2410" opacity="0.16" />
      {/* back leg */}
      <path d="M50 18 58 164" stroke="#9A5D2C" strokeWidth="6" strokeLinecap="round" />
      {/* front legs */}
      <path d="M44 4 16 166" stroke="#D08A4A" strokeWidth="8" strokeLinecap="round" />
      <path d="M56 4 84 166" stroke="#D08A4A" strokeWidth="8" strokeLinecap="round" />
      <path d="M44 4 16 166M56 4 84 166" stroke="#ffffff" strokeOpacity="0.25" strokeWidth="2" />
      <path d="M24 132h52" stroke="#B8733C" strokeWidth="6" strokeLinecap="round" />
      {/* top clamp */}
      <rect x="40" y="2" width="20" height="12" rx="3" fill="#B8733C" />
      {/* the ledge the canvas sits on */}
      <rect x="6" y="103" width="88" height="10" rx="3" fill="#B8733C" />
      <rect x="6" y="103" width="88" height="4" rx="2" fill="#E0A162" />
    </svg>
  );
}
