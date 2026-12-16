"use client";

import Image from "next/image";
import Link from "next/link";
import { EndlessHead } from "@/features/landing/scenes/EndlessHead";
import { ROUTES } from "@/constants";
import { COVERS } from "@/features/landing/content";
import { Playroom, Scene } from "@/features/landing/parts";

/** Seven covers a row, dealt across the skills. */
const ROWS: [typeof COVERS, typeof COVERS, typeof COVERS] = [0, 1, 2].map((r) =>
  COVERS.filter((_, i) => i % 3 === r).slice(0, 7)
) as [typeof COVERS, typeof COVERS, typeof COVERS];

const FAQ = [
  {
    q: "Who is it for?",
    a: "Children from about 2 to 6, including children who learn in their own way. Every lesson has one clear task at a time and every word is spoken aloud.",
  },
  {
    q: "Do I need to download anything?",
    a: "No. The library opens in any browser on a tablet, phone or computer.",
  },
  {
    q: "Is it free?",
    a: "You can start for free. Premium opens every lesson and the full progress history.",
  },
  {
    q: "Who makes the lessons?",
    a: "Our team plans every lesson with speech and occupational therapists.",
  },
];

/**
 * THE LIBRARY — what's inside, in one look: lessons flowing past in two
 * tilted rows (the cards wiggle and slide apart as you scroll), the six skill
 * areas, and the way in. Then a plain FAQ and footer.
 */
export function Close() {
  return (
    <>
      <Scene id="close" auto>
        {() => <LibraryStage />}
      </Scene>

      {/* questions, with two friends keeping watch */}
      <section
        data-fx-zone
        className="lp-cream-neon relative isolate overflow-hidden bg-[var(--lp-blush)] px-5 pt-28 pb-32"
      >
        <Playroom tint="rgba(255,255,255,.55)" />
        <div className="mx-auto max-w-3xl">
          <h2 className="lp-display text-center text-[clamp(2.4rem,6vw,4.5rem)]">Questions</h2>
          <div className="mt-10 flex flex-col gap-4">
            {FAQ.map((f, i) => (
              <details
                key={f.q}
                className="group rounded-[22px] border-2 border-[var(--lp-ink)] bg-white px-6 py-5 shadow-[5px_5px_0_var(--lp-ink)] transition-shadow hover:shadow-[7px_7px_0_var(--lp-ink)]"
              >
                <summary className="flex cursor-pointer list-none items-center gap-4 text-xl font-extrabold">
                  <span
                    className="lp-display grid h-11 w-11 shrink-0 place-items-center rounded-full text-xl text-white"
                    style={{ background: ["#573AFF", "#FF7017", "#5FA5F5", "#7BE0A8"][i % 4] }}
                  >
                    ?
                  </span>
                  <span className="flex-1">{f.q}</span>
                  <span className="lp-display text-3xl transition-transform duration-300 group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-3 pl-15 text-lg font-semibold opacity-75">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* the last screen: at least one full screen tall, so when the page stops scrolling the
          heading sits below the fixed header (and nothing above peeks out under it) */}
      <div className="flex min-h-[100svh] flex-col">
        {/* the last word: the whole gang, and the way in */}
        <section
          data-fx-zone
          className="relative isolate flex flex-1 flex-col overflow-hidden bg-[var(--lp-orange)] px-5 pt-[calc(var(--lp-head)+32px)] pb-0 text-center text-white"
        >
          <Playroom tint="rgba(255,255,255,.25)" />
          <h2 className="lp-display mx-auto max-w-6xl text-[clamp(2.8rem,min(8vw,11vh),7rem)] leading-[0.9]">
            Ready to play?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-xl font-bold opacity-90">
            Five friends, six skills and over 200 lessons are waiting.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link href={ROUTES.LIBRARY_REGISTER} className="lp-btn lp-btn--white">
              Start free <span aria-hidden>→</span>
            </Link>
            <Link href={ROUTES.LIBRARY_BROWSE} className="lp-btn lp-btn--ink">
              See the games
            </Link>
          </div>
          {/* the five friends, standing together at the bottom */}
          <div className="mx-auto mt-auto flex max-w-5xl items-end justify-center gap-[2vw] pt-10">
            {["zara", "leo", "ayaan", "mei", "amara"].map((n, i) => (
              <Image
                key={n}
                src={`/landing/characters/${n}.png`}
                alt=""
                width={300}
                height={600}
                className="lp-bob h-[clamp(140px,min(22vw,30vh),300px)] w-auto object-contain object-bottom"
                style={{ ["--d" as string]: `${3 + i * 0.35}s` }}
              />
            ))}
          </div>
        </section>

        <footer className="bg-[var(--lp-ink)] px-5 py-10 text-white">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-8 text-sm font-extrabold">
            <p className="lp-logo text-2xl">Handwith</p>
            <div className="flex gap-6">
              <Link href={ROUTES.LIBRARY_BROWSE} className="hover:text-[var(--lp-sun)]">
                Lessons
              </Link>
              <Link href={ROUTES.LIBRARY_REGISTER} className="hover:text-[var(--lp-sun)]">
                Start free
              </Link>
              <Link href={ROUTES.LIBRARY_LOGIN} className="hover:text-[var(--lp-sun)]">
                Log in
              </Link>
            </div>
            <p className="opacity-60">
              © {new Date().getFullYear()} Handwith. Learning games for every kind of mind.
            </p>
          </div>
        </footer>
      </div>
    </>
  );
}

function LibraryStage() {
  return <EndlessHead rows={ROWS} />;
}
