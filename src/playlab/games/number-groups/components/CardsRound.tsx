"use client";

import { memo, useCallback, useMemo, useRef } from "react";
import { FriendStand } from "@shared/art/FriendStand";
import { clipText, playClip } from "@shared/audio/voice";
import { useSayOnEnter } from "@shared/hooks/useSayOnEnter";
import { useMatchDrag } from "@shared/kits/ng/hooks/useMatchDrag";
import { ROUND_COUNT } from "@shared/kits/ng/constants/kit";
import { thingName, type Thing } from "@shared/art/numbers/matchRounds";
import { cssVars } from "@shared/styles/cssVars";
import { TileFace, WoodCard } from "@shared/kits/wood-ui/components/WoodUi";
import { StageNav } from "@shared/kits/ng/components/NgStage";
import { CmPrompt, Spots, useRoundWin } from "@games/number-groups/components/CmKit";
import { ThingPic } from "@games/number-groups/components/CmArt";
import { CARD_ROUNDS, cardTray } from "@games/number-groups/constants/rounds";
import type { RoundProps } from "@shared/kits/ng/components/roundProps";

/** The round's ask — said on arrival and read out. */
const ASK = "count-match-numbers";

/** The three cards' places, and the tray's: wu from the frame's centre (the
 *  tray's are stretched by how much bigger its tiles are drawn, see the CSS). */
const CARD_X = [-40, 0, 40];
const TRAY_X = [-19, 0, 19];

/**
 * NUMBER CARDS — one round (drag a NUMERAL to a GROUP).
 *
 * Three wooden cards stand on the picnic table, each with a group of things
 * and an empty slot; the three number tiles wait on the cloth under them,
 * shuffled. Drag each tile into the card with that many: the number is said
 * and the tile lights up in its slot. A wrong card sends the tile gliding
 * home with a soft thud. After a while with no move, the hand shows one.
 */
export function CardsRound({ round, title, onDone, onMiss, onHome, onExitPortal }: RoundProps) {
  const r = CARD_ROUNDS[round];
  const tray = useMemo(() => cardTray(round), [round]);
  const stageRef = useRef<HTMLDivElement>(null);
  const { solved, finish, cheer } = useRoundWin({ cheerSeed: ROUND_COUNT + round, onDone });

  useSayOnEnter([ASK]);

  /** A wrong card: the miss counts, and a recount is asked for. */
  const missed = useCallback(() => {
    onMiss();
    void playClip("mouse-count-again");
  }, [onMiss]);
  const placedOne = useCallback(() => {}, []);

  const drag = useMatchDrag({
    stageRef,
    answers: r.counts,
    locked: solved,
    onMiss: missed,
    onPlaced: placedOne,
    onAllPlaced: finish,
  });

  const piece = useCallback((v: number) => <TileFace n={v} />, []);

  return (
    <div ref={stageRef} className={`cm-screen cm-play cm-play--cards ${solved ? "is-solved" : ""}`}>
      <FriendStand who="mushi" cheer={solved} />
      <div className="cm-frame">
        <CmPrompt
          cheer={solved}
          done={round + (solved ? 1 : 0)}
          title={solved ? cheer : clipText(ASK)}
          subtitle={solved ? undefined : "Drag each number to its card"}
        />
        {r.counts.map((count, k) => (
          <NumberCard
            key={k}
            index={k}
            x={CARD_X[k]}
            thing={r.thing}
            count={count}
            filled={drag.placed[k]}
            lit={drag.over === k}
            open={drag.dragging !== null}
            register={drag.registerTarget}
          />
        ))}
        {tray.map((v, i) => (
          <TrayTile
            key={v}
            value={v}
            x={TRAY_X[i]}
            away={drag.away(v)}
            locked={solved}
            onPick={drag.pickUp}
            register={drag.registerHome}
          />
        ))}
      </div>
      <StageNav title={title} onHome={onHome} onExitPortal={onExitPortal} />
      {drag.layer(piece, "cm-carried")}
      <p className="cm-sr" aria-live="polite">
        {solved ? cheer : clipText(ASK)}
      </p>
    </div>
  );
}

/** One wooden card: its group at the top, its slot (or its number) below. */
const NumberCard = memo(function NumberCard({
  index,
  x,
  thing,
  count,
  filled,
  lit,
  open,
  register,
}: {
  index: number;
  x: number;
  thing: Thing;
  count: number;
  filled: number | undefined;
  lit: boolean;
  open: boolean;
  register: (k: number, el: HTMLElement | null) => void;
}) {
  const done = filled !== undefined;
  return (
    <WoodCard className={`cm-card ${done ? "is-done" : ""}`} style={cssVars({ "--cm-px": x })}>
      <span className="cm-card-group">
        <Spots count={count} art={<ThingPic thing={thing} />} />
      </span>
      <span
        ref={(el) => register(index, el)}
        className={`cm-slot ${lit ? "is-lit" : ""} ${open ? "is-open" : ""}`}
        role="group"
        aria-label={
          done
            ? `${filled} ${thingName(thing, filled)}`
            : `The card with ${count} ${thingName(thing, count)} — its number goes here`
        }
      >
        {done && <TileFace n={filled} state="right" />}
      </span>
    </WoodCard>
  );
});

const TrayTile = memo(function TrayTile({
  value,
  x,
  away,
  locked,
  onPick,
  register,
}: {
  value: number;
  x: number;
  away: boolean;
  locked: boolean;
  onPick: (e: React.PointerEvent<HTMLElement>, value: number) => void;
  register: (v: number, el: HTMLElement | null) => void;
}) {
  return (
    <button
      ref={(el) => register(value, el)}
      type="button"
      className={`cm-tray-tile touch-none ${away ? "is-away" : ""}`}
      style={cssVars({ "--cm-px": x })}
      disabled={locked}
      onPointerDown={away || locked ? undefined : (e) => onPick(e, value)}
      aria-label={`Number ${value} — drag it to the card with ${value}`}
    >
      <TileFace n={value} />
    </button>
  );
});
