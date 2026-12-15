"use client";

import { Suspense } from "react";
import { LibraryAuthScreen } from "@/features/library/components/auth/LibraryAuthScreen";

/** Log in and sign up share one screen, so swapping between them is instant. */
export default function LibraryRegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-md rounded-2xl border border-stone-200 bg-white p-8 text-center text-sm text-stone-500">
          Loading…
        </div>
      }
    >
      <LibraryAuthScreen />
    </Suspense>
  );
}
