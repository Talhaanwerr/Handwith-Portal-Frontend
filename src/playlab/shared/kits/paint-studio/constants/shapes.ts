/**
 * Paint Studio's drawing helpers: closed shapes as SVG path data with their
 * bounding box, so a part of a picture knows how far its paint has to spread
 * and the self-check knows it is big enough to tap.
 *
 * Paths given to `path()` use absolute M / L / Q / C / Z only, so every number
 * pair in them is a point and the box can be read straight off the string.
 */

/** left, top, right, bottom */
export type Box = readonly [number, number, number, number];

export interface Shape {
  d: string;
  box: Box;
}

const r1 = (n: number) => Math.round(n * 10) / 10;

export function circle(cx: number, cy: number, r: number): Shape {
  return ellipse(cx, cy, r, r);
}

export function ellipse(cx: number, cy: number, rx: number, ry: number): Shape {
  return {
    d: `M${cx - rx},${cy} A${rx},${ry} 0 1,0 ${cx + rx},${cy} A${rx},${ry} 0 1,0 ${cx - rx},${cy} Z`,
    box: [cx - rx, cy - ry, cx + rx, cy + ry],
  };
}

/** A rounded rectangle. */
export function rrect(x: number, y: number, w: number, h: number, r: number): Shape {
  const q = Math.min(r, w / 2, h / 2);
  return {
    d:
      `M${x + q},${y} L${x + w - q},${y} Q${x + w},${y} ${x + w},${y + q} ` +
      `L${x + w},${y + h - q} Q${x + w},${y + h} ${x + w - q},${y + h} ` +
      `L${x + q},${y + h} Q${x},${y + h} ${x},${y + h - q} L${x},${y + q} Q${x},${y} ${x + q},${y} Z`,
    box: [x, y, x + w, y + h],
  };
}

/** A free shape; its box is every point in it (control points included). */
export function path(d: string): Shape {
  const nums = (d.match(/-?\d+(\.\d+)?/g) ?? []).map(Number);
  const xs = nums.filter((_, i) => i % 2 === 0);
  const ys = nums.filter((_, i) => i % 2 === 1);
  return { d, box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] };
}

/** Several shapes that fill as one part (two ears, four legs). */
export function merge(...shapes: readonly Shape[]): Shape {
  return {
    d: shapes.map((s) => s.d).join(" "),
    box: [
      Math.min(...shapes.map((s) => s.box[0])),
      Math.min(...shapes.map((s) => s.box[1])),
      Math.max(...shapes.map((s) => s.box[2])),
      Math.max(...shapes.map((s) => s.box[3])),
    ],
  };
}

/** A round shape with a scalloped edge — a lion's mane, a flower. */
export function bumpy(cx: number, cy: number, r: number, bumps: number, depth: number): Shape {
  const pt = (a: number, rad: number) =>
    `${r1(cx + rad * Math.cos(a))},${r1(cy + rad * Math.sin(a))}`;
  const step = (Math.PI * 2) / bumps;
  let d = `M${pt(-Math.PI / 2, r)}`;
  for (let i = 0; i < bumps; i++) {
    const a = -Math.PI / 2 + i * step;
    d += ` Q${pt(a + step / 2, r + depth * 2)} ${pt(a + step, r)}`;
  }
  return { d: `${d} Z`, box: [cx - r - depth, cy - r - depth, cx + r + depth, cy + r + depth] };
}

/** A five-point star. */
export function star(cx: number, cy: number, outer: number, inner: number): Shape {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 === 0 ? outer : inner;
    return `${r1(cx + rad * Math.cos(a))},${r1(cy + rad * Math.sin(a))}`;
  });
  return { d: `M${pts.join(" L")} Z`, box: [cx - outer, cy - outer, cx + outer, cy + outer] };
}
