"use client";

import { ProfileTabs } from "@/features/library/components/ProfileSubNav";
import { ProfileBand, type ProfileParent } from "@/features/library/profile/ProfileBand";

export { isProfileSectionPath } from "@/features/library/components/ProfileSubNav";

type Props = {
  children: React.ReactNode;
  parent: ProfileParent;
};

/**
 * Profile hub chrome (Dec 16, orange band): one white container whose top is an orange band
 * (orange to soft orange, a mint glow in the corner) holding the parent and the "Viewing"
 * child, then the six tabs on white with the open tab underlined in orange, then the page. Type is Anek Latin like the rest of the
 * Library, set a little wider here (108%) and at text weight 450.
 * Below md the band is one line and the tabs live in the header's menu, which only
 * shows there, so every width has exactly one way to switch tabs.
 */
export function ProfileSectionLayout({ children, parent }: Props) {
  return (
    <div className="space-y-4 font-[450] [font-stretch:108%] md:space-y-6">
      <section
        aria-label="Your profile"
        className="overflow-hidden rounded-[24px] bg-white shadow-[0_1px_2px_rgba(60,40,140,0.06)] md:rounded-[28px]"
      >
        <div className="relative isolate bg-[linear-gradient(110deg,#ff7a1a_0%,#ff9a4d_55%,#ffc08a_100%)] md:pb-7">
          <div
            aria-hidden
            className="pointer-events-none absolute -top-16 -right-10 -z-10 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(123,224,168,.75),transparent_65%)]"
          />
          <ProfileBand parent={parent} />
        </div>
        <div className="hidden px-8 pt-6 md:block">
          <ProfileTabs />
        </div>
      </section>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
