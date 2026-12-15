"use client";

import { IconFrame } from "@shared/kits/paint-studio/components/IconFrame";
import { AllPainted, SCENE_ART } from "@games/brush-strokes/components/StrokeScenes";
import { BOX_H, BOX_W, ROUNDS, SCENES, type BsModule } from "@games/brush-strokes/constants/game";

/** A lesson's first picture, finished: its strokes painted in. */
function Picture({ id, className }: { id: BsModule; className?: string }) {
  const scene = SCENES[ROUNDS[id][0]];
  const Art = SCENE_ART[scene.id];
  return (
    <svg viewBox={`0 0 ${BOX_W} ${BOX_H}`} className={className} aria-hidden="true">
      <Art strokes={<AllPainted strokes={scene.strokes} />} done still />
    </svg>
  );
}

/** Each lesson's card. */
export function BsMini({ id }: { id: BsModule }) {
  return (
    <span className={`ps-mini bs-mini bs-mini--${id}`}>
      <Picture id={id} className="ps-mini-pic" />
    </span>
  );
}

const BG: Readonly<Record<BsModule, string>> = {
  lines: "#e8f4ff",
  curves: "#fff0ec",
  zigzags: "#ebf8ee",
  circles: "#f3ecff",
};

/** The Library card of each lesson (inline-styled: no playlab.css there). */
function BsIcon({ id }: { id: BsModule }) {
  return (
    <IconFrame bg={BG[id]}>
      <Picture id={id} />
    </IconFrame>
  );
}
export const BrushStrokesLinesIcon = () => <BsIcon id="lines" />;
export const BrushStrokesCurvesIcon = () => <BsIcon id="curves" />;
export const BrushStrokesZigzagsIcon = () => <BsIcon id="zigzags" />;
export const BrushStrokesCirclesIcon = () => <BsIcon id="circles" />;
