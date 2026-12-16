"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { PhotoGL, type PhotoApi } from "@/features/landing/hero/PhotoGL";
import { Headline, HeroFoot, makeTyper, SR_HEADLINE } from "@/features/landing/hero/HeroCopy";

gsap.registerPlugin(useGSAP);

/**
 * HERO C, "HOLD TO LEAP" (hero lab). The page arrives at light speed: the classroom is a
 * streak of colour that slows into the still photo, and the letters fly out of the
 * vanishing point into place. Then it is a little game: press and hold anywhere and the room
 * starts to stretch into hyperspace around your finger while a ring fills; let go (or fill
 * it) and the page leaps, then drops back into the room with the next last word. Moving the
 * pointer tilts the words and shifts the room a touch, for depth.
 */
const CIRC = 2 * Math.PI * 26;

export function HeroWarp() {
  const root = useRef<HTMLDivElement>(null);
  const photo = useRef<PhotoApi>(null);

  useGSAP(
    () => {
      const el = root.current!;
      const q = gsap.utils.selector(el);
      const head = q('[data-headline="m"]')[0] as HTMLElement;
      const chars = q('[data-ch="m"]') as HTMLElement[];
      const typer = makeTyper(q('[data-type="m"]') as HTMLElement[]);
      const soft = q("[data-soft]");
      const hint = q("[data-hint]");
      const charge = q("[data-charge]")[0] as HTMLElement;
      const arc = el.querySelector<SVGCircleElement>("[data-arc]")!;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const local = (b: DOMRect) => {
        const r = el.getBoundingClientRect();
        return [b.left - r.left + b.width / 2, b.top - r.top + b.height / 2] as const;
      };
      // where each letter sits, measured once with no transforms on
      let homes: (readonly [number, number])[] = [];
      let centre: readonly [number, number] = [0, 0];
      const measure = () => {
        homes = chars.map((c) => local(c.getBoundingClientRect()));
        centre = local(head.getBoundingClientRect());
      };
      measure();

      const W = { w: 1, z: 1.45, cx: centre[0], cy: centre[1] };
      const pushPhoto = () => {
        photo.current?.warp(W.w, W.cx, W.cy);
        photo.current?.zoom(W.z);
      };
      pushPhoto();

      gsap.set(chars, {
        x: (i) => centre[0] - homes[i][0],
        y: (i) => centre[1] - homes[i][1],
        scale: 0.1,
        opacity: 0,
        "--ca": 14,
      });
      typer.clear();
      gsap.set([...soft, ...hint], { autoAlpha: 0, y: 16 });

      const nextWord = () => {
        if (!typer.busy()) typer.next();
      };

      let ready = false;
      const intro = gsap
        .timeline({ paused: true })
        .to(W, { w: 0, z: 1, duration: 1.6, ease: "expo.out", onUpdate: pushPhoto }, 0)
        .to(
          chars,
          {
            x: 0,
            y: 0,
            scale: 1,
            opacity: 1,
            "--ca": 0,
            duration: 1.1,
            ease: "expo.out",
            stagger: { each: 0.022, from: "center" },
          },
          0.2
        )
        .add(() => {
          typer.typeIn();
        }, 0.9)
        .to(soft, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.08, ease: "power2.out" }, 0.9)
        .to(hint, { autoAlpha: 1, y: 0, duration: 0.6 }, 1.2)
        .add(() => (ready = true));

      // tilt and depth with the pointer
      const tiltX = gsap.quickTo(head, "rotationX", { duration: 0.8, ease: "power3.out" });
      const tiltY = gsap.quickTo(head, "rotationY", { duration: 0.8, ease: "power3.out" });
      gsap.set(head, { transformPerspective: 900 });
      const S = { x: 0, y: 0 };
      const sx = gsap.quickTo(S, "x", {
        duration: 1,
        ease: "power3.out",
        onUpdate: () => photo.current?.shift(S.x, S.y),
      });
      const sy = gsap.quickTo(S, "y", { duration: 1, ease: "power3.out" });

      // the charge: hold to stretch the room, let go to leap
      const H = { c: 0, x: 0, y: 0 };
      let holding: gsap.core.Tween | null = null;
      let downAt = 0;
      const showCharge = () => {
        W.w = H.c * 0.5;
        W.z = 1 + H.c * 0.1;
        W.cx = H.x;
        W.cy = H.y;
        pushPhoto();
        arc.style.strokeDashoffset = `${CIRC * (1 - H.c)}`;
        chars.forEach((c, i) => {
          gsap.set(c, {
            x: (H.x - homes[i][0]) * H.c * 0.07,
            y: (H.y - homes[i][1]) * H.c * 0.07,
            "--ca": H.c * 9,
          });
        });
      };
      const leap = () => {
        holding?.kill();
        holding = null;
        const c = Math.max(H.c, 0.35);
        H.c = 0;
        gsap.to(charge, { autoAlpha: 0, scale: 1.6, duration: 0.35, ease: "power2.out" });
        gsap
          .timeline()
          .to(W, {
            w: Math.min(1, c + 0.45),
            z: 1 + c * 0.3,
            duration: 0.18,
            ease: "power2.in",
            onUpdate: pushPhoto,
          })
          .to(W, { w: 0, z: 1, duration: 1.3, ease: "expo.out", onUpdate: pushPhoto });
        gsap.to(chars, {
          x: 0,
          y: 0,
          "--ca": 0,
          duration: 1.1,
          ease: "expo.out",
          stagger: { each: 0.012, from: "center" },
        });
        nextWord();
      };
      const onDown = (e: PointerEvent) => {
        if (!ready || (e.target as HTMLElement).closest("a,button")) return;
        const r = el.getBoundingClientRect();
        H.x = e.clientX - r.left;
        H.y = e.clientY - r.top;
        downAt = performance.now();
        gsap.set(charge, { x: H.x - 32, y: H.y - 32, autoAlpha: 1, scale: 1 });
        holding = gsap.to(H, {
          c: 1,
          duration: 1.1,
          ease: "power1.in",
          onUpdate: showCharge,
          onComplete: leap,
        });
        gsap.to(hint, { autoAlpha: 0, duration: 0.4 });
      };
      const onUp = () => {
        if (!holding) return;
        // a quick tap still leaps, just a smaller one
        if (H.c > 0.05 || performance.now() - downAt < 300) leap();
      };
      // the browser took the touch for a scroll: settle back quietly, no leap
      const onCancel = () => {
        if (!holding) return;
        holding.kill();
        holding = null;
        gsap.to(H, { c: 0, duration: 0.5, ease: "power2.out", onUpdate: showCharge });
        gsap.to(charge, { autoAlpha: 0, duration: 0.3 });
      };
      const onMove = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width - 0.5;
        const ny = (e.clientY - r.top) / r.height - 0.5;
        if (holding) {
          H.x = e.clientX - r.left;
          H.y = e.clientY - r.top;
          gsap.set(charge, { x: H.x - 32, y: H.y - 32 });
        }
        if (e.pointerType !== "mouse") return;
        tiltY(nx * 12);
        tiltX(-ny * 9);
        sx(-nx * 26);
        sy(-ny * 18);
      };
      el.addEventListener("pointerdown", onDown);
      el.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onCancel);
      const onResize = () => measure();
      window.addEventListener("resize", onResize);

      intro.play();
      return () => {
        holding?.kill();
        typer.kill();
        el.removeEventListener("pointerdown", onDown);
        el.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        window.removeEventListener("pointercancel", onCancel);
        window.removeEventListener("resize", onResize);
      };
    },
    { scope: root }
  );

  return (
    <div
      ref={root}
      className="relative isolate h-[100svh] min-h-[620px] cursor-crosshair touch-pan-y overflow-hidden select-none [&_a]:cursor-pointer"
    >
      <PhotoGL ref={photo} />
      <div className="relative flex h-full flex-col items-center justify-center px-4 pt-[130px] text-center text-white md:pt-[10vh]">
        <h1>
          <span className="sr-only">{SR_HEADLINE}</span>
          <Headline />
        </h1>
        <HeroFoot
          hint={
            <>
              <span aria-hidden className="inline-block h-2.5 w-2.5 rounded-full bg-white/80" />
              Press and hold to leap
            </>
          }
        />
      </div>
      {/* the charge ring under your finger */}
      <div
        data-charge
        aria-hidden
        className="pointer-events-none invisible absolute top-0 left-0 h-16 w-16 opacity-0"
      >
        <svg viewBox="0 0 64 64" className="h-full w-full -rotate-90">
          <circle
            cx="32"
            cy="32"
            r="26"
            fill="none"
            stroke="rgb(255 255 255 / 0.25)"
            strokeWidth="3"
          />
          <circle
            data-arc
            cx="32"
            cy="32"
            r="26"
            fill="none"
            stroke="#FF7017"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray={CIRC}
            strokeDashoffset={CIRC}
          />
        </svg>
      </div>
    </div>
  );
}
