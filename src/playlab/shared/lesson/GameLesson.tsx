"use client";

import { createContext, useCallback, useContext, useEffect, useRef, type ReactNode } from "react";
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
 *   - sends every "back to the picker" control out of the game instead.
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

/**
 * THE GAME IS ONE PAGE OF THE LIBRARY. A game played from a Library page (a
 * lesson, a whole game played as a lesson) is a single page of the site:
 * it keeps ONE browser-history entry, so Back leaves it for the page it was
 * opened from (from any screen or round), and it always starts again rather
 * than rebuilding a screen from a `?step=` it is re-entered with.
 * The admin preview and /play leave this off and keep a Back step per screen.
 */
const LibraryPageContext = createContext(false);

export function LibraryPageProvider({ on, children }: { on: boolean; children: ReactNode }) {
  return <LibraryPageContext.Provider value={on}>{children}</LibraryPageContext.Provider>;
}

/** True when the game is played as a page of the Library (see above). */
export function useLibraryPage(): boolean {
  return useContext(LibraryPageContext);
}

/** The lesson this game was opened as, or `undefined` for the whole game. */
export function useGameLesson<T extends string = string>(): T | undefined {
  return useContext(LessonContext) as T | undefined;
}

/**
 * THE GAME IS OVER. A game has no finish card of its own: its last screen
 * (`GameEnd`) reports the stars it earned, and the page that opened it shows
 * its own report on top (Home, Replay, Next lesson).
 */
const FinishContext = createContext<(stars: number) => void>(() => {});

export function GameFinishProvider({
  onFinish,
  children,
}: {
  onFinish: (stars: number) => void;
  children: ReactNode;
}) {
  // one function for the whole play, so a page that re-renders with a new
  // `onFinish` never hears the same ending twice
  const latest = useRef(onFinish);
  useEffect(() => {
    latest.current = onFinish;
  }, [onFinish]);
  // A game's store outlives the page. On Replay, or on the next lesson of the
  // same game, the game mounts still showing the end it last reached, and only
  // then goes back to its start (useGameSession's onEnter). That first frame is
  // never a real ending, so it is not passed on: a child's effects run before
  // this one, so an ending reported before `open` is the old one.
  const open = useRef(false);
  useEffect(() => {
    open.current = true;
    return () => {
      open.current = false;
    };
  }, []);
  const finish = useCallback((stars: number) => {
    if (open.current) latest.current(stars);
  }, []);
  return <FinishContext.Provider value={finish}>{children}</FinishContext.Provider>;
}

/** Tells the page that opened this game that it is over, once this mounts. */
export function useGameFinished(stars: number): void {
  const finish = useContext(FinishContext);
  useEffect(() => finish(stars), [finish, stars]);
}

/** Leaves the game the way its own "Back to Games" pill does. */
export function useLeaveGame(): () => void {
  const router = useRouter();
  return useCallback(() => router.replace(PORTAL_ROUTE), [router]);
}
