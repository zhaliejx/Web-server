# Ajest performance and Altare-inspired UI overhaul

Date: 2026-12-18
Release line: `0.3.0`
Working branch: `rewrite/altare-performance`
Original snapshot: `backup/pre-altare-overhaul-20261218`

## Safety and scope

The original source snapshot is preserved on the backup branch. All implementation
changes belong on the rewrite branch; the default branch is not the target of this work.

Ajest is a Next.js 16 / React 19 application with anime, manga, drama, streaming,
reader, history, provider preferences and offline/PWA behavior. The overhaul
preserves those product capabilities rather than replacing them with a mock UI.

## Changes in this pass

| File | Change | Reason |
| --- | --- | --- |
| `package.json`, `package-lock.json` | Version `0.2.1` → `0.3.0` in manifest and lockfile | Distinguishable, lockfile-consistent overhaul release |
| `src/lib/ajest/client.ts` | Client fetches now respect normal HTTP cache policy instead of forcing `no-store` globally | Allows response cache headers to work |
| `src/lib/ajest/upstream.ts` | Bounded in-memory cache (300 entries), LRU-style eviction, and in-flight request deduplication retained | Prevents unbounded growth from arbitrary search keys |
| `src/app/api/anime/catalog/route.ts` | Public browser/CDN cache headers with stale-while-revalidate | Reuses catalog results |
| `src/app/api/anime/search/route.ts` | Short-lived public cache headers replace `no-store` | HTTP caching now complements server TTL cache |
| `src/lib/ajest/themes.ts` | Added Ice, Teal, Indigo, Sakura, Forest and Neon accents | More appearance choices |
| `src/app/globals.css` | Added matching accent tokens and reduced-motion safeguards | Consistent themes and accessibility |
| `src/app/globals.css` | Reduced hover lift/shadow intensity | Less repaint/compositing work |
| `src/components/ajest/SourceSettings.tsx` | Rebuilt settings as a compact five-tab panel (Appearance, Anime, Manga, Drama, About), with Lucide React icons and reusable provider toggles | Cleaner navigation, less scrolling and consistent SVG iconography |
| `src/components/ajest/Row.tsx` | Home content rails use `content-visibility: auto` with intrinsic size | Defers offscreen rail rendering where supported |
| `src/components/ajest/AnimeCard.tsx`, `src/components/ajest/MangaCard.tsx` | Poster images decode asynchronously while retaining lazy loading | Reduces image decode work on the main rendering path |
| `src/components/ajest/AjestApp.tsx` | Anime, manga and drama views are loaded as independent dynamic chunks | Avoids downloading every medium's screen code on first visit |
| `src/lib/ajest/drama-card.ts` | Extracted shared drama-to-player-card mapping | Keeps the lightweight mapping outside the lazy-loaded drama home module |
| `src/components/ajest/NetflixCatalogView.tsx` | Corrected resolved-entry type narrowing and moved the resolved object outside the React state updater | Fixes TypeScript errors and avoids relying on a state-updater side effect |
| `src/lib/ajest/upstream.ts` | Added an explicit guard for the optional Viki match URL | Fixes strict TypeScript nullability checking |
| `next.config.ts` | Removed `typescript.ignoreBuildErrors` | Production builds can no longer silently ship TypeScript errors |
| `src/components/ajest/DetailView.tsx`, `src/components/ajest/ScheduleView.tsx` | Deferred initial async loading state changes and stabilized the schedule refresh callback | Satisfies React effect rules and avoids cascading render updates |
| `src/components/ui/carousel.tsx` | Defers initial Embla state synchronization until the next animation frame and removes both event listeners on cleanup | Avoids synchronous effect state updates and prevents listener leakage |
| `src/hooks/use-mobile.ts` | Replaced mount-time state mutation with `useSyncExternalStore` over `matchMedia` | Keeps hydration stable and removes an unnecessary render |

## Design direction

The redesign direction is based on the Altare reference: restrained dark surfaces,
clean spacing, clear hierarchy, compact controls, subtle borders and purposeful
accent color. Avoid decorative gradients, oversized cards, emoji controls and
animation that does not communicate state.

Lucide React is already installed. New panel icons should come from
`lucide-react`; do not add a second icon package.

## Performance strategy

1. Reuse cached public catalog/search responses where freshness permits.
2. Keep upstream request deduplication so identical concurrent requests share
   one network operation.
3. Bound in-memory caches so long-lived Node processes do not grow indefinitely.
4. Keep heavy playback/reader code in lazy-loaded chunks.
5. Defer offscreen content rendering and reduce expensive hover effects.
6. Keep provider fallback and video delivery intact; playback latency often
   depends on upstream provider/CDN behavior, not application language.
7. Measure before making claims. A 10x improvement is a target, not a verified result.

## Rust decision

A full Rust rewrite is not justified by the current evidence. The frontend,
React rendering, third-party provider latency and video CDN delivery dominate
many user-visible paths. Replacing those pieces with Rust would add operational
complexity without automatically making the experience faster.

Keep Next.js/React for UI and current route integration. Consider a Rust service
only for a measured CPU-bound workload after profiling proves Node is the bottleneck.

## Validation status

A local dependency install, lint, production build, browser performance trace
and real-device playback regression run have **not yet been executed**. Do not
treat this pass as benchmark-certified or production-ready until CI and playback
checks pass.

## Required next validation

- Run `npm ci`, `npx prisma generate`, `npx tsc --noEmit`, `npm run lint` and `npm run build`.
- Test anime catalog/search and provider failover.
- Test HLS playback, seeking/range requests, next episode and resume history.
- Test MangaDex chapters, MangaFire embed and offline reader behavior.
- Test drama catalog, mirrors and direct HLS.
- Verify settings persistence and all 14 accent themes.
- Compare cold/warm catalog and search latency, JS bundle size, LCP, INP and
  memory over a long browsing session on desktop and a mid-range Android.
- Record baseline and post-change values before describing any speedup.
