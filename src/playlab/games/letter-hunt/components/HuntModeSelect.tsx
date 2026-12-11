"use client";

import { ModeSelect } from "@shared/components/game/ModeSelect";
import { NavPillButton } from "@shared/components/ui/NavPillButton";
import { useHuntStore, type HuntMode } from "@games/letter-hunt/store/huntStore";
import { playClickSound } from "@shared/audio/sfx";
import { useHowToPlay } from "@shared/components/ui/HowToPlayGate";
import { useGameLesson } from "@shared/lesson/GameLesson";

/**
 * Letter Hunt's Free / 5 Star picker — the SAME screen component the tracing
 * game uses, so the two games read as one ecosystem rather than two takes on
 * the same idea. Only the wash, the card colours and the two sub-labels differ.
 *
 * What the modes mean here mirrors tracing exactly: one repetition versus five.
 * The BOARD is unchanged in both — five copies of the target letter are always
 * hidden among the decoys; the mode only decides how many the child is asked
 * to find before the round is banked.
 *
 * The standard pills sit over it: Back returns to the letter home, Back to
 * Games leaves for the portal — in a lesson and in the whole game alike.
 */
export function HuntModeSelect({ onExitPortal }: { onExitPortal: () => void }) {
  const setMode = useHuntStore((s) => s.setMode);
  const setScreen = useHuntStore((s) => s.setScreen);
  const { gate } = useHowToPlay();
  /** A lesson already showed the card from its home's Play. */
  const inLesson = !!useGameLesson();

  const choose = (mode: HuntMode) => {
    playClickSound();
    const start = () => {
      setMode(mode);
      setScreen("level");
    };
    if (inLesson) start();
    else gate(start, mode);
  };

  return (
    <div className="relative h-full w-full">
      <ModeSelect
        onSelect={choose}
        washClassName="bg-wash-lavender-sky"
        freeCardClassName="hunt-mode-card hunt-mode-card--free"
        starCardClassName="hunt-mode-card hunt-mode-card--star"
        freeSubtitle="Find the letter once"
        starSubtitle="Find all five"
        freeAriaLabel="Free mode — find the letter once"
        starAriaLabel="Five star mode — find all five copies of the letter"
      />
      <NavPillButton
        label="Back"
        ariaLabel="Back to Letter Hunt home"
        tone="plum"
        surface="soft"
        pinned
        onClick={() => {
          playClickSound();
          setScreen("home");
        }}
      />
      <div className="pl-exit-pill">
        <NavPillButton
          label="Back to Games"
          ariaLabel="Back to the game portal"
          tone="plum"
          surface="soft"
          onClick={() => {
            playClickSound();
            onExitPortal();
          }}
        />
      </div>
    </div>
  );
}
