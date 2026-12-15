"use client";

import { ProfileTabs } from "@/features/library/components/ProfileSubNav";
import { ProfileBand, type ProfileParent } from "@/features/library/profile/ProfileBand";

export { isProfileSectionPath } from "@/features/library/components/ProfileSubNav";

type Props = {
  children: React.ReactNode;
  parent: ProfileParent;
};

/**
 * Profile hub chrome (Dec 15, "lilac wash, white top"): on the pale lilac page, one white
 * container holds the parent, the "Viewing" child and the six tabs (no edge, no lift, the
 * open tab underlined in ink), then the tab's page. Type is Anek Latin like the rest of the
 * Library, set a little wider here (108%) and at text weight 450.
 * Below md the band is one line and the tabs live in the header's menu, which only
 * shows there, so every width has exactly one way to switch tabs.
 */
export function ProfileSectionLayout({ children, parent }: Props) {
  return (
    <div className="space-y-4 font-[450] [font-stretch:108%] md:space-y-6">
      <section
        aria-label="Your profile"
        className="rounded-[24px] bg-white shadow-[0_1px_2px_rgba(60,40,140,0.06)] md:rounded-[28px]"
      >
        <ProfileBand parent={parent} />
        <div className="hidden px-8 pt-6 md:block">
          <ProfileTabs />
        </div>
      </section>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
