"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Users, ChartColumn, LayoutGrid, EyeOff, RotateCcw, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { SearchInput } from "@/components/ui/search-input";
import { StatusBadge } from "@/components/ui/status-badge";
import { LoadingSkeleton } from "@/components/ui/loading-skeleton";
import { ErrorState } from "@/components/ui/error-state";
import { EmptyState } from "@/components/ui/empty-state";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToast } from "@/components/ui/toast";
import { useApiMutation } from "@/hooks/use-api-mutation";
import { getSafeErrorMessage } from "@/lib/safe-error";
import { adminLibraryApi, type AdminContentItem } from "@/lib/admin-library-api";
import { TYPE_LABELS, AGE_LABELS, DIFFICULTY_LABELS } from "@/features/library/labels";
import { GameCard } from "@/features/super-admin/library/GameCard";
import { GAMES } from "@/constants/games";
import { SHELF_TITLES, type ShelfTitle } from "@/constants/shelfTitles";
import { GAME_SCENE_ICONS } from "@shared/components/icons/GameSceneIcons";
import { LIBRARY_CONTENT_QUERY_KEY } from "@/constants/query-keys";
import { cn } from "@/lib/utils";

type ConfirmAction = { type: "hide" | "restore" | "hard"; id: string; name: string } | null;

export function ContentLibraryAdmin() {
  const router = useRouter();
  const qc = useQueryClient();
  const { toast } = useToast();

  const [search, setSearch] = useState("");
  const [type, setType] = useState("");
  const [tier, setTier] = useState("");
  const [sortBy, setSortBy] = useState<"createdAt" | "playCount" | "title">("createdAt");
  const [page, setPage] = useState(1);
  const [includeInactive, setIncludeInactive] = useState(true);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [bulkTier, setBulkTier] = useState("");
  const [bulkDifficulty, setBulkDifficulty] = useState("");
  const [bulkAge, setBulkAge] = useState("");
  const [bulkTagIds, setBulkTagIds] = useState<string[]>([]);
  const [showPlaylab, setShowPlaylab] = useState(false);
  const [confirm, setConfirm] = useState<ConfirmAction>(null);

  const listQuery = useQuery({
    queryKey: [LIBRARY_CONTENT_QUERY_KEY, page, search, type, tier, sortBy, includeInactive],
    queryFn: () =>
      adminLibraryApi.listContent({
        page,
        limit: 15,
        search: search || undefined,
        type: type || undefined,
        tier: tier || undefined,
        sortBy,
        sortOrder: sortBy === "title" ? "asc" : "desc",
        includeInactive,
      }),
    placeholderData: (prev) => prev,
  });

  const tagsQuery = useQuery({
    queryKey: ["library-admin-tags", "SKILL_AREA"],
    queryFn: () => adminLibraryApi.listTags("SKILL_AREA"),
  });

  const items = listQuery.data?.data?.items ?? [];
  const meta = listQuery.data?.data?.meta;
  const skillTags = tagsQuery.data?.data?.tags ?? [];

  const allSelected = items.length > 0 && items.every((i) => selected.has(i.id));

  function toggleAll() {
    if (allSelected) {
      setSelected(new Set());
      return;
    }
    setSelected(new Set(items.map((i) => i.id)));
  }

  function toggleOne(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  const hideContent = useApiMutation((id: string) => adminLibraryApi.deleteContent(id), {
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [LIBRARY_CONTENT_QUERY_KEY] });
      toast({ title: "Content hidden", variant: "success" });
      setConfirm(null);
    },
    onError: (err) =>
      toast({ title: "Failed", description: getSafeErrorMessage(err), variant: "error" }),
  });

  const restoreContent = useApiMutation((id: string) => adminLibraryApi.reactivateContent(id), {
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [LIBRARY_CONTENT_QUERY_KEY] });
      toast({ title: "Content restored", variant: "success" });
      setConfirm(null);
    },
    onError: (err) =>
      toast({ title: "Failed", description: getSafeErrorMessage(err), variant: "error" }),
  });

  const hardDeleteContent = useApiMutation((id: string) => adminLibraryApi.hardDeleteContent(id), {
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [LIBRARY_CONTENT_QUERY_KEY] });
      toast({ title: "Content permanently deleted", variant: "success" });
      setConfirm(null);
    },
    onError: (err) =>
      toast({ title: "Failed", description: getSafeErrorMessage(err), variant: "error" }),
  });

  const confirmBusy =
    hideContent.isPending || restoreContent.isPending || hardDeleteContent.isPending;

  function runConfirm() {
    if (!confirm) return;
    if (confirm.type === "hide") hideContent.mutate(confirm.id);
    else if (confirm.type === "restore") restoreContent.mutate(confirm.id);
    else hardDeleteContent.mutate(confirm.id);
  }

  const bulk = useApiMutation(adminLibraryApi.bulkUpdate, {
    onSuccess: (res) => {
      qc.invalidateQueries({ queryKey: [LIBRARY_CONTENT_QUERY_KEY] });
      setSelected(new Set());
      setBulkTagIds([]);
      setBulkTier("");
      setBulkDifficulty("");
      setBulkAge("");
      toast({
        title: "Bulk update applied",
        description: `Updated ${res.data?.updated ?? 0} item(s).`,
        variant: "success",
      });
    },
    onError: (err) =>
      toast({
        title: "Bulk update failed",
        description: getSafeErrorMessage(err),
        variant: "error",
      }),
  });

  const selectedCount = selected.size;
  const shelf = useMemo(() => GAMES.filter((g) => !g.hidden), []);
  const series = useMemo(() => {
    const cards = GAMES.filter((g) => !g.hidden);
    return [...GAME_SERIES, ...LESSON_SERIES]
      .map((group) => ({
        ...group,
        games: group.ids.flatMap((id) => cards.filter((g) => g.id === id)),
      }))
      .filter((group) => group.games.length > 0);
  }, []);

  /* The shelf filters: a Library category, one section, a name. */
  const [shelfCategory, setShelfCategory] = useState<ShelfCategory | "all">("all");
  const [shelfSection, setShelfSection] = useState("all");
  const [shelfQuery, setShelfQuery] = useState("");
  const sectionsInCategory = series.filter(
    (g) => shelfCategory === "all" || g.category === shelfCategory
  );
  const shownSeries = sectionsInCategory
    .filter((g) => shelfSection === "all" || g.title === shelfSection)
    .map((g) => {
      const q = shelfQuery.trim().toLowerCase();
      return q ? { ...g, games: g.games.filter((x) => x.title.toLowerCase().includes(q)) } : g;
    })
    .filter((g) => g.games.length > 0);
  const shownCount = shownSeries.reduce((n, g) => n + g.games.length, 0);

  async function applyBulk() {
    if (selectedCount === 0) return;
    await bulk.mutateAsync({
      contentItemIds: [...selected],
      tagIds: bulkTagIds.length ? bulkTagIds : undefined,
      tier: bulkTier || undefined,
      difficulty: bulkDifficulty || undefined,
      ageRange: bulkAge || undefined,
    });
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title="Content Library"
        description="Upload and manage library content, tags, and parent subscriptions."
        action={
          <div className="flex flex-wrap gap-2">
            <Link href="/super-admin/library/analytics">
              <Button variant="outline">
                <ChartColumn className="h-4 w-4" />
                Analytics
              </Button>
            </Link>
            <Link href="/super-admin/library/users">
              <Button variant="outline">
                <Users className="h-4 w-4" />
                Library parents
              </Button>
            </Link>
            <Link href="/super-admin/library/titles">
              <Button variant="outline">
                <LayoutGrid className="h-4 w-4" />
                Game titles
              </Button>
            </Link>
            <Link href="/super-admin/library/new">
              <Button>
                <Plus className="h-4 w-4" />
                Add content
              </Button>
            </Link>
          </div>
        }
      />

      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
        <SearchInput
          placeholder="Search title…"
          value={search}
          onChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          className="max-w-sm"
        />
        <div className="flex flex-wrap gap-2">
          <Select
            value={type}
            onChange={(e) => {
              setType(e.target.value);
              setPage(1);
            }}
            className="w-36"
          >
            <option value="">All types</option>
            {Object.entries(TYPE_LABELS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </Select>
          <Select
            value={tier}
            onChange={(e) => {
              setTier(e.target.value);
              setPage(1);
            }}
            className="w-32"
          >
            <option value="">All tiers</option>
            <option value="FREE">Free</option>
            <option value="PREMIUM">Premium</option>
          </Select>
          <Select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="w-36"
          >
            <option value="createdAt">Newest</option>
            <option value="playCount">Most played</option>
            <option value="title">Title</option>
          </Select>
          <label className="flex items-center gap-2 text-sm text-slate-600">
            <input
              type="checkbox"
              checked={includeInactive}
              onChange={(e) => {
                setIncludeInactive(e.target.checked);
                setPage(1);
              }}
            />
            Show hidden / inactive
          </label>
        </div>
      </div>

      {selectedCount > 0 && (
        <div className="space-y-3 rounded-xl border border-indigo-200 bg-indigo-50/50 p-4">
          <p className="text-sm font-medium text-slate-800">{selectedCount} selected — bulk edit</p>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            <Select value={bulkTier} onChange={(e) => setBulkTier(e.target.value)}>
              <option value="">Keep tier</option>
              <option value="FREE">Set Free</option>
              <option value="PREMIUM">Set Premium</option>
            </Select>
            <Select value={bulkDifficulty} onChange={(e) => setBulkDifficulty(e.target.value)}>
              <option value="">Keep difficulty</option>
              {Object.entries(DIFFICULTY_LABELS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </Select>
            <Select value={bulkAge} onChange={(e) => setBulkAge(e.target.value)}>
              <option value="">Keep age range</option>
              {Object.entries(AGE_LABELS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </Select>
            <Select
              value=""
              onChange={(e) => {
                const id = e.target.value;
                if (!id) return;
                setBulkTagIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
              }}
            >
              <option value="">Add skill tag…</option>
              {skillTags.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </Select>
          </div>
          {bulkTagIds.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {bulkTagIds.map((id) => {
                const tag = skillTags.find((t) => t.id === id);
                return (
                  <button
                    key={id}
                    type="button"
                    className="rounded-full border border-slate-300 bg-white px-2.5 py-0.5 text-xs"
                    onClick={() => setBulkTagIds((prev) => prev.filter((x) => x !== id))}
                  >
                    {tag?.label ?? id} ×
                  </button>
                );
              })}
            </div>
          )}
          <Button type="button" onClick={applyBulk} disabled={bulk.isPending}>
            Apply to selected
          </Button>
        </div>
      )}

      {listQuery.isLoading && <LoadingSkeleton className="h-48 w-full" />}
      {listQuery.isError && (
        <ErrorState title="Failed to load content" onRetry={() => listQuery.refetch()} />
      )}
      {!listQuery.isLoading && items.length === 0 && (
        <EmptyState
          title="No content yet"
          description="Create your first library item to appear in public browse."
        />
      )}

      {items.length > 0 && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs tracking-wide text-slate-500 uppercase">
              <tr>
                <th className="px-3 py-3">
                  <input type="checkbox" checked={allSelected} onChange={toggleAll} />
                </th>
                <th className="px-3 py-3">Content</th>
                <th className="px-3 py-3">Type</th>
                <th className="px-3 py-3">Tier</th>
                <th className="px-3 py-3">Plays</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-3 py-3">Created</th>
                <th className="px-3 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((row) => (
                <ContentRow
                  key={row.id}
                  row={row}
                  checked={selected.has(row.id)}
                  onToggle={() => toggleOne(row.id)}
                  onOpen={() => router.push(`/super-admin/library/${row.id}`)}
                  onHide={() => setConfirm({ type: "hide", id: row.id, name: row.title })}
                  onRestore={() => setConfirm({ type: "restore", id: row.id, name: row.title })}
                  onHardDelete={() => setConfirm({ type: "hard", id: row.id, name: row.title })}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}

      {meta && meta.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-slate-500">
            Page {meta.page} of {meta.totalPages} · {meta.total} items
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={!meta.hasPrevPage}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={!meta.hasNextPage}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      <div className="border-t border-slate-200 pt-6">
        <button
          type="button"
          className="text-sm font-medium text-slate-600 hover:text-slate-900"
          onClick={() => setShowPlaylab((v) => !v)}
        >
          {showPlaylab ? "Hide" : "Show"} PlayLab game shelf ({shelf.length})
        </button>
        {showPlaylab && (
          <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
            {shelf.map((game) => (
              <GameCard key={game.id} game={game} />
            ))}
          </div>
        )}
      </div>

      {/* the shelf filters — the same five categories as the Library site */}
      <div className="sticky top-0 z-10 -mx-1 space-y-3 border-t border-slate-200 bg-white/95 px-1 pt-6 pb-3 backdrop-blur">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Library category">
          {SHELF_CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              role="tab"
              aria-selected={shelfCategory === c.id}
              onClick={() => {
                setShelfCategory(c.id);
                setShelfSection("all");
              }}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors",
                shelfCategory === c.id
                  ? "border-slate-900 bg-slate-900 text-white"
                  : "border-slate-200 bg-white text-slate-700 hover:border-slate-400"
              )}
            >
              {c.label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={shelfSection}
            onChange={(e) => setShelfSection(e.target.value)}
            className="h-9 rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-700"
            aria-label="Section"
          >
            <option value="all">All sections ({sectionsInCategory.length})</option>
            {sectionsInCategory.map((g) => (
              <option key={g.title} value={g.title}>
                {g.title} ({g.games.length})
              </option>
            ))}
          </select>
          <input
            type="search"
            value={shelfQuery}
            onChange={(e) => setShelfQuery(e.target.value)}
            placeholder="Find a game…"
            className="h-9 w-56 rounded-md border border-slate-200 bg-white px-3 text-sm"
            aria-label="Find a game by name"
          />
          <span className="text-sm text-slate-500">
            {shownCount} game{shownCount === 1 ? "" : "s"}
          </span>
        </div>
      </div>
      {shownSeries.length === 0 && (
        <p className="text-sm text-slate-500">No games match these filters.</p>
      )}

      {shownSeries.map((group) => (
        <section key={group.title} className="border-t border-slate-200 pt-6">
          <h2 className="text-lg font-semibold text-slate-900">
            {group.title}{" "}
            <span className="text-sm font-normal text-slate-500">({group.games.length})</span>
          </h2>
          <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
            {group.games.map((game) => (
              <GameCard key={game.id} game={game} />
            ))}
          </div>
        </section>
      ))}

      <ConfirmDialog
        open={Boolean(confirm)}
        onClose={() => !confirmBusy && setConfirm(null)}
        onConfirm={runConfirm}
        isLoading={confirmBusy}
        variant={confirm?.type === "hard" ? "destructive" : "default"}
        title={
          confirm?.type === "hide"
            ? "Hide this content?"
            : confirm?.type === "restore"
              ? "Restore this content?"
              : "Delete permanently?"
        }
        description={
          confirm?.type === "hide"
            ? `"${confirm.name}" will be hidden from parents. You can restore it later.`
            : confirm?.type === "restore"
              ? `"${confirm?.name}" will show again in the family library.`
              : `"${confirm?.name}" will be permanently deleted. This cannot be undone.`
        }
        confirmLabel={
          confirm?.type === "hide"
            ? "Hide"
            : confirm?.type === "restore"
              ? "Restore"
              : "Delete forever"
        }
      />
    </div>
  );
}

type ShelfCategory = ShelfTitle["category"];

/** The shelf's filter tabs: the Library site's five learning categories. */
const SHELF_CATEGORIES: readonly { id: ShelfCategory | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "literacy", label: "Literacy" },
  { id: "numbers", label: "Numbers" },
  { id: "thinking", label: "Thinking Skills" },
  { id: "creativity", label: "Creativity" },
  { id: "world", label: "The World Around Me" },
];

/** Games that were made as one series, shown together under a heading
 *  below the full shelf. */
const GAME_SERIES: readonly { title: string; category: ShelfCategory; ids: readonly string[] }[] = [
  {
    title: "Rhyme Games",
    category: "literacy",
    ids: [
      "rhyme-or-not",
      "rhyme-match",
      "rhyme-families",
      "rhyme-rocket",
      "silly-sandwich",
      "rhyme-detective",
      "finish-song",
      "magic-hat",
      "rhyme-train",
    ],
  },
  {
    title: "Paint My Ride",
    category: "creativity",
    ids: [
      "colours-road",
      "colours-sea",
      "colours-sky",
      "colours-space",
      "colours-emergency",
      "colours-build",
    ],
  },
  {
    title: "First Words",
    category: "literacy",
    ids: ["words-animals", "words-food", "words-home", "words-out", "words-body"],
  },
  {
    title: "Word Builder",
    category: "literacy",
    ids: ["word-builder-a", "word-builder-e", "word-builder-i", "word-builder-o", "word-builder-u"],
  },
  {
    title: "Rainbow Words",
    category: "literacy",
    ids: [
      "rainbow-words-red",
      "rainbow-words-orange",
      "rainbow-words-yellow",
      "rainbow-words-green",
      "rainbow-words-blue",
      "rainbow-words-indigo",
      "rainbow-words-violet",
    ],
  },
  {
    title: "Our World",
    category: "world",
    ids: [
      "our-world-animals",
      "our-world-sea",
      "our-world-road",
      "our-world-food",
      "our-world-play",
      "our-world-body",
    ],
  },
  {
    title: "Sticker Studio",
    category: "creativity",
    ids: [
      "sticker-studio-garden",
      "sticker-studio-space",
      "sticker-studio-farm",
      "sticker-studio-park",
      "sticker-studio-street",
      "sticker-studio-party",
    ],
  },
  {
    title: "Try It!",
    category: "world",
    ids: ["try-it-float", "try-it-roll"],
  },
  {
    title: "Feed Me",
    category: "world",
    ids: ["feed-me-farm", "feed-me-jungle", "feed-me-wild"],
  },
  {
    title: "Goes Together",
    category: "thinking",
    ids: ["goes-together-weather", "goes-together-homes", "goes-together-things"],
  },
  {
    title: "Big and Small",
    category: "thinking",
    ids: ["big-small-animals", "big-small-food", "big-small-toys"],
  },
  {
    title: "Peek-a-Boo",
    category: "thinking",
    ids: ["peek-a-boo-garden", "peek-a-boo-home", "peek-a-boo-farm"],
  },
  {
    title: "Make It",
    category: "creativity",
    ids: ["make-it-garden", "make-it-sky", "make-it-party"],
  },
  {
    title: "Shapes",
    category: "creativity",
    ids: ["shape-circle", "shape-square", "shape-triangle", "shape-rectangle", "shape-star"],
  },
];

function ContentRow({
  row,
  checked,
  onToggle,
  onOpen,
  onHide,
  onRestore,
  onHardDelete,
}: {
  row: AdminContentItem;
  checked: boolean;
  onToggle: () => void;
  onOpen: () => void;
  onHide: () => void;
  onRestore: () => void;
  onHardDelete: () => void;
}) {
  const gameMeta =
    row.type === "GAME" && row.fileId ? GAMES.find((g) => g.id === row.fileId) : undefined;
  const SceneIcon =
    row.fileId && GAME_SCENE_ICONS[row.fileId] ? GAME_SCENE_ICONS[row.fileId] : null;

  return (
    <tr className={cn("hover:bg-slate-50", !row.isActive && "opacity-60")}>
      <td className="px-3 py-3">
        <input
          type="checkbox"
          checked={checked}
          onChange={onToggle}
          onClick={(e) => e.stopPropagation()}
        />
      </td>
      <td className="px-3 py-3">
        <button type="button" onClick={onOpen} className="flex items-center gap-3 text-left">
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-md bg-slate-100"
            style={
              !row.thumbnailUrl && gameMeta ? { backgroundColor: gameMeta.colors.bg } : undefined
            }
          >
            {row.thumbnailUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={row.thumbnailUrl} alt="" className="h-full w-full object-cover" />
            ) : SceneIcon ? (
              <div className="h-7 w-7" aria-hidden>
                <SceneIcon />
              </div>
            ) : gameMeta ? (
              <span className="text-lg" aria-hidden>
                {gameMeta.glyph}
              </span>
            ) : null}
          </div>
          <span className="font-medium text-slate-900 hover:underline">{row.title}</span>
        </button>
      </td>
      <td className="px-3 py-3 text-slate-600">{TYPE_LABELS[row.type] ?? row.type}</td>
      <td className="px-3 py-3">
        <StatusBadge status={row.tier.toLowerCase()} />
      </td>
      <td className="px-3 py-3 text-slate-600">{row.playCount}</td>
      <td className="px-3 py-3">
        <StatusBadge status={row.isActive ? "active" : "inactive"} />
      </td>
      <td className="px-3 py-3 text-xs text-slate-500">
        {new Date(row.createdAt).toLocaleDateString()}
      </td>
      <td className="px-3 py-3">
        <div className="flex items-center justify-end gap-1">
          <Button variant="outline" size="sm" onClick={onOpen}>
            Edit
          </Button>
          {row.isActive ? (
            <button
              type="button"
              className="rounded p-1.5 text-amber-600 hover:bg-amber-50"
              onClick={onHide}
              title="Hide"
            >
              <EyeOff className="h-3.5 w-3.5" />
            </button>
          ) : (
            <button
              type="button"
              className="rounded p-1.5 text-green-600 hover:bg-green-50"
              onClick={onRestore}
              title="Restore"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          )}
          <button
            type="button"
            className="rounded p-1.5 text-red-500 hover:bg-red-50"
            onClick={onHardDelete}
            title="Delete permanently"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </td>
    </tr>
  );
}

/** The Game Structure Plan's shelf titles (constants/shelfTitles.ts), one
 *  section each: split games show their lessons as cards of their own. */
const LESSON_SERIES: readonly { title: string; category: ShelfCategory; ids: readonly string[] }[] =
  SHELF_TITLES.filter(
    // these are already sections above, made as series from the start
    (t) => !["Rhyme Time", "Paint My Ride", "First Words", "My Shapes"].includes(t.title)
  );
