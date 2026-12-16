"use client";

import { Scene } from "@/features/landing/parts";
import { HeroWarp } from "@/features/landing/hero/HeroWarp";

/**
 * THE HERO (Dec 16 2026): the faded kindergarten photo with the headline, and no cards.
 * "Hold to leap" was picked from three tries (hero/HeroWarp.tsx): the page arrives at light
 * speed, the last word types itself, and pressing and holding anywhere makes it leap again.
 */
export function Hero() {
  return (
    <Scene id="hero" next="skills" edge="wave" auto>
      {() => <HeroWarp />}
    </Scene>
  );
}
