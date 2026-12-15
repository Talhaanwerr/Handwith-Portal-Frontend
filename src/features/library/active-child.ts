"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { libraryApi, type ChildProfile } from "./api";
import { ensureLibraryAccessToken } from "./ensure-access-token";

type ActiveChildState = {
  /** The child the parent last chose in "Who's playing?" (kept on this device). */
  childId: string | null;
  setChildId: (id: string | null) => void;
};

/**
 * Who is playing right now. The header menu sets it; lesson launch, the
 * dashboard, history and the report read it, so one choice applies everywhere.
 */
export const useActiveChildStore = create<ActiveChildState>()(
  persist(
    (set) => ({
      childId: null,
      setChildId: (childId) => set({ childId }),
    }),
    { name: "hw-library-active-child" }
  )
);

/** The stored choice when it is still one of these children, otherwise the first child. */
export function pickActiveChild<T extends { id: string }>(
  kids: readonly T[],
  storedId: string | null
): T | null {
  return kids.find((k) => k.id === storedId) ?? kids[0] ?? null;
}

/** Same cache key as the dashboard, so both share one children request. */
export const LIBRARY_CHILDREN_KEY = ["library", "children"] as const;

/** Every child profile on the account (turned-off ones too, not removed ones). */
export async function fetchLibraryChildren() {
  await ensureLibraryAccessToken();
  return libraryApi.listChildren();
}

/** Active child profiles plus the one being played for. */
export function useActiveChild(enabled = true): {
  kids: ChildProfile[];
  active: ChildProfile | null;
  setActive: (id: string) => void;
  isLoading: boolean;
} {
  const storedId = useActiveChildStore((s) => s.childId);
  const setChildId = useActiveChildStore((s) => s.setChildId);
  const query = useQuery({
    queryKey: LIBRARY_CHILDREN_KEY,
    queryFn: fetchLibraryChildren,
    enabled,
  });
  const kids = useMemo(() => (query.data?.data ?? []).filter((c) => c.isActive), [query.data]);
  return {
    kids,
    active: pickActiveChild(kids, storedId),
    setActive: setChildId,
    isLoading: enabled && query.isLoading,
  };
}
