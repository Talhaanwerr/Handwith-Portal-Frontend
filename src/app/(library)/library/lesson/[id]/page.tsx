"use client";

import Link from "next/link";
import { use, useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { ROUTES } from "@/constants";
import { libraryApi } from "@/features/library/api";
import {
  CATEGORY_LABELS,
  CATEGORY_ICONS,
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
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api-error";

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

    if (kids.length > 1) {
      setSelectedChildId(kids[0]?.id ?? null);
      setShowChildModal(true);
      return;
    }

    await beginSessionAndPlay(kids[0]!.id);
  }

  async function beginSessionAndPlay(childId: string) {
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
      <div className="flex min-h-[60vh] items-center justify-center gap-2 text-stone-500">
        <Loader2 className="h-5 w-5 animate-spin" /> Loading…
      </div>
    );
  }

  if (lessonQuery.isError || !lesson || !parentTitle) {
    return (
      <div className="space-y-3 py-16 text-center">
        <p className="text-stone-700">Lesson not found or no longer available.</p>
        <Link href={ROUTES.LIBRARY_TITLE} className="text-sm text-indigo-600 hover:underline">
          Back to games
        </Link>
      </div>
    );
  }

  const playable = resolvePlayableFromLesson(lesson);

  return (
    <article className="mx-auto max-w-3xl space-y-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-stone-500">
        <Link href={ROUTES.LIBRARY_TITLE} className="hover:text-stone-800">
          Games
        </Link>
        <span>›</span>
        <Link href={`${ROUTES.LIBRARY_TITLE}/${parentTitle.id}`} className="hover:text-stone-800">
          {parentTitle.name}
        </Link>
        <span>›</span>
        <span className="text-stone-700">{lesson.name}</span>
      </nav>

      <div className="grid gap-6 md:grid-cols-[1.2fr_0.8fr] md:items-start">
        {/* Left: thumbnail + details */}
        <div className="space-y-4">
          <div className="overflow-hidden rounded-2xl border border-stone-200 bg-stone-100">
            {lesson.thumbnailUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={lesson.thumbnailUrl}
                alt=""
                className="aspect-[16/10] w-full object-cover"
              />
            ) : parentTitle.thumbnailUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={parentTitle.thumbnailUrl}
                alt=""
                className="aspect-[16/10] w-full object-cover opacity-40"
              />
            ) : (
              <div className="flex aspect-[16/10] items-center justify-center text-5xl">
                {CATEGORY_ICONS[parentTitle.category] ?? "🎮"}
              </div>
            )}
          </div>

          <div className="space-y-2">
            <p className="text-xs font-medium tracking-wide text-stone-500 uppercase">
              {CATEGORY_LABELS[parentTitle.category] ?? parentTitle.category}
              {" · "}
              {lesson.tier === "PREMIUM" ? "Premium" : "Free"}
            </p>
            <h1 className="font-serif text-3xl text-stone-900">{lesson.name}</h1>
            <p className="text-sm text-stone-500">
              Part of{" "}
              <Link
                href={`${ROUTES.LIBRARY_TITLE}/${parentTitle.id}`}
                className="text-indigo-600 hover:underline"
              >
                {parentTitle.name}
              </Link>
            </p>
            {lesson.description && <p className="text-stone-600">{lesson.description}</p>}
          </div>

          <dl className="grid grid-cols-2 gap-3 text-sm text-stone-600 sm:grid-cols-3">
            <div>
              <dt className="text-stone-400">Age</dt>
              <dd>{AGE_LABELS[parentTitle.ageRange] ?? parentTitle.ageRange}</dd>
            </div>
            <div>
              <dt className="text-stone-400">Difficulty</dt>
              <dd>{labelOrRaw(DIFFICULTY_LABELS, lesson.difficulty)}</dd>
            </div>
            <div>
              <dt className="text-stone-400">Plays</dt>
              <dd>{lesson.playCount}</dd>
            </div>
          </dl>

          {lesson.tags.length > 0 && (
            <ul className="flex flex-wrap gap-2">
              {lesson.tags.map((tag) => (
                <li
                  key={tag.id}
                  className="rounded-full bg-stone-200/70 px-2.5 py-0.5 text-xs text-stone-700"
                >
                  {tag.label}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Right: play card */}
        <aside className="space-y-4 rounded-2xl border border-stone-200 bg-white p-5">
          {allowed ? (
            <>
              <h2 className="font-medium text-stone-900">Ready to play?</h2>
              {playable.kind === "unavailable" ? (
                <p className="text-sm text-amber-700">{playable.reason}</p>
              ) : (
                <>
                  <p className="text-sm text-stone-500">
                    {authMode === "library"
                      ? "We will save this play to the selected child profile."
                      : "You can play free lessons without an account. Sign in to track progress."}
                  </p>
                  <Button className="w-full" onClick={startPlayFlow} disabled={isStarting}>
                    {isStarting ? "Starting…" : "Play lesson"}
                  </Button>
                </>
              )}
            </>
          ) : authMode === "library" || authMode === "portal" ? (
            <>
              <h2 className="font-medium text-stone-900">Premium lesson</h2>
              <p className="text-sm text-stone-500">
                Your account is on the Free plan. Upgrade to Premium to unlock this lesson and all
                Premium content.
              </p>
              <Button className="w-full" disabled title="Payments coming soon">
                Upgrade to Premium
              </Button>
              <p className="text-center text-xs text-stone-400">
                Self-serve billing is not available yet. Ask your admin to set your account to
                Premium, or check back soon.
              </p>
            </>
          ) : (
            <>
              <h2 className="font-medium text-stone-900">Premium lesson</h2>
              <p className="text-sm text-stone-500">
                Create a free account or log in, then upgrade to Premium to play this lesson.
              </p>
              <div className="flex flex-col gap-2">
                <Link href={ROUTES.LIBRARY_REGISTER}>
                  <Button className="w-full">Create free account</Button>
                </Link>
                <Link href={ROUTES.LIBRARY_LOGIN}>
                  <Button variant="outline" className="w-full">
                    Log in
                  </Button>
                </Link>
              </div>
            </>
          )}

          {playError && (
            <p role="alert" className="text-sm text-amber-800">
              {playError}
            </p>
          )}

          {authMode === "library" && childrenList.length === 0 && (
            <Link
              href={ROUTES.LIBRARY_SETUP_CHILD}
              className="block text-center text-sm text-stone-600 underline hover:text-stone-900"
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
