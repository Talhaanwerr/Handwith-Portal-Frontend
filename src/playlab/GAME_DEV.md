# PlayLab game development

Games live inside the Handwith Portal frontend. Kids open them from Super Admin **Library** (`/super-admin/library`). Clicking a card goes to `/play/<game-id>` (full screen, no sidebar).

This file is the source of truth for **where code, CSS, and assets go**. Ignore older comments that mention `src/games/`, `src/app/games/`, or a separate PlayLab app — those paths are gone.

---

## Paste this at the start of every Claude prompt

```
Read Handwith-Portal-Frontend/src/playlab/GAME_DEV.md (or src/playlab/GAME_DEV.md if the repo root is the frontend) and follow it before writing any code.

Stay inside PlayLab game files. Do not change portal auth, backend, next.config, or global html/body CSS.

Task: <describe the game or the change>
```

If you only have the frontend folder open, the path is `src/playlab/GAME_DEV.md`.

---

## Do not touch

- Backend (`Handwith-Portal-Backend`)
- Auth, login, cookies, API client, `proxy.ts`
- Super Admin pages other than Library wiring listed below
- `html` / `body` rules of any kind — the portal page must keep scrolling
- `src/app/globals.css` unless you are adding a **shared PlayLab color token** that several games need (ask first)
- New npm packages (framer-motion and howler are already installed)

---

## Folders

```
Handwith-Portal-Frontend/
├── public/games/<game-id>/     ← images, photos (URL = /games/<game-id>/...)
├── public/audio/               ← shared audio files if a game needs them
└── src/
    ├── playlab/
    │   ├── GAME_DEV.md         ← this file
    │   ├── playlab.css         ← import each game's CSS here
    │   ├── shared/             ← reuse only; do not fork per game
    │   └── games/<game-id>/    ← YOUR game lives here
    ├── constants/games.ts      ← Library card list (required)
    ├── features/super-admin/library/GamePlayer.tsx  ← loader map (required)
    └── app/(play)/play/[gameId]/page.tsx            ← already dynamic; do not add a new page
```

**Aliases** (use these, not long relative paths):

| Alias         | Folder                                                 |
| ------------- | ------------------------------------------------------ |
| `@games/...`  | `src/playlab/games/...`                                |
| `@shared/...` | `src/playlab/shared/...`                               |
| `@/...`       | `src/...` (portal only; games should rarely need this) |

---

## New game checklist

Copy the shape of `src/playlab/games/magnet-match/` (clean, typical size).

`<game-id>` = kebab-case, URL-safe, unique. Example: `star-catch`. Then the play URL is `/play/star-catch`.

### 1. Game folder

Create:

```
src/playlab/games/<game-id>/
  <PascalCase>Game.tsx      ← root client component, named export
  styles/<game-id>.css
  store/...Store.ts         ← optional zustand (or local state)
  constants/
  components/
```

Root component **must**:

- start with `"use client"`
- wrap screens in `GameStage` from `@shared/components/game/GameStage`
- call `useGameSession(...)` from `@shared/hooks/useGameSession`
- send “back to library” through `PORTAL_ROUTE` from `@shared/constants/routes` (`router.replace(PORTAL_ROUTE)`). Never hardcode `/super-admin/library` in random buttons
- use `framer-motion` `PAGE_TRANSITION` from `@shared/constants/transitions` like the other games

Export name examples already in the repo:

| game-id          | export                |
| ---------------- | --------------------- |
| `letter-tracing` | `LetterTracingGame`   |
| `jungle-spy`     | `JungleSpyGame`       |
| `letter-hunt`    | `LetterHuntGame`      |
| `magnet-match`   | `MagnetMatchGame`     |
| `dino-dig`       | `AlphabetDinoDigGame` |
| `feed-the-shark` | `FeedTheSharkGame`    |

### 2. CSS

- Put **all game-specific CSS** in `src/playlab/games/<game-id>/styles/<game-id>.css`
- Add one line to `src/playlab/playlab.css`:

```css
@import "./games/<game-id>/styles/<game-id>.css";
```

- Do **not** import that CSS from `globals.css` or the Super Admin layout
- Do **not** use `html` / `body` selectors
- Prefer classes scoped to the game (prefix with the game id, e.g. `.star-catch-board`)
- Shared look: Tailwind tokens already on the PlayLab `@theme` in `src/app/globals.css` (`font-rounded`, `bg-mint`, `bg-lavender`, …)

`playlab.css` is imported by `src/app/(play)/layout.tsx` and by `GamePlayer.tsx` (so games also style correctly on the Library and homework play pages). The play layout wraps the game in `.pl-shell` (full viewport, overflow hidden). Do not copy that shell into the game.

### 3. Images / audio files

| What               | Where                        | URL in code                 |
| ------------------ | ---------------------------- | --------------------------- |
| Game images        | `public/games/<game-id>/...` | `/games/<game-id>/file.png` |
| Shared audio files | `public/audio/...`           | `/audio/file.mp3`           |

Most SFX are generated in code via `@shared/audio/sfx`. Voice lines: `@shared/audio/voice` — every clip is listed in `src/playlab/shared/audio/manifest.json` and plays its MP3 from `public/audio/`. Browser speech is **off**: a clip with no recording is silent, so add and record every line before shipping. Do not invent a second audio system.

### 4. Wire it into Library (required — game will not show/load without this)

**A.** Card on `/super-admin/library` — `src/constants/games.ts`:

```ts
{
  id: "<game-id>",
  title: "Visible title",
  description: "One short line",
  glyph: "⭐",
  route: "/play/<game-id>",
  colors: { bg: "#...", border: "#...", text: "#..." },
}
```

`id` must match the folder name (or, for a series card, its line in the kit's `series.tsx`) and the `GamePlayer` loader key.

**B.** Loader — `src/features/super-admin/library/GamePlayer.tsx`, add to `GAME_LOADERS`:

```ts
"<game-id>": () =>
  import("@games/<game-id>/<PascalCase>Game").then((m) => m.<ExportedName>),
```

Do **not** use `next/dynamic` with `ssr: false` (Next.js 16 rejects it here). Follow the existing `React.lazy` + `Suspense` map in `GamePlayer.tsx`.

**C.** Card icon — add a scene to `GAME_SCENE_ICONS` in `src/playlab/shared/components/icons/GameSceneIcons.tsx` (otherwise the card falls back to the emoji `glyph`). Build it from the game's own art, and use inline `style` for any new colour: the Library page does not load `playlab.css`.

You do **not** add `src/app/play/<game-id>/page.tsx`. One dynamic route already exists: `src/app/(play)/play/[gameId]/page.tsx`.

---

## Where things live (restructured Dec 1, 2026)

`src/playlab/games/` holds **real games only**: every folder is one game with one `<PascalCase>Game.tsx` root. Everything games share lives in `src/playlab/shared/`:

| Folder                | What it is                                                                                                                                                                                                                                             |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `shared/kits/ng`      | The NgShell kit (`NgShell`, `NgStage`, `NgKit`, `NgHome`, `NgComplete`, `NgCheckpoint`, `createModuleStore`, `roundProps`, `usePlayPage`). Its CSS is `shared/kits/ng/styles/ng.css` (`ng-`) and `sum-parts.css`                                       |
| `shared/kits/bricks`  | The SVG brick engine (`BrickShell`, `BrickBoard`, `RoundWin` …) the `brick-*` games share                                                                                                                                                              |
| `shared/kits/show`    | The phonics show stage (`ShowStage`, `ShowGuide`, `ShowScreens`, `showStore`, `show.css`) — phonics-show, sound-show, odd-sound                                                                                                                        |
| `shared/kits/plane`   | The plane pieces (`SeatParts`, `CabinWorld`, rounds) — plane-seats, plane-trip, plane-snacks                                                                                                                                                           |
| `shared/kits/tracing` | Letter shapes and the tracing canvas (`letterData`, `TracingCanvas`, `AnchorArt`, phonics) — letter-tracing, ocean-abc, Space ABC's vocabulary                                                                                                         |
| `shared/kits/puzzles` | `PuzzleShell` and its screens, the round cheer (`Cheer`), `JfStage` (playroom, leave pill) — jigsaw-fun and tangram-town                                                                                                                               |
| `shared/kits/<kit>`   | Lesson kits: `word-lesson`, `word-builder`, `rainbow-words`, `our-world`, `try-it`, `sticker-studio`, `shape-lesson`, `tot-kit` (+ `big-small`, `feed-me`, `goes-together`, `peek-a-boo`, `make-it`), `magic-colours`, `fruit-puzzles`, `paint-studio` |
| `shared/worlds`       | Backdrops several games use: `construction`, `pirate`, `arctic`, `dubai`, `candy-world`, `NgWorlds` (playroom, park), `ClassroomScene`, `SiteScene`, `SpaceScene`, `RocketParts`, the rhyme worlds (`Rym`, `Ryn`, `Rrk`, `Ryh`)                        |
| `shared/art`          | Pictures several games use: `PictureArt`, `candy/` (CandyDefs, VocabArt, CandyArt), `rhyme/` (RhymePic, words), `Teacher`, `CrossMark`, `paintColors`, `spaceVocab`                                                                                    |

**Series cards.** A Library card that is just a kit with one key (Rainbow Words: Red, Paint My Ride: Sea, First Words: Animals …) has **no folder**. Its game and card picture are two lines in that kit's `series.tsx`; `GamePlayer` and `GameSceneIcons` import them from there. To add a card: add its two lines to the kit's `series.tsx`, then wire it like any game (`games.ts`, `GamePlayer`, `GameSceneIcons`). Its notes live in the kit's `cards/` folder (`<id>.how-to-play.json`, `<id>.new-clips.json`).

**Rule: a game never imports from another game, and `shared/` never imports from a game** (the only exception is the card registry `GameSceneIcons.tsx`, which lists every game's picture). As of Dec 1, 2026 there are none. If two games need the same thing, move it into `shared/` (`kits`, `worlds`, `art`, `hooks`, `utils`) — with the data it needs.

**Hint hand timing** (`@shared/hooks/useIdleHand`): a game's FIRST hint shows at once, one time only; every later hint waits 10 s without a touch. Use `useIdleHand(armed, resetKey)`; a game that times its own hand uses `handDelay()` and `markHandShown()`. No other delays.

`NEW-CLIPS.json` and `HOW-TO-PLAY.json` in a game folder (or a kit's `cards/`) are notes for recording and for people; nothing in the code reads them.

**Per-game developer notes (`game-dev/`).** Every game folder and every kit folder has a `game-dev/README.md` (added Dec 4, 2026): what the child does, how the game is wired into the portal, a file map, the screen flow, store, data model and component tree, the round lifecycle, lessons, audio, layout, step-by-step recipes for extending it, gotchas, and a code-health audit. **Read it before changing a game, and update it in the same change.** A game built on a kit links to the kit's own `game-dev/README.md`. The block between `<!-- AUTO:DEAD-CODE -->` and `<!-- /AUTO:DEAD-CODE -->` was generated by a scan; re-run a scan rather than trusting it after the code has moved on. Nothing reads these files at build time. The repo-wide summary of that audit (security, dead code, duplication, shared code styled by one game's CSS, bugs, and what to fix first) is `CODE-HEALTH.md` in this folder.

The old `games/registry.ts` copy of the game list is gone (nothing read it). `src/constants/games.ts` is the only list.

---

## Shared code (reuse, don’t duplicate)

| Need                                            | Use                                                            |
| ----------------------------------------------- | -------------------------------------------------------------- |
| Full-screen stage + rotate prompt               | `@shared/components/game/GameStage`                            |
| Music, audio init, browser back inside the game | `@shared/hooks/useGameSession`                                 |
| Exit to Library                                 | `PORTAL_ROUTE` from `@shared/constants/routes`                 |
| Buttons, progress, stars, start options         | `@shared/components/ui/*`                                      |
| Celebration overlay / sparkles                  | `@shared/components/game/*`, `@shared/components/animations/*` |
| Click / correct / wrong SFX                     | `@shared/audio/sfx`                                            |
| Spoken clips                                    | `@shared/audio/voice`                                          |
| Shuffle / pointer helpers                       | `@shared/utils/*`                                              |

Change `src/playlab/shared/` only when **every** game should get the change. A one-game helper stays in that game’s folder.

More shared pieces the newer games are built from:

| Need                                         | Use                                                        |
| -------------------------------------------- | ---------------------------------------------------------- |
| Back / Back to Games pills                   | `NavPillButton` from `@shared/components/ui/NavPillButton` |
| Difficulty / module picker                   | `ChoiceScreen` from `@shared/components/game/ChoiceScreen` |
| A lesson's painted start menu                | `PlaceMenu` from `@shared/components/game/PlaceMenu`       |
| Drag and drop                                | `useDragDrop` from `@shared/hooks/useDragDrop`             |
| The guide hand that shows the first move     | `TeachingHand` from `@shared/components/game/TeachingHand` |
| Mid-game cheer (dim, confetti, figure rises) | `FigureBreak` from `@shared/components/game/FigureBreak`   |
| Spoken instructions when a screen opens      | `useSayOnEnter` from `@shared/hooks/useSayOnEnter`         |
| Praise words                                 | `cheerFor(seed)` from `@shared/audio/cheers`               |
| Checking saved progress on load              | `@shared/utils/persisted` in the store's `merge`           |
| Pictures                                     | `Picture` from `@shared/art/PictureArt`                    |
| Worlds                                       | `@shared/worlds/*` (construction, pirate, arctic, …)       |

---

## Be wary of — lessons from the last games

Every point below is a bug that actually shipped or nearly shipped. Read this before building.

### Things that break silently

- **Class prefixes are global.** Every game's CSS loads on every play page. `fs-` is Feed the Shark's and `mm-` is Magnet Match's; reusing them painted another game's rules onto new boards. Grep `src/playlab` for a prefix before choosing it. Shared class names (e.g. `.dc-teacher*`) must be restated under your game's wrapper, never bare.
- **Same specificity, later rule wins.** A rule early in your file loses to a shared rule written later (e.g. `.mz-board`, `.mz-number`). If a style "does nothing", check this first; use two classes.
- **Do not use `<AnimatePresence mode="wait">` for the screen router.** A second screen change while one screen is still leaving can leave the old screen on show for good. Let screens cross-fade (no `mode`) and give the exit `pointerEvents: "none"`:
  ```ts
  const SCREEN = {
    ...PAGE_TRANSITION,
    exit: { ...PAGE_TRANSITION.exit, pointerEvents: "none" as const },
  };
  ```
- **A spring takes exactly two keyframes.** `animate={{ scale: [0.6, 1.1, 1] }}` with `type: "spring"` throws at runtime, and only when that screen opens. Use a tween for three or more keyframes.
- **Validate saved progress.** A stale saved level id crashed Blend & Seek. Every persisted store needs a `merge` that checks ids and numbers.

### Lag

- **No React render per finger move or per tap across the whole board.** 36 animated tiles re-rendering per tap cost ~2 s per tap on a slow phone. Memoise tiles, make them plain buttons, and run shakes with `el.animate(...)`.
- **Drag with `useDragDrop`**; it moves the ghost by CSS variables with no render per move. Taps must never count as drops, and a drop only counts if the thing moved.
- **Animate only `transform` and `opacity`.** Confetti animating `top` stalled win screens. No `filter` on moving things, no `will-change`.
- Known open issue: SFX are synthesised on the main thread (`shared/audio/sfx.ts`), so a win frame can still stall briefly on slow phones.

### Layout

- **Check five screens**: phone sideways 568 × 320 (the hardest), phone upright 320 × 568, a tall phone, a tablet, a desktop.
- **Size from the smaller side**, e.g. `min(100dvh - …, 100vw - …)`, and keep tap targets at 44–48 px or more on the 568 × 320 phone.
- **The pinned pills own the top corners.** Reserve ~68 px at the top; nothing tappable underneath them.
- **Move animated figures with margins or `left`/`bottom`, never a centring `transform`** — Framer overwrites it, and a photo with `mix-blend-mode` shows a white box.

### Game logic

- **Make level data check itself.** Derive answers from the data (never store them twice) and write a check that proves every level is solvable and fair — Math Maze's `checkMaze`, Sorting Food's `checkActivity`.
- **Wrong answers:** a wrong choice stays crossed out and cannot be tapped again; a right answer tapped too early only shakes.
- **No `Math.random` at render time.** Use a deterministic hash or generate content ahead of time.
- **Back goes to the game's home or picker**, not to the previous level. Use the pill navigation, never `CornerControls`' ✕ and pause.
- **The last round ends on `GameEnd`** (`shared/components/game/GameEnd.tsx`; `NgComplete` and `PuzzleShell` already use it): the game's own scene, confetti, nothing to press, and the Library opens its report card on top. Never a "Well done" card, a star count or a Play again button of the game's own.

### Audio

- **Screen text comes from `clipText(id)`**, never typed a second time; praise comes from `cheerFor()`, never a private list.
- **Object words** come from `public/audio/names/` (`name-*` clips). Candy ABC's `treats/word-*` files are mis-cut, and the alphabet `words/` files start with a letter sound.
- **Letter names** (`letters/`) and **letter sounds** (`phonics/`) are different recordings. Never alias one to the other.

### Before you call it done

1. `npx tsc --noEmit -p tsconfig.json` — an error only in `.next/dev/types/validator.ts` is dev-server noise; delete that file.
2. `npx eslint src/playlab` and `npx prettier --check "src/playlab/**/*.{ts,tsx,css}"`.
3. `npx next build`.
4. Play it end to end at all five screen sizes, including a slowed-down phone.
5. Commit the game **together with** anything it imports from other uncommitted games — the games borrow from each other, and a partial commit breaks the build.

---

## Editing an existing game

Stay in `src/playlab/games/<that-game-id>/` plus its CSS import in `playlab.css` if you add a new stylesheet (prefer one CSS file per game).

Do not restyle the Library grid unless the task is the Library card. Cards are `src/features/super-admin/library/GameCard.tsx` + `src/constants/games.ts`.

---

## How to run and open a game

From `Handwith-Portal-Frontend`:

```bash
npm run dev
```

App: `http://localhost:3007`  
Library: `http://localhost:3007/super-admin/library`  
Game: `http://localhost:3007/play/<game-id>`

Log in as super-admin first. The play route is full-screen; “exit” must go to Library via `PORTAL_ROUTE`.
