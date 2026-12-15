"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import useEmblaCarousel from "embla-carousel-react";
import type { EmblaCarouselType } from "embla-carousel";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ROUTES } from "@/constants";
import { C } from "@/features/landing/palette";
import { COVERS, skillOf } from "@/features/landing/content";
import { CLIPS, GameArt, Scene } from "@/features/landing/parts";
import { useRouter } from "next/navigation";

gsap.registerPlugin(useGSAP);

/** A new colour on every swap, from the page palette (text colour that reads on it). */
const TONES = [
  { bg: C.lilacDeep, fg: C.ink },
  { bg: C.skyDeep, fg: C.ink },
  { bg: C.neon, fg: C.ink },
  { bg: C.lilac, fg: C.ink },
  { bg: C.sky, fg: C.ink },
  { bg: C.neonSoft, fg: C.ink },
];

/** Ten games at most; busy and simple posters take turns. Games with a hover video come first in line. */
const FLOW_IDS = [
  "number-train",
  "colours-sea",
  "pond-numbers",
  "rhyme-rocket",
  "brick-lab",
  "sort-it",
  "try-it-float",
  "jigsaw-fun",
  "tiny-toy-shop",
  "finish-song",
];
const FLOW = FLOW_IDS.map((id) => COVERS.find((c) => c.id === id)!).filter(Boolean);

/**
 * The fan, with Nex Playground's numbers: the centre card upright and full size,
 * the near cards at 0.70 and the far cards at 0.385, each tilted a little.
 */
const SCALE = [1, 0.7, 0.385];
const ROT_PREV = [3.19, 4.7, -9.55];
const ROT_NEXT = [3.19, -4.54, 13.9];
const LIFT = 7;
const FADE = 0.8;

const lerpAt = (arr: number[], t: number) => {
  const a = Math.min(arr.length - 1, Math.floor(t));
  const b = Math.min(arr.length - 1, a + 1);
  return arr[a] + (arr[b] - arr[a]) * (t - a);
};

export function Games() {
  return (
    <Scene id="games" next="steps" edge="scallop" auto>
      {() => <GamesCarousel />}
    </Scene>
  );
}

function GamesCarousel() {
  const [viewRef, embla] = useEmblaCarousel({
    loop: true,
    align: "center",
    containScroll: false,
    duration: 28,
  });
  const cards = useRef<(HTMLDivElement | null)[]>([]);
  const [k, setK] = useState(0);
  // Nex plays a clip when you point at the centre card; ours brings the card to life
  const [live, setLive] = useState(false);
  const game = FLOW[k];
  const skill = skillOf(game.skill);

  // pose every card from how far it is from the centre (loop-aware, like Embla's tween example)
  const pose = useCallback((api: EmblaCarouselType) => {
    const engine = api.internalEngine();
    const progress = api.scrollProgress();
    const snaps = api.scrollSnapList();
    const step = snaps.length > 1 ? Math.abs(snaps[1] - snaps[0]) : 1;
    snaps.forEach((snap, i) => {
      let diff = snap - progress;
      if (engine.options.loop) {
        engine.slideLooper.loopPoints.forEach((lp) => {
          if (lp.index === i && lp.target() !== 0) {
            const sign = Math.sign(lp.target());
            diff = sign === -1 ? snap - (1 + progress) : snap + (1 - progress);
          }
        });
      }
      const d = -diff / step; // >0 means right of centre
      const ad = Math.min(2, Math.abs(d));
      const el = cards.current[i];
      if (!el) return;
      const rot = d < 0 ? lerpAt(ROT_PREV, ad) : lerpAt(ROT_NEXT, ad);
      gsap.set(el, {
        scale: lerpAt(SCALE, ad),
        rotation: rot,
        y: -LIFT * Math.min(1, ad),
        filter: `brightness(${1 - (1 - FADE) * Math.min(1, ad)})`,
        autoAlpha: Math.abs(d) > 2.4 ? 0 : 1,
      });
      // stack the slides themselves, so the centre card is always on top
      if (el.parentElement) el.parentElement.style.zIndex = String(100 - Math.round(ad * 10));
    });
  }, []);

  useEffect(() => {
    if (!embla) return;
    pose(embla);
    const onSelect = () => {
      setK(embla.selectedScrollSnap());
      setLive(false);
    };
    embla.on("scroll", pose).on("reInit", pose).on("select", onSelect);
    return () => {
      embla.off("scroll", pose).off("reInit", pose).off("select", onSelect);
    };
  }, [embla, pose]);

  // the big verb swaps like Nex: the old one grows and vanishes, the new one settles in
  const router = useRouter();
  const verbRef = useRef<HTMLHeadingElement>(null);
  const [verb, setVerb] = useState(skill.verb);
  useGSAP(
    () => {
      if (skill.verb === verb || !verbRef.current) return;
      gsap
        .timeline()
        .to(verbRef.current, { scale: 1.08, autoAlpha: 0, duration: 0.18, ease: "power1.in" })
        .call(() => setVerb(skill.verb))
        .fromTo(
          verbRef.current,
          { scale: 1.08, autoAlpha: 0 },
          { scale: 1, autoAlpha: 1, duration: 0.3, ease: "power3.out" }
        );
    },
    { dependencies: [skill.verb] }
  );

  return (
    <div
      className="relative overflow-hidden py-[clamp(90px,12vh,140px)] text-center transition-colors duration-500"
      style={{ background: TONES[k % TONES.length].bg, color: TONES[k % TONES.length].fg }}
    >
      <p className="text-lg font-extrabold opacity-85">Games that help you</p>
      <h2
        ref={verbRef}
        className="lp-display origin-bottom text-[clamp(3.4rem,10.4vw,9.4rem)] leading-[0.8]"
      >
        {verb}
      </h2>

      <div className="relative mt-[clamp(28px,5vh,48px)]">
        <div ref={viewRef} className="overflow-visible">
          <div className="flex items-center">
            {FLOW.map((g, i) => (
              <div
                key={g.id}
                className="relative flex min-w-0 shrink-0 grow-0 basis-[calc(min(78vw,293px)*0.72)] justify-center lg:basis-[calc(min(368px,38vh)*0.65)]"
              >
                <div
                  ref={(el) => {
                    cards.current[i] = el;
                  }}
                  className="w-[min(78vw,293px)] shrink-0 will-change-transform lg:w-[min(368px,38vh)]"
                >
                  <button
                    type="button"
                    className="block w-full cursor-grab active:cursor-grabbing"
                    onClick={() =>
                      i === k
                        ? router.push(`${ROUTES.LIBRARY_BROWSE}?q=${encodeURIComponent(g.title)}`)
                        : embla?.scrollTo(i)
                    }
                    onPointerEnter={() => i === k && setLive(true)}
                    onPointerLeave={() => setLive(false)}
                    onFocus={() => i === k && setLive(true)}
                    onBlur={() => setLive(false)}
                    aria-label={`${g.title}: ${g.line}`}
                  >
                    <div
                      className={`lp-play-card relative w-full overflow-hidden rounded-[15px] shadow-[0_18px_40px_rgba(0,0,0,.28)] ${live && i === k ? "is-live" : ""}`}
                      style={{ background: skillOf(g.skill).color, aspectRatio: "4 / 5" }}
                    >
                      <div className="lp-cover-art lp-play-art" style={{ inset: 0 }}>
                        <GameArt id={g.id} />
                      </div>
                      {i === k &&
                        (CLIPS.has(g.id) ? (
                          live && (
                            <video
                              src={`/landing/clips/${g.id}.mp4`}
                              poster={`/landing/posters/${g.id}.jpg`}
                              autoPlay
                              muted
                              loop
                              playsInline
                              className="lp-clip absolute inset-0 h-full w-full object-cover"
                            />
                          )
                        ) : (
                          <LiveLayer on={live} />
                        ))}
                    </div>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
        <Arrow side="prev" onClick={() => embla?.scrollPrev()} />
        <Arrow side="next" onClick={() => embla?.scrollNext()} />
      </div>

      <div className="mx-auto mt-6 grid max-w-xs justify-items-center">
        {FLOW.map((g, i) => (
          <div
            key={g.id}
            className="transition-opacity [grid-area:1/1]"
            style={{
              opacity: i === k ? 1 : 0,
              transitionDuration: i === k ? "250ms" : "150ms",
              transitionDelay: i === k ? "150ms" : "0ms",
            }}
            aria-hidden={i !== k}
          >
            <p className="lp-display text-[clamp(1.4rem,2.2vw,2rem)] uppercase">{g.title}</p>
            <p className="mt-1 leading-tight font-semibold opacity-85">{g.line}</p>
          </div>
        ))}
      </div>
      <Link href={ROUTES.LIBRARY_BROWSE} className="lp-btn lp-btn--white mt-10 inline-flex">
        See every game <span aria-hidden>→</span>
      </Link>
    </div>
  );
}

/**
 * The motion layer on the centre card while it is pointed at: a light sweep,
 * a finger that taps, a ripple where it lands, sparkles, and a Play chip.
 * Pure CSS (landing.css, .lp-live-*), so it costs nothing until it is shown.
 */
function LiveLayer({ on }: { on: boolean }) {
  if (!on) return null;
  return (
    <div className="lp-live pointer-events-none absolute inset-0" aria-hidden>
      <span className="lp-live-sweep" />
      <span className="lp-live-ripple" />
      <span className="lp-live-finger">
        <svg viewBox="0 0 48 48" width="100%" height="100%">
          <path
            d="M19 6a4 4 0 0 1 8 0v15l9.2 2.3a5 5 0 0 1 3.7 5.7L38 40a6 6 0 0 1-6 5H22a6 6 0 0 1-4.6-2.2L9.6 33a3.6 3.6 0 0 1 5.3-4.9L19 32Z"
            fill="#fff"
            stroke="#1B2547"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      {[0, 1, 2, 3, 4, 5].map((n) => (
        <span key={n} className={`lp-live-spark lp-live-spark--${n}`} />
      ))}
      <span className="lp-live-play">▶ Play</span>
    </div>
  );
}

function Arrow({ side, onClick }: { side: "prev" | "next"; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={side === "prev" ? "Previous game" : "Next game"}
      className="absolute top-1/2 z-[200] hidden h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white text-2xl font-black text-[var(--lp-ink)] shadow-[0_4px_0_rgba(0,0,0,.35)] transition-transform hover:scale-110 active:scale-95 lg:grid"
      style={
        side === "prev"
          ? { right: "calc(50% + min(510px, 50vw - 70px))" }
          : { left: "calc(50% + min(510px, 50vw - 70px))" }
      }
    >
      {side === "prev" ? "←" : "→"}
    </button>
  );
}
