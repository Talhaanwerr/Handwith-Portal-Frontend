"use client";

/**
 * What Numbers 1 – 5 draws and other games borrow: the ant, the doors of the
 * hall, the apples' plate, the classroom table and a sparkle. The things to
 * count that have a photo or a painted picture are not drawn here.
 */

/** The ant, counted in Numbers 1 – 5 and in Number Safari. */
export const Ant = () => (
  <svg viewBox="0 0 60 60" className="cn-thing-svg" aria-hidden="true">
    {/* six legs and two antennae, then the three segments and a happy face */}
    <g stroke="#2B2B2B" strokeWidth="2.6" strokeLinecap="round" fill="none">
      <path d="M20 38 L12 44 L10 52 M28 40 L26 48 L22 54 M36 40 L40 48 L42 54" />
      <path d="M18 30 L10 26 L6 30 M30 28 L32 18 L28 14 M40 30 L48 24 L52 26" />
      <path d="M46 22 L50 12 M50 24 L58 18" />
    </g>
    <circle cx="50" cy="11" r="2.2" fill="#2B2B2B" />
    <circle cx="58" cy="17" r="2.2" fill="#2B2B2B" />
    <ellipse cx="15" cy="34" rx="10" ry="7.5" fill="#3A3A3A" />
    <ellipse cx="13" cy="31" rx="5" ry="2.5" fill="#5A5A5A" opacity="0.7" />
    <ellipse cx="30" cy="33" rx="8" ry="6.5" fill="#4A4A4A" />
    <circle cx="44" cy="30" r="9" fill="#3A3A3A" />
    <circle cx="46" cy="27" r="3.4" fill="#FFFFFF" />
    <circle cx="46.8" cy="27.6" r="1.6" fill="#111111" />
    <path
      d="M44 34 Q48 36 51 33"
      stroke="#FFFFFF"
      strokeWidth="1.6"
      fill="none"
      strokeLinecap="round"
    />
    <ellipse cx="50" cy="32" rx="2.4" ry="1.4" fill="#F7A6B6" opacity="0.8" />
  </svg>
);

/** The colours the numbered circles wear behind the ants, one to five. */
export const ANT_COLORS = ["#E8C63B", "#B06AD6", "#E8963B", "#3F6FBF", "#E0556E"] as const;

/** The doors, left to right. */
export const DOOR_COLORS = [
  { body: "#3FA33A", panel: "#2E8A2A" },
  { body: "#E05A6E", panel: "#C8455B" },
  { body: "#A97FD8", panel: "#8E64C2" },
] as const;

/** A tall door with a pale window and a gold knob — one station of the
 *  hall. */
export function Door({ index }: { index: number }) {
  const c = DOOR_COLORS[index % DOOR_COLORS.length];
  return (
    <svg viewBox="0 0 100 220" className="cn-door-svg" aria-hidden="true">
      <rect x="2" y="2" width="96" height="216" rx="6" fill="#D9D3C4" />
      <rect x="10" y="10" width="80" height="208" rx="4" fill={c.body} />
      <rect x="18" y="20" width="64" height="120" rx="3" fill={c.panel} />
      <rect x="22" y="24" width="56" height="112" rx="2" fill="#E8B84A" />
      <rect x="27" y="29" width="46" height="102" rx="2" fill="#DDE9F0" />
      <circle cx="22" cy="150" r="5" fill="#E8B84A" />
    </svg>
  );
}

/** A four-point sparkle — what a finished level throws. */
export function Sparkle() {
  return (
    <svg viewBox="0 0 40 40" className="cn-thing-svg" aria-hidden="true">
      <path d="M20 2 Q22 17 38 20 Q22 23 20 38 Q18 23 2 20 Q18 17 20 2 Z" fill="#F6C544" />
      <circle cx="20" cy="20" r="3.5" fill="#FFFFFF" />
    </svg>
  );
}

/** The plate the apples sit on. */
export function Plate() {
  return (
    <svg viewBox="0 0 200 60" className="cn-plate-svg" aria-hidden="true">
      <ellipse cx="100" cy="30" rx="98" ry="26" fill="#DDE9F0" />
      <ellipse cx="100" cy="28" rx="82" ry="18" fill="#EEF6FA" />
    </svg>
  );
}

/** The classroom table and its chair. */
export function TableAndChair() {
  return (
    <svg viewBox="0 0 400 200" className="cn-table-svg" aria-hidden="true">
      {/* chair, behind and to the left */}
      <path d="M40 40 L110 40 L114 96 L44 96 Z" fill="#E9C08A" />
      <path
        d="M46 96 L42 170 M108 96 L114 170"
        stroke="#9AA6B2"
        strokeWidth="5"
        strokeLinecap="round"
      />
      {/* the table top, then its legs */}
      <path d="M120 80 L400 80 L400 106 L120 106 Z" fill="#E9C08A" />
      <path
        d="M150 106 L140 190 M380 106 L392 190"
        stroke="#9AA6B2"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path d="M120 80 L400 80 L400 88 L120 88 Z" fill="#F4D8AC" />
    </svg>
  );
}
