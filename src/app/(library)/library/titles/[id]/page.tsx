import type { Metadata } from "next";
import { GameTitleView } from "@/features/library/components/title/GameTitleView";
import { apiBase, siteUrl } from "@/lib/seo";

type Props = { params: Promise<{ id: string }> };

type Title = {
  name: string;
  description: string | null;
  categoryLabel?: string;
  ageRange?: { label?: string; name?: string } | string | null;
  lessonCount?: number;
  thumbnailUrl?: string | null;
};

async function getTitle(id: string): Promise<Title | null> {
  try {
    const res = await fetch(`${apiBase()}/library/game-titles/${id}`, {
      next: { revalidate: 600 },
    });
    if (!res.ok) return null;
    return ((await res.json()) as { data?: Title }).data ?? null;
  } catch {
    return null;
  }
}

/** Each game gets its own title and description in search results. */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const t = await getTitle(id);
  // no such game (or the API is down): keep the page out of search results
  if (!t) return { title: "Learning game", robots: { index: false } };
  const skill = t.categoryLabel ? `${t.categoryLabel} game` : "Learning game";
  const title = `${t.name}: ${skill} for autistic and special needs kids`;
  const lessons = t.lessonCount ? `${t.lessonCount} lessons. ` : "";
  // the search terms first (only ~160 characters show), the game's own blurb after
  const full =
    `${lessons}Therapist-made ${skill.toLowerCase()} for children with autism, ADHD and speech delay, ages 2 to 10. Play at home in the UAE and worldwide.` +
    (t.description?.trim() ? ` ${t.description.trim()}` : "");
  // search results show ~160 characters: cut at a word, not mid-word
  const description = full.length <= 160 ? full : `${full.slice(0, 157).replace(/\s+\S*$/, "")}…`;
  const url = siteUrl(`/library/titles/${id}`);
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      title,
      description,
      url,
      images: t.thumbnailUrl ? [t.thumbnailUrl] : ["/landing/og.jpg"],
    },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function GameTitleDetailPage({ params }: Props) {
  const { id } = await params;
  const t = await getTitle(id);
  const jsonLd = t && {
    "@context": "https://schema.org",
    "@type": "LearningResource",
    name: t.name,
    description: t.description ?? undefined,
    url: siteUrl(`/library/titles/${id}`),
    learningResourceType: "Educational game",
    educationalLevel: "Early years and primary (ages 2 to 10)",
    audience: {
      "@type": "EducationalAudience",
      educationalRole: "student",
      audienceType: "Children with special educational needs, including autism",
    },
    isAccessibleForFree: true,
    inLanguage: "en",
    about: t.categoryLabel,
  };
  return (
    <>
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
      <GameTitleView id={id} />
    </>
  );
}
