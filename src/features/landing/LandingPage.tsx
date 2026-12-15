"use client";

import "@/features/landing/landing.css";
import { landingFonts } from "@/features/landing/fonts";
import {
  Header,
  SceneProvider,
  ScrollLine,
  SideDots,
  useHeadingFx,
  useLenis,
} from "@/features/landing/parts";
import { Hero } from "@/features/landing/scenes/Hero";
import { Friends } from "@/features/landing/scenes/Friends";
import { Skills } from "@/features/landing/scenes/Skills";
import { Meet } from "@/features/landing/scenes/Meet";
import { Games } from "@/features/landing/scenes/Games";
import { PathScene } from "@/features/landing/scenes/Path";
import { Parents } from "@/features/landing/scenes/Parents";
import { PromiseScene } from "@/features/landing/scenes/Promise";
import { Close } from "@/features/landing/scenes/Close";

/**
 * THE LANDING PAGE — a scroll story in eight scenes on the Library's light
 * accents (white, lilac, sky, soft neon; violet buttons), each cutting into the next:
 * hero, six skills, meet the library, games, how it works, for parents,
 * our promise, start. Smooth scrolling is Lenis.
 */
export function LandingPage() {
  useLenis();
  useHeadingFx();
  return (
    <div className={`lp ${landingFonts}`}>
      <SceneProvider>
        <ScrollLine />
        <Header />
        <SideDots />
        <main>
          <Hero />
          <Skills />
          <Meet />
          <Friends />
          <Games />
          <PathScene />
          <Parents />
          <PromiseScene />
          <Close />
        </main>
      </SceneProvider>
    </div>
  );
}
