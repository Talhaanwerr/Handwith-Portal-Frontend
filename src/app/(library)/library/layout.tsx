import type { Metadata } from "next";
import { SITE_DESCRIPTION, SITE_KEYWORDS, SITE_NAME, SITE_TITLE, siteUrl } from "@/lib/seo";
import { headers } from "next/headers";
import { LIBRARY_STANDALONE_HEADER } from "@/lib/library-host";
import { LibraryProvider } from "@/providers/library-provider";
import { LibraryShell } from "@/features/library/components/LibraryShell";
import { libraryFonts } from "@/features/library/fonts";

export const metadata: Metadata = {
  title: { absolute: SITE_TITLE, template: `%s | ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  keywords: SITE_KEYWORDS,
  alternates: { canonical: siteUrl("/library") },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: siteUrl("/library"),
    locale: "en_AE",
    images: [
      {
        url: "/landing/og.jpg",
        width: 1200,
        height: 630,
        alt: "Handwith learning games for autistic children",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: ["/landing/og.jpg"],
  },
  robots: { index: true, follow: true },
  other: { "geo.region": "AE", "geo.placename": "Dubai, Abu Dhabi, United Arab Emirates" },
};

export default async function LibraryLayout({ children }: { children: React.ReactNode }) {
  const h = await headers();
  const isStandalone = h.get(LIBRARY_STANDALONE_HEADER) === "1";

  return (
    <div className={libraryFonts}>
      <LibraryProvider isStandalone={isStandalone}>
        <LibraryShell>{children}</LibraryShell>
      </LibraryProvider>
    </div>
  );
}
