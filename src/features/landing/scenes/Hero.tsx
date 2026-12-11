"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ROUTES } from "@/constants";
import { C } from "@/features/landing/palette";
import { Scene } from "@/features/landing/parts";

gsap.registerPlugin(useGSAP);

/**
 * THE HERO, told like Nex Playground's "One little cube" scroll story. The
 * stage is pinned; one GSAP timeline is scrubbed by the scroll:
 *  1. Ayaan drops in (stretch, squash, settle) and ONE / LITTLE / TAP. grow from nothing.
 *  2. Ayaan hops, the words shrink away, the light blue turns to cream.
 *  3. "A" grows, then GIANT swells to fill the screen with Ayaan on top,
 *     then LEAP FOR and LITTLE LEARNERS. grow in under it, GIANT eases back to fit.
 *  4. The buttons come up.
 * Without motion (reduced motion or phones) it shows the final frame.
 */
const ORANGE = C.navy; // the page's orange (it took navy's place)

export function Hero() {
  return (
    <Scene id="hero" next="skills" edge="wave" auto>
      {() => <HeroStage />}
    </Scene>
  );
}

function HeroStage() {
  const root = useRef<HTMLDivElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const vw = window.innerWidth / 100;
      const vh = window.innerHeight / 100;
      const BIG = Math.min(15 * vw, 20 * vh);
      const SMALL = Math.min(6.5 * vw, 9 * vh);
      const GIANT = Math.min(30 * vw, 38 * vh);
      const MID = Math.min(11 * vw, 15 * vh);
      const kid = q("[data-kid]");
      const pinned = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (!pinned) {
        // the last frame, no story
        gsap.set(q("[data-a1]"), { fontSize: 0 });
        gsap.set(q("[data-a]"), { fontSize: MID });
        gsap.set(q("[data-giant]"), { fontSize: GIANT * 0.7 });
        gsap.set(q("[data-leap]"), { fontSize: MID });
        gsap.set(q("[data-learn]"), { fontSize: MID * 0.8 });
        gsap.set(q("[data-cta]"), { autoAlpha: 1, y: 0 });
        gsap.set(q("[data-bg]"), { backgroundColor: C.cream });
        return;
      }

      // where Ayaan stands: above the act-1 words, then in front of GIANT
      const KID_TOP = -((2 * BIG + SMALL) * 0.84) / 2 - 1.5 * vh;
      const KID_GIANT = 9 * vh;

      gsap.set(q("[data-w]"), { fontSize: 0 });
      gsap.set(kid, {
        y: -70 * vh,
        scaleX: 0.85,
        scaleY: 1.25,
        transformOrigin: "50% 100%",
        autoAlpha: 0,
      });
      gsap.set(q("[data-cta]"), { autoAlpha: 0, y: 30 });
      gsap.set(q("[data-bg]"), { backgroundColor: C.glacier });

      // 1. plays on its own when the page opens: drop + ONE LITTLE TAP.
      const intro = gsap
        .timeline({ delay: 0.25 })
        .to(kid, { autoAlpha: 1, duration: 0.01 }, 0)
        .to(kid, { y: KID_TOP, scaleX: 0.9, scaleY: 1.15, duration: 0.5, ease: "power2.in" }, 0)
        .to(kid, { scaleX: 1.18, scaleY: 0.8, duration: 0.14, ease: "power1.out" }, 0.5)
        .to(kid, { scaleX: 1, scaleY: 1, duration: 0.5, ease: "back.out(3)" }, 0.64)
        .to(q("[data-one]"), { fontSize: BIG, duration: 0.9, ease: "expo.out" }, 0.45)
        .to(q("[data-little]"), { fontSize: SMALL, duration: 0.8, ease: "expo.out" }, 0.62)
        .to(q("[data-tap]"), { fontSize: BIG, duration: 0.8, ease: "expo.out" }, 0.78);

      const t = gsap.timeline({
        paused: true,
        onComplete: () => {
          gsap.set(q("[data-bg]"), { backgroundColor: C.glacier });
          intro.restart(true);
        },
      });

      // 2. hop, words away, colour change
      t.fromTo(
        kid,
        { y: KID_TOP },
        { y: KID_TOP - 10 * vh, duration: 0.35, ease: "power2.out", immediateRender: false },
        2
      )
        .to(kid, { y: KID_GIANT, scale: 1.2, duration: 0.6, ease: "back.in(1)" }, 2.35)
        .to(
          q("[data-one], [data-little], [data-tap]"),
          { fontSize: 0, duration: 0.6, ease: "power2.in", stagger: 0.06 },
          2
        )
        .to(q("[data-bg]"), { backgroundColor: C.cream, duration: 0.4 }, 2.5);

      // 3. A GIANT LEAP FOR LITTLE LEARNERS.
      t.fromTo(
        q("[data-a]"),
        { fontSize: 0 },
        { fontSize: MID, duration: 0.6, ease: "expo.out", immediateRender: false },
        3
      )
        .fromTo(
          q("[data-giant]"),
          { fontSize: 0 },
          { fontSize: GIANT, duration: 1.2, ease: "power3.inOut", immediateRender: false },
          3.5
        )
        .to(kid, { scale: 1.45, duration: 1.2, ease: "power3.inOut" }, 3.5)
        .fromTo(
          q("[data-leap]"),
          { fontSize: 0 },
          { fontSize: MID, duration: 0.8, ease: "expo.out", immediateRender: false },
          4.9
        )
        .fromTo(
          q("[data-learn]"),
          { fontSize: 0 },
          { fontSize: MID * 0.8, duration: 0.8, ease: "expo.out", immediateRender: false },
          5.3
        )
        .to(q("[data-giant]"), { fontSize: GIANT * 0.7, duration: 0.8, ease: "power3.out" }, 5.3)
        .to(
          kid,
          {
            scale: 1,
            x: Math.min(40 * vw, 520),
            y: 22 * vh,
            rotate: -6,
            duration: 0.8,
            ease: "back.out(1.6)",
          },
          5.3
        );

      // 4. the way in
      t.to(q("[data-cta]"), { autoAlpha: 1, y: 0, duration: 0.5, ease: "back.out(2)" }, 6.1).to(
        {},
        { duration: 0.6 }
      );

      // the scroll takes over once act 1 has played (or straight away if you scroll first)
      // plays by itself like a GIF: act 1 on load, then the whole story loops
      t.to(
        q("[data-a], [data-giant], [data-leap], [data-learn], [data-cta]"),
        { autoAlpha: 0, duration: 0.4 },
        "+=2"
      )
        .set(q("[data-a], [data-giant], [data-leap], [data-learn]"), { fontSize: 0, autoAlpha: 1 })
        .set(q("[data-cta]"), { y: 30 })
        .set(kid, { x: 0, rotate: 0, y: -70 * vh, scale: 1, autoAlpha: 0 });
      t.seek(2);
      intro.eventCallback("onComplete", () => {
        t.play(2);
      });
      tl.current = t;
      return () => {
        intro.kill();
        t.kill();
      };
    },
    { scope: root }
  );

  const word = "lp-display block leading-[0.84] uppercase whitespace-nowrap";
  return (
    <div ref={root} className="relative isolate h-[100svh] min-h-[620px] overflow-hidden">
      <div data-bg className="absolute inset-0 -z-20" />
      {/* a real kindergarten room, faded right back so the words and the kid lead */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/landing/hero-bg.jpg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 h-full w-full object-cover opacity-[0.8] brightness-[.4] saturate-[.8]"
      />
      <div
        className="relative flex h-full flex-col items-center justify-center px-4 pt-[6vh] text-center"
        style={{ color: ORANGE }}
      >
        <div
          data-kid
          className="pointer-events-none absolute top-1/2 left-1/2 z-10 -translate-x-1/2 -translate-y-full"
        >
          <Image
            src="/landing/characters/ayaan.png"
            alt=""
            width={328}
            height={648}
            priority
            className="h-[min(22vh,16vw)] w-auto drop-shadow-xl"
          />
        </div>

        {/* act 1 */}
        <div className="flex flex-col items-center">
          <span data-w data-one data-a1 className={word}>
            One
          </span>
          <span data-w data-little data-a1 className={word}>
            little
          </span>
          <span data-w data-tap data-a1 className={word}>
            tap.
          </span>
        </div>

        {/* act 2 */}
        <div className="flex flex-col items-center">
          <span data-w data-a className={word}>
            A
          </span>
          <span data-w data-giant className={`${word} -my-[0.04em]`}>
            Giant
          </span>
          <span data-w data-leap className={word}>
            leap for
          </span>
          <span data-w data-learn className={word} style={{ color: C.red }}>
            little learners.
          </span>
        </div>

        {/* for search engines and screen readers only: not shown on screen */}
        <h1 className="sr-only">
          A giant leap for little learners: learning games for autistic children
        </h1>
        <p className="sr-only">
          Learning games for autistic children and kids with special needs, ages 2 to 10. Made with
          therapists, played at home across the UAE.
        </p>
        <div data-cta className="mt-[3vh] flex flex-wrap justify-center gap-4">
          <Link href={ROUTES.LIBRARY_REGISTER} className="lp-btn lp-btn--ink">
            Start free <span aria-hidden>→</span>
          </Link>
          <Link href={ROUTES.LIBRARY_BROWSE} className="lp-btn lp-btn--white">
            See the games
          </Link>
        </div>
      </div>
    </div>
  );
}
