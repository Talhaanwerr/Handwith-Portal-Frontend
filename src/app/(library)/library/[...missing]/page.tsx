import { notFound } from "next/navigation";

/** Any /library address that is not a page shows the Library's own 404. */
export default function LibraryMissingPage() {
  notFound();
}
