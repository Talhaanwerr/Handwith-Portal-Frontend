# Feed Me (series kit) — developer notes

> Folder: `src/playlab/shared/kits/feed-me/` · Root: `series.tsx` (`FeedMeFarmGame`, `FeedMeJungleGame`, `FeedMeWildGame` = `makeFeedMe(key)`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.

Built on the toddler base kit: see `../tot-kit/game-dev/README.md` for the shell, the store,
`useTapOne` and the round lifecycle. This doc covers only what Feed Me adds.

## 1. What the child does

A hungry animal stands big in the middle of a scene and says its name. Three foods sit on white
cards below it, and the voice asks "What does it eat?". The child taps the food that the
animal eats:

- **Right tap.** The food's name is said, then "Yum yum!". The animal bounces and a heart pops
  beside it.
- **Wrong tap.** The card wiggles, "Try again" plays, and from the first miss the right food
  pulses.
- **The animal.** Tapping the animal says its name again.

Each run has 6 pages (`ROUNDS = ORDER.length`, `constants/rounds.ts:86`). `ORDER = [0, 1, 2, 3, 2, 0]`
feeds all four animals, then the third and the first again. The run ends on the star card.

Lessons (`LESSONS`, `rounds.ts:33`), one Library card each:

| Card id          | Title                   | Scene                    | Meals (animal / food)                                      |
| ---------------- | ----------------------- | ------------------------ | ---------------------------------------------------------- |
| `feed-me-farm`   | Feed Me: Farm Friends   | `barn`, accent `#F0A223` | cat / milk-bowl, hen / cob, pup / meat, mouse / cheese     |
| `feed-me-jungle` | Feed Me: Jungle Friends | `park`, accent `#4CAF6A` | monkey / banana, panda / leaf, elephant / nut, bear / fish |
| `feed-me-wild`   | Feed Me: Wild Friends   | `park`, accent `#3A8EDB` | frog / bug, rabbit / apple, penguin / fish, giraffe / leaf |

## 2. How it is wired into the portal

| Where                                                    | What                                                                                                                       |
| -------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `src/constants/games.ts`                                 | `feed-me-farm` (883), `feed-me-jungle` (892), `feed-me-wild` (901); `category: "cognitive"`, shown                         |
| `src/constants/gameLessons.ts`                           | not split                                                                                                                  |
| `src/constants/shelfTitles.ts`                           | none; section `GAME_SERIES` "Feed Me" (category `world`) in `src/features/super-admin/library/ContentLibraryAdmin.tsx:640` |
| `src/features/super-admin/library/GamePlayer.tsx`        | lines 252, 257, 262 → `FeedMe{Farm,Jungle,Wild}Game` from `@shared/kits/feed-me/series`                                    |
| `src/playlab/shared/constants/howToPlay.ts`              | lines 837–839: "Look at the animal." / "Tap the food it eats."; in `GATED_GAMES` (987–989), not in `LESSON_HOME_GAMES`     |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx` | import line 93; map 251–253 → `FeedMe{Farm,Jungle,Wild}Icon` (first animal big, its food small)                            |
| `src/playlab/playlab.css`                                | none of its own; it uses `tot-kit/styles/tot.css` (line 79)                                                                |
| `public/games/fluent3d/`                                 | all pictures, including `heart` for the pop                                                                                |
| `public/audio/`                                          | planned `public/audio/feed-me/` (paths in `NEW-CLIPS.json`); the folder does not exist yet                                 |

## 3. File map

- `series.tsx` (18 lines): the three card exports.
- `constants/rounds.ts` (137 lines):
  - Lesson data: `ModuleId`, `MODULE_IDS`, `VOICE`, `Meal`, `Lesson`, `LESSONS`, `MODULES`.
  - Page order: `ORDER`, `ROUNDS`.
  - Clip ids: `ASK`, `YUM`, `TRY`.
  - Helpers: `sayOf`, `pageOf`, `checkRounds`.
- `components/FeedMe.tsx` (125 lines): `FeedPage`, `makeFeedMe(id)`, `FeedMeIcon`.
- `NEW-CLIPS.json`: the 7 lines still to record.
- `cards/feed-me-{farm,jungle,wild}.how-to-play.json`: How to Play notes for each card.

## 4. Architecture

### 4.1 Screen flow

This is the tot-kit / `NgShell` flow: `home → play (6 × FeedPage) → complete`. Each page is a
fresh `FeedPage`, keyed by round.

### 4.2 State

- **Store.** `createModuleStore("feed-me-<id>-progress", [id], 6)`. The tot-kit doc describes the
  store fields, `persist`, and the validating `merge`.
- **Page state.** `FeedPage` holds only what `useTapOne` gives it (`found`, `wiggle`, `refs`,
  `hand`, `hint`) and the `p` object from `usePlayPage`.

### 4.3 Data model

- **Types.** `Meal = readonly [animal, food]`. `Lesson` is
  `{ title, tag, accent, edge, scene: "barn" | "park", meals: [Meal × 4] }`.
- **`pageOf(l, round)`** (`rounds.ts:97–108`) works out each page:
  - `r = round % ROUNDS` and `a = ORDER[r]`.
  - `step = r < 4 ? 1 : 2`.
  - The two wrong foods are `meals[(a+step) % 4][1]` and `meals[(a+step+1) % 4][1]`.
  - `answer = r % 3`. The right food is spliced in at that seat, so the answer seat moves
    0, 1, 2, 0, 1, 2.
- **`checkRounds(has)`** (`rounds.ts:111`) checks:
  - every line exists;
  - no animal and no food appears twice in a lesson;
  - every thing has a picture (`artSrc`) and a spoken word (`sayOf`);
  - every page has 3 distinct foods, with the right one at `answer`;
  - the answer moves from page to page.

  **It has no caller in the repo**, so the check must be run by hand today.

### 4.4 Component tree

```
FeedMe<Key>Game = makeFeedMe(key) → makeLessonGame(...) → NgShell
  Round = (props) => <FeedPage {...props} lesson={LESSONS[key]} />
    Frame page="feed" (cls "tot-play fdm-play", world <LessonWorld scene>)
      motion.button.tot-big.fdm-animal (.is-happy when found) > TotPic(animal) + span.tot-pop > TotPic("heart")
      .tot-row > motion.button.tot-slot × 3 > span.owd-wiggle (key = wiggle) > span.tot-card (.is-found / .is-pulse) > TotPic(food)
```

### 4.5 Shared code used

- tot-kit: `makeLessonGame`, `useTapOne`, `TotPic`, `TotIcon`.
- `ng`: `usePlayPage`, `RoundProps`.
- our-world: `Frame`, `castOf`, `ENTER`.
- word-lesson: `LessonWorld`.
- `shared/audio/wordClips`: `wordClip`, through `sayOf`.
- `shared/audio/voice`: `playClip`, `playSequence`, `clipText`.

## 5. Round lifecycle

1. **Page opens.** `castOf([animal, rightFood])` is the cheer rain. The intro is
   `[sayOf(animal), ASK]`: the animal's name, then "What does it eat?". It plays after 400 ms
   unless the child has already tapped.
2. **Hand.** The teaching hand taps on the right food (`useTapOne` → `usePageHand`).
3. **Right tap.**
   - `playStarPop()` (kit);
   - `playSequence([sayOf(food), YUM], 150)`;
   - `burst(el)` and `finish(el)`.
   - Then the animal gets `is-happy`, the heart `tot-pop` appears, and the food card gets `is-found`.
4. **Wrong tap.** The card wiggles, `p.miss()` plays the incorrect sound and counts the miss,
   and `playClip(TRY)` plays. From the first miss the right card gets `is-pulse`.
5. **Celebration and advance.** These follow `useRoundCelebration` (see the tot-kit doc). After
   page 6 the star card shows and `best` is saved.

## 6. Lessons (split games only)

Not applicable. Each card is one lesson; not in `gameLessons.ts`.

## 7. Audio

These lines are in `NEW-CLIPS.json` and in `manifest.json` with `speakUntilRecorded`. No MP3
exists yet, so browser speech reads them:

| Clip id           | Text                           |
| ----------------- | ------------------------------ |
| `fdm-welcome`     | Feed Me!                       |
| `fdm-done`        | Everyone is full! Thank you!   |
| `fdm-mode-farm`   | The farm friends are hungry!   |
| `fdm-mode-jungle` | The jungle friends are hungry! |
| `fdm-mode-wild`   | These friends are hungry!      |
| `fdm-ask`         | What does it eat?              |
| `fdm-yum`         | Yum yum!                       |

Shared clips: `instr-try-again`, plus `instr-watch-carefully` (played by the hand).

Object names come from `sayOf(thing) = wordClip(thing) ?? ""` (`rounds.ts:94`). For this kit,
several names map to clips that `GAME_DEV.md:260` warns about (not checked by ear):

- **Candy ABC treats** (`public/audio/treats/word-*`, "mis-cut"): monkey, panda, leaf,
  elephant, bear, giraffe.
- **Alphabet `public/audio/words/` files** ("start with a letter sound"): `word-f` for fish,
  `word-r` for rabbit, `word-cob`, `word-pup`, `word-bug`.
- **Blend words:** meat (`blend-word-level5-meat`), cheese (`blend-word-level4-cheese`).
- **Fish has a `name-*` clip on disk:** `public/audio/names/fish.mp3` (`name-fish`) exists, but
  `WORD_CLIPS` still returns `word-f`.

SFX: `playStarPop`, plus the correct and incorrect sounds from the `ng` kit.

## 8. Styling and layout

- **CSS file.** There is no CSS file of its own. The page uses the shared `tot-` classes in
  `tot-kit/styles/tot.css`:
  - `.tot-big` for the animal (`--tot-big: min(40cqh, 30cqw)`);
  - `.tot-row` / `.tot-slot` / `.tot-card` for the foods (`--tot-card: min(30cqh, 21cqw)`);
  - `.tot-pop` for the heart.
- **`fdm-` classes.** `fdm-game`, `fdm-play` and `fdm-animal` are set, but no CSS rule uses
  them.
- **Screen sizes.** Portrait and short screens are handled in the shared container queries of
  `tot.css`.

## 9. How to extend

- **Add a lesson (card).**
  1. Add the key to `ModuleId` / `MODULE_IDS`.
  2. Add a `LESSONS` entry with exactly 4 meals. Use distinct animals and distinct foods. Each
     must have a picture (`artSrc`: a photo, a painted picture or Fluent 3D) and a `wordClip`;
     prefer a recorded `name-*` clip. A picture that is not called by its own id goes in
     `CALLED` (`rounds.ts`): the cat's food is `milk-bowl` (the bowl's photo,
     `public/games/photos/milk-bowl.webp`) and `nameOf` / `sayOf` call it "milk". Other games
     keep the glass (`milk`).
  3. Add `fdm-mode-<key>` to `NEW-CLIPS.json` and `manifest.json`.
  4. Add two lines to `series.tsx`, and wire the card as the tot-kit doc (section 9) explains.
     That includes the `GAME_SERIES` "Feed Me" ids and `cards/<id>.how-to-play.json`.
- **Change the page order or count.** Edit `ORDER`; `ROUNDS` follows. If you add pages beyond
  6, recheck the `step` rule in `pageOf` so that the two wrong foods stay distinct.
- **Add a line.** Add a const to `rounds.ts`, then add the clip to `manifest.json`
  (`speakUntilRecorded: true`) and `NEW-CLIPS.json`.
- **After any data change,** run `checkRounds()` by hand. Nothing calls it today.

## 10. Gotchas

- **Missing name clip.** If a thing has no `wordClip`, `sayOf` returns `""`. `playSequence`
  then gets an empty id, and the child hears nothing for that name. `checkRounds` catches this,
  but only if someone runs it.
- **Wrong foods are always other animals' foods.** A lesson whose animals share a food (two
  animals eating fish) would make two right answers. The `distinct(foods)` check prevents this
  inside one lesson.
- **`fish` and `leaf` appear in two lessons.** That is fine, because each lesson is its own card
  and its own store.

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- `src/playlab/shared/kits/feed-me/constants/rounds.ts:111` — `checkRounds()`

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `rounds.ts:17 MODULE_IDS`, `rounds.ts:22 Meal`

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- Code: none. (4 notes JSON file(s) — `NEW-CLIPS.json` / `HOW-TO-PLAY.json` / `cards/` — are read by people, not code; expected.)

**Copy-pasted blocks (10+ identical code lines):**

- None.

<!-- /AUTO:DEAD-CODE -->

- `series.tsx:3–4` imports from the same module twice. Merge the two imports.
- `components/FeedMe.tsx:48, 55, 117`: the classes `fdm-play`, `fdm-animal` and `fdm-game` have
  no CSS rule anywhere. Harmless hooks; keep or drop.

### Duplication

- `makeFeedMe` / `FeedMeIcon` (`FeedMe.tsx:104–125`) and the choice row (`FeedMe.tsx:69–98`)
  are near-copies of the Goes Together and Big and Small ones. `constants/rounds.ts:17–94` repeats
  the series boilerplate and `sayOf`. The tot-kit doc, section 11, has the suggested shared helper.
- `checkRounds` (`constants/rounds.ts:111`) has no caller in the repo, so the data is never
  actually checked. Run it from a shared check script or a test.

### Oversized / mixed responsibilities

None found.

### Security

None found. The game runs only in the browser. Persisted progress is validated by `createModuleStore`'s `merge`.

### Other issues noticed

- **Name clips** (`constants/rounds.ts:94`, through `wordClip`). Animal and food names use the
  `treats/word-*` and alphabet `words/` recordings that `GAME_DEV.md:260` says not to use for
  object words. `fish` has a recorded `name-fish` that is ignored. Not verified by ear.
  - Suggested fix: record `name-*` clips for these words and map them in `WORD_CLIPS`. Or give
    `sayOf` a `name-<thing>` first lookup.
