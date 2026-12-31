"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Loader2, Play } from "lucide-react";
import { ROUTES } from "@/constants";
import { GAMES } from "@/constants/games";
import { libraryApi } from "@/features/library/api";
import { LibraryContentCard } from "@/features/library/components/LibraryContentCard";
import { ChildSelectModal } from "@/features/library/components/ChildSelectModal";
import { useActiveChildStore } from "@/features/library/active-child";
import {
  DetailFact,
  DetailPlanChip,
  PlayCardHead,
  detailNoticeClass,
  playCardClass,
} from "@/features/library/components/DetailParts";
import { libButton, libEyebrow, libLink, libMarker } from "@/features/library/theme";
import { cn } from "@/lib/utils";
import {
  AGE_LABELS,
  DIFFICULTY_LABELS,
  DURATION_LABELS,
  TYPE_LABELS,
  labelOrRaw,
} from "@/features/library/labels";
import { canPlayContent } from "@/features/library/tier-access";
import { courseOfGame, resolvePlayable } from "@/features/library/playable";
import { useAllGameTitles } from "@/features/library/profile/history-data";
import { ensureLibraryAccessToken } from "@/features/library/ensure-access-token";
import { useLibrary } from "@/providers/library-provider";
import { parseLibrarySessionCookie } from "@/lib/library-session-cookie";
import { libraryTokenManager } from "@/lib/library-token";
import { ApiError } from "@/lib/api-error";
import { GAME_SCENE_ICONS } from "@shared/components/icons/GameSceneIcons";
import { LoadingBlocks } from "@/features/library/components/LoadingBlocks";

function readLibraryTierFromCookie(): "FREE" | "PREMIUM" | null {
  if (typeof document === "undefined") return null;
  return parseLibrarySessionCookie(document.cookie)?.tier ?? null;
}

export default function LibraryGameDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const router = useRouter();
  const { authMode, hasLibrarySession } = useLibrary();

  const [showChildModal, setShowChildModal] = useState(false);
  const [selectedChildId, setSelectedChildId] = useState<string | null>(null);
  const [isStarting, setIsStarting] = useState(false);
  const [playError, setPlayError] = useState<string | null>(null);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["library", "browse", id],
    queryFn: () => libraryApi.browseOne(id),
    enabled: Boolean(id),
  });

  const item = data?.data;

  // a game that now lives in a course opens its course page instead: the
  // child picks the lesson there, and it plays in the same player as every
  // lesson. Only an activity that is in no course keeps this page.
  const titles = useAllGameTitles();
  const playlabId = useMemo(() => {
    const playable = item ? resolvePlayable(item) : null;
    return playable?.kind === "playlab" ? playable.gameId : null;
  }, [item]);
  const course = playlabId && titles.data ? courseOfGame(playlabId, titles.data) : undefined;
  useEffect(() => {
    if (course) router.replace(`${ROUTES.LIBRARY_TITLE}/${course.id}`);
  }, [course, router]);

  const libraryTier = authMode === "library" ? readLibraryTierFromCookie() : null;
  const allowed = item ? canPlayContent({ contentTier: item.tier, authMode, libraryTier }) : false;

  const skillTags = item?.tags.filter((t) => t.category === "SKILL_AREA") ?? [];
  const primaryTagId = skillTags[0]?.id;

  const relatedQuery = useQuery({
    queryKey: ["library", "browse", "related", id, primaryTagId, item?.type],
    queryFn: () =>
      libraryApi.browse({
        page: 1,
        limit: 4,
        tagId: primaryTagId,
        type: primaryTagId ? undefined : item?.type,
        sortBy: "playCount",
        sortOrder: "desc",
      }),
    enabled: Boolean(item),
  });

  const related = useMemo(
    () => (relatedQuery.data?.data?.items ?? []).filter((r) => r.id !== id).slice(0, 3),
    [relatedQuery.data, id]
  );

  const childrenQuery = useQuery({
    queryKey: ["library", "children"],
    queryFn: async () => {
      await ensureLibraryAccessToken();
      return libraryApi.listChildren();
    },
    enabled: hasLibrarySession || authMode === "library",
    retry: false,
  });

  const childrenList = (childrenQuery.data?.data ?? []).filter((c) => c.isActive);

  async function goToPlay(childId?: string, sessionId?: string) {
    const qs = new URLSearchParams();
    if (childId) qs.set("childId", childId);
    if (sessionId) qs.set("sessionId", sessionId);
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    router.push(`${ROUTES.LIBRARY_GAME}/${id}/play${suffix}`);
  }

  async function startPlayFlow() {
    setPlayError(null);
    if (!item || !allowed) return;

    const playable = resolvePlayable(item);
    if (playable.kind === "unavailable") {
      setPlayError(playable.reason);
      return;
    }

    const token =
      authMode === "library" || hasLibrarySession
        ? await ensureLibraryAccessToken()
        : libraryTokenManager.getAccessToken();

    // Anonymous / portal without library token: play locally without session.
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
        contentItemId: id,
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

  if (isLoading || course || (playlabId && titles.isLoading)) {
    return (
      <div className="text-lib-ink/60 flex min-h-[60vh] items-center justify-center gap-2 font-semibold">
        <LoadingBlocks />
      </div>
    );
  }
  if (isError || !item) {
    return (
      <div className="border-lib-ink/20 space-y-4 rounded-3xl border-2 border-dashed bg-white/60 py-16 text-center">
        <meta name="robots" content="noindex" />
        <h1 className="font-heading text-lib-ink text-xl font-semibold">
          Content not found or not published.
        </h1>
        <Link href={ROUTES.LIBRARY_BROWSE} className={libButton("secondary", "sm")}>
          Back to browse
        </Link>
      </div>
    );
  }

  const gameMeta =
    item.type === "GAME" && item.fileId ? GAMES.find((g) => g.id === item.fileId) : undefined;
  const SceneIcon =
    item.fileId && GAME_SCENE_ICONS[item.fileId] ? GAME_SCENE_ICONS[item.fileId] : null;

  return (
    <article className="mx-auto max-w-3xl space-y-8">
      <Link
        href={ROUTES.LIBRARY_BROWSE}
        className="text-lib-ink/60 hover:text-lib-orange-ink inline-flex items-center gap-1.5 text-sm font-semibold"
      >
        <ArrowLeft aria-hidden className="h-4 w-4" /> Browse
      </Link>

      <div className="grid gap-6 md:grid-cols-[1.2fr_0.8fr] md:items-start">
        <div className="space-y-4">
          <div
            className="border-lib-ink bg-lib-ink/5 overflow-hidden rounded-3xl border-2 shadow-[0_5px_0_#1b2547]"
            style={
              !item.thumbnailUrl && gameMeta ? { backgroundColor: gameMeta.colors.bg } : undefined
            }
          >
            {item.thumbnailUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={item.thumbnailUrl} alt="" className="aspect-[16/10] w-full object-cover" />
            ) : SceneIcon ? (
              <div
                className="flex aspect-[16/10] w-full items-center justify-center p-8"
                aria-hidden
              >
                <div className="aspect-square h-36 w-auto sm:h-44 [&_svg]:block [&_svg]:h-auto [&_svg]:w-full">
                  <SceneIcon />
                </div>
              </div>
            ) : gameMeta ? (
              <div
                className="flex aspect-[16/10] w-full items-center justify-center text-7xl"
                aria-hidden
              >
                {gameMeta.glyph}
              </div>
            ) : (
              <div className="text-lib-ink/40 flex aspect-[16/10] items-center justify-center text-sm font-semibold">
                {labelOrRaw(TYPE_LABELS, item.type)}
              </div>
            )}
          </div>

          <div className="space-y-2.5 pt-2">
            <p className="flex flex-wrap items-center gap-2">
              <span className={libEyebrow}>{labelOrRaw(TYPE_LABELS, item.type)}</span>
              <DetailPlanChip tier={item.tier} />
            </p>
            <h1 className="font-heading text-lib-ink text-3xl font-semibold sm:text-4xl">
              <span className={libMarker}>{item.title}</span>
            </h1>
            {item.description && (
              <p className="text-lib-ink/75 leading-relaxed">{item.description}</p>
            )}
          </div>

          <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <DetailFact label="Age" value={labelOrRaw(AGE_LABELS, item.ageRange)} />
            <DetailFact label="Difficulty" value={labelOrRaw(DIFFICULTY_LABELS, item.difficulty)} />
            <DetailFact label="Duration" value={labelOrRaw(DURATION_LABELS, item.duration)} />
            <DetailFact label="Plays" value={String(item.playCount)} />
          </dl>

          {item.tags.length > 0 && (
            <ul className="flex flex-wrap gap-2">
              {item.tags.map((tag) => (
                <li
                  key={tag.id}
                  className="border-lib-ink/10 text-lib-ink rounded-full border-2 bg-white px-3 py-0.5 text-xs font-semibold"
                >
                  {tag.label}
                </li>
              ))}
            </ul>
          )}
        </div>

        <aside className={playCardClass}>
          {allowed ? (
            <>
              <PlayCardHead icon="play" title="Ready to play?" />
              <p className="text-lib-ink/70 text-sm leading-relaxed">
                {authMode === "library"
                  ? "We'll save this play to the selected child profile when possible."
                  : "You can play free content without an account. Sign in to track progress."}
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
                {isStarting ? "Starting…" : "Play now"}
              </button>
            </>
          ) : authMode === "library" ? (
            <>
              <PlayCardHead icon="lock" title="Premium content" />
              <p className="text-lib-ink/70 text-sm leading-relaxed">
                Your account is on the Free plan. Upgrade to Premium to unlock this item and all
                Premium content.
              </p>
              <button
                type="button"
                className={libButton("primary", "lg", "bg-lib-orange text-lib-ink w-full")}
                disabled
                title="Payments coming soon"
              >
                Upgrade to Premium
              </button>
              <p className="text-lib-ink/50 text-center text-xs">
                Self-serve billing is not available yet. Ask your admin to set your account to
                Premium, or check back soon.
              </p>
            </>
          ) : (
            <>
              <PlayCardHead icon="lock" title="Premium content" />
              <p className="text-lib-ink/70 text-sm leading-relaxed">
                Create a free account or log in, then upgrade to Premium to play this item.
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

      {related.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-heading text-lib-ink text-2xl font-semibold">Related content</h2>
          <ul className="grid gap-5 sm:grid-cols-3">
            {related.map((r) => (
              <li key={r.id}>
                <LibraryContentCard item={r} />
              </li>
            ))}
          </ul>
        </section>
      )}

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
