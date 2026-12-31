"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { onIncorrectSound } from "@shared/audio/sfx";

/**
 * THE FRIENDS — Mushi, Mini and Yaya. One of them stands where the teacher
 * stood (pass `Mushi`, `MiniFriend` or `YayaFriend` as a game's `guide`). They
 * wave when the lesson opens, point at the board when a new question comes,
 * cheer or clap for a right answer, think kindly after a wrong one, and stand
 * blinking in between.
 *
 * A course keeps one friend: Mushi has the number, puzzle and travel ones,
 * Yaya the letters, words, rhymes and comparing, Mini painting, shapes, the
 * toddler ones and Our World.
 *
 * Each action is a see-through moving picture that starts AND ends on the same
 * standing pose, so any one can follow any other. They come from one video a
 * friend, cut into six (Portal/brand-cast). The small still picture shows until
 * they have loaded, and always for a child whose device asks for less movement.
 */
export type FriendName = "mushi" | "mini" | "yaya";

type Act = "rest" | "hello" | "point" | "hooray" | "clap" | "think";

/** How long each action lasts, in ms; resting goes round and round. */
const FRIENDS: Record<FriendName, { alt: string; lasts: Record<Exclude<Act, "rest">, number> }> = {
  mushi: {
    alt: "Mushi",
    lasts: { hello: 4000, point: 4200, hooray: 3800, clap: 4100, think: 4100 },
  },
  mini: { alt: "Mini", lasts: { hello: 4000, point: 3900, hooray: 4000, clap: 3700, think: 3800 } },
  yaya: { alt: "Yaya", lasts: { hello: 3700, point: 3400, hooray: 3600, clap: 3700, think: 3700 } },
};
/** A new action fades in over the old one for this long. */
const FADE = 140;
/** What is under it goes a little later, so nobody is see-through for a moment. */
const UNDER = FADE + 80;

const files = new Map<string, Promise<Blob | null>>();
function load(who: FriendName, act: Act): Promise<Blob | null> {
  const path = `/games/${who}/${act}.webp`;
  let file = files.get(path);
  if (!file) {
    file = fetch(path)
      .then((r) => (r.ok ? r.blob() : null))
      .catch(() => null)
      .then((blob) => {
        if (!blob) files.delete(path); // a dropped connection: try again next time
        return blob;
      });
    files.set(path, file);
  }
  return file;
}

/** One wave a lesson, not one a round. Every round mounts the friend afresh
 *  while the round before is still fading out, so: a friend waves when that
 *  friend is not on screen already and has not been for a while. */
const seen: Record<FriendName, { wavedAt: number; at: number; onStage: number }> = {
  mushi: { wavedAt: -Infinity, at: -Infinity, onStage: 0 },
  mini: { wavedAt: -Infinity, at: -Infinity, onStage: 0 },
  yaya: { wavedAt: -Infinity, at: -Infinity, onStage: 0 },
};
/** Cheers take turns, so four right answers are not four of the same jump. */
let cheers = 0;

interface Layer {
  key: number;
  act: Act;
  url: string;
  shown: boolean;
}

interface GuideProps {
  cheer: boolean;
  say?: string;
}

/** Only the moving figure: it fills whatever box it is put in, feet at the
 *  bottom. `Friend` adds the shadow and the speech bubble. */
export function FriendPic({ who, cheer }: { who: FriendName; cheer: boolean }) {
  const still = !!useReducedMotion();
  const [layers, setLayers] = useState<readonly Layer[]>([]);
  /** The first action has faded in fully: the standing picture under it may go. */
  const [moving, setMoving] = useState(false);
  const turn = useRef({ now: 0 });
  const urls = useRef(new Set<string>());
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  /** Puts an action on top of the one that is playing; the last one asked for wins. */
  const play = useCallback(
    async (act: Act) => {
      const key = ++turn.current.now;
      clearTimeout(timer.current);
      const blob = await load(who, act);
      if (!blob || key !== turn.current.now) return;
      // an address of its own each time, or the browser goes on from the last frame
      const url = URL.createObjectURL(blob);
      urls.current.add(url);
      setLayers((l) => [...l.filter((x) => x.shown).slice(-1), { key, act, url, shown: false }]);
    },
    [who]
  );

  const shown = useCallback(
    (layer: Layer) => {
      setLayers((l) => l.map((x) => (x.key === layer.key ? { ...x, shown: true } : x)));
      if (layer.key !== turn.current.now) return;
      timer.current = setTimeout(() => {
        // what is under this one is out of sight now
        setMoving(true);
        setLayers((l) => l.filter((x) => x.key >= layer.key));
        for (const url of urls.current) {
          if (url === layer.url) continue;
          URL.revokeObjectURL(url);
          urls.current.delete(url);
        }
        if (layer.act === "rest") return;
        timer.current = setTimeout(() => void play("rest"), FRIENDS[who].lasts[layer.act] - UNDER);
      }, UNDER);
    },
    [play, who]
  );

  useEffect(() => {
    if (still) return;
    const held = urls.current;
    const asked = turn.current;
    const here = seen[who];
    here.onStage++;
    return () => {
      here.onStage--;
      asked.now++;
      clearTimeout(timer.current);
      here.at = performance.now();
      held.forEach((url) => URL.revokeObjectURL(url));
      held.clear();
    };
  }, [still, who]);

  // a new question: the wave the first time, then pointing at the board.
  // A right answer: a cheer.
  useEffect(() => {
    if (still) return;
    if (cheer) {
      void play(cheers++ % 2 === 0 ? "hooray" : "clap");
      return;
    }
    const now = performance.now();
    const here = seen[who];
    const first = (here.onStage < 2 && now - here.at > 8000) || now - here.wavedAt < 1500;
    if (first) here.wavedAt = now;
    void play(first ? "hello" : "point");
    // the rest are fetched during the wave, so none is late when it is needed
    const rest = setTimeout(() => {
      void load(who, "rest");
      void load(who, "hooray");
      void load(who, "think");
      void load(who, "clap");
      void load(who, "point");
    }, 300);
    return () => clearTimeout(rest);
  }, [cheer, play, still, who]);

  // a wrong answer: thinking with the child, never sad
  useEffect(() => {
    if (still || cheer) return;
    return onIncorrectSound(() => void play("think"));
  }, [cheer, play, still]);

  return (
    <>
      {!moving && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={`/games/${who}/still.webp`}
          alt={FRIENDS[who].alt}
          className="dc-teacher-photo mushi-pic"
          draggable={false}
        />
      )}
      {layers.map((l) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={l.key}
          src={l.url}
          alt={FRIENDS[who].alt}
          className="dc-teacher-photo mushi-pic"
          style={{ opacity: l.shown ? 1 : 0, transition: `opacity ${FADE}ms linear` }}
          onLoad={() => shown(l)}
          draggable={false}
        />
      ))}
    </>
  );
}

export function Friend({ who, cheer, say }: GuideProps & { who: FriendName }) {
  return (
    <div className="dc-teacher mushi">
      <AnimatePresence>
        {say && (
          <motion.span
            className="dc-teacher-says font-rounded font-black"
            initial={{ opacity: 0, y: 8, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ type: "spring", stiffness: 300, damping: 18 }}
          >
            {say}
          </motion.span>
        )}
      </AnimatePresence>
      <span className="dc-teacher-shadow" aria-hidden="true" />
      <FriendPic who={who} cheer={cheer} />
    </div>
  );
}

/* One component each, made once, so a round never mounts a new kind of guide. */
export function Mushi(props: GuideProps) {
  return <Friend who="mushi" {...props} />;
}
export function MiniFriend(props: GuideProps) {
  return <Friend who="mini" {...props} />;
}
export function YayaFriend(props: GuideProps) {
  return <Friend who="yaya" {...props} />;
}
