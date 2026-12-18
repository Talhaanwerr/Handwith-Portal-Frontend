import Link from "next/link";
import { ROUTES } from "@/constants";
import { libButton } from "@/features/library/theme";

/**
 * The Library's 404: stays in the Library (the root 404 points at the staff portal).
 * The Library streams (loading.tsx), so this answers 200 and Next adds no noindex:
 * the meta below keeps missing pages out of search results.
 */
export default function LibraryNotFound() {
  return (
    <div className="border-lib-ink/20 space-y-4 rounded-3xl border-2 border-dashed bg-white/60 py-16 text-center">
      <meta name="robots" content="noindex" />
      <h1 className="font-heading text-lib-ink text-xl font-semibold">
        We could not find that page.
      </h1>
      <Link href={ROUTES.LIBRARY_BROWSE} className={libButton("secondary", "sm")}>
        Browse all lessons
      </Link>
    </div>
  );
}
