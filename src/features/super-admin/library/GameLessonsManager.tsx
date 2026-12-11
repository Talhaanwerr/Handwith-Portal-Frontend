"use client";

import { useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Plus,
  Pencil,
  Trash2,
  RotateCcw,
  EyeOff,
  GripVertical,
  Loader2,
  ChevronDown,
  ChevronUp,
  Upload,
  Link2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { FormField } from "@/components/ui/form-field";
import { StatusBadge } from "@/components/ui/status-badge";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToast } from "@/components/ui/toast";
import { getSafeErrorMessage } from "@/lib/safe-error";
import { useApiMutation } from "@/hooks/use-api-mutation";
import {
  adminGameTitlesApi,
  type AdminGameLesson,
  type CreateGameLessonPayload,
} from "@/lib/admin-game-titles-api";
import { adminLibraryApi } from "@/lib/admin-library-api";
import { DIFFICULTY_LABELS } from "@/features/library/labels";
import { LessonThumb } from "@/features/library/components/LessonThumb";
import { GAMES, gameOptionLabel } from "@/constants/games";
import { normalizePublicFileUrl } from "@/lib/public-file-url";
import { cn } from "@/lib/utils";

const PLAYLAB_IDS = new Set(GAMES.map((g) => g.id));
const PLAYLAB_OPTIONS = GAMES.filter((g) => !g.hidden);

const DIFFICULTY_OPTIONS = Object.entries(DIFFICULTY_LABELS).map(([v, l]) => ({
  value: v,
  label: l,
}));

type LessonFormState = {
  name: string;
  description: string;
  thumbnailUrl: string;
  embedUrl: string;
  fileId: string;
  tier: "FREE" | "PREMIUM";
  difficulty: string;
  sortOrder: string;
  isActive: boolean;
  tagIds: string[];
};

function emptyForm(sortOrder = 0): LessonFormState {
  return {
    name: "",
    description: "",
    thumbnailUrl: "",
    embedUrl: "",
    fileId: "",
    tier: "FREE",
    difficulty: "BEGINNER",
    sortOrder: String(sortOrder),
    isActive: true,
    tagIds: [],
  };
}

function lessonToForm(l: AdminGameLesson): LessonFormState {
  return {
    name: l.name,
    description: l.description ?? "",
    thumbnailUrl: l.thumbnailUrl ?? "",
    embedUrl: l.embedUrl ?? "",
    fileId: l.fileId ?? "",
    tier: l.tier,
    difficulty: l.difficulty,
    sortOrder: String(l.sortOrder),
    isActive: l.isActive,
    tagIds: l.tags.map((t) => t.id),
  };
}

type Props = {
  titleId: string;
};

type ConfirmAction = { type: "hide" | "restore" | "hard"; id: string; name: string } | null;

export function GameLessonsManager({ titleId }: Props) {
  const qc = useQueryClient();
  const { toast } = useToast();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [addingNew, setAddingNew] = useState(false);
  const [form, setForm] = useState<LessonFormState>(emptyForm());
  const [bulkTierValue, setBulkTierValue] = useState<"FREE" | "PREMIUM">("FREE");
  const [saving, setSaving] = useState(false);
  const [confirm, setConfirm] = useState<ConfirmAction>(null);

  const lessonsQuery = useQuery({
    queryKey: ["admin-game-lessons", titleId],
    queryFn: () => adminGameTitlesApi.listLessons(titleId),
  });

  const tagsQuery = useQuery({
    queryKey: ["library-admin-tags"],
    queryFn: () => adminLibraryApi.listTags(),
  });

  const lessonsRaw = lessonsQuery.data?.data ?? [];
  // Active first, then hidden — Restore stays on the same list
  const lessons = [...lessonsRaw].sort((a, b) => {
    if (a.isActive === b.isActive) return a.sortOrder - b.sortOrder;
    return a.isActive ? -1 : 1;
  });
  const activeCount = lessons.filter((l) => l.isActive).length;
  const hiddenCount = lessons.length - activeCount;
  const allTags = tagsQuery.data?.data?.tags ?? [];

  const deactivate = useApiMutation(
    ({ lessonId }: { lessonId: string }) => adminGameTitlesApi.deactivateLesson(titleId, lessonId),
    {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: ["admin-game-lessons", titleId] });
        qc.invalidateQueries({ queryKey: ["admin-game-title", titleId] });
        toast({ title: "Lesson hidden", variant: "success" });
        setConfirm(null);
      },
      onError: (err) =>
        toast({ title: "Failed", description: getSafeErrorMessage(err), variant: "error" }),
    }
  );

  const reactivate = useApiMutation(
    ({ lessonId }: { lessonId: string }) => adminGameTitlesApi.reactivateLesson(titleId, lessonId),
    {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: ["admin-game-lessons", titleId] });
        qc.invalidateQueries({ queryKey: ["admin-game-title", titleId] });
        toast({ title: "Lesson restored", variant: "success" });
        setConfirm(null);
      },
      onError: (err) =>
        toast({ title: "Failed", description: getSafeErrorMessage(err), variant: "error" }),
    }
  );

  const hardDelete = useApiMutation(
    ({ lessonId }: { lessonId: string }) => adminGameTitlesApi.hardDeleteLesson(titleId, lessonId),
    {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: ["admin-game-lessons", titleId] });
        qc.invalidateQueries({ queryKey: ["admin-game-title", titleId] });
        toast({ title: "Lesson permanently deleted", variant: "success" });
        setConfirm(null);
      },
      onError: (err) =>
        toast({ title: "Failed", description: getSafeErrorMessage(err), variant: "error" }),
    }
  );

  const confirmBusy = deactivate.isPending || reactivate.isPending || hardDelete.isPending;

  function runConfirm() {
    if (!confirm) return;
    if (confirm.type === "hide") deactivate.mutate({ lessonId: confirm.id });
    else if (confirm.type === "restore") reactivate.mutate({ lessonId: confirm.id });
    else hardDelete.mutate({ lessonId: confirm.id });
  }

  const bulkTier = useApiMutation(
    (tier: "FREE" | "PREMIUM") => adminGameTitlesApi.bulkSetTier(titleId, tier),
    {
      onSuccess: (res) => {
        qc.invalidateQueries({ queryKey: ["admin-game-lessons", titleId] });
        toast({
          title: `All lessons set to ${res.data?.tier}`,
          description: `${res.data?.updated} lesson(s) updated`,
          variant: "success",
        });
      },
      onError: (err) =>
        toast({ title: "Failed", description: getSafeErrorMessage(err), variant: "error" }),
    }
  );

  function toggleTag(id: string) {
    setForm((prev) => ({
      ...prev,
      tagIds: prev.tagIds.includes(id) ? prev.tagIds.filter((x) => x !== id) : [...prev.tagIds, id],
    }));
  }

  function startEdit(lesson: AdminGameLesson) {
    setEditingId(lesson.id);
    setForm(lessonToForm(lesson));
    setAddingNew(false);
  }

  function startAdd(lessons: AdminGameLesson[]) {
    setAddingNew(true);
    setEditingId(null);
    setForm(emptyForm(lessons.length));
  }

  function cancelForm() {
    setAddingNew(false);
    setEditingId(null);
    setForm(emptyForm());
  }

  async function handleSave() {
    setSaving(true);
    try {
      const payload: CreateGameLessonPayload = {
        name: form.name.trim(),
        description: form.description.trim() || undefined,
        thumbnailUrl: form.thumbnailUrl.trim() || undefined,
        embedUrl: form.embedUrl.trim() || undefined,
        fileId: form.fileId.trim() || undefined,
        tier: form.tier,
        difficulty: form.difficulty,
        sortOrder: parseInt(form.sortOrder, 10) || 0,
        isActive: form.isActive,
        tagIds: form.tagIds,
      };

      if (addingNew) {
        await adminGameTitlesApi.createLesson(titleId, payload);
        toast({ title: "Lesson added", variant: "success" });
      } else if (editingId) {
        await adminGameTitlesApi.updateLesson(titleId, editingId, payload);
        toast({ title: "Lesson updated", variant: "success" });
      }

      qc.invalidateQueries({ queryKey: ["admin-game-lessons", titleId] });
      qc.invalidateQueries({ queryKey: ["admin-game-title", titleId] });
      cancelForm();
    } catch (err) {
      toast({ title: "Save failed", description: getSafeErrorMessage(err), variant: "error" });
    } finally {
      setSaving(false);
    }
  }

  if (lessonsQuery.isLoading) {
    return (
      <div className="flex items-center gap-2 py-6 text-slate-500">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading lessons...
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header — count active only (hidden stay listed for Restore) */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold text-slate-900">
            Lessons ({activeCount} active
            {hiddenCount > 0 ? ` · ${hiddenCount} hidden` : ""})
          </h3>
          {hiddenCount > 0 ? (
            <p className="mt-0.5 text-xs text-slate-500">
              Hidden lessons stay here so you can Restore them. They are not counted as active.
            </p>
          ) : null}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {/* Bulk tier — only applies to non-deleted rows on the server */}
          <div className="flex items-center gap-1">
            <Select
              value={bulkTierValue}
              onChange={(e) => setBulkTierValue(e.target.value as "FREE" | "PREMIUM")}
              className="h-8 py-1 text-xs"
            >
              <option value="FREE">Free</option>
              <option value="PREMIUM">Premium</option>
            </Select>
            <Button
              size="sm"
              variant="outline"
              onClick={() => bulkTier.mutate(bulkTierValue)}
              disabled={bulkTier.isPending || activeCount === 0}
            >
              Set all
            </Button>
          </div>

          <Button size="sm" onClick={() => startAdd(lessons)} disabled={addingNew}>
            <Plus className="mr-1 h-4 w-4" />
            Add lesson
          </Button>
        </div>
      </div>

      {/* Add form */}
      {addingNew && (
        <LessonInlineForm
          form={form}
          onChange={setForm}
          onSave={handleSave}
          onCancel={cancelForm}
          saving={saving}
          allTags={allTags}
          toggleTag={toggleTag}
          title="New lesson"
        />
      )}

      {/* Lesson rows */}
      {lessons.length === 0 && !addingNew && (
        <div className="rounded-lg border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
          No lessons yet. Click &quot;Add lesson&quot; to get started.
        </div>
      )}

      <div className="divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200">
        {lessons.map((lesson, idx) => (
          <div key={lesson.id}>
            {editingId === lesson.id ? (
              <div className="bg-slate-50 p-4">
                <LessonInlineForm
                  form={form}
                  onChange={setForm}
                  onSave={handleSave}
                  onCancel={cancelForm}
                  saving={saving}
                  allTags={allTags}
                  toggleTag={toggleTag}
                  title={`Edit: ${lesson.name}`}
                />
              </div>
            ) : (
              <div
                className={cn(
                  "flex items-center gap-3 px-4 py-3",
                  !lesson.isActive && "bg-slate-50 opacity-60"
                )}
              >
                <GripVertical className="h-4 w-4 shrink-0 cursor-grab text-slate-300" />
                <span className="w-6 shrink-0 text-xs text-slate-400">{idx + 1}</span>

                <LessonThumb
                  thumbnailUrl={lesson.thumbnailUrl}
                  fileId={lesson.fileId}
                  className="h-10 w-14 shrink-0 rounded"
                  fallbackClassName="bg-slate-200"
                />

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-slate-900">{lesson.name}</p>
                  {lesson.description && (
                    <p className="truncate text-xs text-slate-500">{lesson.description}</p>
                  )}
                  <div className="mt-1 flex flex-wrap gap-1">
                    {lesson.tags.map((t) => (
                      <span
                        key={t.id}
                        className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600"
                      >
                        {t.label}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-xs font-medium",
                      lesson.tier === "FREE"
                        ? "bg-green-100 text-green-700"
                        : "bg-indigo-100 text-indigo-700"
                    )}
                  >
                    {lesson.tier}
                  </span>
                  <StatusBadge status={lesson.isActive ? "active" : "inactive"} />
                  {!lesson.isActive ? (
                    <span className="text-[11px] font-medium text-amber-700">Hidden</span>
                  ) : null}
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <button
                    className="rounded p-1.5 text-slate-500 hover:bg-slate-100"
                    onClick={() => startEdit(lesson)}
                    title="Edit"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  {lesson.isActive ? (
                    <button
                      className="rounded p-1.5 text-amber-600 hover:bg-amber-50"
                      onClick={() => setConfirm({ type: "hide", id: lesson.id, name: lesson.name })}
                      title="Hide"
                    >
                      <EyeOff className="h-3.5 w-3.5" />
                    </button>
                  ) : (
                    <button
                      className="rounded p-1.5 text-green-600 hover:bg-green-50"
                      onClick={() =>
                        setConfirm({ type: "restore", id: lesson.id, name: lesson.name })
                      }
                      title="Restore"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                    </button>
                  )}
                  <button
                    className="rounded p-1.5 text-red-500 hover:bg-red-50"
                    onClick={() => setConfirm({ type: "hard", id: lesson.id, name: lesson.name })}
                    title="Delete permanently"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      <ConfirmDialog
        open={Boolean(confirm)}
        onClose={() => !confirmBusy && setConfirm(null)}
        onConfirm={runConfirm}
        isLoading={confirmBusy}
        variant={confirm?.type === "hard" ? "destructive" : "default"}
        title={
          confirm?.type === "hide"
            ? "Hide this lesson?"
            : confirm?.type === "restore"
              ? "Restore this lesson?"
              : "Delete permanently?"
        }
        description={
          confirm?.type === "hide"
            ? `"${confirm.name}" will be hidden from parents. You can restore it later.`
            : confirm?.type === "restore"
              ? `"${confirm?.name}" will be playable again.`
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

// ─── Inline lesson form ────────────────────────────────────────────────────────

type InlineFormProps = {
  form: LessonFormState;
  onChange: (s: LessonFormState) => void;
  onSave: () => void;
  onCancel: () => void;
  saving: boolean;
  allTags: { id: string; category: string; slug: string; label: string }[];
  toggleTag: (id: string) => void;
  title: string;
};

function LessonInlineForm({
  form,
  onChange,
  onSave,
  onCancel,
  saving,
  allTags,
  toggleTag,
  title,
}: InlineFormProps) {
  const [expanded, setExpanded] = useState(false);

  function field<K extends keyof LessonFormState>(key: K) {
    return (val: LessonFormState[K]) => onChange({ ...form, [key]: val });
  }

  return (
    <div className="space-y-4 rounded-xl border border-indigo-200 bg-indigo-50 p-4">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-indigo-900">{title}</p>
        <button
          type="button"
          onClick={() => setExpanded((p) => !p)}
          className="flex items-center gap-1 text-xs text-indigo-600"
        >
          {expanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
          {expanded ? "Less" : "More fields"}
        </button>
      </div>

      <FormField label="Lesson name" required>
        <Input
          value={form.name}
          onChange={(e) => field("name")(e.target.value)}
          placeholder="e.g. Find the Letter A"
          required
        />
      </FormField>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <FormField label="Tier">
          <Select
            value={form.tier}
            onChange={(e) => field("tier")(e.target.value as "FREE" | "PREMIUM")}
          >
            <option value="FREE">Free</option>
            <option value="PREMIUM">Premium</option>
          </Select>
        </FormField>

        <FormField label="Difficulty">
          <Select value={form.difficulty} onChange={(e) => field("difficulty")(e.target.value)}>
            {DIFFICULTY_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </Select>
        </FormField>
      </div>

      <FormField label="PlayLab game">
        <Select
          value={PLAYLAB_IDS.has(form.fileId) ? form.fileId : ""}
          onChange={(e) => {
            const id = e.target.value;
            if (!id) {
              onChange({ ...form, fileId: "" });
              return;
            }
            const game = GAMES.find((g) => g.id === id);
            onChange({
              ...form,
              fileId: id,
              embedUrl: "",
              name: form.name.trim() || game?.title || "",
              description: form.description.trim() || game?.description || "",
            });
          }}
        >
          <option value="">Select a game…</option>
          {PLAYLAB_OPTIONS.map((g) => (
            <option key={g.id} value={g.id}>
              {g.glyph} {gameOptionLabel(g)} ({g.id})
            </option>
          ))}
        </Select>
        <p className="mt-1 text-xs text-slate-500">
          Pick a built-in game from the codebase. This sets the File / Game ID so Play works.
        </p>
      </FormField>

      <LessonImageField
        thumbnailUrl={form.thumbnailUrl}
        fileId={form.fileId}
        onChange={(url) => field("thumbnailUrl")(url)}
      />

      {expanded && (
        <>
          <FormField label="Description">
            <textarea
              value={form.description}
              onChange={(e) => field("description")(e.target.value)}
              rows={2}
              placeholder="Short description..."
              className="w-full resize-none rounded-lg border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            />
          </FormField>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FormField label="Embed URL">
              <Input
                value={form.embedUrl}
                onChange={(e) => field("embedUrl")(e.target.value)}
                placeholder="https://... (videos / external only)"
              />
            </FormField>
            <FormField label="File / Game ID">
              <Input
                value={form.fileId}
                onChange={(e) => field("fileId")(e.target.value)}
                placeholder="Set by PlayLab dropdown above"
                readOnly={PLAYLAB_IDS.has(form.fileId)}
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FormField label="Sort order">
              <Input
                type="number"
                min={0}
                value={form.sortOrder}
                onChange={(e) => field("sortOrder")(e.target.value)}
              />
            </FormField>

            <FormField label="Status">
              <label className="mt-2 flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => field("isActive")(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-indigo-600"
                />
                <span className="text-sm text-slate-700">Active</span>
              </label>
            </FormField>
          </div>

          {/* Tags */}
          {allTags.length > 0 && (
            <FormField label="Tags">
              <div className="mt-1 flex flex-wrap gap-2">
                {allTags.map((tag) => (
                  <button
                    key={tag.id}
                    type="button"
                    onClick={() => toggleTag(tag.id)}
                    className={cn(
                      "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                      form.tagIds.includes(tag.id)
                        ? "border-indigo-600 bg-indigo-600 text-white"
                        : "border-slate-300 bg-white text-slate-600 hover:border-indigo-400"
                    )}
                  >
                    {tag.label}
                  </button>
                ))}
              </div>
            </FormField>
          )}
        </>
      )}

      <div className="flex gap-2">
        <Button size="sm" onClick={onSave} disabled={saving || !form.name.trim()}>
          {saving ? <Loader2 className="mr-1 h-3 w-3 animate-spin" /> : null}
          Save
        </Button>
        <Button size="sm" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </div>
  );
}

// ─── Lesson image: URL or upload ───────────────────────────────────────────────

function LessonImageField({
  thumbnailUrl,
  fileId,
  onChange,
}: {
  thumbnailUrl: string;
  fileId: string;
  onChange: (url: string) => void;
}) {
  const { toast } = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<"url" | "upload">(
    thumbnailUrl && !thumbnailUrl.includes("/library/media/") ? "url" : "upload"
  );
  const [uploading, setUploading] = useState(false);

  async function handleUpload(file: File) {
    if (!file.type.startsWith("image/")) {
      toast({
        title: "Invalid file",
        description: "Choose a JPEG, PNG, WebP, or GIF.",
        variant: "error",
      });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast({ title: "File too large", description: "Max 5 MB.", variant: "error" });
      return;
    }
    setUploading(true);
    try {
      const res = await adminGameTitlesApi.uploadMedia(file);
      const url = normalizePublicFileUrl(res.data?.url) ?? res.data?.url ?? "";
      if (!url) throw new Error("Upload returned no URL");
      onChange(url);
      toast({
        title: "Image uploaded",
        description: "Saved as the lesson image.",
        variant: "success",
      });
    } catch (err) {
      toast({
        title: "Upload failed",
        description: getSafeErrorMessage(err),
        variant: "error",
      });
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <FormField label="Lesson image">
      <div className="space-y-3">
        <div className="flex gap-2">
          <Button
            type="button"
            size="sm"
            variant={mode === "url" ? "default" : "outline"}
            onClick={() => setMode("url")}
          >
            <Link2 className="mr-1 h-3.5 w-3.5" />
            Image URL
          </Button>
          <Button
            type="button"
            size="sm"
            variant={mode === "upload" ? "default" : "outline"}
            onClick={() => setMode("upload")}
          >
            <Upload className="mr-1 h-3.5 w-3.5" />
            Upload
          </Button>
        </div>

        {mode === "url" ? (
          <Input
            value={thumbnailUrl}
            onChange={(e) => onChange(e.target.value)}
            placeholder="https://cdn.example.com/lesson.png"
          />
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="sr-only"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void handleUpload(f);
              }}
            />
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={uploading}
              onClick={() => fileRef.current?.click()}
            >
              {uploading ? (
                <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" />
              ) : (
                <Upload className="mr-1 h-3.5 w-3.5" />
              )}
              {uploading ? "Uploading…" : "Choose image"}
            </Button>
            <span className="text-xs text-slate-400">JPEG, PNG, WebP, GIF · max 5 MB</span>
          </div>
        )}

        <div className="flex items-start gap-3">
          <LessonThumb
            thumbnailUrl={thumbnailUrl || null}
            fileId={fileId}
            className="h-20 w-28 shrink-0 rounded-lg border border-slate-200"
            fallbackClassName="bg-slate-100 text-slate-400"
          />
          <div className="min-w-0 flex-1 space-y-1">
            <p className="text-xs text-slate-500">
              Preview. If empty, the PlayLab game icon is used in admin and family search.
            </p>
            {thumbnailUrl ? (
              <button
                type="button"
                className="inline-flex items-center gap-1 text-xs text-red-600 hover:underline"
                onClick={() => onChange("")}
              >
                <X className="h-3 w-3" /> Clear image
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </FormField>
  );
}
