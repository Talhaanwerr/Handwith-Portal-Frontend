# Feed the Fish — developer notes

> Folder: `src/playlab/games/feed-the-fish/` · Root: `FeedTheFishGame.tsx` (`export function FeedTheFishGame`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.
> Not built on the ng kit: it has its own screen router and round loop (see 4.5).

## 1. What the child does

A calm aquarium for children from two. The child taps the water; a food flake drops in at that
point and sinks. The nearest hungry fish swims over and nibbles it (its "bite dots" fill), grows a
little with each bite, and once it has had enough bites (2 or 3) shows a heart, says a thank-you
line, drifts down to its own seaweed bed and falls asleep. A flake nobody wants settles on the
sand and fades. There are no wrong answers, no misses and no stars: nothing is lost by being slow
or by tapping too much (at most `MAX_FLAKES` = 4 flakes are in the water; extra taps are ignored).

Two modules, four rounds each (`ROUNDS` = 4 in `constants/rounds.ts:46`), played in one aquarium:

- **Feed Everyone** (`everyone`): 2, 3, 3 and 4 fish, all hungry. The round ends when every fish is
  asleep ("All the fish are asleep!" and a cheer).
- **Feed the Colour Fish** (`colour`): three fish per round, one named colour is hungry ("Feed the
  yellow fish!"), the others are already full ("content") and swim politely out of a falling
  flake's way. The hungry fish needs 3 bites, and each bite's number is said aloud. Targets in
  order: yellow, red, purple, orange.

After the fourth round: a star card ("Every fish is full and happy!", a cheer, sleeping fish,
falling fish confetti) with Play again and Home.

## 2. How it is wired into the portal

| Where                                                            | What                                                                                                                                                              |
| ---------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/constants/games.ts:1153`                                    | id `feed-the-fish`, title "Feed the Fish", `category: "cognitive"`. The whole-game card is hidden automatically because the game is split (`games.ts:1208-1210`). |
| `src/constants/gameLessons.ts:244`                               | `feed-the-fish-everyone` → `everyone` ("Feed Everyone"); `feed-the-fish-colour` → `colour` ("Feed the Colour Fish")                                               |
| `src/constants/shelfTitles.ts:261`                               | both lessons in "Around Town" (`world`), with Car Garage and Sesame activities                                                                                    |
| `src/features/super-admin/library/GamePlayer.tsx:531`            | `"feed-the-fish"` → `FeedTheFishGame`                                                                                                                             |
| `src/playlab/shared/constants/howToPlay.ts:298`                  | one flat list of two steps (no per-module entry); in `GATED_GAMES` (line 926) and `LESSON_HOME_GAMES` (line 1080, under "converted")                              |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx:133,306` | `FeedTheFishIcon` (`components/FeedTheFishIcon.tsx`); lesson ids get it through `GameSceneIcons.tsx:322`                                                          |
| `src/playlab/playlab.css:105`                                    | `@import "./games/feed-the-fish/styles/feed-the-fish.css";`                                                                                                       |
| `public/games/feed-the-fish/`                                    | none (folder does not exist)                                                                                                                                      |
| `public/audio/feed-the-fish/`                                    | 8 MP3s, one per `ftf-*` clip                                                                                                                                      |

## 3. File map

- `FeedTheFishGame.tsx` (248) — root: screen router (`pick` / `play` / `done`), lesson handling, the `Pick` screen (shared `ChoiceScreen`) and the `Done` star card.
- `components/FeedRound.tsx` (349) — `FtfWorld` (the aquarium backdrop, also used by the root), `Fish`, `Flake`, `Tank` (one round) and `FeedRound` (the four rounds of one module, the guide bar, the round cheer).
- `components/fishTank.ts` (409, the biggest) — `createTank()`: the fish/flake simulation, run outside React; `initialFish`, `fishWidth`, `GROW`, types `FishView`, `FlakeView`, `Tank`.
- `components/FishArt.tsx` (122) — `FishArt` (any colour, moods `hungry | eat | full | asleep | content`), `FlakeArt`, `SeaweedArt`, `HeartArt`.
- `components/FeedTheFishIcon.tsx` (46) — Library card scene, inline SVG with flat colours.
- `constants/rounds.ts` (227) — modules and rounds, colours, clip ids, layout constants, `hungryIn`, `checkRounds()`.
- `styles/feed-the-fish.css` (684) — every `ftf-` rule.
- `NEW-CLIPS.json` (42) — recording notes for the 8 `ftf-*` clips (all recorded; nothing reads this file).

There is no store folder: the game keeps no progress.

## 4. Architecture

### 4.1 Screen flow

`FeedTheFishGame` holds `screen: "pick" | "play" | "done"` in `useState` (`FeedTheFishGame.tsx:68`).

```
pick (ChoiceScreen: 2 plates, or 1 in a lesson)            its Back pill → PORTAL_ROUTE
  │ plate → useHowToPlay().gate(start, module) → setMod, run+1, screen "play"
  ▼
play  (FeedRound key=`play-${run}`: 4 rounds inside)       Back pill → pick
  │ FeedRound onDone                                          Back to Games → PORTAL_ROUTE
  ▼
done  (Done card: Play again → run+1, "play"; Home / Back → pick)
```

- `useGameSession({ screen, step: screen === "pick" ? "menu" : "play", onHistoryPop, onEnter,
silentScreen: "pick" })`: buckets `menu` (pick) and `play` (play and done). A pop to `menu`
  goes to `pick`, a pop to `play` sets `play` (a fresh run of the current module, since
  `FeedRound` remounts). `onEnter` always opens on `pick`, lesson or not.
- Screens cross-fade under `AnimatePresence` without `mode="wait"`, using the shared
  `SCREEN_TRANSITION`.

### 4.2 State

No zustand store and no `persist`: nothing is saved between visits, so there is no `merge` to
validate.

- Root (`FeedTheFishGame`): `screen`, `mod` (`ModuleId`, starts at the lesson's module or
  `everyone`), `run` (bumped to remount `FeedRound` / reseed the done cheer).
- `FeedRound`: `round` (0–3), `won`, `burst` (one `PieceBurst` position), `line` (the line shown
  in the guide bar while it is said), ref `lineSerial`.
- `Tank` (one per round, `key={round}`): `fish: FishView[]` (`{ mood, bites }`), `flakes:
FlakeView[]`, `tank` (the engine, created once with `useState`), `hand` (idle-hand point).
- `fishTank.ts` (outside React): per fish `SimFish { x, y, dir, task, bites }` with `task`
  `idle | chase | eat | full | sleep`; per flake `SimFlake { x, y0, yEnd, t0, taken, gone }`;
  element map, a timer set, stage `size`, `won`, `alive`. React only hears about visible changes
  through `setFish` / `setFlakes`.

### 4.3 Data model

`constants/rounds.ts`:

- `FishDef { hue: FishHue; bites: 2 | 3; at: [x, y]; bed: number }` — `at` is a share of the
  stage (x of width, y of height); `bed` indexes `BEDS = [0.1, 0.32, 0.68, 0.9]`.
- `FeedRoundDef { fish: FishDef[]; target?: FishHue }`; `ModuleInfo { id; rounds }` (a local type,
  not the kit's `ModuleInfo`). `MODULES: Record<ModuleId, ModuleInfo>` — 4 + 4 rounds.
- `FishHue` = red, yellow, orange, purple, pink, green; `FISH_PAINT` maps each to Letter Treats'
  palette keys (body, fin).
- Derived answer: `hungryIn(r)` — every fish, or only the `target` colour.
- Layout constants: `MAX_FLAKES = 4`, `WATER` (open-water box), `MIN_APART = 0.17`.
- Clips: `FEED_CLIP` (red, yellow, orange, purple only), `WELCOME_CLIP`, `TAP_CLIP`, `ASLEEP_CLIP`,
  `DONE_CLIP`, `YUM_CLIPS = ["street-yum-ruby", "street-yum-bo"]`.
- `checkRounds()` (`rounds.ts:178`) proves: 4 rounds per module; 2–4 fish, distinct colours and
  beds; every fish starts inside `WATER`, at least `MIN_APART` apart; somebody is hungry; Feed
  Everyone has no target and fish counts 2,3,3,4; each colour round has exactly one fish of the
  target colour needing 3 bites, a recorded `FEED_CLIP`, a target not named before, and no
  look-alike pair (red/orange, red/pink, orange/yellow, pink/purple) in the same round.
  Nothing in the repo calls it, so today it must be run by hand.

### 4.4 Component tree

```
FeedTheFishGame
└─ GameStage
   └─ div.ftf-root
      ├─ CandyDefs                         (gradients for the fish and sea friends)
      ├─ Pick → ChoiceScreen title="Feed the Fish" backdrop=<FtfWorld/> tone="ocean"
      │         options = OPTIONS (or only the lesson's)
      ├─ (play) FeedRound info=MODULES[mod] onDone
      │   ├─ FtfWorld (fs-bg water, OceanBackdrop, turtle/jellyfish/octopus, 4 seaweed beds, bubbles)
      │   ├─ FirstPlayHand (a no-op pass-through today)
      │   │  └─ Tank key=round def countBites onWon onLine
      │   │     ├─ Fish × n (position written by the engine as --ftf-x/--ftf-y/--ftf-d/--ftf-dir)
      │   │     ├─ Flake × flakes (CSS sink animation)
      │   │     └─ TeachingHand (tap)
      │   ├─ GuideBar text=line ?? instruction (target fish picture + 4 round dots)
      │   └─ PieceBurst (round win)
      │  + NavPillButton "Back" (pinned) + LeavePill className="ftf-leave"
      └─ (done) Done: FtfWorld, FinaleRain, Back pill, LeavePill, card (3 sleeping fish,
                cheer text, Play again, Home)
```

### 4.5 Shared code used

**Not on the ng kit.** It uses no `NgShell`, `NgStage`, `createModuleStore` or
`useRoundCelebration`. It does copy the kit's patterns by hand: its own screen router with the
same history buckets, a star card built from the same puzzle-kit finale pieces
(`FinaleRain`, `useFinaleCheer`) that `NgComplete` uses, round dots inside the shared `GuideBar`
(the ng guided layout's top bar), and a round cheer from `cheerFor` + `PieceBurst`. The kit's
round contract (`RoundProps`, misses, stars) does not fit a free-play simulation with four rounds
inside one mount, which is likely why it stayed separate.

Shared pieces used: `GameStage`, `ChoiceScreen` (`variant` → `pl-cs-btn--everyone` /
`--colour`), `NavPillButton`, `useHowToPlay().gate`, `useGameSession`, `useSayOnEnter`,
`useGameLesson`, `SCREEN_TRANSITION`, `PORTAL_ROUTE`, `LeavePill` (from
`shared/kits/puzzles/components/JfStage`), `FinaleRain`, `useFinaleCheer`, `PieceBurst`,
`BURST_MS` (from `shared/kits/puzzles/components/Cheer`), `GuideBar`, `TeachingHand`,
`useIdleHand`, `FirstPlayHand`, `useScheduler`, `useStopVoiceOnLeave`, `OceanBackdrop` (Feed the
Shark's water and sand), `CandyDefs` and `VOCAB_ART` (turtle, jellyfish, octopus), `unit` (hash),
`cssVars`, `cheerFor`, `clipText`, `sayAfter`, `playClip`, SFX.

## 5. Round lifecycle

1. `FeedRound` mounts with `round = 0`. After 900 ms (1200 ms on later rounds) it queues the
   round's line with `sayAfter`: `FEED_CLIP[target]` in Feed the Colour Fish, else `ftf-tap`. The
   guide bar shows the same text (`clipText`).
2. `Tank` creates the engine (`createTank(def, { setFish, setFlakes, countBites, onLine })`),
   `attach(el)` measures the stage, places the fish off-screen left/right, swims them in over
   1.8 s, starts a `ResizeObserver` and the `wander` interval (`WANDER_MS` 2400 ms: one idle fish
   drifts near its start).
3. Idle hand: armed while no flake is in the water and a fish is hungry; `useIdleHand(armed,
totalBites)` (first hint of the game at once, then after 10 s without a touch). The point is
   `tank.handPoint()` (water above a waiting hungry fish), pushed below the guide bar
   (`UNDER_BAR` 36 px) and re-measured on resize.
4. Tap (`Tank` `onPointerDown` → `tank.tap(clientX)`): ignored after the win or with 4 live
   flakes. Otherwise a flake is added at the surface (`SURFACE` 0.1) sinking at `SINK` 0.1 of the
   stage per second to the sand line, `playClickSound`, content fish nearby `dodge`, and the nearest
   idle hungry fish `chase`s it — sent to where the flake WILL be (never above `MEET_Y` 0.32),
   travel 0.7–3.2 s as a CSS transform transition.
5. `arrive`: if the flake is gone the fish seeks another; else it eats: flake removed, bites + 1,
   mood `eat`, `playPickUpSound`, a wiggle via `el.animate`, and in the colour module
   `playClip("number-<bites>")`. After 750 ms either back to `hungry` (and `seek`) or `full`.
6. `full`: mood `full` (heart), `playStarPop`, a thank-you (`street-yum-ruby` / `street-yum-bo`
   by fish index) shown in the bar while said; after 1.3 s it swims to its bed (2–3.6 s) and its
   mood becomes `asleep`. When every hungry fish sleeps, `onWon` fires once.
7. Unwanted flakes: `settle` fades them 2.6 s after they reach the sand, then removes them.
8. `handleWon` (`FeedRound.tsx:295`): `won`, `playChime`, a `PieceBurst` in the middle for
   `BURST_MS`, `sayAfter("ftf-asleep")` (Feed Everyone only) then `sayAfter(cheerFor(...))`, both
   shown in the bar while said. After a fixed 3600 ms: next round (`setRound`, `Tank` remounts by
   key) or, after round 4, `onDone()` → root shows `done`.
9. `Done`: `useFinaleCheer(cheerFor(run + 1), "ftf-done")`. Nothing is recorded or saved.

## 6. Lessons (split games only)

`FeedTheFishGame.tsx:66-67` reads `useGameLesson()` and accepts only `"everyone"` or `"colour"`
(anything else is treated as the whole game). In a lesson:

- `mod` starts at the lesson's module, and `Pick` shows only that module's plate (no subtitle);
  that plate is the lesson's Play, and goes through `gate(…, m)` so the How to Play card opens
  from it (the game is in `LESSON_HOME_GAMES`).
- Back (in play and on the card) and Home return to that one-plate home (aria labels say "Back to
  the Feed the Fish home"); Back to Games leaves through `PORTAL_ROUTE`.
- `useGameSession` restarts a lesson on reload or history re-entry (shared behaviour).

## 7. Audio

Own clips (manifest + `public/audio/feed-the-fish/`): `ftf-welcome` (pick screen, via
`useSayOnEnter`), `ftf-tap`, `ftf-asleep`, `ftf-feed-red`, `ftf-feed-yellow`, `ftf-feed-orange`,
`ftf-feed-purple`, `ftf-done`. Borrowed: `street-yum-ruby`, `street-yum-bo` (`/audio/street/`),
`number-1` … `number-3` (bite counts), cheers from `cheerFor`.
Screen text: `clipText` for the instruction, the thanks, the asleep line and the cheer.
SFX: `playClickSound` (flake), `playPickUpSound` (bite), `playStarPop` (full), `playChime` (round
won). There is no recorded line for green or pink targets — `FEED_CLIP` has only four colours and
`checkRounds` refuses a target without one.
Unrecorded clips: none (all 8 in `NEW-CLIPS.json` exist).

## 8. Styling and layout

- `styles/feed-the-fish.css`, prefix `ftf-` (the file notes `fs-` is Feed the Shark's). The water,
  rays and sand are Feed the Shark's `fs-bg` / `OceanBackdrop` classes.
- `.ftf-stage` (line 206) is a size container; sizes are `cqh`/`cqw`/`cqmin`:
  `--ftf-fw: clamp(64px, min(21cqh, 19cqw), 170px)` (fish width), `--ftf-fl` (flake).
- Fish are placed at (0,0), centred by negative margins and moved by
  `transform: translate(var(--ftf-x), var(--ftf-y))` with a `transform` transition of `--ftf-d`
  seconds, all written by `fishTank.ts` — no React render per move. Flakes sink by CSS animation
  (`ftf-sink`, `ftf-sway`, `ftf-ripple`) driven by `--ftf-fx/--ftf-fy/--ftf-drop/--ftf-fd`.
- z-index: tank 2, flakes 3, done card 5.
- Keyframes: `ftf-cross`, `ftf-float`, `ftf-frond`, `ftf-rise`, `ftf-bob`, `ftf-doze`, `ftf-tail`,
  `ftf-gulp`, `ftf-chomp`, `ftf-pop`, `ftf-nib`, `ftf-heart`, `ftf-z`, `ftf-sink`, `ftf-sway`,
  `ftf-ripple`.
- Picker plates restyled under `.ftf-root .pl-cs-*` (lines 17-47). Only one breakpoint:
  `@media (max-height: 420px)` (line 675) for the picker on a short landscape phone; the rest
  scales by container units.
- Guide bar paint under `.ftf-stage .pl-guidebar` (lines 553-586).

## 9. How to extend

- **Add or change a round:** edit `MODULES` in `constants/rounds.ts` (positions are shares of the
  stage; beds 0–3). Then run `checkRounds()` by hand (nothing calls it today) — it pins Feed
  Everyone to 2,3,3,4 fish and four rounds per module.
- **Add a target colour** (e.g. green): record a "Feed the green fish!" clip, add it to
  `manifest.json` and `FEED_CLIP`, and keep look-alike colours (`CONFUSABLE`) out of that round.
- **Add a module:** extend `ModuleId`, `MODULES`, `OPTIONS` (`FeedTheFishGame.tsx:35`, with a
  `variant` and a `.ftf-root .pl-cs-btn--<variant>` colour in the CSS), the lesson check at
  `FeedTheFishGame.tsx:67`, `gameLessons.ts`, `shelfTitles.ts`, and (optionally) a per-module How
  to Play entry — today the entry is one flat list.
- **Timings / feel:** `SURFACE`, `SINK`, `MEET_Y`, `GROW`, `MOUTH`, `WANDER_MS` in `fishTank.ts`;
  `MAX_FLAKES` in `rounds.ts`; the 3600 ms round hand-over and the 900/1200 ms first line in
  `FeedRound.tsx`.
- **Fish size:** change `--ftf-fw` in the CSS AND `fishWidth()` in `fishTank.ts:70` together.
- Keep in sync: rounds ↔ `checkRounds` ↔ `FEED_CLIP` ↔ How to Play ↔ icon.

## 10. Gotchas

- `fishWidth()` (`fishTank.ts:70-72`) repeats the CSS `--ftf-fw` sum by hand; if one changes and
  the other does not, fish eat beside the flake.
- `sandHeight()` (`fishTank.ts:74-76`) mirrors Feed the Shark's `.fs-sand` height
  `clamp(44px, 8vh, 76px)` (`games/feed-the-shark/styles/feed-the-shark.css:19`) but computes 8% of
  the STAGE height, while the CSS uses 8% of the VIEWPORT. On a stage shorter than the viewport
  (the game embedded in a Library page) flakes may settle slightly above or into the drawn sand.
- The water look depends on Feed the Shark's stylesheet (`fs-bg`, `fs-sand`, `fs-rays`); it
  loads on every play page, but renaming those rules there changes this game.
- The fish's position is never in React state; anything that re-renders `Fish` must not set
  `transform` on `.ftf-fish`.
- `FirstPlayHand` around `Tank` does nothing now (see `useIdleHand.ts:42`); the "after 7 s" in the
  comments at `FeedRound.tsx:209-211` and `:264` is out of date — the shared rule is first hint at
  once, then 10 s.
- `FtfWorld` lives in `FeedRound.tsx` but the root imports it for the picker and the star card.

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- `src/playlab/games/feed-the-fish/components/fishTank.ts:92` — `Tank` (typealias). Safe to delete after a last grep.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- `src/playlab/games/feed-the-fish/constants/rounds.ts:178` — `checkRounds()`

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- `fishTank.ts:70 fishWidth`, `rounds.ts:46 ROUNDS`

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- Code: none. (1 notes JSON file(s) — `NEW-CLIPS.json` / `HOW-TO-PLAY.json` / `cards/` — are read by people, not code; expected.)

**Copy-pasted blocks (10+ identical code lines):**

- None.

<!-- /AUTO:DEAD-CODE -->

- `checkRounds` (`src/playlab/games/feed-the-fish/constants/rounds.ts:178`) has no caller in the repo, so the data is never actually checked; run it from a shared check script or a test.
- `src/playlab/games/feed-the-fish/components/FeedRound.tsx:328-330` (import at `:7`) — `<FirstPlayHand on={round === 0}>` is a no-op pass-through (`src/playlab/shared/hooks/useIdleHand.ts:42`); the comments at `FeedRound.tsx:209-211` and `:264` describe the old 7 s / first-round rule. Remove the wrapper and update the comments.

### Duplication

- `src/playlab/games/feed-the-fish/FeedTheFishGame.tsx:84-137,168-248` and `components/FeedRound.tsx:295-345` — a hand-made copy of the ng kit's shell pieces: screen router with menu/play buckets, a star card from `FinaleRain`/`useFinaleCheer` (cf. `NgComplete`), round dots in `GuideBar` (cf. `NgStage`'s guide bar) and a round cheer from `cheerFor` + `PieceBurst` + a timer (cf. `useRoundCelebration`). Acceptable while the game has no misses or stars, but any fix to the kit's flow (e.g. waiting for the cheer) has to be repeated here.
- `src/playlab/games/feed-the-fish/styles/feed-the-fish.css:49-57` — `.ftf-leave` repeats `.ng-leave` (`src/playlab/shared/kits/ng/styles/ng.css:175-184`) nearly line for line; a shared exit-pill style would do.

### Oversized / mixed responsibilities

- `src/playlab/games/feed-the-fish/components/fishTank.ts` (409 lines) — the simulation also plays sound and speech (`:214`, `:228`, `:243-245`, `:383`). Emitting events (`onBite`, `onFull`, `onTap`) and letting `FeedRound` play audio would keep the engine pure and testable.
- `src/playlab/games/feed-the-fish/components/FeedRound.tsx` (349 lines) — holds the world art (`FtfWorld`, also imported by the root), `Fish`, `Flake`, `Tank` and `FeedRound`. Move `FtfWorld` to `components/FtfWorld.tsx` and `Fish`/`Flake` to a pieces file.

### Security

None found. No HTML injection, `eval`, storage, URLs, messages or fetches; the lesson key is checked against the two module ids before use (`FeedTheFishGame.tsx:67`).

### Other issues noticed

- `src/playlab/games/feed-the-fish/components/FeedRound.tsx:313-320` — the next round (and, after round 4, `onDone()`) comes on a fixed 3600 ms timer, not when "All the fish are asleep!" and the cheer have been said. On the last round `FeedRound` unmounts and its `useStopVoiceOnLeave` (`:286`) stops the voice, so a slow asleep + cheer pair can be cut off before the star card's own cheer. Wait for both the timer and the `cheered` promise, as the kit's `useRoundCelebration` does (low).
- `src/playlab/games/feed-the-fish/components/fishTank.ts:74-76` — `sandHeight` uses the stage height while the drawn sand uses the viewport height (see Gotchas); flakes may settle off the sand when the game is embedded (low).
- `src/playlab/shared/constants/howToPlay.ts:298-301` — one flat How to Play list for both lessons; the "Feed the Colour Fish" lesson's card never mentions the colour. Add a `modules` entry (low).
