# PlayLab code health (Dec 5, 2026)

This is the repo-wide summary of the audit made while the `game-dev/README.md` files were written
(Dec 4–5, 2026, branch `playlab-restructure`). Every game folder (72) and every kit folder (22) has its
own `game-dev/README.md`. Section 11 of each one lists that folder's findings with file and line.
This page groups the patterns and says what to fix first.

**How it was checked**

- Every game and kit folder was read by hand, and its findings went into section 11 of its doc.
- An import scan of all of `src` looked for exports nothing imports and files nothing imports. It
  knows the path aliases, dynamic `import()` and CSS `@import`.
- `tsc --noEmit --noUnusedLocals --noUnusedParameters`.
- A copy-paste finder looked for 10 or more identical code lines in two places.
- `npm audit` checked the dependencies.
- The worst bugs were read again by a second person. They are marked **checked** below.

**Not checked:** nothing was run in a browser and no game was played. A bug marked "from reading"
is likely but has not been reproduced. The audit changed no code.

---

## 1. Fix first

| #   | What                                                                                                                                                                          | Why                                                                                       | Size                                      |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- | ----------------------------------------- |
| 1   | Upgrade `next` from 16.3.0, but ask first because it changes `package.json` and the lockfile                                                                                  | `npm audit` lists critical advisories (§2)                                                | Small, then a full build and a smoke test |
| 2   | Library and homework player iframe: accept only absolute `https:` embed URLs and add a `sandbox` attribute                                                                    | Admin-typed URLs go straight into an unsandboxed iframe (§2)                              | Small                                     |
| 3   | Add one runner for the self-checks                                                                                                                                            | 65 data checks exist, and only one ever runs (§4.1)                                       | Small                                     |
| 4   | Bugs that lose stars or progress: blend-read Back, the letter-tracing and ocean-abc finales, repeat wrong drops in rhyme-train and silly-sandwich, and shape-match's "?" slot | A child loses earned progress                                                             | Each one is small                         |
| 5   | Content every child hears or sees: silent burj-lift prompts, the yo-yo photo 404, and wrongly cut word clips                                                                  | Affects every play of those rounds                                                        | Small (burj-lift needs a recording)       |
| 6   | Move shared styles out of single-game CSS files                                                                                                                               | Deleting or renaming one game breaks others, and three Library icons may be unstyled (§6) | Medium and mechanical                     |
| 7   | One drag-and-glide hook in place of seven copies                                                                                                                              | Fixes only ever land in one copy (§5)                                                     | Medium, and each game needs a replay      |

---

## 2. Security

**The games are safe.** They run only in the browser. They never use `eval`, never build HTML from
input, and never use `fetch`, `postMessage` or URL-driven content. 27 of the 28 persisted stores
check what they load from localStorage through `@shared/utils/persisted`.

| Severity                      | Finding                                                                                                                                                                                                                                                                                                                                           | Where                                                                                                                                                                                                                                                                                      | Fix                                                                                                                                                                                                                            |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **medium** (admin input only) | The library and homework players put the admin-set `embedUrl` straight into `<iframe src>`. There is no `sandbox` and no scheme check, and relative URLs pass. Any site can be framed with full rights: popups, top-level navigation after a tap, permission prompts. A relative URL frames our own pages, which then run in the child's session. | `src/app/(library)/library/game/[id]/play/page.tsx:176`, `src/app/(library)/library/lesson/[id]/play/page.tsx:217`, `src/app/(tenant)/therapy/my-homework/[id]/play/page.tsx:185`. The URL comes from `src/features/library/playable.ts` (`resolvePlayable`, `resolvePlayableFromLesson`). | In `playable.ts`, accept only absolute `https:` URLs (ideally from a list of embed hosts) and treat anything else as "no playable". Add a `sandbox` attribute that grants only what the embeds need, and test each embed type. |
| low                           | `settingsStore` persists `soundEnabled` and `volume` with no `merge` check, and nothing in the app lets anyone change them (`toggleSound` and `setVolume` have no caller). `sfx.ts:266-270` reads them, so a stale or hand-edited `soundEnabled: false` mutes every sound effect, and only clearing site data brings it back.                     | `shared/stores/settingsStore.ts`, `shared/audio/sfx.ts:266-270`                                                                                                                                                                                                                            | Add the validated `merge` the other stores use, or drop the store.                                                                                                                                                             |
| low                           | Brick SVG is drawn with `dangerouslySetInnerHTML`. The markup comes from static data, and `printMarkup` escapes `&` and `<` in tags, so it is safe today. It stops being safe if brick labels ever come from users.                                                                                                                               | `shared/kits/bricks/BrickArt.tsx:174,258,261`, `BrickBoard.tsx:706`                                                                                                                                                                                                                        | Keep the data static, or build React elements instead.                                                                                                                                                                         |
| info                          | `setSpeechFallback` is a debug switch with no caller.                                                                                                                                                                                                                                                                                             | `shared/audio/voice.ts:66`                                                                                                                                                                                                                                                                 | Delete it.                                                                                                                                                                                                                     |
| info                          | `TrailerAbout.tsx` opens links with `target="_blank"` and `rel="noopener noreferrer"`. The lesson page's `exitTo` is same-origin. `useGameSession` reads only `?step`.                                                                                                                                                                            | —                                                                                                                                                                                                                                                                                          | Nothing to fix.                                                                                                                                                                                                                |

**Dependencies (`npm audit`, Dec 4).**

- `next` 16.3.0 has critical advisories, including RCE in Image Optimization, RCE on Windows-hosted
  servers, and cache leaks.
- These are rated high: `sharp` 0.35.3, `zod` 4.4.3, `fast-uri` and `source-map-js`.

`npm audit fix` is available, but it changes package versions, so it waits for a go-ahead. After it
runs, the project needs a full `npx next build` and a smoke test of the portal.

---

## 3. Bugs found while reading

**Checked** means the code was read again to confirm the bug. "From reading" means one careful read
with no browser run.

### Losing stars or progress

| Game                        | Bug                                                                                                                                                                                           | Where                                                                                                                                                         |                              |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------- |
| rhyme-train, silly-sandwich | A wrong drop is never recorded, so dropping the same wrong piece again calls `onMiss()` again and stars keep falling. Rhyme Match, Rhyme Houses and Rhyme Rocket already keep a `wrong` list. | `rhyme-train/components/TrainRound.tsx:169-186`, `silly-sandwich/components/MakeRound.tsx:202-209`                                                            | **checked** (rhyme-train)    |
| shape-match                 | Tapping the empty "?" slot offers the right answer, so a tap solves the puzzle with no choice.                                                                                                | `shape-match/components/CombineBoard.tsx:218`                                                                                                                 | **checked**                  |
| blend-read                  | Finish a level, go Home, press browser Back, and play reopens on the last word. Solving it sets progress to 11, and the next load's `merge` resets the level and wipes its star.              | `blend-read/BlendReadGame.tsx:70`, `store/blendReadStore.ts:44-49,74`                                                                                         | from reading                 |
| letter-tracing, ocean-abc   | The "all 26 done" finale shows at the end of any run (start at X, and it shows after Z). Its Play Again resets that module's saved progress.                                                  | `letter-tracing/components/CompletionScreen.tsx:42-47`, `LetterTracingGame.tsx:211-214`; `ocean-abc/components/OceanComplete.tsx:25-29`, `OceanLevel.tsx:172` | from reading                 |
| try-it, peek-a-boo          | A wrong guess calls `onMiss()` and lowers the stars, but the series is guess-then-test and peek-a-boo is meant to be no-fail. This is a design choice to confirm, not a crash.                | `shared/kits/try-it/components/TriRounds.tsx:181`, `shared/kits/peek-a-boo/components/PeekABoo.tsx:80`                                                        | **checked** (try-it)         |
| letter-hunt                 | Next and the 5.8 s timer can both call `advance()` while the overlay fades, which could skip a letter.                                                                                        | `letter-hunt/components/HuntWin.tsx:88,213`                                                                                                                   | from reading, not reproduced |
| counting-numbers            | The break timer survives Back, so restarting within 2.3 s skips a level.                                                                                                                      | see its doc §11                                                                                                                                               | from reading                 |

### Navigation

| Game                                           | Bug                                                                                                       | Where                                                                                                                             |
| ---------------------------------------------- | --------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| ocean-abc                                      | `handlePop` does not restore `popMode`, so Back looks stuck.                                              | `ocean-abc/OceanAbcGame.tsx:65`                                                                                                   |
| jungle-spy, space-letters, letter-hunt         | `setCase` keeps the old `run`, so the other case's queue carries on.                                      | `jungle-spy/store/jungleStore.ts:75,83-90`, `space-letters/store/spaceStore.ts:68,77-88`, `letter-hunt/store/huntStore.ts:97-106` |
| show kit (phonics-show, sound-show, odd-sound) | Back to Games plays the click sound twice, because each game's `exitPortal` re-implements `useLeaveGame`. | `shared/kits/show/components/ShowScreens.tsx:55-58` and each game root                                                            |

### Sound and pictures

| Game                                                                | Bug                                                                                                                                                                                                                                                                                                   | Where                                                                                            |              |
| ------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ | ------------ |
| burj-lift                                                           | Five prompt clips (`bjl-drag-her`, `bjl-drag-him`, `bjl-up-her`, `bjl-up-his`, `bjl-bring-down`) have no manifest entry and no MP3, so every prompt is silent and the guide bar is empty.                                                                                                             | `burj-lift/constants/rounds.ts:112-116`                                                          | **checked**  |
| letter-tracing, space-letters, pirate-match                         | The Y word is `"yo-yo"`, so the code asks for `yo-yo.jpg`, but the file is `objects/yoyo.jpg`. Every Y round gets a 404. `space-letters.css:49-54` also requests a missing `/games/space-letters/space.jpg`.                                                                                          | `shared/art/spaceVocab.ts:28` (`objectPhotoPath`), `shared/kits/tracing/constants/phonics.ts:29` | **checked**  |
| toddler kits, plane-snacks, color-paint, finish-song, space-letters | Object words are spoken from the `treats/word-*`, alphabet `words/` and blend sets, which `GAME_DEV.md` marks as wrongly cut. In the toddler kits, 43 of 65 words are affected, and 8 of them (butterfly, duck, fish, flower, heart, moon, star, tree) have a recorded `name-*` clip that is ignored. | `wordClip` in each kit; `plane-snacks/constants/rounds.ts:125`                                   | from reading |
| drum-beats                                                          | `playSequence` cuts off the module line.                                                                                                                                                                                                                                                              | `drum-beats/components/BeatRound.tsx:71`                                                         | from reading |
| brick-plus-tower                                                    | The colour-switch cue cuts off the last count.                                                                                                                                                                                                                                                        | `BrickPlusTowerGame.tsx:71-76,92`                                                                | from reading |
| brick-count-sort                                                    | The "enough bricks" line is never said.                                                                                                                                                                                                                                                               | `NumberTower.tsx:61,71-72`                                                                       | from reading |
| feed-the-fish                                                       | A fixed 3600 ms advance cuts the voice off.                                                                                                                                                                                                                                                           | see its doc §11                                                                                  | from reading |
| number-train, silly-robot                                           | A wrong drop plays two sounds (the kit thud plus the game's own).                                                                                                                                                                                                                                     | see their docs §11                                                                               | from reading |
| number-groups, number-hunt                                          | The ask clip for target 1 is missing (only 2–5 exist), and nothing checks it.                                                                                                                                                                                                                         | see their docs §11                                                                               | from reading |
| many                                                                | `cheerFor(string)` uses only the first letter of the seed. It was built for letters, so the 20 calls that pass a module or question id always get the same cheer (blend-read is always `cheer-amazing`).                                                                                              | `shared/audio/cheers.ts:39`                                                                      | **checked**  |
| on-off                                                              | It preloads blend-read's SVGs, but the game shows Fluent PNGs: 10 wasted downloads, and the real pictures are never warmed.                                                                                                                                                                           | `on-off/OnOffGame.tsx:49`                                                                        | from reading |
| cvc-match                                                           | The bar says "The house is built!" while the clip says "The site is built!".                                                                                                                                                                                                                          | `cvc-match/components/CvcScreens.tsx:181`                                                        | from reading |

### Hand, rules and data

| Game                                  | Bug                                                                                           | Where                                                                 |
| ------------------------------------- | --------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| number-safari                         | A level without `missing` sends the hand to (0,0).                                            | see its doc §11                                                       |
| sort-it                               | There is no idle hand after board 1.                                                          | see its doc §11                                                       |
| plane-seats, plane-trip, plane-snacks | Wrong choices stay tappable, and each tap calls `onMiss` (against the `GAME_DEV.md` rule).    | `TicketRound:121`, `BagRound:95`, `SnackRound:107`, `WindowRound:126` |
| burj-lift, burj-towers                | The How to Play text is out of date (burj-towers says "tap" in a drag-only game).             | `howToPlay.ts:120-135`, `136-151`                                     |
| dino-dig                              | `CAST[nextIndex]` has no modulo, so more than 7 crossings would crash (latent).               | `dino-dig/components/StonesStart.tsx:39`                              |
| cvc-match                             | Module i has only 6 distinct words: board i-2 repeats lip and pin, and nothing checks for it. | `shared/art/cvc-match/words.ts:42-63`                                 |
| glow-studio                           | A list shorter than `ROUND_TOTAL` would crash, and there is no self-check to catch it.        | see its doc §11                                                       |

### Lag (against the `GAME_DEV.md` motion rules)

- `filter: drop-shadow` on moving drag ghosts: `burj-lift.css:538`, `burj-towers.css:208`,
  `letter-hunt.css:75`, and the six older letter games.
- Hint rings animate `outline`, `box-shadow` or `background-color` forever in all six rhyme games.
  Use a pseudo-element with transform and opacity instead.
- Whole boards re-render on every tap:
  - jungle-spy (12–44 bubbles, 2–3 times per tap)
  - letter-hunt (about 20 un-memoised spinning cards, `HuntLevel.tsx:648-722`)
- ocean-abc `BuildStage.tsx:147-155` calls `setState` on every pointer move.
- color-paint `usePaintEngine` makes a 512² canvas and calls `getImageData` every 10 moves.

---

## 4. Dead code

### 4.1 Self-checks that nothing runs

`GAME_DEV.md` asks every game to ship a data check (`checkRounds`, `checkMaze`, `checkQuestions`
and so on). **65 of these functions exist and nothing calls them**, so the round data is never
actually checked. The one exception is color-shape-friends, which runs its check in development only
and just logs to the console (`games/color-shape-friends/constants/rounds.ts:416-421`).

- **Hollow checks:**
  - Three word-kit `checkRounds` default `has` to `() => true`, so their clip checks pass vacuously.
  - The rainbow-words check (`rounds.ts:238-246`) is always true.
- **Folders with no check at all:**
  - counting-numbers, door-count, number-match, number-safari, sort-it
  - color-paint, dino-dig, pirate-match, shape-match, glow-studio
  - the tracing kit, letter-tracing, ocean-abc
  - word-quiz and blend-read, which have data but no check

**Do not delete these functions.** Add one dev-only runner instead: a test, or a script that
imports every `check*` and exits non-zero on a problem, run next to the commands in `GAME_DEV.md`.

### 4.2 Real leftovers (safe to delete after a last grep)

| What                                                                                                                                                | Where                                                           |
| --------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| `setSpeechFallback`                                                                                                                                 | `shared/audio/voice.ts:66`                                      |
| `GameMeta` interface                                                                                                                                | `shared/types/game.ts:2`                                        |
| `currentLetter`                                                                                                                                     | `shared/utils/progression.ts:85`                                |
| `Snowman`                                                                                                                                           | `shared/worlds/arctic/ArcticCamp.tsx:7`                         |
| `PirateFlag`                                                                                                                                        | `shared/worlds/pirate/PirateFlag.tsx:51`                        |
| `wearing`                                                                                                                                           | `games/animal-repair/components/AnimalParts.tsx:608`            |
| `Tank` type                                                                                                                                         | `games/feed-the-fish/components/fishTank.ts:92`                 |
| `ACTIVITIES`                                                                                                                                        | `games/food-sort/constants/activities.ts:697`                   |
| `Stroke` interface                                                                                                                                  | `games/glow-studio/components/neon.ts:7`                        |
| `NUMBER_SYMBOLS`                                                                                                                                    | `games/letter-tracing/constants/numberData.ts:168`              |
| `TOTAL_ACTIVITIES` (also `labelClip` and `.so-play--category`)                                                                                      | `games/sort-it/constants/activities.ts:267`                     |
| `scene` parameter (tsc)                                                                                                                             | `games/shape-match/constants/modules.ts:185`                    |
| BrickBoard props `tapRemoves`, `noTray`, `canRemove` (Take Away Tower was deleted)                                                                  | `shared/kits/bricks/BrickBoard.tsx`                             |
| word-lesson's six-page path, which no lesson reaches because all 5 have `sets`: `LessonPage`, `ShadowPage`, `SHADOW`, `LESSON_ROUNDS` and their CSS | `shared/kits/word-lesson/components/Pages.tsx:403-555, 912-933` |
| word-quiz art that never renders because `animalPhoto` wins: Cat, Dog, QuizPenguin, Hen, Rat (~150 lines)                                           | `games/word-quiz/components/QuizArt.tsx:41-219`                 |
| `.apa-*` rules (Apple Basket was removed)                                                                                                           | `shared/kits/ng/styles/sum-parts.css:12` onward                 |
| `FirstPlayHand` wrappers that only pass their children through                                                                                      | `NgShell.tsx:189`, feed-the-fish, the three show games          |
| `inLesson` branch (the prop is never passed) and `cheer` state with no effect                                                                       | `games/cvc-match/components/BoardScreen.tsx:47,91,199-211`      |
| `best` is persisted and never read                                                                                                                  | math-maze store                                                 |

**Unused files and assets:**

- the 26 MP3s in `public/audio/jungle/a-z.mp3`
- the clips `bjl-*` (4 unused), `magnet-soup`, 9 `mgc-*`, `tangram-done` and `shm-mode-long`
- `public/games/asset/bigsmall.webp`

**Exported but only used in their own file:** 365. The `export` keyword can go. This is low
priority, and each doc lists its own.

### 4.3 Stale comments

Many comments point to paths that moved (`rhyme-or-not/constants/words` is now
`shared/art/rhyme/words.ts`) or describe an older design (rhyme-detective's shelves; "four pairs"
where there are five). Each one is listed in its folder's doc §11.

---

## 5. Duplication

The largest identical copy is only 22 lines (37 clusters). Most of the duplication is the same idea
re-typed with small changes:

| Pattern                                                                                              | Copies                       | Where                                                                                                                                                                                                                                                                                                                             | Shared piece to make                                                                                                                         |
| ---------------------------------------------------------------------------------------------------- | ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Drag-and-glide hook (pick up, follow, glide home or into the target)                                 | ~7                           | ng `useMatchDrag`, `useTrainDrag`, `useSockDrag`, `usePartDrag`, `useCarDrag`, burj-towers `useFlights`, burj-lift `fly()`, shared `useFillDrag`                                                                                                                                                                                  | Generalise `useMatchDrag` (add tap-to-place, an optional number voice, and pass the dropped value to `onMiss`) and move it to `shared/hooks` |
| Hand-written drag in older letter games                                                              | 2 families                   | dino-dig, magnet-match, feed-the-shark / ocean-hunt, pirate-match, space-letters                                                                                                                                                                                                                                                  | Move them to `useDragDrop` (this also fixes their drop-shadow lag)                                                                           |
| Per-case alphabet-run store                                                                          | 6                            | jungle-spy, ocean-hunt, space-letters, pirate-match, ocean-abc, letter-hunt                                                                                                                                                                                                                                                       | `createAlphabetRunStore(key)` on `persisted`, which also fixes the `setCase` bug once                                                        |
| Hand / hint hooks                                                                                    | 4 hooks, 2 named `useHandAt` | `shared/hooks/useHandAt.ts`, `useHandBetween.ts:25`, `useQuietHandPair.ts`, `useHandPath.ts`, plus local hint clocks (3×) and painting rAF hands (~7×)                                                                                                                                                                            | One `useHandAt` with options                                                                                                                 |
| `useAlive` / alive ref                                                                               | ~10                          | shape-lesson `lessonKit.ts:111`, the plane rounds, magic-hat, finish-song, all six rhyme rounds                                                                                                                                                                                                                                   | Export `useAlive()` (or expose `aliveRef` from `useRoundCelebration`)                                                                        |
| `TRY = "instr-try-again"`                                                                            | 40+ files                    | —                                                                                                                                                                                                                                                                                                                                 | One exported constant                                                                                                                        |
| `starsFor` rules                                                                                     | ~6                           | `jigsaw.ts:326`, `tangram.ts:514`, ng `kit.ts:34`, find-the-mouse, sesame, on-off                                                                                                                                                                                                                                                 | One rule in shared                                                                                                                           |
| `centreIn`                                                                                           | 4+                           | the sorting games; the ng kit's version is used by 6 shared hooks                                                                                                                                                                                                                                                                 | Move it to `shared/utils`                                                                                                                    |
| `useSvgId`                                                                                           | 5                            | —                                                                                                                                                                                                                                                                                                                                 | One shared hook                                                                                                                              |
| Page `Frame` + `ENTER` spring                                                                        | 6 kits                       | the word-type kits                                                                                                                                                                                                                                                                                                                | One kit-level component                                                                                                                      |
| Single-lesson factory (`makeX`)                                                                      | 5 kits                       | —                                                                                                                                                                                                                                                                                                                                 | One factory                                                                                                                                  |
| Toddler-kit boilerplate (rounds, `make<Series>` / Icon factory, `sayOf`, choice row, local `need()`) | 5 kits                       | big-small, feed-me, goes-together, peek-a-boo, make-it                                                                                                                                                                                                                                                                            | Move it into `tot-kit`, and use the ng `roundChecker`                                                                                        |
| Painting "done" effect / reach helpers                                                               | ~9 / 2                       | the painting games, `vehicles.ts` and `shapes.ts`                                                                                                                                                                                                                                                                                 | Move them into `paint-studio`                                                                                                                |
| Show-game roots and round chrome                                                                     | 3                            | phonics-show, sound-show, odd-sound                                                                                                                                                                                                                                                                                               | Kit `ShowShell` and `ShowRoundFrame`                                                                                                         |
| Rhyme round scaffolding                                                                              | 6                            | the rhyme games; silly-sandwich copies rhyme-rocket's opening (`FlyRound.tsx:97-126`)                                                                                                                                                                                                                                             | `useRhymeRound` in `shared/art/rhyme/`                                                                                                       |
| Whole-game copies                                                                                    | —                            | number-safari ≈ counting-numbers; food-sort and sort-it share a copied screen machine and store; the magnet-match and feed-the-shark complete screens; fruit-puzzles re-implements `usePuzzleBoard`; on-off re-implements NgShell one-module mode; word-lesson `usePage` re-implements `usePlayPage` without its stop-voice guard | Case by case                                                                                                                                 |

All of these touch older games, so each needs a replay of every game that uses it.

---

## 6. Shared code styled by one game's CSS

These shared components have no stylesheet of their own. Their rules live in one game's CSS file.
Everything still works today because `playlab.css` loads every game's CSS. But **deleting or renaming
that game breaks the others**, and anything rendered outside PlayLab is unstyled.

| Shared piece                                            | Its styles live in                               | Also used by                                                               |
| ------------------------------------------------------- | ------------------------------------------------ | -------------------------------------------------------------------------- |
| `Picture` (`.br-pic-*`, 78 importers), `ClassroomScene` | `blend-read.css:29-36, 494-546`                  | show kit, number-hunt, shadow-match, and nearly every picture game         |
| `Teacher`, `DoorArt`                                    | `door-count.css`                                 | 6+ games, the ng and show kits                                             |
| `RhymePic` (`.ryn-pic-img`), `RynWorld`                 | `rhyme-or-not.css:10-36`                         | 8 rhyme and phonics games, magic-hat, finish-song, make-it, sticker-studio |
| `RymWorld`, `RyhWorld`, `RrkWorld`                      | rhyme-match, rhyme-families and rhyme-rocket CSS | sticker-studio, make-it                                                    |
| `SiteScene`                                             | `cvc-match.css:33-170`                           | math-maze, silly-robot, word-builder                                       |
| Plane kit (no CSS of its own)                           | `plane-seats.css:36-412`                         | plane-trip, plane-snacks                                                   |
| Counting art                                            | `counting-numbers.css`, **a hidden game**        | food-sort, number-safari, math-maze, on-off                                |
| `MatchArt`, `Chip`, `Socket`                            | `number-match.css`                               | number-groups                                                              |
| `PondArt`                                               | `pond-numbers.css`                               | number-hunt, silly-robot                                                   |
| `Playroom`                                              | `color-shape-friends.css:41-146`                 | number-hunt, on-off                                                        |
| `SpaceScene`                                            | `space-letters.css`                              | rocket-countdown                                                           |
| `RocketParts`, `SpaceWorld`                             | `rocket-countdown.css`                           | magic-colours, glow-studio, magic-fill, paint-number                       |
| `OceanBackdrop`                                         | `feed-the-shark.css`                             | ocean-abc, ocean-hunt, feed-the-fish                                       |
| `PirateWorld`                                           | `pirate-match.css`                               | whats-inside                                                               |
| `KitchenBackdrop`                                       | `magnet-match.css`                               | food-sort                                                                  |
| `sa-world`                                              | `sesame-activities.css`                          | on-off                                                                     |
| `StreetBackdrop`                                        | `tiny-toy-shop.css`                              | drum-beats                                                                 |
| `useFillDrag` (`bdc-carried` is hard-coded)             | `birthday-party.css`                             | rocket-countdown                                                           |

Kit sheets also hold one game's rules:

- `ng.css`: about 450 of its 1,089 lines are Count & Match boards and the NgWorlds park.
- `show.css:359-528` is phonics-show's board.
- `puzzles.css` mixes the jigsaw layout with the portal-wide `jf-` celebration classes.

**Library icons (not checked in a browser).** Three game icons are styled by classes that live
only in `playlab.css`, which the Library pages do not load: shape-match `smicon-*`
(`shape-match.css:1315-1366`), door-count `dcicon-*` and number-match `nmicon-*`. Feed-the-shark may
be the same. These cards are probably unstyled on the shelf.

**Fix:** move each block into a stylesheet next to the component (for example
`shared/worlds/…/world.css`) and import it from `playlab.css`. Move each icon's styles next to the
icon so the Library imports them too.

---

## 7. Oversized files and mixed responsibilities

**Largest components** (lines):

| File                                                                                                       |                        Lines |
| ---------------------------------------------------------------------------------------------------------- | ---------------------------: |
| `jungle-spy/…/JungleLevel.tsx` (425 lines of layout maths, a 575-line component, 240 lines of celebration) |                        1,126 |
| `shared/kits/bricks/BrickBoard.tsx`                                                                        |                          998 |
| `shared/kits/word-lesson/components/Pages.tsx`                                                             |                          933 |
| `letter-hunt/components/HuntLevel.tsx`                                                                     |                          801 |
| `TracingCanvas.tsx`                                                                                        |                          756 |
| `LetterSequencingScreen.tsx`                                                                               |                          740 |
| `car-garage/…/CarArt.tsx`                                                                                  |                          707 |
| `animal-repair/components/AnimalParts.tsx`                                                                 |                          616 |
| `MagnetLevel` / `SpaceLevel` / `StonesLevel` / `MatchLevel` / `HuntLevel` (ocean-hunt)                     | ~550 / 490 / 460 / 416 / 400 |
| shape-match `ShapeMatchGame.tsx` / `useCarry.ts` (a second drag engine)                                    |                    464 / 412 |
| burj-lift `LiftRoundOf` / `CandlesRound` / `fishTank.ts`                                                   |             ~440 / 441 / 409 |

**Largest data and CSS:**

- `magic-colours/…/vehicles.ts`: 1,556
- `bricks.css`: 1,898
- `shape-match.css`: 1,366

The usual split is to move layout maths and data into `constants/`, each card or piece into its own
memoised component, and each opening or tour into a hook.

**Mixed responsibilities:**

- **Library pages bundle every series game.** `GameSceneIcons.tsx` imports each kit's `series.tsx`
  just for its icon. Every Library page therefore downloads all series games and creates 31 zustand
  `persist` stores, each of which reads localStorage. Move the icons into their own modules.
- **Kits that own one game's state or data:**
  - The show kit exports phonics-show's store, which pushes data into
    `shared/art/phonics-show/`.
  - `shared/art/rhyme/rounds.ts` is rhyme-or-not's own data (only `SAY_YES` is shared).
  - our-world's `OwdRounds` acts as a library for 6 kits.
- **Sound inside a simulation:** feed-the-fish's `fishTank.ts` plays audio from inside the simulation.
- **Mutation during render:** in sticker-studio, `rounds.ts:126` clears a module-level `Map` during
  render.

---

## 8. Outside PlayLab (found by the scan, not read by hand)

- **Files nothing imports:**
  - `src/components/ui/badge.tsx`, `card.tsx`, `date-range-picker.tsx`, `form-modal.tsx`,
    `index.ts`, `role-guard.tsx`
  - `src/features/super-admin/library/LibraryShelf.tsx`
- **Unused local:** `src/features/tenant/profile/ProfileForm.tsx:72` declares `res` and never reads
  it.
- **Not real findings:** the scan also lists `route.ts` HEAD/OPTIONS and `proxy.ts`'s `proxy`
  export. Next.js uses these by name.

---

## 9. Re-running the scans

The `<!-- AUTO:DEAD-CODE -->` block in each `game-dev/README.md` was generated. Re-run it after code
moves. The scripts are not committed to the repo; they sit beside it at `Desktop/Portal/playlab-scans/`
on the machine that wrote this. From that folder:

```
node deadcode.cjs <frontend-root> dead.json
node dupes.cjs <frontend-root>/src/playlab dupes.json
npx tsc --noEmit --noUnusedLocals --noUnusedParameters -p tsconfig.json   # run in <frontend-root>; save the TS6133/TS6196 lines as tsc-unused.txt
node inject.cjs <frontend-root>            # add --dry to preview
```

`inject.cjs` replaces only the text between the two markers, so it is safe to re-run.
