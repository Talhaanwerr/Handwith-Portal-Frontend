"use client";

import { LessonIcon } from "@shared/kits/shape-lesson/components/LessonIcon";

import { createModuleStore } from "@shared/kits/ng/store/createModuleStore";
import { ShapeLessonGame } from "@shared/kits/shape-lesson/ShapeLessonGame";
import { LESSON_PAGES, type LessonId } from "@shared/kits/shape-lesson/constants/lessons";

/** One shape as its own Library game. */
function makeShapeGame(lesson: LessonId, storeKey: string) {
  const useStore = createModuleStore<LessonId>(storeKey, [lesson], LESSON_PAGES);
  function ShapeGame() {
    const store = useStore();
    return <ShapeLessonGame lesson={lesson} store={store} />;
  }
  return ShapeGame;
}

/**
 * SHAPE-LESSON — every Library card of this kit, as data: each card
 * is the kit's game for one key plus its card picture. (These used to be one
 * folder per card under games/; the card ids, export names and saved-progress
 * keys are unchanged.)
 */

export const ShapeCircleGame = makeShapeGame("circle", "shape-circle-progress");
export const ShapeCircleIcon = () => <LessonIcon lesson="circle" />;
export const ShapeSquareGame = makeShapeGame("square", "shape-square-progress");
export const ShapeSquareIcon = () => <LessonIcon lesson="square" />;
export const ShapeTriangleGame = makeShapeGame("triangle", "shape-triangle-progress");
export const ShapeTriangleIcon = () => <LessonIcon lesson="triangle" />;
export const ShapeRectangleGame = makeShapeGame("rectangle", "shape-rectangle-progress");
export const ShapeRectangleIcon = () => <LessonIcon lesson="rectangle" />;
export const ShapeStarGame = makeShapeGame("star", "shape-star-progress");
export const ShapeStarIcon = () => <LessonIcon lesson="star" />;
