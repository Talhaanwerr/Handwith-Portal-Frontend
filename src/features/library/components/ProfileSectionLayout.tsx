"use client";

import { ProfileTabs } from "@/features/library/components/ProfileSubNav";
import { ProfileBand, type ProfileParent } from "@/features/library/profile/ProfileBand";

export { isProfileSectionPath } from "@/features/library/components/ProfileSubNav";

type Props = {
  children: React.ReactNode;
  parent: ProfileParent;
  onLogout: () => void;
  loggingOut?: boolean;
};

/**
 * Style B ("header and tabs") chrome for the Profile hub: one violet band with the
 * parent, the children and Log out, the six tabs on white under it, then the tab's page.
 * No overflow clipping here: the Log out popover hangs below the band.
 */
export function ProfileSectionLayout({ children, parent, onLogout, loggingOut }: Props) {
  return (
    <div className="space-y-7">
      <section
        aria-label="Your profile"
        className="border-lib-ink rounded-[28px] border-2 bg-white shadow-[0_5px_0_#1b2547]"
      >
        <ProfileBand parent={parent} onLogout={onLogout} loggingOut={loggingOut} />
        <div className="border-lib-ink rounded-b-[26px] border-t-2 bg-white px-3 sm:px-5">
          <ProfileTabs />
        </div>
      </section>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
