"use client";

import { ProfileSubNav } from "@/features/library/components/ProfileSubNav";

export { isProfileSectionPath } from "@/features/library/components/ProfileSubNav";

type Props = {
  children: React.ReactNode;
  onLogout: () => void;
  loggingOut?: boolean;
};

/** Shared chrome for Profile hub + dashboard/history/report/children pages. */
export function ProfileSectionLayout({ children, onLogout, loggingOut }: Props) {
  return (
    <div className="grid gap-8 sm:grid-cols-[11rem_minmax(0,1fr)]">
      <ProfileSubNav onLogout={onLogout} loggingOut={loggingOut} />
      <div className="min-w-0">{children}</div>
    </div>
  );
}
