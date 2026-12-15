import Link from "next/link";
import { ROUTES } from "@/constants";
import { libButton } from "@/features/library/theme";

/** The Library's 404: stays in the Library (the root 404 points at the staff portal). */
export default function LibraryNotFound() {
  return (
    <div className="border-lib-ink/20 space-y-4 rounded-3xl border-2 border-dashed bg-white/60 py-16 text-center">
      <p className="font-heading text-lib-ink text-xl font-semibold">
        We could not find that page.
      </p>
      <Link href={ROUTES.LIBRARY_TITLE} className={libButton("secondary", "sm")}>
        Back to games
      </Link>
    </div>
  );
}
