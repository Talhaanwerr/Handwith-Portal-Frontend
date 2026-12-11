"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { useToast } from "@/components/ui/toast";
import { getSafeErrorMessage } from "@/lib/safe-error";
import {
  adminGameTitlesApi,
  type AdminGameTitle,
  type CreateGameTitlePayload,
} from "@/lib/admin-game-titles-api";
import { adminLibraryApi } from "@/lib/admin-library-api";
import { AGE_LABELS, CATEGORY_LABELS, CATEGORY_ICONS } from "@/features/library/labels";
import { LibraryImageField } from "@/features/library/components/LibraryImageField";
import { YoutubeUrlField } from "@/features/library/components/YoutubeUrlField";
import { imageUrlErrorMessage } from "@/features/library/image-url";
import { youtubeUrlErrorMessage } from "@/features/library/youtube";
import { cn } from "@/lib/utils";

type Props = {
  mode: "create" | "edit";
  initial?: AdminGameTitle | null;
};

export function GameTitleForm({ mode, initial }: Props) {
  const router = useRouter();
  const qc = useQueryClient();
  const { toast } = useToast();

  const [name, setName] = useState(initial?.name ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [thumbnailUrl, setThumbnailUrl] = useState(initial?.thumbnailUrl ?? "");
  const [youtubeUrl, setYoutubeUrl] = useState(initial?.youtubeUrl ?? "");
  const [category, setCategory] = useState(initial?.category ?? "LITERACY");
  const [ageRange, setAgeRange] = useState(initial?.ageRange ?? "AGE_5_7");
  const [isFeatured, setIsFeatured] = useState(initial?.isFeatured ?? false);
  const [isActive, setIsActive] = useState(initial?.isActive ?? true);
  const [sortOrder, setSortOrder] = useState(String(initial?.sortOrder ?? 0));
  const [tagIds, setTagIds] = useState<string[]>(initial?.tags?.map((t) => t.id) ?? []);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const tagsQuery = useQuery({
    queryKey: ["library-admin-tags"],
    queryFn: () => adminLibraryApi.listTags(),
  });

  const allTags = tagsQuery.data?.data?.tags ?? [];

  function toggleTag(id: string) {
    setTagIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const thumbErr = imageUrlErrorMessage(thumbnailUrl);
    if (thumbErr) {
      setError(thumbErr);
      return;
    }
    const ytErr = youtubeUrlErrorMessage(youtubeUrl);
    if (ytErr) {
      setError(ytErr);
      return;
    }

    setSaving(true);
    try {
      const payload: CreateGameTitlePayload = {
        name: name.trim(),
        description: description.trim() || undefined,
        thumbnailUrl: thumbnailUrl.trim() || undefined,
        // Empty string clears the field on update
        youtubeUrl: youtubeUrl.trim(),
        category,
        ageRange,
        isFeatured,
        isActive,
        sortOrder: parseInt(sortOrder, 10) || 0,
        tagIds,
      };

      if (mode === "create") {
        const res = await adminGameTitlesApi.createTitle(payload);
        const created = res.data;
        qc.invalidateQueries({ queryKey: ["admin-game-titles"] });
        toast({ title: "Game title created", variant: "success" });
        router.push(`/super-admin/library/titles/${created?.id}`);
      } else if (mode === "edit" && initial) {
        await adminGameTitlesApi.updateTitle(initial.id, payload);
        qc.invalidateQueries({ queryKey: ["admin-game-titles"] });
        qc.invalidateQueries({ queryKey: ["admin-game-title", initial.id] });
        toast({ title: "Game title updated", variant: "success" });
      }
    } catch (err) {
      setError(getSafeErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl space-y-6">
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <FormField label="Title name" required>
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Jungle Spy ABC"
          required
        />
      </FormField>

      <FormField label="Description">
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Short description shown to parents..."
          rows={3}
          className="w-full resize-none rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-transparent focus:ring-2 focus:ring-indigo-500 focus:outline-none"
        />
      </FormField>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField label="Learning category" required>
          <Select value={category} onChange={(e) => setCategory(e.target.value)}>
            {Object.entries(CATEGORY_LABELS).map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </Select>
        </FormField>

        <FormField label="Age range" required>
          <Select value={ageRange} onChange={(e) => setAgeRange(e.target.value)}>
            {Object.entries(AGE_LABELS).map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </Select>
        </FormField>
      </div>

      <FormField label="Sort order">
        <Input
          type="number"
          min={0}
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value)}
          className="max-w-xs"
        />
      </FormField>

      <LibraryImageField
        label="Banner / thumbnail"
        value={thumbnailUrl}
        onChange={setThumbnailUrl}
        fallback={
          <span className="flex flex-col items-center gap-1 px-2 text-center" aria-hidden>
            <span className="text-3xl">{CATEGORY_ICONS[category] ?? "🎮"}</span>
            <span className="text-[10px] leading-tight text-slate-400">
              Category icon until a banner is set
            </span>
          </span>
        }
      />

      <YoutubeUrlField value={youtubeUrl} onChange={setYoutubeUrl} />

      <div className="flex gap-6">
        <label className="flex cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            checked={isFeatured}
            onChange={(e) => setIsFeatured(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-indigo-600"
          />
          <span className="text-sm font-medium text-slate-700">Featured</span>
        </label>

        <label className="flex cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-indigo-600"
          />
          <span className="text-sm font-medium text-slate-700">Active (visible to parents)</span>
        </label>
      </div>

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
                  tagIds.includes(tag.id)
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

      <div className="flex gap-3 pt-2">
        <Button type="submit" disabled={saving}>
          {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
          {mode === "create" ? "Create title" : "Save changes"}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
