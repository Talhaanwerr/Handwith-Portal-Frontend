import type { Metadata } from "next";
import { Suspense } from "react";
import { BrowsePage } from "@/features/landing/browse/BrowsePage";
import { siteUrl } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Browse learning games for autistic children, by skill and age",
  description:
    "Find the right game: maths, reading, phonics, speech, thinking and creativity games for children aged 2 to 10, including kids with autism, ADHD and speech delay. Introductory lessons free in every course.",
  alternates: { canonical: siteUrl("/library/browse") },
};

export default function LibraryBrowsePage() {
  return (
    <Suspense fallback={null}>
      <BrowsePage />
    </Suspense>
  );
}
