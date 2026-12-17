"use client";

import Link from "next/link";
import { use, useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Loader2, Play } from "lucide-react";
import { ROUTES } from "@/constants";
import { libraryApi } from "@/features/library/api";
import {
  CATEGORY_LABELS,
  AGE_LABELS,
  DIFFICULTY_LABELS,
  labelOrRaw,
} from "@/features/library/labels";
import { canPlayContent } from "@/features/library/tier-access";
import { resolvePlayableFromLesson } from "@/features/library/playable";
import { useLibrary } from "@/providers/library-provider";
import { parseLibrarySessionCookie } from "@/lib/library-session-cookie";
import { libraryTokenManager } from "@/lib/library-token";
import { ensureLibraryAccessToken } from "@/features/library/ensure-access-token";
import { ChildSelectModal } from "@/features/library/components/ChildSelectModal";
import { useActiveChildStore } from "@/features/library/active-child";
import {
  DetailFact,
  DetailPlanChip,
  PlayCardHead,
  detailNoticeClass,
  playCardClass,
} from "@/features/library/components/DetailParts";
import { LessonThumb } from "@/features/library/components/LessonThumb";
import { cn } from "@/lib/utils";
import { libButton, libEyebrow, libLink, libMarker } from "@/features/library/theme";
import { ApiError } from "@/lib/api-error";
import { LoadingBlocks } from "@/features/library/components/LoadingBlocks";

function readLibraryTierFromCookie(): "FREE" | "PREMIUM" | null {
  if (typeof document === "undefined") return null;
  return parseLibrarySessionCookie(document.cookie)?.tier ?? null;
}

type Props = { params: Promise<{ id: string }> };

export default function LessonPlayPage({ params }: Props) {
  const { id } = use(params);
  const router = useRouter();
  const { authMode, hasLibrarySession } = useLibrary();

  const [showChildModal, setShowChildModal] = useState(false);
  const [selectedChildId, setSelectedChildId] = useState<string | null>(null);
  const [isStarting, setIsStarting] = useState(false);
  const [playError, setPlayError] = useState<string | null>(null);

  const lessonQuery = useQuery({
    queryKey: ["library-lesson", id],
    queryFn: () => libraryApi.getLesson(id),
    enabled: Boolean(id),
  });

  const childrenQuery = useQuery({
    queryKey: ["library", "children"],
    queryFn: async () => {
      await ensureLibraryAccessToken();
      return libraryApi.listChildren();
    },
    enabled: hasLibrarySession || authMode === "library",
    retry: false,
  });

  const data = lessonQuery.data?.data;
  const lesson = data?.lesson;
  const parentTitle = data?.parentTitle;
  const childrenList = (childrenQuery.data?.data ?? []).filter((c) => c.isActive);
  const activeChildId = useActiveChildStore((s) => s.childId);
  const activeChild = childrenList.find((c) => c.id === activeChildId) ?? null;

  const libraryTier = authMode === "library" ? readLibraryTierFromCookie() : null;
  const allowed = lesson
    ? canPlayContent({ contentTier: lesson.tier, authMode, libraryTier })
    : false;

  async function goToPlay(childId?: string, sessionId?: string) {
    const qs = new URLSearchParams();
    if (childId) qs.set("childId", childId);
    if (sessionId) qs.set("sessionId", sessionId);
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    router.push(`${ROUTES.LIBRARY_LESSON}/${id}/play${suffix}`);
  }

  async function startPlayFlow() {
    setPlayError(null);
    if (!lesson || !allowed) return;

    const playable = resolvePlayableFromLesson(lesson);
    if (playable.kind === "unavailable") {
      setPlayError(playable.reason);
      return;
    }

    const token =
      authMode === "library" || hasLibrarySession
        ? await ensureLibraryAccessToken()
        : libraryTokenManager.getAccessToken();

    if (!token) {
      await goToPlay();
      return;
    }

    let kids = childrenList;
    if (kids.length === 0) {
      try {
        const res = await libraryApi.listChildren();
        kids = (res.data ?? []).filter((c) => c.isActive);
      } catch {
        kids = [];
      }
    }

    if (kids.length === 0) {
      setPlayError("Add a child profile before tracking plays.");
      return;
    }

    // the child chosen in the header / profile plays without asking again
    const chosen = kids.find((k) => k.id === useActiveChildStore.getState().childId);
    if (chosen) {
      await beginSessionAndPlay(chosen.id);
      return;
    }

    if (kids.length > 1) {
      setSelectedChildId(kids[0]?.id ?? null);
      setShowChildModal(true);
      return;
    }

    await beginSessionAndPlay(kids[0]!.id);
  }

  async function beginSessionAndPlay(childId: string) {
    // the child this play is for becomes "who's playing" everywhere (profile, history)
    useActiveChildStore.getState().setChildId(childId);
    setIsStarting(true);
    setPlayError(null);
    try {
      await ensureLibraryAccessToken();
      const res = await libraryApi.startSession({
        childProfileId: childId,
        gameLessonId: id, // lesson session — not contentItemId
      });
      const sessionId = res.data?.id;
      await goToPlay(childId, sessionId);
    } catch (err) {
      setPlayError(err instanceof ApiError ? err.message : "Could not start a tracked session.");
      await goToPlay(childId);
    } finally {
      setIsStarting(false);
      setShowChildModal(false);
    }
  }

  if (lessonQuery.isLoading) {
    return (
      <div className="text-lib-ink/60 flex min-h-[60vh] items-center justify-center gap-2 font-semibold">
        <LoadingBlocks />
      </div>
    );
  }

  if (lessonQuery.isError || !lesson || !parentTitle) {
    return (
      <div className="border-lib-lilac-deep bg-lib-lilac space-y-4 rounded-3xl border-2 border-dashed py-16 text-center">
        {/* streamed pages answer 200, so tell search engines not to index this one */}
        <meta name="robots" content="noindex" />
        <h1 className="font-heading text-lib-ink text-xl font-semibold">
          Lesson not found or no longer available.
        </h1>
        <Link href={ROUTES.LIBRARY_BROWSE} className={libButton("secondary", "sm")}>
          Browse all lessons
        </Link>
      </div>
    );
  }

  const playable = resolvePlayableFromLesson(lesson);

  return (
    <article className="mx-auto max-w-3xl space-y-8">
      {/* Breadcrumb: course › lesson ("Back to games" above covers the catalogue) */}
      <nav
        aria-label="Breadcrumb"
        className="text-lib-ink/70 flex flex-wrap items-center gap-2 text-sm font-semibold"
      >
        <Link
          href={`${ROUTES.LIBRARY_TITLE}/${parentTitle.id}`}
          className="hover:text-lib-orange-ink"
        >
          {parentTitle.name}
        </Link>
        <span aria-hidden>›</span>
        <span className="text-lib-ink">{lesson.name}</span>
      </nav>

      <div className="grid gap-6 md:grid-cols-[1.2fr_0.8fr] md:items-start">
        {/* Left: thumbnail + details */}
        <div className="space-y-4">
          <div className="border-lib-ink bg-lib-ink/5 overflow-hidden rounded-3xl border-2 shadow-[0_5px_0_#1b2547]">
            <LessonThumb
              thumbnailUrl={lesson.thumbnailUrl || parentTitle.thumbnailUrl}
              fileId={lesson.fileId}
              className="aspect-[16/10] w-full"
              fallbackClassName="bg-lib-ink/5 text-5xl"
            />
          </div>

          <div className="space-y-2.5 pt-2">
            <p className="flex flex-wrap items-center gap-2">
              <span className={libEyebrow}>
                {CATEGORY_LABELS[parentTitle.category] ?? parentTitle.category}
              </span>
              <DetailPlanChip tier={lesson.tier} />
            </p>
            <h1 className="font-heading text-lib-ink text-3xl font-semibold sm:text-4xl">
              <span className={libMarker}>{lesson.name}</span>
            </h1>
            <p className="text-lib-ink/70 text-sm">
              Part of{" "}
              <Link href={`${ROUTES.LIBRARY_TITLE}/${parentTitle.id}`} className={libLink}>
                {parentTitle.name}
              </Link>
            </p>
            {lesson.description && (
              <p className="text-lib-ink/75 leading-relaxed">{lesson.description}</p>
            )}
          </div>

          <dl className="grid grid-cols-3 gap-2">
            <DetailFact
              label="Age"
              value={AGE_LABELS[parentTitle.ageRange] ?? parentTitle.ageRange}
            />
            <DetailFact
              label="Difficulty"
              value={labelOrRaw(DIFFICULTY_LABELS, lesson.difficulty)}
            />
            <DetailFact label="Plays" value={String(lesson.playCount)} />
          </dl>

          {lesson.tags.length > 0 && (
            <ul className="flex flex-wrap gap-2">
              {lesson.tags.map((tag) => (
                <li
                  key={tag.id}
                  className="border-lib-lilac-deep bg-lib-lilac text-lib-ink rounded-full border-2 px-3 py-0.5 text-xs font-semibold"
                >
                  {tag.label}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Right: play card */}
        {/* the play card in the lesson's plan colour: pale neon for Free, light blue for Premium */}
        <aside
          className={cn(
            playCardClass,
            lesson.tier === "PREMIUM" ? "bg-lib-sky" : "bg-lib-neon-soft"
          )}
        >
          {allowed ? (
            <>
              <PlayCardHead icon="play" title="Ready to play?" />
              {playable.kind === "unavailable" ? (
                <p className={detailNoticeClass}>{playable.reason}</p>
              ) : (
                <>
                  <p className="text-lib-ink/80 text-sm leading-relaxed">
                    {authMode === "library"
                      ? activeChild
                        ? `${activeChild.name} is playing. We will save this play to their profile.`
                        : "We will save this play to the selected child profile."
                      : "You can play free lessons without an account. Sign in to track progress."}
                  </p>
                  <button
                    type="button"
                    className={libButton("primary", "lg", "w-full")}
                    onClick={startPlayFlow}
                    disabled={isStarting}
                  >
                    {isStarting ? (
                      <Loader2 aria-hidden className="h-4 w-4 animate-spin" />
                    ) : (
                      <Play aria-hidden className="h-4 w-4 fill-current" />
                    )}
                    {isStarting ? "Starting…" : "Play lesson"}
                  </button>
                </>
              )}
            </>
          ) : authMode === "library" ? (
            <>
              <PlayCardHead icon="lock" title="Premium lesson" />
              <p className="text-lib-ink/80 text-sm leading-relaxed">
                Your account is on the Free plan. Upgrade to Premium to unlock this lesson and all
                Premium content.
              </p>
              <button
                type="button"
                // white on the light-blue card: payments are not live yet, so it stays disabled
                className={libButton("primary", "lg", "text-lib-ink w-full bg-white")}
                disabled
                title="Payments coming soon"
              >
                Upgrade to Premium
              </button>
              <p className="text-lib-ink/75 text-center text-xs">
                Self-serve billing is not available yet. Ask your admin to set your account to
                Premium, or check back soon.
              </p>
            </>
          ) : (
            <>
              <PlayCardHead icon="lock" title="Premium lesson" />
              <p className="text-lib-ink/80 text-sm leading-relaxed">
                Create a free account or log in, then upgrade to Premium to play this lesson.
              </p>
              <div className="flex flex-col gap-3">
                <Link
                  href={ROUTES.LIBRARY_REGISTER}
                  className={libButton("primary", "lg", "w-full")}
                >
                  Create free account
                </Link>
                <Link
                  href={ROUTES.LIBRARY_LOGIN}
                  className={libButton("secondary", "lg", "w-full")}
                >
                  Log in
                </Link>
              </div>
            </>
          )}

          {playError && (
            <p role="alert" className={detailNoticeClass}>
              {playError}
            </p>
          )}

          {authMode === "library" && childrenList.length === 0 && (
            <Link
              href={ROUTES.LIBRARY_SETUP_CHILD}
              className={cn(libLink, "block text-center text-sm")}
            >
              Set up a child profile
            </Link>
          )}
        </aside>
      </div>

      {showChildModal && (
        <ChildSelectModal
          childrenList={childrenList}
          selectedId={selectedChildId}
          onSelect={setSelectedChildId}
          onCancel={() => setShowChildModal(false)}
          onConfirm={() => {
            if (selectedChildId) void beginSessionAndPlay(selectedChildId);
          }}
          isStarting={isStarting}
        />
      )}
    </article>
  );
}
