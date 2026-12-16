"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ROUTES } from "@/constants";
import { goBackOr } from "@/features/library/play-history";
import { AddChildBlocked, ChildForm } from "@/features/library/profile/ChildForm";
import { useChildSlots } from "@/features/library/profile/child-slots";
import { cn } from "@/lib/utils";
import { libButton, libCard } from "@/features/library/theme";
import { LoadingBlocks } from "@/features/library/components/LoadingBlocks";

/**
 * Add a child as a page (for links from games, lessons and empty tabs): the same
 * one form as the Add and Edit dialogs. When the plan is full it says so first.
 */
export default function LibrarySetupChildPage() {
  const router = useRouter();
  const slots = useChildSlots();
  // after Save the new child may fill the plan: keep the "full" note off while leaving
  const [saved, setSaved] = useState(false);

  return (
    <div className={cn(libCard, "text-lib-ink mx-auto max-w-lg space-y-5 p-5 sm:p-8")}>
      <div className="space-y-1">
        <h1 className="font-heading text-lib-ink text-xl font-semibold sm:text-2xl">Add a child</h1>
        {(!slots.isLoading && !slots.blocked) || saved ? (
          <p className="text-lib-ink/65 text-sm">
            Name, birthday and interests. You can change them later.
          </p>
        ) : null}
      </div>

      {slots.isLoading || saved ? (
        <div className="flex justify-center py-8">
          <LoadingBlocks small />
        </div>
      ) : slots.blocked ? (
        <>
          <AddChildBlocked slots={slots} />
          <Link href={ROUTES.LIBRARY_CHILDREN} className={libButton("secondary", "md", "w-full")}>
            Go to Children
          </Link>
        </>
      ) : (
        <ChildForm
          onCancel={() => goBackOr(router, ROUTES.LIBRARY_DASHBOARD)}
          onSaved={() => {
            setSaved(true);
            // replace: Back from the dashboard must not reopen the saved form
            router.replace(ROUTES.LIBRARY_DASHBOARD);
          }}
        />
      )}
    </div>
  );
}
