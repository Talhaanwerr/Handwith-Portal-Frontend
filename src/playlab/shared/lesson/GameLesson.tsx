"use client";

import { createContext, useCallback, useContext, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { PORTAL_ROUTE } from "@shared/constants/routes";

/**
 * ONE LESSON OF A BIGGER GAME. The Library shelf splits several games into
 * lessons (see `GAME_LESSONS` in src/constants/gameLessons.ts): each lesson is
 * one module / level / mode of an existing game, launched on its own.
 *
 * GamePlayer wraps the game in this provider with the lesson's key. A game
 * that supports lessons reads it with `useGameLesson()` and then:
 *   - starts straight in that module instead of its picker,
 *   - sends every "back to the picker" control out of the game instead,
 *   - hides "next module / choose another" on its done screen.
 * With no provider (the game opened as a whole) the key is `undefined` and
 * the game behaves exactly as before.
 */
const LessonContext = createContext<string | undefined>(undefined);

export function GameLessonProvider({
  lesson,
  children,
}: {
  lesson: string | undefined;
  children: ReactNode;
}) {
  return <LessonContext.Provider value={lesson}>{children}</LessonContext.Provider>;
}

/** The lesson this game was opened as, or `undefined` for the whole game. */
export function useGameLesson<T extends string = string>(): T | undefined {
  return useContext(LessonContext) as T | undefined;
}

/** Leaves the game the way its own "Back to Games" pill does. */
export function useLeaveGame(): () => void {
  const router = useRouter();
  return useCallback(() => router.push(PORTAL_ROUTE), [router]);
}
