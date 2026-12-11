import { toRootPoint, type RootPoint } from "@shared/utils/pointer";

/** A point of an SVG drawing (in its own units), in the stage's coordinates —
 *  where the teaching hand should tap a part's `at`. */
export function svgPointIn(
  root: HTMLElement | null,
  svg: SVGSVGElement | null | undefined,
  at: readonly [number, number]
): RootPoint | null {
  const m = svg?.getScreenCTM();
  if (!svg || !m) return null;
  const pt = svg.createSVGPoint();
  pt.x = at[0];
  pt.y = at[1];
  const q = pt.matrixTransform(m);
  return toRootPoint(root, q.x, q.y);
}

/** The bar's line for a row of clips: each clip's own words, a bare name
 *  ("fish") written as said ("Fish!"). */
export function lineText(ids: readonly string[], text: (id: string) => string): string {
  return ids
    .map((id) => {
      const t = text(id).trim();
      if (!t) return "";
      const cap = t[0].toUpperCase() + t.slice(1);
      return /[.!?]$/.test(cap) ? cap : `${cap}!`;
    })
    .filter(Boolean)
    .join(" ");
}
