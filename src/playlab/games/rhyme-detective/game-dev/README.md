# Rhyme Detective — developer notes

> Folder: `src/playlab/games/rhyme-detective/` · Root: `RhymeDetectiveGame.tsx` (`export function RhymeDetectiveGame`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.
> Built on the NgShell kit — kit doc: [`../../../shared/kits/ng/game-dev/README.md`](../../../shared/kits/ng/game-dev/README.md).

## 1. What the child does

A search-and-tap rhyme game for three- to five-year-olds.

- Title screen (NgShell `single`): the name, one Play card with the miniature (the case file's cat
  and a hat under the magnifying glass), "Welcome to Rhyme Detective!" / "Rhyme Detective! Find the
  thing that rhymes." / "Tap Play to start.".
- A round is **one case** in a plain room (a lavender bedroom or a cream kitchen wall with a floor,
  `RdtWorld`). A case file pinned on the left shows the target picture; a little detective stands
  by it; six or seven picture cards sit in a tidy grid (two rows wide, rows of three upright).
- The case is read: "Find something that rhymes with … cat!", then the magnifying glass glides over
  each card as it is named, then "cat" once more. A tap during the naming already counts (it stops
  the naming).
- Tap the rhyme: the glass zooms over it, a gold "found" seal stamps on, "cat … hat … Yes! They
  rhyme!", the case file's mark lights. Rounds 5-6 hide **two** rhymes ("Find two things that
  rhyme with …"; after the first, "Find one more!").
- Tap anything else: its word is said, the card and the detective wiggle ("hmm"), "Try again!", the
  card stays crossed out, and the (next) rhyme glows. Each wrong card costs one miss; a crossed-out
  card cannot be missed again.
- Tapping the case file (during the search) says the target word again.
- Left alone: a silent hand taps the next rhyme (at once on round 1, even during the naming; later
  after 10 s without a touch).
- A break card after round 3 (`breakEvery = 3`); the star card after round 6 (0 misses → 3 stars,
  1–3 → 2, more → 1).

Data: **6 rounds** (cases), rooms taking turns bedroom / kitchen, 6 things in rounds 1-4 and 7 in
rounds 5-6, one answer in rounds 1-4 and two in rounds 5-6 (8 answers in all).

## 2. How it is wired into the portal

| Where                                                    | What                                                                                                                                                 |
| -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/constants/games.ts`                                 | `id: "rhyme-detective"`, title "Rhyme Detective", `category: "literacy"`, glyph 🔍, shown (line 523)                                                 |
| `src/constants/gameLessons.ts`                           | not split                                                                                                                                            |
| `src/constants/shelfTitles.ts`                           | "Rhyme Time" (literacy) section, line 78                                                                                                             |
| `src/features/super-admin/library/GamePlayer.tsx`        | `"rhyme-detective"` → `@games/rhyme-detective/RhymeDetectiveGame` → `RhymeDetectiveGame` (lines 134-135)                                             |
| `src/playlab/shared/constants/howToPlay.ts`              | line 595: "Listen to the word on the case file." / "Tap the thing in the room that rhymes."; in `GATED_GAMES` (line 955); not in `LESSON_HOME_GAMES` |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx` | `"rhyme-detective": RhymeDetectiveIcon` (import line 42, map line 211)                                                                               |
| `src/playlab/playlab.css`                                | `@import "./games/rhyme-detective/styles/rhyme-detective.css";` (line 68)                                                                            |
| `public/games/…`                                         | none of its own; Fluent pictures and animal photos via `RhymePic`                                                                                    |
| `public/audio/…`                                         | `public/audio/rhyme-detective/` (welcome, done, mode-find, find, find-two, more), word clips, `ryn-yes`, `instr-try-again`, cheers                   |

## 3. File map

- `RhymeDetectiveGame.tsx` — root: `createModuleStore("rhyme-detective-progress", MODULE_IDS, DETECTIVE_ROUNDS)` and one `NgShell` (world `<RdtWorld scene="bedroom" floor />`).
- `constants/rounds.ts` — `ModuleId`, `MODULES`, `VOICE`, `FIND`, `FIND_TWO`, `MORE`, `DETECTIVE_ROUNDS`, `Scene`, `gridSpot`, `Case`, `ROUNDS`, `checkRounds`.
- `components/FindRound.tsx` (364 lines) — one case: the reading and tour, taps, the hand, `Lens`, `Seal`.
- `components/RdtWorld.tsx` — the room's wall (and floor) for a `Scene`. Game-local (not in `shared/worlds`).
- `components/Detective.tsx` — the detective drawing (SVG).
- `components/RdtMini.tsx` — `ModuleMini`.
- `components/RhymeDetectiveIcon.tsx` — the Library card picture.
- `styles/rhyme-detective.css` (311 lines) — prefix `rdt-`.
- `HOW-TO-PLAY.json`, `NEW-CLIPS.json` — notes copies (the six `rdt-*` clips are recorded).

## 4. Architecture

### 4.1 Screen flow

NgShell's (kit doc 4.1): `home ──Play (gate)──> rounds 0-2 ──> break ──> rounds 3-5 ──> complete`
(`breakEvery = 3`, `roundCount = 6`). `useGameSession` in NgShell, buckets `"menu"` / `"play"`.
Rounds remount per round. Home, break and star cards always show the bedroom world (the root passes
`scene="bedroom"`); each round passes its own `scene`.

### 4.2 State

Store: `useRhymeDetectiveStore = createModuleStore("rhyme-detective-progress", ["find"], 6)`
(`RhymeDetectiveGame.tsx:18-22`). Kit fields and actions; persist key `rhyme-detective-progress`,
`partialize` → `{ best }`, `merge` keeps `best.find` as a whole number 1–3.

Local state in `FindRound`:

- `phase: "intro" | "tour" | "play" | "busy" | "done"` — reading the case / naming things / searching
  / a find being said / all found.
- `lens: { at, kind: "look" | "right" | "wrong" } | null` — where the magnifying glass is.
- `found: Word[]`, `missed: Word[]` (crossed out), `wrong: boolean` (a miss since the last find),
  `line` (the guide bar text).
- Refs: `cut` (a tap cut the tour short), `alive`, `stageRef`, `caseRef`, `detRef`, `thingRefs`.
- Derived: `next` (first answer not found) and `nextAt` (its index) for the hand and the glow.

### 4.3 Data model

`constants/rounds.ts`:

- `Case { scene: "bedroom" | "kitchen"; target: Word; answers: readonly Word[]; things: readonly Word[] }`
  (line 75); `things[i]` stands in grid spot `i`.
- `ROUNDS` (line 85): 6 cases (cat/hat, moon/spoon, frog/dog, snake/cake, car/star+jar, hen/pen+ten).
- `gridSpot(i, n, tall)` (line 57) — the centre of card `i` of `n` as fractions of the room box:
  wide = two rows right of the case file (3+3 or 4+3), upright = rows of three under it.
- `FIND = "rdt-find"`, `FIND_TWO = "rdt-find-two"`, `MORE = "rdt-more"`, `DETECTIVE_ROUNDS = 6`,
  `MAX_THINGS = 7` (private).
- `checkRounds()` (line 127) — `checkWords()`, 6 rounds, 6–7 distinct things, the target not in
  the room, one answer in rounds 1-4 and two in 5-6, every answer in the room and rhyming, nothing
  else rhyming with the target or with each other, rooms taking turns, answers in at least four
  different spots. No code calls it: run it by hand after editing `ROUNDS` and expect `[]`.

### 4.4 Component tree

```
RhymeDetectiveGame
└─ div.apa-game > NgShell (title "Rhyme Detective", guided, single, roundCount 6, breakEvery 3,
                           voice, store, modules, rounds { find: FindRound }, Mini,
                           world <RdtWorld scene="bedroom" floor/>)
   └─ FindRound (round, title, onDone, onMiss, onHome, onExitPortal)
      └─ NgStage (playClass "rdt-play", world <RdtWorld scene floor/>, overlay = cheers + TeachingHand)
         └─ div.rdt-room.rdt-room--{scene}[data-phase]
            ├─ div.rdt-spot ×6|7 (style --x --y --px --py from gridSpot)
            │  ├─ button.rdt-thing[.is-found|.is-hint|.is-wrong] > RhymePic
            │  ├─ (lens here) Lens (word, kind; framer layoutId "rdt-lens")
            │  └─ (found) Seal
            ├─ motion.button.rdt-case (tap = target word) > RhymePic + one mark per answer
            └─ div.rdt-detective > Detective
```

### 4.5 Shared code used

- NgShell kit: `NgShell`, `createModuleStore`, `RoundProps`, `NgStage`, `useRoundCelebration`
  (`cheerSeed = round + 3`), `roundChecker`, `distinct`; `.apa-game` hides the teacher.
- Rhyme art: `RhymePic`, `clipFor`, `rhymes`, `checkWords`, `SAY_YES`.
- Hooks: `useIdleHand`, `useQuietHand` from `src/playlab/shared/hooks/useQuietHandPair.ts` (one
  target, always silent), `useScheduler`; `TeachingHand`; `wait`.
- Voice `sayAfter`, `playSequenceChecked`, `playClip`, `stopVoice`, `clipText`; SFX incorrect, star pop.
- The "hmm" wiggle uses the Web Animations API (`el.animate`, `transform` only).

## 5. Round lifecycle

`FindRound.tsx`:

1. **Reading and tour** (effect, lines 92-130), 250 ms (round 1) or 200 ms: bar = case line;
   `sayAfter(FIND | FIND_TWO)` → phase `"tour"`, `sayAfter(target)` → `wait(250)` → for each thing:
   lens `"look"` over it, bar = its word, `sayAfter(word)`, `wait(160)` → lens off, `sayAfter(target)`
   → phase `"play"`. Every step stops if `cut` is set.
2. **Hand**: `idle = useIdleHand((phase === "play" || (round 0 && phase === "tour")) && !solved,
"${found.length}-${wrong}")`; the silent hand taps `thingRefs[nextAt]`.
3. **Tap** — `tap(i)` (lines 145-212), only in `"tour"` or `"play"`, not after solving, not on a
   crossed-out thing:
   - During the tour: `cut = true`, `stopVoice()`, lens off, phase `"play"`, and the tap counts.
   - Already found: say its word.
   - Wrong: incorrect sound, lens `"wrong"`, `hmm` the card and the detective, `wrong = true`,
     add to `missed`, bar "Try again!", `onMiss()`, `playSequenceChecked([word, TRY], 150)`; the
     wrong lens clears after 1100 ms.
   - Right: add to `found`, phase `"busy"`, lens `"right"`, `playStarPop`, `burst(card)`,
     `playSequenceChecked([target, word, SAY_YES], 200)`; then all found → phase `"done"`,
     `finish(case file)`; else phase `"play"`, bar and `sayAfter(MORE)`.
4. **Case file tap** — `hearCase` (lines 215-217): says the target in phase `"play"`.
5. `finish` → cheer → `onDone` → NgShell `advance()` → break card (after round 3) or star card
   (records `best.find`).

## 6. Lessons (split games only)

Not applicable — not split.

## 7. Audio

- `rdt-welcome` "Welcome to Rhyme Detective!", `rdt-done` "Case closed! You found every rhyme!",
  `rdt-mode-find` "Rhyme Detective! Find the thing that rhymes.", `rdt-find` "Find something that
  rhymes with", `rdt-find-two` "Find two things that rhyme with", `rdt-more` "Find one more!" —
  `public/audio/rhyme-detective/`, all in the manifest.
- Borrowed: `ryn-yes`, `instr-try-again`, `instr-tap-play`, round cheers. The hand never speaks.
- Word clips via `clipFor`. Bar text set explicitly in `line` (`clipText`).
- SFX: incorrect, star pop; the kit's correct sound with the cheer.
- Unrecorded clips: none.

## 8. Styling and layout

- `styles/rhyme-detective.css`, prefix `rdt-` (unique). `.rdt-case-photo .ryn-pic-img` adjusts the
  shared picture inside the case file.
- The room is a fixed-shape box: `.rdt-play` computes `--rdt-mainh` (height under the guide bar),
  `--rdt-w = min(94cqw, mainh × 16/9)` and `--rdt-obj = 14%` of the width; `.rdt-room` is
  `aspect-ratio: 16 / 9`. Each `.rdt-spot` is placed at `--x`/`--y` (wide) from `gridSpot`.
- Upright (`@container ng (orientation: portrait)`): the room becomes `9 / 14`, cards are 24% of
  the width and use `--px`/`--py`; the detective is hidden; the case file is 30% wide.
  `@container ng (max-height: 520px)` only narrows the case file.
- Layers: detective 3, case file 4, seal 5, lens 6.
- `.rdt-thing.is-hint::before` loops `rdt-hint` (box-shadow); `.is-wrong` fades the card.

## 9. How to extend

- **Change a case**: edit `ROUNDS` in `constants/rounds.ts`. Six or seven things (the grid lays out
  up to `MAX_THINGS = 7`), the answers among them, nothing else rhyming with the target or with each
  other, rooms alternating. Then run `checkRounds()` by hand (nothing calls it today) and expect `[]`.
- **A third room**: add it to `Scene`, draw it in `RdtWorld`, add `.rdt-world--{scene}` /
  `.rdt-room--{scene}` rules, and change the "rooms take turns" rule in `checkRounds`.
- **More things**: raise `MAX_THINGS` and check `gridSpot` still fits (wide rows are spaced 0.19 apart
  from x = 0.6; upright rows of three 0.3 apart).
- **Two answers earlier**: `checkRounds` fixes the count by index (`i >= 4 ? 2 : 1`).
- **Timings**: the 250/200 ms start, the 250 ms and 160 ms tour gaps, the 1100 ms wrong lens.
- **Keep in sync**: `ROUNDS` ↔ `checkRounds` ↔ `words.ts` ↔ manifest ↔ `howToPlay.ts` ↔
  `RdtMini` / `RhymeDetectiveIcon`.

## 10. Gotchas

- A tap during the tour is a real move: it sets `cut`, stops the voice and counts. A new step in
  the tour chain must check `cut` and `live` or it will keep naming after the child has answered.
- The hand is silent in every round (it uses the one-point `useQuietHand` from
  `useQuietHandPair.ts`), unlike the other rhyme games.
- Two different hooks are both exported as `useQuietHand` (`shared/hooks/useQuietHand.ts`, two
  points and a `voiced` flag; `shared/hooks/useQuietHandPair.ts`, one point, silent). Check the
  import path.
- Despite the comments, there is no furniture: the room is a plain wall and floor with a grid of cards.

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- `src/playlab/games/rhyme-detective/constants/rounds.ts:127` — `checkRounds()`

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `rounds.ts:75 Case`

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- Code: none. (2 notes JSON file(s) — `NEW-CLIPS.json` / `HOW-TO-PLAY.json` / `cards/` — are read by people, not code; expected.)

**Copy-pasted blocks (10+ identical code lines):**

- None.

<!-- /AUTO:DEAD-CODE -->

- `src/playlab/games/rhyme-detective/constants/rounds.ts:127` — `checkRounds` has no caller in the
  repo, so the data is never actually checked; run it from a shared check script or a test. Low.
- `src/playlab/games/rhyme-detective/components/RdtWorld.tsx:14` — `floor` defaults to `false`, but
  both callers pass `floor` (`RhymeDetectiveGame.tsx:51`, `FindRound.tsx:236`), so the no-floor
  branch never renders. Drop the prop and always draw the floor. Low.
- `src/playlab/games/rhyme-detective/RhymeDetectiveGame.tsx:29-31`,
  `src/playlab/games/rhyme-detective/constants/rounds.ts:2-5` and
  `src/playlab/games/rhyme-detective/styles/rhyme-detective.css:4-5` — comments describe shelves, a
  bed and a table; the room is a grid of cards with no furniture (`rounds.ts:51-56`,
  `RdtWorld.tsx:6-11`). Update them. Low.

### Duplication

- `src/playlab/games/rhyme-detective/components/FindRound.tsx:75-81` — local `alive` ref repeated in
  every rhyme round (see rhyme-or-not's doc). Low.
- `src/playlab/games/rhyme-detective/components/FindRound.tsx:19` — imports `useQuietHand` from
  `src/playlab/shared/hooks/useQuietHandPair.ts`, a third variant of `useHandAt`
  (`useHandAt.ts`, `useQuietHand.ts`, `useQuietHandPair.ts`, plus `useHandPath.ts` used by rhyme-train),
  with the same exported name as `useQuietHand.ts`. One `useHandAt(idle, stage, from, to?, { speak })`
  would cover all four. Low.

### Oversized / mixed responsibilities

- `src/playlab/games/rhyme-detective/components/FindRound.tsx:40-314` — a 275-line component holding
  the reading/tour promise chain, the tap rules and the room markup. The tour (lines 92-130) would
  move into a `useCaseTour` hook. Low.

### Security

None found (client-only; `best` validated by `createModuleStore`'s `merge`).

### Other issues noticed

- `src/playlab/games/rhyme-detective/components/FindRound.tsx:255-261` — `gridSpot` is called four
  times per card on every render; compute the spots once per round with `useMemo`. Low.
- `src/playlab/games/rhyme-detective/styles/rhyme-detective.css:86-101` — `rdt-hint` animates
  `box-shadow` forever (GAME_DEV: animate only transform and opacity). Low.
