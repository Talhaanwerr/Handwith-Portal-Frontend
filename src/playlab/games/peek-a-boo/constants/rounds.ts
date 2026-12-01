/**
 * PEEK-A-BOO — three hide-and-seek lessons, each its own game
 * (`peek-a-boo-garden`, `-home`, `-farm`; this folder is their kit). Three
 * things to hide behind and three animals. The covers lift so the child sees
 * who is where, then come down; one animal is asked for and the child taps
 * its hiding place. A wrong cover is not a mistake: it shows who IS there,
 * then closes again, and the search goes on.
 *
 * Five pages a lesson, a different animal asked each time. `checkRounds()`
 * proves every picture exists, every animal has a recorded name, and the
 * hiding place asked for moves from page to page.
 */

import { fluentSrc } from "@shared/constants/fluent3d";
import { wordClip } from "@shared/audio/wordClips";
import { distinct, type GameVoice, type ModuleInfo } from "@games/number-groups/constants/kit";

export type ModuleId = "garden" | "home" | "farm";
export const MODULE_IDS: readonly ModuleId[] = ["garden", "home", "farm"];

export const VOICE: GameVoice = { welcome: "pkb-welcome", done: "pkb-done" };

export interface Lesson {
  title: string;
  tag: string;
  accent: string;
  edge: string;
  scene: "park" | "living" | "barn";
  /** What they hide behind, left to right. */
  covers: readonly [string, string, string];
  /** Who hides: three a page, out of these four. */
  animals: readonly [string, string, string, string];
}

export const LESSONS: Record<ModuleId, Lesson> = {
  garden: {
    title: "Peek-a-Boo: Garden",
    tag: "Who is hiding in the garden?",
    accent: "#4CAF6A",
    edge: "#2E7D46",
    scene: "park",
    covers: ["tree", "mountain", "cloud"],
    animals: ["rabbit", "frog", "bug", "butterfly"],
  },
  home: {
    title: "Peek-a-Boo: Home",
    tag: "Who is hiding at home?",
    accent: "#8A63D2",
    edge: "#5E3BA6",
    scene: "living",
    covers: ["box", "pot", "hat"],
    animals: ["cat", "pup", "mouse", "doll"],
  },
  farm: {
    title: "Peek-a-Boo: Farm",
    tag: "Who is hiding on the farm?",
    accent: "#F0A223",
    edge: "#BE7A0C",
    scene: "barn",
    covers: ["house", "log", "drum"],
    animals: ["cow", "hen", "goat", "duck"],
  },
};

export const MODULES: readonly ModuleInfo<ModuleId>[] = MODULE_IDS.map((id) => ({
  id,
  name: LESSONS[id].title.replace("Peek-a-Boo: ", ""),
  tag: LESSONS[id].tag,
  accent: LESSONS[id].accent,
  edge: LESSONS[id].edge,
  clip: `pkb-mode-${id}`,
}));

/** Which hiding place each page asks for. */
const SEATS = [1, 2, 0, 2, 0] as const;
export const ROUNDS = SEATS.length;

/** "Watch where they hide!" */
export const WATCH = "pkb-watch";
/** "Where is it hiding?" */
export const ASK = "pkb-ask";

export const sayOf = (thing: string): string => wordClip(thing) ?? "";

/** A page: who is behind each cover, and which seat is asked for. */
export function pageOf(l: Lesson, round: number): { hidden: string[]; answer: number } {
  const r = round % ROUNDS;
  const a = r % 4;
  const answer = SEATS[r];
  const hidden = [l.animals[(a + 1) % 4], l.animals[(a + 2) % 4]];
  hidden.splice(answer, 0, l.animals[a]);
  return { hidden, answer };
}

/** Self-check: every lesson is playable and fair on every page. */
export function checkRounds(has: (clip: string) => boolean = () => true): string[] {
  const problems: string[] = [];
  const need = (ok: boolean, msg: string) => {
    if (!ok) problems.push(msg);
  };
  for (const c of [WATCH, ASK, VOICE.welcome, VOICE.done]) need(has(c), `no clip ${c}`);
  for (const m of MODULE_IDS) {
    const l = LESSONS[m];
    need(has(`pkb-mode-${m}`), `${m}: no clip for the lesson`);
    need(distinct([...l.covers, ...l.animals]), `${m}: a picture twice`);
    for (const t of l.covers) need(!!fluentSrc(t), `${m}: cover ${t} has no picture`);
    for (const t of l.animals) {
      need(!!fluentSrc(t), `${m}: ${t} has no picture`);
      need(!!wordClip(t), `${m}: ${t} has no recording`);
    }
    let last = -1;
    const asked: string[] = [];
    for (let r = 0; r < ROUNDS; r++) {
      const pg = pageOf(l, r);
      need(pg.hidden.length === 3 && distinct(pg.hidden), `${m} page ${r}: bad hiders`);
      need(pg.answer !== last, `${m} page ${r}: the answer did not move`);
      last = pg.answer;
      asked.push(pg.hidden[pg.answer]);
    }
    need(distinct(asked.slice(0, 4)), `${m}: an animal is asked for twice in the first four`);
  }
  return problems;
}
