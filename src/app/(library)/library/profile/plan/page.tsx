"use client";

import Link from "next/link";
import { ROUTES } from "@/constants";
import { useLibrary } from "@/providers/library-provider";
import { useLibraryAuthStore } from "@/features/library/auth-store";
import { readLibrarySessionCookie } from "@/lib/library-session-cookie";
import { Check, Mail } from "lucide-react";
import { cn } from "@/lib/utils";
import { libChip, libLink, libPlanChip, libSoftCard } from "@/features/library/theme";

/**
 * Plan: Free and Premium compared row by row, the current plan shaded and marked.
 * No billing or upgrade button yet; Handwith support changes plans.
 */
export default function LibraryProfilePlanPage() {
  const { authMode } = useLibrary();
  const libraryUser = useLibraryAuthStore((s) => s.user);
  const session = readLibrarySessionCookie();

  if (authMode === "anonymous") {
    return (
      <div className={cn(libSoftCard, "space-y-3 p-6")}>
        <p className="text-lib-ink/75">Sign in to view your plan.</p>
        <Link href={ROUTES.LIBRARY_LOGIN} className={libLink}>
          Log in
        </Link>
      </div>
    );
  }

  const tier = libraryUser?.tier ?? session?.tier ?? (authMode === "portal" ? "PREMIUM" : "FREE");
  const isPremium = tier === "PREMIUM" || authMode === "portal";
  const yours: Plan = isPremium ? "premium" : "free";

  return (
    <div className="space-y-3">
      <h1 className="sr-only">Plan</h1>
      <div className={cn(libSoftCard, "relative overflow-x-auto")}>
        {/* fits a phone without scrolling sideways: tighter cells and smaller text there */}
        <table className="w-full border-collapse text-xs sm:min-w-[520px] sm:text-sm">
          <caption className="sr-only">
            Free and Premium compared. Your plan is {isPremium ? "Premium" : "Free"}.
          </caption>
          <thead>
            <tr>
              <th scope="col" className="px-3 py-3 text-left sm:px-5 sm:py-4">
                <span className="sr-only">What you get</span>
              </th>
              {PLANS.map((plan) => (
                <th
                  key={plan.id}
                  scope="col"
                  className={cn(
                    "w-[5.5rem] px-1.5 pt-4 pb-3 text-center sm:w-44 sm:px-4 sm:pt-5 sm:pb-4",
                    plan.id === yours && "bg-lib-glance"
                  )}
                >
                  <span
                    className={cn(
                      libChip,
                      libPlanChip[plan.id === "premium" ? "PREMIUM" : "FREE"],
                      "px-2.5 py-0.5 text-[11px] sm:px-3 sm:py-1 sm:text-xs"
                    )}
                  >
                    {plan.label}
                  </span>
                  {plan.id === yours ? (
                    <span className="bg-lib-violet text-lib-ink mx-auto mt-2 flex w-fit items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-[700] whitespace-nowrap sm:px-2.5 sm:text-[11px]">
                      <Check aria-hidden className="h-3 w-3" />
                      Your plan
                    </span>
                  ) : (
                    <span className="mt-2 block h-[22px]" aria-hidden />
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROWS.map((row) => (
              <tr key={row.label} className="border-lib-track border-t">
                <th
                  scope="row"
                  className="text-lib-ink px-3 py-2.5 text-left font-[600] sm:px-5 sm:py-3.5"
                >
                  {row.label}
                </th>
                {PLANS.map((plan) => (
                  <td
                    key={plan.id}
                    className={cn(
                      "text-lib-ink px-1.5 py-2.5 text-center sm:px-4 sm:py-3.5",
                      plan.id === yours && "bg-lib-wash"
                    )}
                  >
                    <Cell value={row[plan.id]} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-lib-ink/70 flex items-start gap-2 px-1 text-xs">
        <Mail aria-hidden className="mt-px h-3.5 w-3.5 flex-none" />
        {authMode === "portal"
          ? "Premium comes with your therapy centre account. Billing and self-serve upgrades are not available yet."
          : "Billing and self-serve upgrades are not available yet. Handwith support changes plans."}
      </p>
    </div>
  );
}

type Plan = "free" | "premium";

const PLANS: { id: Plan; label: string }[] = [
  { id: "free", label: "Free" },
  { id: "premium", label: "Premium" },
];

/** true = included, false = not included, a string = how much. */
const ROWS: { label: string; free: boolean | string; premium: boolean | string }[] = [
  { label: "Free lessons and games", free: true, premium: true },
  { label: "Premium lessons in every game", free: false, premium: true },
  { label: "Child profiles", free: "1", premium: "Up to 5" },
  { label: "Play history", free: "Last 7 days", premium: "Full history" },
  { label: "Monthly report and PDF", free: false, premium: true },
];

function Cell({ value }: { value: boolean | string }) {
  if (value === true) {
    return (
      <>
        <span
          aria-hidden
          className="bg-lib-glance text-lib-ink mx-auto grid h-6 w-6 place-items-center rounded-full"
        >
          <Check className="h-3.5 w-3.5" strokeWidth={3} />
        </span>
        <span className="sr-only">Included</span>
      </>
    );
  }
  if (value === false) {
    return (
      <>
        <span aria-hidden className="text-lib-ink/70">
          —
        </span>
        <span className="sr-only">Not included</span>
      </>
    );
  }
  return <span className="font-[600]">{value}</span>;
}
