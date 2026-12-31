# Cursor Pitfalls

Living list of bugs we already hit and fixed.
Cursor must read this before changing related code.
When a new issue is fixed, append a new point at the bottom.
Copy this file into new projects so the same mistakes are not repeated.

## How to use

1. Before touching auth, API client, CSP, env, mailer, storage, ports, or login forms, check this file
2. After fixing any real bug, add one clear point here
3. Keep points short and practical
4. Write what went wrong and what the correct pattern is

## Resolved issues

1. S3 storage provider must not be constructed when `STORAGE_DRIVER=local`. Never call `getOrThrow` for `S3_BUCKET` or other S3 env vars unless `STORAGE_DRIVER=s3`. Local mode must work with S3 env vars missing or commented out.

2. Frontend CSP `connect-src` must allow the API origin only, such as `http://localhost:4600`. Do not put the full path `http://localhost:4600/api/v1` in CSP. Path-based CSP values block requests like `/auth/login`.

3. API client must not treat every `401` as an expired session. Public auth routes such as `/auth/login`, `/auth/refresh`, `/auth/forgot-password`, `/auth/reset-password`, `/auth/verify-email`, and `/auth/select-tenant` must return the error to the UI. Do not silent-refresh and redirect to login on those routes. Wrong password must show an inline invalid credentials error, not refresh the page.

4. Login must not enforce password strength rules. Do not use `@MinLength(8)`, complexity regex, or similar on login DTOs or login form schemas. Login only needs required email, required password, and a max length DoS guard. Password strength belongs only on password create or change flows such as reset password, change password, register, and accept invite.

5. Do not allow `image/svg+xml` uploads by default. SVG can carry scripts and become an XSS risk when served from the same origin.

6. `/auth/refresh` must not require `refreshToken` in the request body. The refresh token comes from the httpOnly `rt` cookie. Keep body field optional for Swagger/curl only. A required body field causes `400 refreshToken should not be empty`, which breaks session restore after login and bounces users back to dashboard/login when protected pages call the API.

7. Access tokens are in-memory only. After login full-page redirects, call `initialize()` on app mount via an AuthProvider. Without this, the access token is lost, APIs return 401, refresh is attempted, and navigation appears to snap back to the dashboard when the session cookie still exists.

8. PlayLab game CSS sets `html, body { overflow: hidden; height: 100% }` in base.css. Do NOT import this file globally — it breaks the portal's scroll. Instead, wrap games in `.pl-shell { position: fixed; inset: 0; overflow: hidden }` and import only game-specific CSS files. See `src/playlab/playlab.css` and `src/app/(play)/layout.tsx`.

9. React 19 changed `useRef<T>(null)` to return `RefObject<T | null>`, not `RefObject<T>`. Functions that return a ref must use `RefObject<T | null>` in their signature. PlayLab's `useElementSize` was the affected hook during migration.

10. After login, do not blindly honor `?redirect=/dashboard`. Unauthenticated visits to `/` or `/dashboard` stamp that query param, so a SUPER_ADMIN would land in the tenant app. Resolve the destination with `getPostLoginPath(role, redirectTo)`: super admins go to `/super-admin/dashboard` unless the redirect is a super-admin (or `/play`) path. Root `/` must also role-route, never hardcode `/dashboard`.

11. `next/dynamic(..., { ssr: false })` is not allowed in Server Components (Next.js 16). Put the dynamic imports in a Client Component (`"use client"`) and render that from the page.

12. A blend clip aliased by LETTER is not the same sound in every word. `a` in cake, `i` in mice, `c` in juice and `ch` in chef are long vowels, a soft c and "sh", so aliasing them to `phonics-a`, `phonics-i`, `phonics-c` or the `ch` recording teaches the wrong sound. Check the word, not just the letter, before aliasing a `blend-sound-*` clip.

13. Never key two sibling elements from the same counter. On & Off keyed both its gliding piece and its `PieceBurst` by the same flight id, so a correct drop rendered two siblings with key `1` ("Encountered two children with the same key"). Namespace the keys (`glide-${id}`, `burst-${id}`).

14. A queued voice line must not count its own start as a stop. `sayAfter` dropped every line queued behind another one ("Fill the tank with" never said the number): the first queued line's `playClip` called `stopVoice`, which bumped the generation the next queued line checked. Only a real stop (Back, a reaction, a new screen) may empty the queue.
15. A CSS `@container` query can only style elements INSIDE the container it asks about. A game's chrome (the `NavPillButton`, and Shapes & Pictures' red help button) is rendered next to the canvas, not inside it, so container-query rules for it silently never apply — the button stayed in the corner it was supposed to leave on a tall screen. Query the viewport with `@media (max-aspect-ratio: 1 / 1)` for chrome, and keep `@container` for what is drawn inside the canvas.

16. `UserMenu` must route by role. Super Admin My Profile and Settings must go to `/super-admin/profile` and `/super-admin/settings`. Never hardcode `/profile` or `/settings` for Super Admin or the tenant layout/sidebar will load.

17. Login form: do not show required asterisks on email/password. Password fields should include a show/hide eye toggle.

18. Tenant create/edit: require currency PKR or USD on create; show slug and currency read-only on edit; timezone dropdown is Pakistan only (`Asia/Karachi`) and preselected; custom domain must be a real hostname (reject values like `abc`); tenant `name` must be unique like slug (trimmed; backend `findFirst`); subdomain is optional on create. Local `.env.local` must set `API_PROXY_TARGET=http://localhost:4601` so create hits local Nest — Railway production ignores local uniqueness fixes and was allowing duplicate names like `abc`.

19. Super Admin dashboard must not use fake placeholder stats or fake recent logs. Use `GET /tenants/stats` and real `GET /audit-logs`. Show `0` when empty, never blank dashes for counts that exist in the DB.

20. Status filter chips that waste horizontal space on list pages should be a compact dropdown instead.

21. Table page size is a shared preference (`useTablePageSize`, min 3 max 20) controlled from Settings. List tables must use that page size with FE+BE pagination, not hardcoded limits.

22. Super Admin Feature Flags / Users / Profile: do not call tenant-scoped APIs that need `X-Tenant-ID`. Profile save uses `PATCH /users/me`. Feature Flags UI has no Create Flag — pick a tenant and enable/disable product flags. Tenant Feature Flags page is read-only.

23. Create Tenant form must collect owner name + email. After create, owner gets invite email; until SA Activates the tenant, owner login must land on `/account-pending` (session cookie `tenantStatus=PENDING`). Tenant detail needs Delete (soft-delete) plus Activate.

24. Super Admin Users table shows Tenants & Roles (not just SUPER ADMIN / Tenant User) and supports soft-delete. Audit Logs / Activity Logs use mapped actorName + eye detail dialog; SA audit is platform-scoped only.

25. Do not run `next build` while `next dev` is writing types: tsconfig includes `.next/dev/types`, and a half-rewritten `validator.ts` fails the build with errors that are not in `src`. Stop the dev server (or let it finish compiling) before building.

26. Never cast `Object.fromEntries(...)` to `Record<Union, T>` — strict TS rejects it as a mistaken conversion. Build the record with each key written out (or a typed reducer).

27. A game's "Back to Games" must return to the page that opened it. Pass `exitTo` to `GamePlayer` on every play page (Library lesson/game, therapy homework); it sets `PORTAL_ROUTE` for the game. Without it, parents are sent to `/super-admin/library` and bounced to login.

28. A CSS variable set inside `@container ng (...)` only applies to elements INSIDE the container. Setting it on a game wrapper that sits outside `.ng-root` (e.g. `.apa-game`, `.ps-game`) silently does nothing, so phone sizes never applied. Set such variables on the play screen class (`.ps-play`, `.gs-play`, `.mgc-play`).

29. Leaving a game must stop the voice as well as the music (`useGameSession` now does both), and `stopVoice()` must cancel browser speech too: lines flagged `speakUntilRecorded` otherwise kept talking over the next screen or the Library page.

30. A hint hand that is "dismissed for good" on the first touch (a `touches > 0` early return, a `hintDismissedRef`) breaks the PlayLab rule: after the first instant hint, the hand must come back after 10 s with no touch. Restart the `handDelay()` wait on every touch instead of turning the hand off (shape-match `useDemoHand`, magnet-match `MagnetLevel`).

31. After a merge or branch switch, if `next dev` returns 404 for every `/library/*` sub-page while `/library` itself loads, the Turbopack dev cache in `.next/dev` is stale (Next 16 keeps it across restarts). Stop the dev server, move or delete `.next/dev` (not the whole `.next`), and start it again.

32. `LibraryProvider` must re-read the `library-session` cookie when the library auth store's user changes. Login soft-navigates (`router.replace`), the layout's provider does not re-render, and the header stayed signed-out until a reload. It now reads the cookie in a `useMemo` keyed on that user.

33. A `position: fixed` overlay rendered inside an element with `backdrop-filter` (the sticky library header's `backdrop-blur`) is positioned and clipped against that element, not the viewport. Portal such overlays to `document.body` (the header's phone side panel does).

34. Every signed-in library page must be listed in `LIBRARY_PROTECTED_PREFIXES` in `src/proxy.ts`. `/library/profile` (Account, Plan) was missing, so it fell through to the portal check and a library-only parent was sent to the portal `/login`. A new library route that needs a parent goes in that list.

- Game audio (`/audio/*.mp3`) went through the auth proxy and was redirected to /login for signed-out players, so every narrator clip failed silently. The proxy matcher must skip media/static files (mp3, wav, mp4, json, glb, fonts). Game music is a blob: WAV, so CSP needs `media-src blob:` and `connect-src blob:`.

- A Play button that calls `router.push` must stay busy until the new page is on screen: `router.push` returns at once, so clearing the spinner right after it (and only setting it after the first awaits) left the lesson Play button looking dead for 10+ seconds. Set busy on the first tap and wrap the push in `useTransition` (see `use-lesson-launch.tsx`).
- Every way out of the lesson player must complete the session. The player bar's ✕ (`onLeave`) only navigated, so leaving that way never saved the play (endedAt/durationSecs stayed NULL, dashboard showed 0 s). Call `finishPlay()` before leaving.
- A page with its own Play flow must start from the active child (`useActiveChildStore`), never `kids[0]`. The lesson and game pages opened a "Who is playing?" box that pre-picked the first child, so a parent who chose a child on the dashboard played (and was saved) as someone else. Set the active child in `beginSessionAndPlay` too.
- The player's ✕ must not be able to fire twice. It ended the lesson, then a second tap (or a double press) left the page and the end card only flashed. While the end card is up, `onLeave` is undefined and the ✕ is hidden and disabled; the card's Home button leaves.
- Swapping login ↔ sign up with `router.push` remounts the whole page in dev (long tasks of 0.6 s+). Both forms live on one screen (`LibraryAuthScreen`) and swap with `window.history.pushState`, which Next syncs into `usePathname`. A click guard read from React state does not stop a double click (state has not re-rendered yet): use a ref (`pendingHref`).
- Any `/library/*` address that is not a page must stay in the Library. It fell through to the portal rule in `src/proxy.ts` and sent parents to the staff `/login`. The proxy now passes other `/library/` paths through to `app/(library)/library/[...missing]`, which shows the Library 404.
- A dialog that appears after its opener is hidden (the end card after the ✕) must take focus itself (`tabIndex={-1}` + `focus()` on mount), or keyboard focus drops to the page body.
- A date of birth needs `max={today}` on the date box and a check on the typed value: the box's max only limits the picker, and the backend saves any date (a child showed "0 years · born Dec 17, 2026"). Add and Edit share `ChildForm`, which does both.
- After creating a child, make them the active child (`setChildId`) and put them in the children cache before leaving the form. Otherwise the dashboard keeps showing the previous child.
- The Library header must not trust the `library-session` cookie or a staff portal session. The cookie outlives an expired sign-in, and a portal (staff) user has no Library account, so the header said `Log out` on the Log in page while every parent page bounced to log in. `useLibraryAuthStore().check()` confirms the session once per load (refresh + me) and sets `status`; the header shows account links only when `status === "signedIn"` and nothing while `checking`. The Library ignores portal sessions; members' and visitors-only pages are listed in `src/lib/library-routes.ts`.
- The backend swaps the Library refresh token on every `/library/auth/refresh` and deletes the old one at once (no grace period). A page change that cut off a refresh lost the new `lrt` cookie, so the next refresh got 401 and the parent was logged out after a few quick clicks. `refreshLibrarySession()` sends the refresh with `keepalive: true` (it finishes and stores the cookie even after the page is left) and retries a 401 once after 800 ms; only a 401/403 ends the session, while network errors and 5xx keep it (`kind: "unreachable"`).
- An animal named in `ANIMAL_PHOTO` (`PictureArt.tsx`) is drawn by `totPhoto()` from `/games/toddler/photos/<name>.webp`, a square cut-out, not from the original jpg. A name without that webp shows a blank card and nothing fails in the type check (the tiger did). Add the webp with the name, and check that the picture file exists.
- An id in `manifest.json` is not proof of a recording: `speakUntilRecorded` entries have no mp3 and speak with the browser voice. Check that the file exists under `public/audio` before a new game uses the line.
- A menu title sized only by the screen's width (`8cqw`) runs off a phone as soon as the name is long ("Where Things Come From"). On one line it also needs its letter count: `NgHome` sets `--ng-title-n` and `ng.css` takes the smaller of `8cqw` and `124cqw / letters`. Check a new long name at 320 and 360 px.
- A game with nobody in the teacher's corner (it hides `.ng-teacher-slot`, or passes `NoGuide`) still loses the bottom quarter of an upright screen: `.ng-main` keeps `bottom: 25cqh` for the teacher. Give the board that room back (`@media (orientation: portrait) { .xxx-game .ng-main { bottom: 4cqh; } }`), or it stays small over an empty floor (Tiny Toy Shop, Number Train, Fuel the Rocket and the compare games all needed it).
- A picture's box can be bigger than what it draws (the rocket is a square with empty sides, pulled wider still with negative margins). Where that box overlaps a neighbour it takes the neighbour's taps, and nothing on screen shows it: in Fuel the Rocket a tap on the fuel tank landed on the rocket. A picture that is never tapped gets `pointer-events: none`; check a button with `document.elementFromPoint` at several points, at every screen size, and in the state where the button is needed (in Burj Lift a child's bubble was drawn over the Down button, but only while that button was not in use).
- A refresh helper must never hand back the token the server has just refused. `refreshLibrarySession()` returned any access token it found in memory as "ok", and the API client calls it after a 401, so the expired token was sent again and `/library/auth/refresh` was never called while a page stayed open: 15 minutes after its last full load every signed-in Library call failed until a reload (a tapped lesson asked to "Set up a child profile", finished plays were not saved, no login page showed). The API client now passes the token the failed request carried (`refreshLibrarySession(refused)`) and only a different token in memory is reused. A reload hides this bug: test sign-in changes with a page left open past the access token's life (15 min).
