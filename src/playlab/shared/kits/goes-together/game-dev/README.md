# Goes Together (series kit) — developer notes

> Folder: `src/playlab/shared/kits/goes-together/` · Root: `series.tsx` (`GoesTogetherWeatherGame`, `GoesTogetherHomesGame`, `GoesTogetherThingsGame` = `makeGoesTogether(key)`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.

Built on the toddler base kit. See `../tot-kit/game-dev/README.md` for the shell, the store,
`useTapOne` and the round lifecycle. This doc covers only what Goes Together adds.

## 1. What the child does

At the top of the screen is a sum: one picture, a "+", and an empty place with a "?". The voice
names the picture and asks "What goes with it?". Three pictures sit below.

- **Right tap.** The chosen card leaves the row (`is-away`) and appears in the empty place.
  Both are named ("rain … umbrella"), and the shown picture pulses.
- **Wrong tap.** The card wiggles and "Try again" plays. From the first miss, the right card
  pulses.

Each run has 6 pages (`ROUNDS = ORDER.length`, `constants/rounds.ts:92`). `ORDER` (lines 84–91)
uses the four pairs in turn, then asks pairs 1 and 3 again the other way round. For example,
after "rain → ?" (answer umbrella), a back page shows "cap → ?" (answer sun). The run ends on
the star card.

Lessons (`LESSONS`, `rounds.ts:32`):

| Card id                 | Title                    | Scene               | Pairs                                        |
| ----------------------- | ------------------------ | ------------------- | -------------------------------------------- |
| `goes-together-weather` | Goes Together: Weather   | `park`, `#3A8EDB`   | rain–umbrella, sun–cap, wind–kite, moon–bed  |
| `goes-together-homes`   | Goes Together: Homes     | `barn`, `#4CAF6A`   | hen–nest, fish–ocean, kid–house, monkey–tree |
| `goes-together-things`  | Goes Together: My Things | `living`, `#8A63D2` | key–door, spoon–soup, toes–shoe, ball–net    |

## 2. How it is wired into the portal

| Where                                                    | What                                                                                                                                |
| -------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `src/constants/games.ts`                                 | `goes-together-weather` (910), `-homes` (919), `-things` (928); `category: "cognitive"`, shown                                      |
| `src/constants/gameLessons.ts`                           | not split                                                                                                                           |
| `src/constants/shelfTitles.ts`                           | none; section `GAME_SERIES` "Goes Together" (category `thinking`) in `src/features/super-admin/library/ContentLibraryAdmin.tsx:645` |
| `src/features/super-admin/library/GamePlayer.tsx`        | lines 267, 272, 277 → `GoesTogether{Weather,Homes,Things}Game` from `@shared/kits/goes-together/series`                             |
| `src/playlab/shared/constants/howToPlay.ts`              | lines 840–842: "Look at the picture." / "Tap what goes with it."; in `GATED_GAMES` (990–992), not in `LESSON_HOME_GAMES`            |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx` | import ends line 98; map 254–256 → `GoesTogether*Icon` (first pair)                                                                 |
| `src/playlab/playlab.css`                                | none of its own; `tot-kit/styles/tot.css` (line 79), section "GOES TOGETHER"                                                        |
| `public/games/fluent3d/`                                 | all pictures                                                                                                                        |
| `public/audio/`                                          | planned `public/audio/goes-together/` (see `NEW-CLIPS.json`); the folder does not exist yet                                         |

## 3. File map

- `series.tsx` (18 lines): the three card exports.
- `constants/rounds.ts` (141 lines):
  - lesson data: `ModuleId`, `MODULE_IDS`, `VOICE`, `Pair`, `Lesson`, `LESSONS`, `MODULES`;
  - round setup: `ORDER`, `ROUNDS`, `ASK`, `TRY`;
  - helpers: `sayOf`, `pageOf`, `checkRounds`.
- `components/GoesTogether.tsx` (136 lines): `PairPage`, `makeGoesTogether(id)`, `GoesTogetherIcon`.
- `NEW-CLIPS.json`: the 6 lines still to record.
- `cards/goes-together-{weather,homes,things}.how-to-play.json`: How to Play notes for each card.

## 4. Architecture

### 4.1 Screen flow

The tot-kit / `NgShell` flow: `home → play (6 × PairPage) → complete`.

### 4.2 State

- Store: `createModuleStore("goes-together-<id>-progress", [id], 6)`. The tot-kit doc covers
  its fields, `persist` and `merge`.
- Page state: `PairPage` holds only `useTapOne` state plus the `p` from `usePlayPage`.

### 4.3 Data model

- **Types.**
  - `Pair = readonly [first, second]`.
  - `Lesson = { title, tag, accent, edge, scene: "park" | "barn" | "living", pairs: [Pair × 4] }`.
- **`pageOf(l, round)`** (`rounds.ts:101–112`):
  - `side = back ? 0 : 1`.
  - The two wrong choices are `pairs[(pair+1) % 4][side]` and `pairs[(pair+2) % 4][side]`.
  - `answer = (r + 1) % 3`, so the right seat moves 1, 2, 0, 1, 2, 0.
  - `shown = pairs[pair][1 - side]`.
  - On a back page the second item is shown and the first items are offered.
- **`checkRounds(has)`** (`rounds.ts:115`). The self-check:
  - every line exists;
  - every thing has a picture and a `wordClip`;
  - no thing is used twice;
  - each page has 3 distinct choices, with the partner at `answer`;
  - the answer moves.

  **It has no caller in the repo**, so the check must be run by hand today.

### 4.4 Component tree

```
GoesTogether<Key>Game = makeGoesTogether(key) → makeLessonGame(...) → NgShell
  Round → PairPage
    Frame page="pair" (cls "tot-play gtg-play", world <LessonWorld scene>)
      motion.div.gtg-sum
        button.tot-slot (.tot-pulse when found) > .tot-card > TotPic(shown)   — tap says its name
        span.gtg-plus "+"
        span.tot-slot > (found ? .tot-card.is-found > TotPic(partner) : span.gtg-gap "?")
      .tot-row > motion.button.tot-slot (.is-away on the found one) × 3 > span.owd-wiggle > .tot-card (.is-pulse)
```

### 4.5 Shared code used

- tot-kit: `makeLessonGame`, `useTapOne`, `TotPic`, `TotIcon`.
- `ng`: `usePlayPage`.
- our-world: `Frame`, `castOf`, `ENTER`.
- word-lesson: `LessonWorld`.
- `shared/audio/wordClips` (`wordClip` via `sayOf`) and `shared/audio/voice`.

## 5. Round lifecycle

1. The page opens. The cheer rain is `castOf([shown, partner])`. The intro
   `[sayOf(shown), ASK]` plays after 400 ms.
2. The teaching hand points at the partner.
3. On a right tap:
   - `playStarPop()`, then `playSequence([sayOf(shown), sayOf(partner)], 150)`;
   - `burst(el)` and `finish(el)`;
   - the partner appears in the gap, the slot it came from gets `is-away`, and the shown card
     gets `tot-pulse`.
4. On a wrong tap: the card wiggles, then `p.miss()` (the incorrect sound, and the miss counts),
   then `playClip(TRY)`. The right card pulses from the first miss.
5. The celebration and advance follow `useRoundCelebration` (see the tot-kit doc). After page 6
   the star card shows.

## 6. Lessons (split games only)

Not applicable.

## 7. Audio

These lines are in `NEW-CLIPS.json` and in `manifest.json` with `speakUntilRecorded`. None is
recorded, so browser speech reads them:

| Clip id            | Text                             |
| ------------------ | -------------------------------- |
| `gtg-welcome`      | Goes Together!                   |
| `gtg-done`         | You found all the pairs!         |
| `gtg-mode-weather` | What do we need in this weather? |
| `gtg-mode-homes`   | Who lives where?                 |
| `gtg-mode-things`  | Which things go together?        |
| `gtg-ask`          | What goes with it?               |

Shared lines: `instr-try-again`, and `instr-watch-carefully` (played by the hand).

Every word on these pages is spoken through `sayOf` → `wordClip` (`rounds.ts:98`). For this kit,
many words map to clips that `GAME_DEV.md:260` warns about. None of this was checked by ear.

- **Candy ABC treat words** (`treats/word-*`, "mis-cut"): rain, wind, ocean, monkey, tree, key, door.
- **Alphabet `words/` files** ("start with a letter sound"): `word-u` (umbrella), `word-k`
  (kite), `word-m` (moon), `word-f` (fish), and `word-cap`, `word-bed`, `word-kid`.
- **Recorded name clips that are not used:** `name-moon`, `name-fish` and `name-tree` are
  recorded in `public/audio/names/`, but `WORD_CLIPS` does not use them.

## 8. Styling and layout

These styles live in `tot-kit/styles/tot.css`, section "GOES TOGETHER" (from line 102):

- `.gtg-sum` is the top row.
- `.gtg-plus` is the "+".
- `.gtg-gap` is the dashed "?" place.

The prefix `gtg-` is unique. Cards use the shared `--tot-card` size. `gtg-play` and `gtg-game`
are set but have no CSS rules.

## 9. How to extend

- **Add a lesson:**
  1. Add the key to `ModuleId` and `MODULE_IDS`, and add a `LESSONS` entry with exactly 4 pairs.
     Each of the 8 things must be distinct, with a picture and a `wordClip`. Prefer `name-*`.
  2. Add `gtg-mode-<key>` to `NEW-CLIPS.json` and `manifest.json`.
  3. Add two lines to `series.tsx`.
  4. Wire the card as the tot-kit doc explains (section 9).
- **Change the page order:** edit `ORDER`. Keep at least one back page so the child also matches
  in reverse.
- **After any data change,** run `checkRounds()` by hand. Nothing calls it today.

## 10. Gotchas

- A pair must make sense in both directions, because the back pages ask "cap → ?" with sun among
  the choices.
- The wrong choices come from the other pairs on the same side. With only 4 pairs, every page
  shows 3 of the 4 items of that side. A lesson with an ambiguous pair (two things that both fit)
  would have two right answers, and nothing checks the meaning.

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- `src/playlab/shared/kits/goes-together/constants/rounds.ts:115` — `checkRounds()`

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `rounds.ts:17 MODULE_IDS`, `rounds.ts:21 Pair`

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- Code: none. (4 notes JSON file(s) — `NEW-CLIPS.json` / `HOW-TO-PLAY.json` / `cards/` — are read by people, not code; expected.)

**Copy-pasted blocks (10+ identical code lines):**

- None.

<!-- /AUTO:DEAD-CODE -->

- `series.tsx:3–4` imports from the same module twice. Merge them.

### Duplication

- `makeGoesTogether` and `GoesTogetherIcon` (`GoesTogether.tsx:113–136`) are copied in all five
  toddler kits.
- So is the choice row (`GoesTogether.tsx:82–107`).
- The series boilerplate and `sayOf` in `constants/rounds.ts:17–98` are also copied.
- The tot-kit doc, section 11, suggests a shared helper for all of these.
- `checkRounds` (`constants/rounds.ts:115`) has no caller in the repo, so the data is never
  actually checked. Run it from a shared check script or a test.

### Oversized / mixed responsibilities

None found.

### Security

None found.

### Other issues noticed

- `constants/rounds.ts:98` (`sayOf` → `wordClip`): many names use the treat and alphabet
  recordings that `GAME_DEV.md` says not to use for object words. `name-moon`, `name-fish` and
  `name-tree` exist but are not used. Not verified by ear. Point these words at `name-*` clips,
  or record new ones.
