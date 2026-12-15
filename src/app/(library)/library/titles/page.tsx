import { redirect } from "next/navigation";
import { ROUTES } from "@/constants";

/** The game list lives on Browse; this old URL just forwards there. */
export default function TitlesIndexRedirect() {
  redirect(ROUTES.LIBRARY_BROWSE);
}
