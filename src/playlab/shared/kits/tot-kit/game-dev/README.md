# Tot Kit (toddler series base) — developer notes

> Folder: `src/playlab/shared/kits/tot-kit/` · Root: none (kit). Entry module: `components/TotKit.tsx` (`makeLessonGame`, `useTapOne`, `TotPic`, `TotIcon`)
> Written Dec 4, 2026 from the code as it stands on branch `playlab-restructure` (uncommitted work included).
> Keep this file current when you change the game. Repo-wide rules: `src/playlab/GAME_DEV.md`.

## 1. What the child does

This folder is not a game. It is the shared base of the five toddler series (ages two to four),
built together in November 2026. The comment at the top of `components/TotKit.tsx` (lines 13–19)
states the rules every one of them follows: tap only, big pictures, almost no words, and no
punishment. A wrong tap wiggles the card, and after ONE miss the right answer starts to pulse.

What the kit gives:

- `makeLessonGame(...)` (`components/TotKit.tsx:95`): turns one lesson (one module id) into a
  whole Library game. It wraps the `ng` kit's `NgShell` in `guided` and `single` mode, so the
  child sees one big Play card, a fixed number of pages, and then the end (`GameEnd`, nothing to
  press; the Library's report opens over it).
- `useTapOne(...)` (`components/TotKit.tsx:37`): the state of a "tap the one right thing" row.
  It tracks which card was found, wiggle counters, element refs, the teaching hand, and the
  one-miss pulse hint.
- `TotPic` (`components/TotKit.tsx:24`): a Fluent 3D picture (`fluentSrc`) with class `owd-pic`.
  It renders nothing when there is no picture, so it never makes an `<img src="">`.
- `TotIcon` (`components/TotKit.tsx:157`): the Library card picture. It is inline SVG (the
  Library page does not load `playlab.css`) with a big picture, a white circle and a small
  picture on the lesson's `accent` colour.
- `styles/tot.css`: shared `tot-` classes, plus one section for each series (`gtg-`, `bgs-`,
  `pkb-`, `mki-`).

Everything built on the kit (15 Library cards, none split into lessons):

| Series kit      | Cards (id → title)                                                                                                                          | Pages a run    |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | -------------- |
| `feed-me`       | `feed-me-farm` Feed Me: Farm Friends, `feed-me-jungle` Feed Me: Jungle Friends, `feed-me-wild` Feed Me: Wild Friends                        | 6              |
| `goes-together` | `goes-together-weather` Goes Together: Weather, `goes-together-homes` Goes Together: Homes, `goes-together-things` Goes Together: My Things | 6              |
| `big-small`     | `big-small-animals` Big and Small: Animals, `big-small-food` Big and Small: Food, `big-small-toys` Big and Small: Toys                      | 6 (1 demo + 5) |
| `peek-a-boo`    | `peek-a-boo-garden` Peek-a-Boo: Garden, `peek-a-boo-home` Peek-a-Boo: Home, `peek-a-boo-farm` Peek-a-Boo: Farm                              | 5              |
| `make-it`       | `make-it-garden` Make It: My Garden, `make-it-sky` Make It: Night Sky, `make-it-party` Make It: My Party                                    | 3              |

Each series has its own doc: `../../feed-me/game-dev/README.md`, `../../goes-together/game-dev/README.md`,
`../../big-small/game-dev/README.md`, `../../peek-a-boo/game-dev/README.md`, `../../make-it/game-dev/README.md`.

## 2. How it is wired into the portal

The kit has no Library card of its own. Its consumers are wired through their own `series.tsx`.

| Where                                                    | What                                                                                                                                        |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/constants/games.ts`                                 | none for the kit; the 15 cards are at lines 883–1016 (all `category: "cognitive"`, shown)                                                   |
| `src/constants/gameLessons.ts`                           | not split                                                                                                                                   |
| `src/constants/shelfTitles.ts`                           | none; the five series sit in `GAME_SERIES` in `src/features/super-admin/library/ContentLibraryAdmin.tsx` (lines 640–663)                    |
| `src/features/super-admin/library/GamePlayer.tsx`        | none for the kit; series loaders at lines 252–326                                                                                           |
| `src/playlab/shared/constants/howToPlay.ts`              | none for the kit; series steps at lines 837–851, all 15 in `GATED_GAMES` (lines 987–1001), none in `LESSON_HOME_GAMES`                      |
| `src/playlab/shared/components/icons/GameSceneIcons.tsx` | none for the kit; series icons imported at lines 93–109, mapped at 251–265                                                                  |
| `src/playlab/playlab.css`                                | line 79: `@import "./shared/kits/tot-kit/styles/tot.css";` (after `our-world.css` at 76 and `word-lesson.css` at 73, before `ng.css` at 98) |
| `public/games/fluent3d/`                                 | every picture, through `fluentSrc`                                                                                                          |
| `public/audio/`                                          | none of its own; see the series docs                                                                                                        |

Consumers (grep `tot-kit`): `shared/kits/big-small/components/BigSmall.tsx`,
`shared/kits/feed-me/components/FeedMe.tsx`, `shared/kits/goes-together/components/GoesTogether.tsx`,
`shared/kits/peek-a-boo/components/PeekABoo.tsx`, `shared/kits/make-it/components/MakeIt.tsx`.

## 3. File map

- `components/TotKit.tsx` (182 lines) — `TotPic`, `useTapOne`, `makeLessonGame`, `TotIcon`.
- `styles/tot.css` (369 lines) — shared `tot-` classes, then one section for each series, then
  the short-screen and portrait container queries.

There is no `NEW-CLIPS.json`, `HOW-TO-PLAY.json` or `cards/` folder here. Those live in each series kit.

## 4. Architecture

### 4.1 Screen flow

The kit uses `NgShell` from `src/playlab/shared/kits/ng/components/NgShell.tsx` unchanged:

```
home (one Play card, single) --Play (How to Play gate)--> play: page 0 … page N-1 --> complete (no buttons)
      ^                                                          |
      +------------------------- Back pill ----------------------+
```

- `NgShell` owns the screens `home → play → complete` through the store's `screen` field.
- It calls `useGameSession` with the buckets `menu` / `play`. `onHistoryPop` is the shell's
  `handlePop`, `onEnter` is `toHome`, and the silent screen is `home`.
- `single` plus exactly one module gives one big Play card (`NgShell.tsx:33–36`).
- `guided` turns on the guided layout: everything centred, the instruction in the guide bar,
  and `FirstPlayHand` on round 0.
- Each round is keyed `${module}-${round}`, so every page mounts fresh.

### 4.2 State

- Store: `createModuleStore(storeKey, [id], roundCount)` (`src/playlab/shared/kits/ng/store/createModuleStore.ts`),
  made once for each card inside `makeLessonGame` (`TotKit.tsx:121`).
- Fields: `screen`, `module`, `round`, `misses`, `best`.
- Actions:
  - `setScreen`, `toHome`, `start`.
  - `advance`: only while `screen === "play"`. Past the last round it goes to `complete`.
  - `miss`: adds one to `misses`.
  - `record(m, stars)`: called by `NgComplete` at the end.
- `persist` key: the `storeKey` passed in, e.g. `feed-me-farm-progress`. No `version`.
- `partialize`: keeps only `best`.
- `merge`: `numberMap(asRecord(persisted)?.best, ids, 1, 3)`. Only the known id survives, and
  only as a number from 1 to 3, so a bad saved value is dropped.
- Stars come from `starsFor(misses)` in the `ng` kit: 0 misses = 3 stars, 1–3 = 2, more = 1.
- Local state in `useTapOne`:
  - `found` (state) and `foundRef` (ref): only the first right tap counts.
  - `wiggle`: one counter for each card. The series key an `owd-wiggle` span on it, so each
    wrong tap re-runs the wiggle.
  - `refs`: the card elements, for the hand and the celebration burst.

### 4.3 Data model

The kit holds no level data. Every series keeps the same shape in its own `constants/rounds.ts`:

- `ModuleId`: three keys. `MODULE_IDS`, `VOICE: GameVoice` (`<prefix>-welcome` / `<prefix>-done`).
- `interface Lesson { title, tag, accent, edge, scene?, ...things }` and
  `LESSONS: Record<ModuleId, Lesson>`.
- `MODULES` is built from `LESSONS` with clip `<prefix>-mode-<id>`. A `ROUNDS` count, a pure
  `pageOf(lesson, round)` that derives the answer seat, and `checkRounds(has)`.

`checkRounds` in each series kit proves that every picture exists, that every word has a
recording, and that the right seat moves from page to page. **It has no caller in the repo.**
Nothing runs it today, so the check must be run by hand, for example from a scratch script or
a test. See section 11.

### 4.4 Component tree

```
<XGame> = makeLessonGame(...) → TotLesson
  <div class="apa-game owd-game <cls>">
    <NgShell guided single roundCount voice store modules=[one] rounds={[id]: Round} Mini world>
      home:     NgHome (Mini = two TotPic in .owd-mini / .owd-mini-card)
      play:     Round = the series page (FeedPage, PairPage, WatchPage/AskPage, PeekPage, MakePage)
                  └─ Frame (our-world OwdRounds) → NgStage playClass "owd-play owd-play--<page> tot-play <x>-play"
                       └─ .owd-board.owd-board--<page> → series pieces (TotPic, .tot-row, .tot-slot, .tot-card …)
      complete: NgComplete
```

`makeLessonGame` props:

- `storeKey`, `id`, `title`, `modules` (filtered to `id`), `roundCount`, `voice`.
- `Round: ComponentType<RoundProps>`.
- `pics` (two Fluent ids for the home card), `world` (home screen background), and `cls` (the
  series game class, e.g. `fdm-game`).

### 4.5 Shared code used

- `ng` kit: `NgShell`, `createModuleStore`, `RoundProps`, `GameVoice` / `ModuleInfo`, and the
  `usePlayPage` type. See `../../ng/game-dev/README.md`.
- `word-lesson` kit: `usePageHand` (`shared/kits/word-lesson/components/usePage`). It builds on
  `useIdleHand`: first hint at once, then every 10 s. It also plays `instr-watch-carefully`
  when `round > 0` and `misses < 2`. Series use `LessonWorld` from the same kit for scenes.
- `our-world` kit (in the series, not in `TotKit.tsx`):
  - `Frame`, `castOf` and `ENTER` (a spring, stiffness 240, damping 17).
  - The `owd-pic`, `owd-mini`, `owd-wiggle` and `owd-pulse` classes.
- `shared/audio/sfx`: `playStarPop` on the right tap.
- `shared/constants/fluent3d`: `fluentSrc`.

## 5. Round lifecycle

This is the common path for a `useTapOne` page (Feed Me, Goes Together, the Big and Small ask
pages). Peek-a-Boo and Make It use their own input code; see their docs.

1. **Page opens.** The series page calls `usePlayPage({ ...props, intro, cast })` from the `ng`
   kit. After `INTRO_MS` (400 ms), `playSequence(intro, 200)` plays the intro, unless the child
   has already tapped (`act()` stops the voice and marks the page as touched).
2. **Hand.** `useTapOne` calls `usePageHand({ armed: ready && !solved, resetKey: "tap", ... })`.
   `from` and `to` are both the right card, so the hand taps on the answer. The first hint comes
   at once, then every 10 s of no input.
3. **Tap.** `tap(k)` returns at once if the page is solved or already found. Otherwise it calls
   `act()`.
4. **Right tap.** `foundRef` and `found` are set, then `playStarPop()`, then the series
   `right(el)`. Each series plays its own line in `right` and calls `p.burst(el)` and
   `p.finish(el)`.
5. **Wrong tap.** The card's wiggle counter goes up, then `p.miss()` runs: `playIncorrectSound()`
   and the shell's `onMiss`, so the miss counts toward stars. Then the series `wrong()` runs,
   usually `playClip("instr-try-again")`. From the first miss, `hint` is true and the right card
   gets `is-pulse`.
6. **Celebration.** `finish` comes from `useRoundCelebration` (`ng/components/NgKit.tsx:108`). It
   calls `playCorrectSound`, then `sayAfter(cheerId)` at 350 ms. `onDone` fires once both
   `ROUND_MS` (2800 ms) and the cheer line have finished. Meanwhile the `cast` (the page's own
   pictures, via `castOf`) rains.
7. **Advance.** `NgShell` calls `advance()`. The round key changes, so the next page mounts
   fresh. After the last page the screen goes to `complete`.
8. **End.** `NgComplete` calls `record(id, stars)` with `starsFor(misses)` and renders `GameEnd`,
   which plays the cheer and then `voice.done`. It has no card and no buttons. Only `best` is
   saved, under the series `storeKey`.

## 6. Lessons (split games only)

Not applicable. No toddler card is in `src/constants/gameLessons.ts`. Each Library card is
already one lesson (one `ModuleId`) and is a whole game of its own.

## 7. Audio

The kit itself plays only `playStarPop` (`TotKit.tsx:65`). Everything else comes from the series:

- `<prefix>-welcome`, `<prefix>-done` and `<prefix>-mode-<id>` (lesson intro), plus each
  series' own lines (see the series docs).
- Object words come from `wordClip(thing)` (`shared/audio/wordClips.ts`), through each series'
  `sayOf` (`thing => wordClip(thing) ?? ""`).
- Shared lines: `instr-try-again` (wrong tap) and `instr-watch-carefully` (played by `usePageHand`).
- Cheers: picked by `useRoundCelebration` from `cheerSeed`.
- SFX: `playStarPop`, `playCorrectSound`, `playIncorrectSound`, and `playPickUpSound`
  (Peek-a-Boo, Make It).

Unrecorded:

- All 38 series lines (`bgs-*`, `fdm-*`, `gtg-*`, `pkb-*`, `mki-*`) are in
  `src/playlab/shared/audio/manifest.json` with `speakUntilRecorded`.
- None has an MP3: there is no `public/audio/big-small`, `feed-me`, `goes-together`,
  `peek-a-boo` or `make-it` folder. They are spoken by browser speech until they are recorded.

## 8. Styling and layout

File: `styles/tot.css` (369 lines). Prefix `tot-` for shared rules. Each series has its own
prefix: `gtg-`, `bgs-`, `pkb-`, `mki-`, and `fdm-`, which has no CSS rules at all. All
prefixes are unique in `src/playlab`. Frame, picture, wiggle and pulse come from Our World (`owd-`).

- **Sizes.**
  - `.tot-play` sets `--tot-card: min(30cqh, 21cqw)` and `--tot-big: min(40cqh, 30cqw)`.
  - Every size is in container units of the `ng` stage (`cqh` / `cqw`), so it scales with the stage.
- **Shared classes.**
  - `.tot-row`: a flex row with gap `4cqw`.
  - `.tot-slot`: a choice button. `.is-away` is used when the chosen card moved into the gap.
  - `.tot-card`: a white card. `.is-found` adds a gold `#ffd84a` ring. `.is-pulse` uses `owd-pulse`.
  - `.tot-big`: the page's big figure. `.is-happy` runs `tot-happy` 3 times.
  - `.tot-pop`: the heart, `tot-pop` keyframes.
- **Series sections.**
  - Goes Together (line 102).
  - Big and Small (131): `--bgs-seat: min(46cqh, 27cqw)`, with sizes from `--bgs-size`.
  - Peek-a-Boo (185): `--pkb-spot: min(40cqh, 25cqw)`.
  - Make It (249): `--mki-stamp: min(15cqh, 10cqw)`, `--mki-pot: min(17cqh, 12cqw)`.
- **Breakpoints.**
  - `@container ng (max-height: 520px)` (line 326): a phone on its side; smaller `--tot-big`
    and other sizes.
  - `@container ng (orientation: portrait)` (line 343): `--tot-big: min(46cqw, 24cqh)` and
    re-flowed rows.
- **Animation.** Mostly transform and opacity. Two exceptions are noted in section 11:
  - `.pkb-cover` moves while carrying a `filter: drop-shadow`.
  - `.bgs-thing`'s shadow is on the inner `.owd-pic` on purpose (comment at line 163).
- No z-index layers of its own. Overlay, hand and cheer are layered by `NgStage`.

## 9. How to extend

**Add a new card to an existing series** (e.g. a fourth Feed Me lesson):

1. In the series `constants/rounds.ts`, add the key to `ModuleId` and `MODULE_IDS`, and add a
   `LESSONS` entry.
2. Every thing id must have a picture in `FLUENT_PICTURE` (`fluentSrc`) and, for series that
   speak names, a `wordClip`. Prefer a `name-*` clip (see the audio gotcha below).
3. Add the two lines to the series `series.tsx`: `XFooGame = makeX("foo")` and `XFooIcon`.
4. Wire it like any card:
   - `src/constants/games.ts`: id `<series>-<key>`; the title must match `LESSONS[key].title`.
   - `GamePlayer.tsx` loader.
   - `GameSceneIcons.tsx` import and map entry.
   - `howToPlay.ts` steps, and add the id to `GATED_GAMES`.
   - The `GAME_SERIES` section in `ContentLibraryAdmin.tsx`.
5. Add `cards/<id>.how-to-play.json`, and a `<prefix>-mode-<key>` line to the series
   `NEW-CLIPS.json` and `manifest.json` (`speakUntilRecorded: true`).
6. Run the series `checkRounds()` by hand (nothing calls it today) and fix anything it reports.

**Add a new toddler series on the kit:**

1. Create `src/playlab/shared/kits/<series>/` with:
   - `constants/rounds.ts`, copying the shape in 4.3.
   - `components/<Series>.tsx`: a page component that calls `usePlayPage` and renders through
     the our-world `Frame`. Use `useTapOne` for a one-right-answer row. Also `make<Series>(id)`
     calling `makeLessonGame`, and a `<Series>Icon` using `TotIcon`.
   - `series.tsx`: two lines per card.
   - `cards/`, `NEW-CLIPS.json`.
2. Pick a new, unique class prefix and add its section to `styles/tot.css`, or a new CSS file
   imported in `playlab.css`. Check the prefix with a grep, because class prefixes are global.
3. Wire each card as above. Add a `GAME_SERIES` entry with its category.
4. Keep the kit rules: no fail state, a pulse after one miss, `instr-try-again` on a wrong tap,
   and `storeKey` `<series>-<key>-progress`.

**Change the hint rule:** `hint = !found && misses >= 1` (`TotKit.tsx:87`) applies to every
`useTapOne` page. Peek-a-Boo has its own rule (two wrong peeks).

**Change sizes:** edit the `--tot-*` variables in `.tot-play` and the two container queries.
Check landscape, a short phone and portrait.

Keep in sync: `LESSONS` titles ↔ `games.ts` titles; thing ids ↔ `FLUENT_PICTURE` and
`WORD_CLIPS`; series clip ids ↔ `manifest.json` ↔ `NEW-CLIPS.json`; How to Play steps ↔
`cards/*.how-to-play.json` ↔ `howToPlay.ts`.

## 10. Gotchas

- `useTapOne` must get the same `p` that the page passes to `Frame`. Its `refs` are the elements
  the hand points at. The page must set `t.refs.current[k]` on each choice or the hand has no target.
- `p.miss()` (from `usePlayPage`) plays `playIncorrectSound` and counts the miss. Calling the
  round's `onMiss` directly (as Peek-a-Boo does) counts the miss with no sound.
- `makeLessonGame` creates the zustand store at module load (one `createModuleStore` call for
  each card). Do not call it inside a component.
- The `Mini` built by `makeLessonGame` ignores the `id` prop that `NgShell` passes. It always
  shows the two `pics`.
- `TotIcon` is rendered on the Library page, where `playlab.css` is not loaded. Keep it inline
  SVG with Tailwind classes only.
- `wordClip(thing)` does not always return a `name-*` clip:
  - 43 of the 65 thing ids used by the series map to `treat-word-*`, alphabet `word-<letter>`,
    `blend-word-*` or `leo-shape-*` clips.
  - `GAME_DEV.md` says the treat words are mis-cut and the alphabet words start with a letter
    sound.
  - Eight of these ids (butterfly, duck, fish, flower, heart, moon, star, tree) have a recorded
    `name-*` clip that is not used. Not checked by ear.
- `games.ts` titles are typed by hand and must match `LESSONS[id].title`. Nothing checks this.

## 11. Code health (audit, Dec 4 2026)

### Dead code

<!-- AUTO:DEAD-CODE -->

_Generated Dec 5, 2026 by a whole-`src` import scan (unused exports, unreachable files), `tsc --noUnusedLocals --noUnusedParameters`, and a copy-paste finder (10+ identical code lines). Re-run before acting on it: the code may have moved on._

**Unused exports (nothing in `src` imports them, and they are not used in their own file):**

- None.

**Self-check functions with no caller** (the data checks `GAME_DEV.md` asks for — keep them, but nothing runs them today, so the data is not actually checked):

- None in this folder.

**Exported but only used inside their own file** (the `export` keyword can go; low priority):

- None.

**Unused locals / parameters (tsc):**

- None.

**Files no code imports:**

- None.

**Copy-pasted blocks (10+ identical code lines):**

- None.

<!-- /AUTO:DEAD-CODE -->

- `styles/tot.css:58` and `styles/tot.css:94`: `.tot-big` is declared twice (layout at 58,
  button reset at 94). Not dead, but split for no reason. Merge into one rule.
- No `fdm-` rules exist in any CSS file, even though the header comment (`tot.css:3`) lists
  `fdm-` as a prefix. Several other class names are also set but style nothing (grep over all
  `.css` in `src`):
  - `fdm-game`, `fdm-play` and `fdm-animal` (set in `FeedMe.tsx`).
  - The `<x>-game` classes passed as `cls` (`bgs-game`, `gtg-game`, `pkb-game`, `mki-game`),
    and `owd-game`.
  - `bgs-row` and `pkb-row`.

  They are harmless hooks. Either keep them as hooks on purpose, or drop them.

### Duplication

- The five series kits repeat the same boilerplate.
  - In `constants/rounds.ts`: `ModuleId` / `MODULE_IDS` / `VOICE` / `Lesson` / the `MODULES`
    map, `TRY = "instr-try-again"`, and a local `need()` in each `checkRounds`.
    - `big-small/constants/rounds.ts:19–76`, `feed-me/constants/rounds.ts:17–92`,
      `goes-together/constants/rounds.ts:17–96`, `peek-a-boo/constants/rounds.ts:19–83`,
      `make-it/constants/rounds.ts:19–75`.
    - The `ng` kit already has `roundChecker()` (`shared/kits/ng/constants/kit.ts:60`) for the
      `need` helper.
  - `sayOf = (thing) => wordClip(thing) ?? ""` is copied in four kits
    (`feed-me/constants/rounds.ts:94`, `goes-together/constants/rounds.ts:98`,
    `peek-a-boo/constants/rounds.ts:83`, `make-it/constants/rounds.ts:75`).
  - Suggested fix: add a `lessonModules(LESSONS, prefix)` helper and `sayOf` to `TotKit.tsx`,
    and use `roundChecker()`.
- `make<Series>` and `<Series>Icon` have the same shape in all five kits
  (`BigSmall.tsx:169–194`, `FeedMe.tsx:104–125`, `GoesTogether.tsx:113–136`,
  `PeekABoo.tsx:156–179`, `MakeIt.tsx:188–211`). Only the store prefix, the `cls` and the two
  pictures differ. A `makeTotSeries({ prefix, LESSONS, MODULES, ROUNDS, VOICE, Page, pics, world })`
  in the kit would remove about 20 lines from each.
- The choice-row JSX (motion button `.tot-slot`, `owd-wiggle` span keyed on the wiggle count,
  `.tot-card` with `is-found` / `is-pulse`) is copied in `FeedMe.tsx:69–98`,
  `GoesTogether.tsx:82–107` and `BigSmall.tsx:134–163`. Move a `<TotChoices>` component next to
  `useTapOne`.

### Oversized / mixed responsibilities

None found. `TotKit.tsx` is 182 lines; no function is over 60 lines.

### Security

None found. No `innerHTML`, `eval`, fetch, `postMessage` or URL input. Persisted progress goes
through `createModuleStore`'s `merge` (`numberMap`, 1–3), so a tampered `localStorage` value is dropped.

### Other issues noticed

- `styles/tot.css:236–246`: `.pkb-cover` carries `filter: drop-shadow(...)` while it moves
  (transform transition on lift, `owd-wiggle` when `.is-hint`). `GAME_DEV.md` says to animate
  only transform and opacity; a filter on a moving element repaints every frame on slow
  tablets. Bake the shadow into a sibling element or the picture, as `.bgs-thing` does (line 163).
- The series self-checks (`checkRounds`) are never called. See each series doc. The kit could
  host one `checkTotSeries()` that runs all five, called from a shared check script or a test.
