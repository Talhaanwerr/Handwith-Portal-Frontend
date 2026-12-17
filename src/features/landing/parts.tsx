"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { GAME_SCENE_ICONS } from "@shared/components/icons/GameSceneIcons";
import { ROUTES } from "@/constants";
import { C, SCENES, sceneOf, type SceneId } from "@/features/landing/palette";
import { COVERS, skillOf, type CoverGame } from "@/features/landing/content";
import { useMotionOK } from "@/features/landing/motion";
import { scrollLock } from "@/features/landing/page-ready";
import { useLibrary } from "@/providers/library-provider";
import { useQueryClient } from "@tanstack/react-query";
import { useLibraryAuthStore } from "@/features/library/auth-store";
import { LogoutButton } from "@/features/library/profile/LogoutButton";
import { MemberDrawer } from "@/features/landing/MemberDrawer";
import { isProfileSectionPath } from "@/features/library/components/ProfileSubNav";
import { LIBRARY_CHILDREN_KEY, useActiveChildStore } from "@/features/library/active-child";

/* ─── Smooth scrolling (Lenis) ─────────────────────────────────────────── */

export function useLenis() {
  const ok = useMotionOK();
  useEffect(() => {
    if (!ok) return;
    const lenis = new Lenis({ lerp: 0.09, smoothWheel: true, anchors: { offset: 0 } });
    // the loader may already be covering the page: hold the scroll until it lifts
    scrollLock.stop = () => lenis.stop();
    scrollLock.start = () => lenis.start();
    if (scrollLock.locked) lenis.stop();
    // Nex's wiring: GSAP's ticker drives Lenis, and every Lenis scroll updates ScrollTrigger
    gsap.registerPlugin(ScrollTrigger);
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    // the page keeps growing after load (pinned scenes, images); re-measure every ScrollTrigger when it does
    let raf = 0;
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => ScrollTrigger.refresh());
    });
    ro.observe(document.body);
    // arriving from another page with a #section (the footer's "Questions"): Lenis only
    // handles in-page anchor clicks, so land on the section ourselves. The page keeps
    // growing while pinned scenes measure, so repeat the jump a few times once the loader lifts.
    const hash = decodeURIComponent(window.location.hash.slice(1));
    let jumps = 0;
    let tries = 0;
    const hashTimer = hash
      ? window.setInterval(() => {
          const el = document.getElementById(hash);
          if (el && !scrollLock.locked) {
            lenis.scrollTo(el, { immediate: true, force: true });
            jumps += 1;
          }
          tries += 1;
          if (jumps >= 4 || tries >= 25) window.clearInterval(hashTimer);
        }, 350)
      : 0;
    return () => {
      window.clearInterval(hashTimer);
      ro.disconnect();
      cancelAnimationFrame(raf);
      gsap.ticker.remove(tick);
      scrollLock.stop = scrollLock.start = null;
      lenis.destroy();
    };
  }, [ok]);
}

/* ─── A game's art alone (square scene) ────────────────────────────────── */

/** Games that have a finished poster in public/landing/posters (5:6, title painted in). */
export const POSTERS = new Set(COVERS.map((c) => c.id));

export function GameArt({ id, className = "" }: { id: string; className?: string }) {
  const Art = GAME_SCENE_ICONS[id];
  if (POSTERS.has(id))
    return (
      <div className={`lp-card-art lp-poster ${className}`} aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`/landing/posters/${id}.jpg`}
          alt=""
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover"
        />
      </div>
    );
  return (
    <div className={`lp-card-art ${className}`} aria-hidden="true">
      {Art && Art()}
    </div>
  );
}

/** A plain square game tile. */
export function GameCard({
  id,
  className = "",
  style,
}: {
  id: string;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <div className={`lp-card ${className}`} style={style} aria-hidden="true">
      <GameArt id={id} />
    </div>
  );
}

/**
 * A game COVER, the way Nex shows its games: a tall card, the game's scene
 * filling it, its name in big type on a band of its skill colour. It wiggles
 * on its own (each at its own pace) and lifts when you point at it.
 */
export function Cover({
  game,
  className = "",
  style,
  wiggle = false,
  seed = 0,
}: {
  game: CoverGame;
  className?: string;
  style?: React.CSSProperties;
  wiggle?: boolean;
  seed?: number;
}) {
  const { color, fg } = skillOf(game.skill);
  return (
    <div className={`lp-cover-wrap ${className}`} style={style}>
      <div
        className={`lp-cover ${wiggle ? "lp-wiggle" : ""}`}
        style={{
          ["--w-d" as string]: `${3.2 + (seed % 5) * 0.45}s`,
          ["--w-delay" as string]: `${-(seed % 7) * 0.6}s`,
        }}
      >
        <div className="lp-cover-art" style={POSTERS.has(game.id) ? { inset: 0 } : undefined}>
          <GameArt id={game.id} />
        </div>
        {/* a poster already has its title painted in */}
        {!POSTERS.has(game.id) && (
          <div className="lp-cover-band" style={{ background: color, color: fg }}>
            <span className="lp-display">{game.title}</span>
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── Which scene is on screen ─────────────────────────────────────────── */

const SceneCtx = createContext<{ active: SceneId; setActive: (id: SceneId) => void }>({
  active: "hero",
  setActive: () => {},
});

export function SceneProvider({ children }: { children: ReactNode }) {
  const [active, setActive] = useState<SceneId>("hero");
  return <SceneCtx.Provider value={{ active, setActive }}>{children}</SceneCtx.Provider>;
}

export const useActiveScene = () => useContext(SceneCtx).active;

/**
 * One scene of the story. Pinned scenes are `height` screens tall with a
 * sticky full-screen stage that gets the 0→1 scroll progress; without motion
 * they are plain stacked sections. `next` draws Nex's slanted wedge of the
 * next scene's colour across the bottom edge, so scenes cut into each other.
 */
export function Scene({
  id,
  height = 1,
  next,
  children,
  auto = false,
  pinOnPhone = true,
  edge = "wave",
}: {
  id: SceneId;
  /** On a narrow screen, stack this scene instead of pinning it. */
  pinOnPhone?: boolean;
  height?: number;
  next?: SceneId;
  /** The shape of the edge into the next scene. */
  edge?: EdgeKind;
  /** Content decides its own height (no full-screen stage). */
  auto?: boolean;
  children: (progress: MotionValue<number>, pinned: boolean) => ReactNode;
}) {
  const ok = useMotionOK();
  const ref = useRef<HTMLElement>(null);
  const { setActive } = useContext(SceneCtx);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const progress = useSpring(scrollYProgress, { stiffness: 160, damping: 32, mass: 0.35 });
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const on = () => setNarrow(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  const pinned = ok && height > 1 && (pinOnPhone || !narrow);
  const { bg, fg } = sceneOf(id);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) setActive(id);
      },
      { rootMargin: "-45% 0px -54% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [id, setActive]);

  return (
    <section
      ref={ref}
      id={`scene-${id}`}
      data-scene={id}
      className="relative"
      style={{ height: pinned ? `${height * 100}vh` : undefined, background: bg, color: fg }}
    >
      <div
        style={next && !auto ? { paddingBottom: "var(--lp-edge)" } : undefined}
        className={
          auto
            ? "relative"
            : pinned
              ? "sticky top-0 h-[100svh] overflow-hidden"
              : "relative min-h-[100svh] overflow-hidden"
        }
      >
        {children(progress, pinned)}
      </div>
      {next && <Edge to={sceneOf(next).bg} kind={edge} />}
    </section>
  );
}

export type EdgeKind = "wave" | "dome" | "slant" | "scallop" | "valley";

/** The shape's outline at progress t (0 flat → 1 fully risen), in a 100×100 box. */
/** How high (0–100) an edge's top sits at x (0–100), before any poke. */
function edgeHeight(kind: EdgeKind, x: number, t: number, phase: number): number {
  const u = x / 100;
  const quad = (a: number, c: number, b: number, s: number) =>
    a * (1 - s) ** 2 + c * 2 * s * (1 - s) + b * s * s;
  switch (kind) {
    case "slant":
      return (8 + 92 * u) * t;
    case "dome":
      return quad(20, 150, 20, u) * t;
    case "valley":
      return quad(100, -30, 100, u) * t;
    case "scallop": {
      const n = 7;
      const s = (u * n) % 1;
      return quad(45, 100, 45, s) * t;
    }
    case "wave":
    default:
      return (55 + 22 * Math.sin(u * Math.PI * 4 + phase)) * t;
  }
}

/**
 * The edge's outline, sampled finely so it can bend: `px`/`poke` push a soft
 * bump up wherever the pointer is (it springs and wobbles when let go).
 */
function edgePath(kind: EdgeKind, t: number, phase: number, px = 50, poke = 0): string {
  const N = 112;
  let d = "M0,100";
  for (let i = 0; i <= N; i++) {
    const x = (i / N) * 100;
    const bump = poke * 34 * Math.exp(-(((x - px) / 9) ** 2));
    const h = Math.max(-20, Math.min(135, edgeHeight(kind, x, t, phase) + bump));
    d += ` L${x.toFixed(2)},${(100 - h).toFixed(2)}`;
  }
  return `${d} L100,100 Z`;
}

/**
 * THE EDGE between two scenes. Five shapes (wave, dome, slant, scallop,
 * valley), each morphing from flat as you scroll in, with a blush line riding
 * just above it. It is alive: move the pointer near it and it bulges up under
 * the pointer like jelly, follows you along, and wobbles back when you leave;
 * a click near it gives it a big boing. It sits in its scene's bottom safe
 * zone, so it never covers that scene's words.
 */
function Edge({ to, kind }: { to: string; kind: EdgeKind }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const t = useTransform(scrollYProgress, [0.05, 0.6], [0, 1], { clamp: true });
  const pxTarget = useMotionValue(50);
  const pokeTarget = useMotionValue(0);
  const px = useSpring(pxTarget, { stiffness: 260, damping: 28 });
  const poke = useSpring(pokeTarget, { stiffness: 170, damping: 7, mass: 0.8 });

  useEffect(() => {
    const near = (e: PointerEvent) => {
      const r = ref.current?.getBoundingClientRect();
      if (!r) return null;
      const dy =
        e.clientY < r.top ? r.top - e.clientY : e.clientY > r.bottom ? e.clientY - r.bottom : 0;
      return { x: ((e.clientX - r.left) / r.width) * 100, dy };
    };
    const move = (e: PointerEvent) => {
      const n = near(e);
      if (!n) return;
      if (n.dy < 160) {
        pxTarget.set(n.x);
        pokeTarget.set(0.25 + 0.75 * (1 - n.dy / 160));
      } else pokeTarget.set(0);
    };
    const down = (e: PointerEvent) => {
      const n = near(e);
      if (!n || n.dy > 160) return;
      pxTarget.set(n.x);
      pokeTarget.set(2.2);
      setTimeout(() => pokeTarget.set(0.6), 140);
    };
    const leave = () => pokeTarget.set(0);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", down, { passive: true });
    document.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", down);
      document.removeEventListener("pointerleave", leave);
    };
  }, [pxTarget, pokeTarget]);

  const parts = [t, scrollYProgress, px, poke] as MotionValue<number>[];
  const main = useTransform(parts, ([v, sp, x, k]: number[]) => edgePath(kind, v, sp * 9, x, k));
  const line = useTransform(parts, ([v, sp, x, k]: number[]) =>
    edgePath(kind, Math.min(1, v * 1.12 + 0.04), sp * 9, x, k * 1.08)
  );
  return (
    <div
      ref={ref}
      aria-hidden
      className="pointer-events-none absolute inset-x-0 -bottom-[3px] z-20 h-[calc(var(--lp-edge)+3px)]"
    >
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full overflow-visible"
      >
        <motion.path d={line} fill={C.blush} />
        <motion.path d={main} fill={to} />
      </svg>
    </div>
  );
}

/* ─── Header: logo in the middle, takes the colour of the scene under it ── */

/** Pages that belong to Browse in the header: the catalogue, its games and lessons. */
const BROWSE_PATHS = [
  ROUTES.LIBRARY_BROWSE,
  ROUTES.LIBRARY_TITLE,
  ROUTES.LIBRARY_GAME,
  ROUTES.LIBRARY_LESSON,
];

/**
 * The site header, one layout on every library page and the landing: a notice strip across
 * the top, then a rounded bar on the page's 6xl column, 64px tall on phones and 80px from md.
 * The wordmark sits in the middle; the page links are on the left, the account links on the
 * right (on phones the page links go, and members get a menu).
 *
 * One look everywhere (Dec 16, the user's ask): the landing and every Library page share the
 * same bar, a frosted glass pane with a very faint wash of the accents (blue, orange, mint)
 * drifting slowly across it (`lp-head-glass` in landing.css), under a light blue notice strip.
 * Only the links change: signed out gets Home, Browse, Log in and Sign up; signed in gets
 * Browse, Profile and Log out (a side menu on phones).
 */
export function Header() {
  const [bar, setBar] = useState(true);
  // the page you are on is the filled pill (Browse covers its games and lessons)
  const pathname = usePathname() ?? "";
  const here = isProfileSectionPath(pathname)
    ? "profile"
    : BROWSE_PATHS.some((r) => pathname.startsWith(r))
      ? "browse"
      : pathname === ROUTES.LIBRARY
        ? "home"
        : null;
  const navPill = (on: boolean, extra = "") => ({
    className: `rounded-full px-5 py-2 text-[15px] transition-colors ${on ? "bg-[var(--lp-ink)] text-white" : "hover:bg-current/10"} ${extra}`,
    "aria-current": on ? ("page" as const) : undefined,
  });
  // member links only once the backend has confirmed a verified parent's session;
  // while that check runs, the account links are left out instead of guessed
  const { status } = useLibrary();
  const signedIn = status === "signedIn";
  const logout = useLibraryAuthStore((s) => s.logout);
  const queryClient = useQueryClient();
  const setActiveChild = useActiveChildStore((s) => s.setChildId);
  const [leaving, setLeaving] = useState(false);
  // phones: the signed-in links live in a side menu
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  async function signOut() {
    if (leaving) return;
    setLeaving(true);
    setActiveChild(null);
    queryClient.removeQueries({ queryKey: LIBRARY_CHILDREN_KEY });
    await logout(); // clears the session and goes back to the library home
  }
  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-50 [&>*]:pointer-events-auto">
      <AnimatePresence initial={false}>
        {bar && (
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: "auto" }}
            exit={{ height: 0 }}
            className="overflow-hidden bg-[#ff7a1a] text-[var(--lp-ink)]"
          >
            <div className="flex items-center justify-center gap-4 px-4 py-2 text-sm font-semibold">
              <span>
                New lessons every month
                <span className="hidden sm:inline">, made with therapists</span>
              </span>
              <Link
                href={ROUTES.LIBRARY_BROWSE}
                className="rounded-full bg-[var(--lp-ink)] px-3 py-1 text-xs font-extrabold text-white"
              >
                Have a look
              </Link>
              <button
                type="button"
                onClick={() => setBar(false)}
                aria-label="Close"
                className="ml-1 text-lg leading-none font-black"
              >
                ×
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <header className="lp-head-glass relative mx-auto mt-3 w-[calc(100%-2rem)] max-w-6xl rounded-full border px-4 text-[var(--lp-ink)] shadow-[0_12px_30px_-14px_rgba(27,37,71,.35)] sm:w-[calc(100%-3rem)] md:px-7">
        {/* three columns, so the wordmark stays in the middle whatever sits either side */}
        <div className="relative grid h-16 grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-3 md:h-20">
          <nav className="col-start-1 row-start-1 hidden gap-1 justify-self-start text-sm font-extrabold md:flex">
            {status !== "signedOut" ? (
              // signed in (or still checking): no Home, the landing is for visitors
              <Link href={ROUTES.LIBRARY_BROWSE} {...navPill(here === "browse")}>
                Browse
              </Link>
            ) : (
              <>
                <Link href={ROUTES.LIBRARY} {...navPill(here === "home")}>
                  Home
                </Link>
                <Link href={ROUTES.LIBRARY_BROWSE} {...navPill(here === "browse")}>
                  Browse
                </Link>
              </>
            )}
          </nav>
          <Link
            href={signedIn ? ROUTES.LIBRARY_BROWSE : ROUTES.LIBRARY}
            className="lp-logo col-start-2 row-start-1 shrink-0 justify-self-center text-[1.35rem] min-[400px]:text-[1.5rem] md:text-[2rem]"
            aria-label="Handwith home"
          >
            handwith
          </Link>
          <div className="col-start-3 row-start-1 flex shrink-0 items-center gap-2.5 justify-self-end text-sm font-extrabold sm:gap-4">
            {signedIn ? (
              <>
                <Link
                  href={ROUTES.LIBRARY_PROFILE}
                  {...navPill(here === "profile", "hidden md:inline")}
                >
                  Profile
                </Link>
                {/* asks first, in a small confirm window under the button */}
                <div className="hidden md:block">
                  <LogoutButton onLogout={signOut} loggingOut={leaving} />
                </div>
                <button
                  type="button"
                  onClick={() => setMenuOpen(true)}
                  aria-label="Open menu"
                  aria-expanded={menuOpen}
                  aria-haspopup="dialog"
                  className="-mr-1 grid h-9 w-9 place-items-center rounded-full bg-[var(--lp-ink)] text-white md:hidden"
                >
                  <svg viewBox="0 0 20 20" className="h-[18px] w-[18px]" aria-hidden>
                    <path
                      d="M3 5.5h14M3 10h14M3 14.5h14"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    />
                  </svg>
                </button>
              </>
            ) : status === "checking" ? (
              // same height as the buttons, so nothing shifts when the real links arrive
              <span aria-hidden className="h-9 sm:h-11" />
            ) : (
              <>
                <Link href={ROUTES.LIBRARY_LOGIN} className="hidden text-[15px] sm:inline">
                  Log in
                </Link>
                <Link
                  href={ROUTES.LIBRARY_REGISTER}
                  className="text-lib-ink rounded-full bg-[var(--color-lib-violet)] px-3.5 py-1.5 text-sm whitespace-nowrap transition-colors hover:bg-[var(--color-lib-violet-deep)] sm:px-5 sm:py-2.5 sm:text-[15px]"
                >
                  Sign up
                </Link>
              </>
            )}
          </div>
        </div>
      </header>
      {signedIn && (
        <MemberDrawer open={menuOpen} onClose={closeMenu} onLogout={signOut} loggingOut={leaving} />
      )}
    </div>
  );
}

/* ─── Side dots: one per scene, the current one long ───────────────────── */

export function SideDots() {
  const active = useActiveScene();
  const scene = sceneOf(active);
  return (
    <nav
      aria-label="Scenes"
      className="fixed top-1/2 right-4 z-40 hidden -translate-y-1/2 flex-col gap-2.5 md:flex"
    >
      {SCENES.map((s) => (
        <a
          key={s.id}
          href={`#scene-${s.id}`}
          aria-label={s.label}
          className="group relative flex items-center justify-end"
        >
          <span
            className="pointer-events-none absolute right-6 rounded-full px-2.5 py-1 text-xs font-extrabold whitespace-nowrap opacity-0 transition-opacity group-hover:opacity-100"
            style={{ background: scene.fg, color: scene.bg }}
          >
            {s.label}
          </span>
          <motion.span
            animate={{ height: s.id === active ? 26 : 8, opacity: s.id === active ? 1 : 0.45 }}
            transition={{ type: "spring", stiffness: 420, damping: 26 }}
            className="block w-2 rounded-full"
            style={{ background: scene.fg }}
          />
        </a>
      ))}
    </nav>
  );
}

/* ─── The Start free button that stays with you after the hero ─────────── */

export function StickyStart() {
  const active = useActiveScene();
  const show = active !== "hero" && active !== "close";
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ y: 120, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 120, opacity: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 24 }}
          className="fixed right-5 bottom-5 z-40"
        >
          <Link href={ROUTES.LIBRARY_REGISTER} className="lp-btn lp-btn--primary">
            Start free <span aria-hidden>→</span>
          </Link>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ─── A thin line across the top that fills as you scroll ─────────────── */

export function ScrollLine() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 40 });
  return (
    <motion.div
      aria-hidden
      className="fixed inset-x-0 top-0 z-[60] h-1 origin-left bg-[var(--lp-violet)]"
      style={{ scaleX }}
    />
  );
}

/* ─── A playroom backdrop: soft light, paper grid, floating toys ─────────── */

type Toy = {
  x: number;
  y: number;
  s: number;
  r: number;
  d: number;
  kind: "A" | "3" | "b" | "star" | "block" | "ring" | "cloud";
  c: string;
};
const TOYS: Toy[] = [
  { x: 44, y: 6, s: 74, r: -14, d: 0, kind: "A", c: "#FF7017" },
  { x: 86, y: 18, s: 64, r: 12, d: 0.6, kind: "star", c: "#7BE0A8" },
  { x: 4, y: 80, s: 70, r: 8, d: 1.1, kind: "block", c: "#573AFF" },
  { x: 90, y: 66, s: 78, r: -10, d: 0.3, kind: "3", c: "#5FA5F5" },
  { x: 70, y: 86, s: 52, r: 0, d: 1.4, kind: "ring", c: "#ECA9C2" },
  { x: 30, y: 88, s: 46, r: 16, d: 0.9, kind: "b", c: "#FF7017" },
  { x: 82, y: 30, s: 40, r: -6, d: 1.8, kind: "ring", c: "#7BE0A8" },
  { x: 10, y: 46, s: 38, r: 20, d: 2.1, kind: "star", c: "#ECA9C2" },
  { x: 55, y: 12, s: 90, r: 0, d: 0.2, kind: "cloud", c: "#ffffff" },
  { x: 94, y: 42, s: 34, r: -12, d: 1.6, kind: "block", c: "#7BE0A8" },
];

function ToyShape({ kind, c }: { kind: Toy["kind"]; c: string }) {
  const shade = "rgba(0,0,0,.18)";
  const glyph = (t: string) => (
    <text
      x="50"
      y="74"
      textAnchor="middle"
      fontSize="78"
      fontWeight="900"
      fontFamily="var(--font-display, system-ui)"
      fill={c}
      stroke={shade}
      strokeWidth="3"
      paintOrder="stroke"
    >
      {t}
    </text>
  );
  switch (kind) {
    case "A":
    case "3":
    case "b":
      return glyph(kind);
    case "star":
      return (
        <path
          d="M50 6l13 28 30 3-23 20 7 30-27-16-27 16 7-30L7 37l30-3z"
          fill={c}
          stroke={shade}
          strokeWidth="3"
          strokeLinejoin="round"
        />
      );
    case "block":
      return (
        <g>
          <rect x="12" y="12" width="76" height="76" rx="16" fill={c} />
          <rect
            x="12"
            y="12"
            width="76"
            height="76"
            rx="16"
            fill="none"
            stroke={shade}
            strokeWidth="3"
          />
          <circle cx="50" cy="50" r="14" fill="rgba(255,255,255,.55)" />
        </g>
      );
    case "ring":
      return <circle cx="50" cy="50" r="32" fill="none" stroke={c} strokeWidth="18" />;
    case "cloud":
      return (
        <path
          d="M22 70a16 16 0 0 1 4-31 22 22 0 0 1 41-6 17 17 0 0 1 15 37z"
          fill={c}
          opacity=".75"
        />
      );
  }
}

/** Sits behind a scene's content. Toys bob and drift a little with the pointer. */
export function Playroom({
  tint = "rgba(255,255,255,.5)",
  dense = false,
  grid = true,
}: {
  tint?: string;
  dense?: boolean;
  grid?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const toys = [...el.querySelectorAll<HTMLElement>("[data-toy]")];
    const xs = toys.map((t) => gsap.quickTo(t, "x", { duration: 1.2, ease: "power3.out" }));
    const ys = toys.map((t) => gsap.quickTo(t, "y", { duration: 1.2, ease: "power3.out" }));
    const move = (e: PointerEvent) => {
      const dx = e.clientX / window.innerWidth - 0.5;
      const dy = e.clientY / window.innerHeight - 0.5;
      toys.forEach((_, i) => {
        const depth = 14 + (i % 4) * 12;
        xs[i](-dx * depth);
        ys[i](-dy * depth);
      });
    };
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, []);
  const list = dense ? TOYS : TOYS.filter((_, i) => i % 3 !== 2);
  return (
    <div
      ref={ref}
      aria-hidden
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
    >
      {/* sunlight from a window, top left */}
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(60% 55% at 18% 8%, ${tint}, transparent 70%), radial-gradient(45% 40% at 92% 95%, rgba(255,255,255,.28), transparent 70%)`,
        }}
      />
      {/* exercise-book grid */}
      {grid && (
        <div
          className="absolute inset-0 opacity-[.22]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(27,37,71,.18) 1px, transparent 1px), linear-gradient(90deg, rgba(27,37,71,.18) 1px, transparent 1px)",
            backgroundSize: "44px 44px",
            // start the grid half a square down, so no grid line sits on the section top (it read as a seam)
            backgroundPosition: "0 22px",
            maskImage: "radial-gradient(75% 70% at 50% 45%, #000 30%, transparent 85%)",
          }}
        />
      )}
      {list.map((t, i) => (
        <div
          key={i}
          data-toy
          className="absolute"
          style={{
            left: `${t.x}%`,
            top: `${t.y}%`,
            width: `clamp(${t.s * 0.55}px, ${t.s / 12}vw, ${t.s}px)`,
          }}
        >
          <div className="lp-float" style={{ animationDelay: `${-t.d * 2}s`, rotate: `${t.r}deg` }}>
            <svg
              viewBox="0 0 100 100"
              className="block w-full drop-shadow-[0_10px_14px_rgba(27,37,71,.22)]"
            >
              <ToyShape kind={t.kind} c={t.c} />
            </svg>
          </div>
        </div>
      ))}
      {/* film grain so the flat colour feels printed */}
      <div
        className="absolute inset-0 opacity-[.07] mix-blend-multiply"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")",
        }}
      />
    </div>
  );
}

/* ─── A friend who pops up at the side of a section ──────────────────────── */

export function Peek({
  who,
  side = "right",
  className = "",
  say,
  gutter = false,
}: {
  gutter?: boolean;
  who: "ayaan" | "leo" | "mei" | "zara" | "amara";
  side?: "left" | "right";
  className?: string;
  say?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);
    const img = el.querySelector("[data-peek]");
    const bubble = el.querySelector("[data-say]");
    const tl = gsap
      .timeline({
        scrollTrigger: { trigger: el, start: "top 85%", toggleActions: "play none none reverse" },
      })
      .fromTo(
        img,
        { yPercent: 70, scaleY: 0.7, autoAlpha: 0 },
        { yPercent: 0, scaleY: 1, autoAlpha: 1, duration: 0.7, ease: "back.out(2.4)" }
      )
      .fromTo(
        bubble,
        { scale: 0, rotate: side === "left" ? -20 : 20 },
        { scale: 1, rotate: 0, duration: 0.5, ease: "back.out(3)" },
        "-=0.2"
      );
    return () => {
      tl.scrollTrigger?.kill();
      tl.kill();
    };
  }, [side]);
  return (
    <div
      ref={ref}
      aria-hidden
      className={`pointer-events-auto absolute z-20 hidden w-[clamp(110px,11vw,170px)] md:block ${className}`}
      // gutter: stand in the empty margin outside a centred max-width column
      style={{ [side]: gutter ? "calc(1.5vw - (100vw - 100%) / 2)" : "2vw" }}
    >
      {say && (
        <div
          data-say
          className={`absolute -top-12 right-0 left-0 mx-auto w-max origin-bottom rounded-2xl border-2 border-[var(--lp-ink)] bg-white px-3 py-1.5 text-sm font-extrabold whitespace-nowrap text-[var(--lp-ink)] shadow-[3px_3px_0_var(--lp-ink)]`}
        >
          {say}
        </div>
      )}
      {/* the box under the pointer stays still and only the picture rises, so the hover never
          flickers on and off at its edge */}
      <div data-peek className="group">
        <div className="origin-bottom transition-transform duration-300 group-hover:-translate-y-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`/landing/characters/${who}.png`}
            alt=""
            className="lp-float w-full drop-shadow-[0_14px_18px_rgba(27,37,71,.25)]"
            style={{ animationDuration: "4.5s" }}
          />
        </div>
      </div>
    </div>
  );
}

/* ─── Every section heading: words pop in, sparkles burst around ─────────── */

export function useHeadingFx() {
  const ok = useMotionOK();
  useEffect(() => {
    if (!ok) return;
    gsap.registerPlugin(ScrollTrigger);
    const heads = [
      ...document.querySelectorAll<HTMLElement>(
        ["#scene-skills", "#scene-steps", "#scene-parents", "#scene-promise", "[data-fx-zone]"]
          .map((z) => `${z} h2.lp-display`)
          .join(",")
      ),
    ];
    const cleanups: (() => void)[] = [];
    const COLORS = ["#7BE0A8", "#5FA5F5", "#573AFF", "#FF7017", "#ECA9C2"];
    heads.forEach((h) => {
      if (h.dataset.fx) return;
      h.dataset.fx = "1";
      // words in their own spans (text nodes only, so nested markup survives)
      const walk = (node: Node) => {
        [...node.childNodes].forEach((n) => {
          if (n.nodeType === 3 && n.textContent?.trim()) {
            const frag = document.createDocumentFragment();
            n.textContent.split(/(\s+)/).forEach((part) => {
              if (!part) return;
              if (/^\s+$/.test(part)) frag.append(part);
              else {
                const s = document.createElement("span");
                s.className = "lp-fxw";
                s.textContent = part;
                frag.append(s);
              }
            });
            n.replaceWith(frag);
          } else if (n.nodeType === 1) walk(n);
        });
      };
      walk(h);
      if (getComputedStyle(h).position === "static") h.style.position = "relative";
      const sparks = Array.from({ length: 6 }, (_, i) => {
        const s = document.createElement("span");
        s.className = "lp-spark";
        s.setAttribute("aria-hidden", "true");
        s.style.background = COLORS[i % COLORS.length];
        s.style.left = `${i % 2 ? 92 + (i % 3) * 3 : 2 - (i % 3) * 3}%`;
        s.style.top = `${10 + ((i * 37) % 80)}%`;
        h.append(s);
        return s;
      });
      const words = h.querySelectorAll(".lp-fxw");
      const tl = gsap
        .timeline({ paused: true })
        .fromTo(
          words,
          { yPercent: 90, rotate: 8, autoAlpha: 0 },
          {
            yPercent: 0,
            rotate: 0,
            autoAlpha: 1,
            duration: 0.6,
            ease: "back.out(1.9)",
            stagger: 0.07,
          }
        )
        .fromTo(
          sparks,
          { scale: 0, x: 0, y: 0, rotate: 0 },
          {
            scale: 1,
            x: (i) => (i % 2 ? 1 : -1) * (18 + i * 6),
            y: (i) => (i % 3 === 0 ? -22 : 14) - i * 2,
            rotate: 180,
            duration: 0.7,
            ease: "back.out(3)",
            stagger: 0.04,
          },
          "-=0.35"
        );
      const io = new IntersectionObserver(
        ([e]) => {
          if (e.isIntersecting) tl.play();
          else if (e.boundingClientRect.top > 0) tl.reverse();
        },
        { rootMargin: "0px 0px -12% 0px" }
      );
      io.observe(h);
      const twinkle = gsap.to(sparks, {
        scale: 0.55,
        duration: 0.9,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
        stagger: { each: 0.25, from: "random" },
        delay: 1.6,
      });
      cleanups.push(() => {
        io.disconnect();
        tl.progress(1).kill();
        twinkle.kill();
      });
    });
    return () => cleanups.forEach((c) => c());
  }, [ok]);
}
