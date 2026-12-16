"use client";

import { useCallback, useState, useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { ROUTES } from "@/constants";
import { useLibrary } from "@/providers/library-provider";
import { parseLibrarySessionCookie } from "@/lib/library-session-cookie";
import { libraryTokenManager } from "@/lib/library-token";
import { libraryApi, type ChildProfile, type GameTitleLesson } from "./api";
import { ensureLibraryAccessToken } from "./ensure-access-token";
import { canPlayContent } from "./tier-access";
import { resolvePlayableFromLesson } from "./playable";
import { ChildSelectModal } from "./components/ChildSelectModal";
import { useActiveChildStore } from "./active-child";

function readLibraryTierFromCookie(): "FREE" | "PREMIUM" | null {
  if (typeof document === "undefined") return null;
  return parseLibrarySessionCookie(document.cookie)?.tier ?? null;
}

type LaunchOptions = {
  /** Play for this child without asking again (Replay / Next on the end board). */
  childId?: string | null;
  /** Swap the current history entry instead of adding one (Replay and Next on
   *  the end board: the finished play must not stay behind the next page). */
  replace?: boolean;
};

/**
 * Opens a lesson straight into the player, the way the lesson page's
 * "Play lesson" does: play for the child chosen in the header's "Who's playing?"
 * (asking once when there is more than one and none is chosen yet), start a
 * tracked session, then go to /library/lesson/:id/play.
 *
 * A lesson this account cannot play yet (Premium on a Free account) or one with
 * nothing to play goes to its lesson page instead, which explains why.
 */
export function useLessonLaunch(): {
  launch: (lesson: GameTitleLesson, options?: LaunchOptions) => Promise<void>;
  canPlay: (tier: GameTitleLesson["tier"]) => boolean;
  startingId: string | null;
  childPicker: ReactNode;
} {
  const router = useRouter();
  const { authMode, hasLibrarySession } = useLibrary();
  const [startingId, setStartingId] = useState<string | null>(null);
  // router.push resolves at once, but the player page can take seconds to load:
  // the transition keeps the Play button busy until the new page is on screen
  const [navPending, startNav] = useTransition();
  const [navId, setNavId] = useState<string | null>(null);
  const [picker, setPicker] = useState<{
    lessonId: string;
    kids: ChildProfile[];
    selected: string | null;
  } | null>(null);

  const canPlay = useCallback(
    (tier: GameTitleLesson["tier"]) =>
      canPlayContent({
        contentTier: tier,
        authMode,
        libraryTier: authMode === "library" ? readLibraryTierFromCookie() : null,
      }),
    [authMode]
  );

  const goToPlay = useCallback(
    (lessonId: string, childId?: string, sessionId?: string, replace?: boolean) => {
      const qs = new URLSearchParams();
      if (childId) qs.set("childId", childId);
      if (sessionId) qs.set("sessionId", sessionId);
      const suffix = qs.toString() ? `?${qs.toString()}` : "";
      const href = `${ROUTES.LIBRARY_LESSON}/${lessonId}/play${suffix}`;
      setNavId(lessonId);
      startNav(() => {
        if (replace) router.replace(href);
        else router.push(href);
      });
    },
    [router]
  );

  const begin = useCallback(
    async (lessonId: string, childId: string, replace?: boolean) => {
      setStartingId(lessonId);
      // the child picked here becomes "who's playing" everywhere
      useActiveChildStore.getState().setChildId(childId);
      try {
        await ensureLibraryAccessToken();
        const res = await libraryApi.startSession({
          childProfileId: childId,
          gameLessonId: lessonId,
        });
        goToPlay(lessonId, childId, res.data?.id, replace);
      } catch {
        // the game still opens; this play just is not tracked
        goToPlay(lessonId, childId, undefined, replace);
      } finally {
        setStartingId(null);
        setPicker(null);
      }
    },
    [goToPlay]
  );

  const launch = useCallback(
    async (lesson: GameTitleLesson, options: LaunchOptions = {}) => {
      const lessonPage = `${ROUTES.LIBRARY_LESSON}/${lesson.id}`;
      const openLessonPage = () =>
        options.replace ? router.replace(lessonPage) : router.push(lessonPage);
      if (!canPlay(lesson.tier) || resolvePlayableFromLesson(lesson).kind === "unavailable") {
        openLessonPage();
        return;
      }

      // busy from the first tap: the token check and the children list below
      // can take a moment before the session starts
      setStartingId(lesson.id);
      try {
        const token =
          authMode === "library" || hasLibrarySession
            ? await ensureLibraryAccessToken()
            : libraryTokenManager.getAccessToken();
        if (!token) {
          goToPlay(lesson.id, undefined, undefined, options.replace);
          return;
        }

        if (options.childId) {
          await begin(lesson.id, options.childId, options.replace);
          return;
        }

        let kids: ChildProfile[] = [];
        try {
          const res = await libraryApi.listChildren();
          kids = (res.data ?? []).filter((c) => c.isActive);
        } catch {
          kids = [];
        }
        if (kids.length === 0) {
          // the lesson page explains that a child profile is needed first
          setNavId(lesson.id);
          startNav(openLessonPage);
          return;
        }
        const chosen = kids.find((k) => k.id === useActiveChildStore.getState().childId);
        if (chosen) {
          await begin(lesson.id, chosen.id, options.replace);
          return;
        }
        if (kids.length > 1) {
          setPicker({ lessonId: lesson.id, kids, selected: kids[0]?.id ?? null });
          return;
        }
        await begin(lesson.id, kids[0]!.id, options.replace);
      } finally {
        // from here the navigation transition (navPending) keeps it busy
        setStartingId(null);
      }
    },
    [authMode, begin, canPlay, goToPlay, hasLibrarySession, router]
  );

  const busyId = startingId ?? (navPending ? navId : null);

  const childPicker = picker ? (
    <ChildSelectModal
      childrenList={picker.kids}
      selectedId={picker.selected}
      onSelect={(id) => setPicker((p) => (p ? { ...p, selected: id } : p))}
      onCancel={() => setPicker(null)}
      onConfirm={() => {
        if (picker.selected) void begin(picker.lessonId, picker.selected);
      }}
      isStarting={busyId === picker.lessonId}
    />
  ) : null;

  return { launch, canPlay, startingId: busyId, childPicker };
}
