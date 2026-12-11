# Rhyme Match — developer notes

> Folder: `src/playlab/games/rhyme-match/` · Root: `RhymeMatchGame.tsx` (`export function RhymeMatchGame`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.
> Built on the NgShell kit — kit doc: [`../../../shared/kits/ng/game-dev/README.md`](../../../shared/kits/ng/game-dev/README.md).

## 1. What the child does

The second rung of the rhyme games: given a word, find the one that rhymes.

- Title screen (NgShell `single`): the name, one Play card with the miniature (dog and frog paired
  on the pad, a sun left over), "Welcome to Rhyme Match!" / "Rhyme Match! Drag the picture that
  rhymes." / "Tap Play to start.".
- A round is **five targets** in a garden (`RymWorld`). The target picture stands on a white pad
  with an empty place beside it; "Find the one that rhymes with … cat" is said. Three pictures wait
  below: one rhymes, two do not.
- Drag the rhyming picture onto the pad: it snaps in beside the target, the pad glows gold, and
  "cat … hat … Yes! They rhyme!" is said. The next target comes on.
- Drop a wrong picture on the pad: it slides back, "Try again!", it stays crossed out (faded, cannot
  be dragged again) and the right picture glows. Each wrong drop counts one miss.
- A tap (no drag) on a picture says its word; a tap on the pad says the target's word.
- Left alone after the prompt: the teaching hand drags from the right picture to the pad, with
  "Watch carefully!" (at once the first time in the game, then after 10 s without a touch).
- A break card (Continue / Back) after rounds 1-4; the star card after round 5 (0 misses → 3 stars,
  1–3 → 2, more → 1).

Data: **5 rounds × 5 targets = 25 targets**, 3 options each, exactly one rhyme.

## 2. How it is wired into the portal

| Where                                                    | What                                                                                                                                                                              |
| -------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/constants/games.ts`                                 | `id: "rhyme-match"`, title "Rhyme Match", `category: "literacy"`, glyph 🧩, shown (line 485)                                                                                      |
| `src/constants/gameLessons.ts`                           | not split                                                                                                                                                                         |
| `src/constants/shelfTitles.ts`                           | "Rhyme Time" (literacy) section, line 74                                                                                                                                          |
| `src/features/super-admin/library/GamePlayer.tsx`        | `"rhyme-match"` → `@games/rhyme-match/RhymeMatchGame` → `RhymeMatchGame` (lines 118-119)                                                                                          |
| `src/playlab/shared/constants/howToPlay.ts`              | line 605: default and module `match` steps "Listen to the word in the middle." / "Drag the picture that rhymes onto it."; in `GATED_GAMES` (line 957); not in `LESSON_HOME_GAMES` |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx` | `"rhyme-match": RhymeMatchIcon` (import line 38, map line 207)                                                                                                                    |
| `src/playlab/playlab.css`                                | `@import "./games/rhyme-match/styles/rhyme-match.css";` (line 64)                                                                                                                 |
| `public/games/…`                                         | none of its own; Fluent pictures in `public/games/fluent3d/` and the animal photos (`RhymePic`)                                                                                   |
| `public/audio/…`                                         | `public/audio/rhyme-match/` (welcome, done, mode-match, find), word clips, `rhyme-or-not/yes.mp3` (`ryn-yes`), `instr-try-again`, `instr-watch-carefully`, cheers                 |

## 3. File map

- `RhymeMatchGame.tsx` — root: `createModuleStore("rhyme-match-progress", MODULE_IDS, MATCH_ROUNDS)` and one `NgShell`.
- `constants/rounds.ts` — `ModuleId`, `MODULES`, `VOICE`, `FIND`, `MATCH_ROUNDS`, `MatchItem`, `ROUNDS`, `answerOf`, `checkRounds`.
- `components/MatchRound.tsx` (287 lines) — one round: the prompt, the drag, the hand, `Option`.
- `components/RymMini.tsx` — `ModuleMini` for the home and star cards.
- `components/RhymeMatchIcon.tsx` — the Library card picture (inline SVG + Fluent images).
- `styles/rhyme-match.css` (196 lines) — prefix `rym-`, plus the shared `.rym-world` rules.
- `HOW-TO-PLAY.json`, `NEW-CLIPS.json` — notes copies (the four `rym-*` clips are recorded).

## 4. Architecture

### 4.1 Screen flow

NgShell's (kit doc 4.1): `home ──Play (gate)──> round 0 ──> break ──> round 1 … ──> round 4 ──> complete`
(`breakEvery = 1`, `roundCount = 5`). `useGameSession` inside NgShell: buckets `"menu"` (home) and
`"play"` (play, complete). Each round is remounted per round.

### 4.2 State

Store: `useRhymeMatchStore = createModuleStore("rhyme-match-progress", ["match"], 5)`
(`RhymeMatchGame.tsx:18`). Fields and actions as in the kit (`screen`, `module`, `round`, `misses`,
`best`; `start`, `advance`, `miss`, `restart`, `record`, …). Persist key `rhyme-match-progress`,
`partialize` → `{ best }`, `merge` keeps `best.match` as a whole number 1–3.

Local state in `MatchRound`:

- `idx` — the target (0–4).
- `matched` — the right picture is on the pad (between the drop and the next target).
- `hint` — the right picture glows (after a wrong drop).
- `wrong: number[]` — option indexes dropped wrongly for this target (crossed out).
- `ready` — the target whose prompt has been said (the hand waits for it).
- Refs: `stageRef`, `boardRef`, `padRef`, `optRefs`, `targets` (the drop map, one key `"pad"`), `alive`.
- From `useDragDrop`: `dragging`, `over`, `start`, `ghostRef`. From `useRoundCelebration`:
  `solved`, `isSolved`, `burst`, `finish`, `say`, `overlay`.

### 4.3 Data model

`constants/rounds.ts`:

- `MatchItem { target: Word; options: readonly [Word, Word, Word] }` (line 42).
- `ROUNDS` (line 48): 5 rounds of 5 items. Words come from `src/playlab/shared/art/rhyme/words.ts`.
- `answerOf(m)` (line 87) — the index of the option that `rhymes` with the target (derived).
- `FIND = "rym-find"`, `MATCH_ROUNDS = 5`, `VOICE = { welcome: "rym-welcome", done: "rym-done" }`.
- `checkRounds()` (line 91) — `checkWords()`, 5 rounds of 5, no target twice in a round, the
  answer in at least two places per round, no option twice, the target never an option, exactly
  one rhyme among the three, and no rhyme pair twice in the game. No code calls it: run it by hand
  after editing `ROUNDS` and expect `[]`.

### 4.4 Component tree

```
RhymeMatchGame
└─ div.apa-game > NgShell (title "Rhyme Match", guided, single, roundCount 5, breakEvery 1,
                           voice, store, modules, rounds { match: MatchRound }, Mini, world <RymWorld/>)
   └─ MatchRound (round, title, onDone, onMiss, onHome, onExitPortal)
      └─ NgStage (playClass "rym-play", overlay = cheers + drag ghost (.rym-carried) + TeachingHand)
         └─ div.rym-board
            ├─ div.rym-pad[.is-lit|.is-paired] (tap = target word)
            │  ├─ span.rym-pad-pic > RhymePic (target)
            │  └─ span.rym-spot > (matched) RhymePic (answer)
            └─ div.rym-options > Option ×3 (index, word, away, hint, spent, onPick, register)
```

### 4.5 Shared code used

- NgShell kit: `NgShell`, `createModuleStore`, `RoundProps`, `NgStage`, `useRoundCelebration`,
  `roundChecker`, `distinct`, `ROUND_COUNT`, `ModuleInfo`, `GameVoice`; `.apa-game` hides the teacher.
- Rhyme art: `RhymePic`, `clipFor`, `rhymes`, `checkWords`, `SAY_YES` (from
  `src/playlab/shared/art/rhyme/rounds.ts`); world `src/playlab/shared/worlds/RymWorld.tsx`.
- `useDragDrop` (drag with a ghost, `slopPx: 28`), `slideBack`, `useIdleHand`, `useHandAt`
  (always says "Watch carefully!"), `useScheduler`, `TeachingHand`.
- Voice `sayAfter`, `playSequenceChecked`, `playClip`, `clipText`; SFX pick-up, incorrect, star pop.

## 5. Round lifecycle

`MatchRound.tsx`:

1. **Prompt** (effect, lines 83-98), 450 ms (first target) or 150 ms after the target appears:
   `sayAfter(FIND)` then `sayAfter(word)` → `setReady(idx)`.
2. **Hand**: `idle = useIdleHand(ready === idx && !solved && !matched && dragging === null,
"${idx}-${hint}")`; `useHandAt(idle, stageRef, right option, pad)`.
3. **Pick up** — `pick` (lines 148-154): not after solving, while matched, or on a crossed-out
   option; `start(e, i)` begins the drag and plays the pick-up sound.
4. **Drop** — `onDrop` (lines 125-145):
   - Not moved: say the option's word.
   - Dropped off the pad: `slideBack`.
   - On the pad, wrong: `playIncorrectSound`, "Try again!", `slideBack`, `hint = true`, add to
     `wrong`, `onMiss()`.
   - On the pad, right → `right()` (lines 100-119): `matched`, `playStarPop`, `burst(pad)`,
     `playSequenceChecked([target, answer, SAY_YES], 200)`; then the last target → `finish(board)`,
     else after 450 ms the next target (`matched`/`wrong` reset).
5. `finish` shows the cheer and calls `onDone` once both the 2.8 s celebration and the spoken
   cheer are over → NgShell `advance()` → break card or star card (records `best.match`).

## 6. Lessons (split games only)

Not applicable — not split.

## 7. Audio

- `rym-welcome` "Welcome to Rhyme Match!", `rym-done` "You found every rhyme!", `rym-mode-match`
  "Rhyme Match! Drag the picture that rhymes.", `rym-find` "Find the one that rhymes with" —
  `public/audio/rhyme-match/`, all in `src/playlab/shared/audio/manifest.json`.
- Borrowed: `ryn-yes` "Yes! They rhyme!" (Rhyme Time), `instr-try-again`,
  `instr-watch-carefully` (from `useHandAt`), `instr-tap-play`, round cheers.
- Word clips via `clipFor`. Bar text via `clipText`.
- SFX: pick-up, incorrect, star pop; the kit's correct sound with the cheer.
- Unrecorded clips: none.

## 8. Styling and layout

- `styles/rhyme-match.css`, prefix `rym-` (unique). Pictures use the shared `.ryn-pic-img` from
  `rhyme-or-not.css`.
- `.rym-play` sets `--rym-pic: min(30cqh, 19cqw)` and `--rym-opt: max(76px, min(26cqh, 17cqw))`
  (`ng` container units).
- `.rym-pad.is-lit` (a drag is over it) and `.is-paired` (gold ring); `.rym-opt.is-away` hides the
  dragged option; `.is-wrong` fades to 0.4 with `pointer-events: none`; `.is-hint` loops `rym-hint`
  (outline). `.rym-carried` is the drag ghost card.
- `@container ng (max-height: 520px)` retunes the sizes for sideways phones; `@container ng
(orientation: portrait)` sizes from width and moves `.ng-main` (`bottom: 5cqh`).
- `.rym-world` (lines 9-18) styles the shared `RymWorld`, which the sticker-studio kit also uses.

## 9. How to extend

- **Change or add a target**: edit `ROUNDS` in `constants/rounds.ts` — words from `WORDS` only,
  three options with exactly one rhyme, the answer moving between places, no rhyme pair repeated
  across the game. Then run `checkRounds()` by hand (nothing calls it today) and expect `[]`.
- **More targets a round**: `checkRounds` expects 5 (`r.length === 5`); change that line too.
- **More rounds**: change `MATCH_ROUNDS` (store and `roundCount` read it).
- **Four options**: widen the `options` tuple type, `.rym-options` sizing, and the check.
- **Timings**: the 450/150 ms prompt delay and the 450 ms gap after a match in `MatchRound.tsx`.
- **Keep in sync**: `ROUNDS` ↔ `checkRounds` ↔ `words.ts` ↔ manifest ↔ `howToPlay.ts` ↔
  `RymMini` / `RhymeMatchIcon`.

## 10. Gotchas

- A drop on a crossed-out option cannot happen (`pick` refuses it and CSS removes pointer events),
  so a wrong picture can only cost one miss per target.
- The hand always speaks ("Watch carefully!") because the game uses `useHandAt`, unlike Rhyme
  Time and Rhyme Rocket, which keep round one's hand silent.
- `SAY_YES` is imported from `shared/art/rhyme/rounds.ts`, the file that holds Rhyme Time's data.

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- `src/playlab/games/rhyme-match/constants/rounds.ts:91` — `checkRounds()`

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `rounds.ts:42 MatchItem`

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- Code: none. (2 notes JSON file(s) — `NEW-CLIPS.json` / `HOW-TO-PLAY.json` / `cards/` — are read by people, not code; expected.)

**Copy-pasted blocks (10+ identical code lines):**

- None.

<!-- /AUTO:DEAD-CODE -->

- `src/playlab/games/rhyme-match/constants/rounds.ts:91` — `checkRounds` has no caller in the repo,
  so the data is never actually checked; run it from a shared check script or a test. Low.
- `src/playlab/games/rhyme-match/constants/rounds.ts:7-8` — the header points at
  `rhyme-or-not/constants/words`, which no longer exists; the list is
  `src/playlab/shared/art/rhyme/words.ts`. Low.
- `src/playlab/games/rhyme-match/components/MatchRound.tsx:26` — "one round: four targets"; rounds
  have five. Low.

### Duplication

- `src/playlab/games/rhyme-match/constants/rounds.ts:42-91` — `MatchItem`, `answerOf` and most of
  `checkRounds` are the same as rhyme-rocket's `Trip`, `answerOf` and `checkRounds`
  (`src/playlab/games/rhyme-rocket/constants/rounds.ts:47-92`): a target and three options, one
  rhyming. A shared `TargetItem` type with `answerOf` / `checkTargets` in
  `src/playlab/shared/art/rhyme/` would serve both. Low.
- `src/playlab/games/rhyme-match/components/MatchRound.tsx:70-76` — local `alive` ref, repeated in
  every rhyme round (see rhyme-or-not's doc for the shared scaffolding note). Low.

### Oversized / mixed responsibilities

- `src/playlab/games/rhyme-match/styles/rhyme-match.css:9-18` — `.rym-world` styles the shared
  `src/playlab/shared/worlds/RymWorld.tsx`, which `src/playlab/shared/kits/sticker-studio/components/StkRounds.tsx:16`
  also renders; move it next to the world. Low.

### Security

None found (client-only; `best` validated by `createModuleStore`'s `merge`).

### Other issues noticed

- `src/playlab/games/rhyme-match/styles/rhyme-match.css:111-124` — `rym-hint` animates `outline`
  forever (GAME_DEV: animate only transform and opacity). Low.
