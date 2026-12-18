# Ajest performance and Altare-inspired UI overhaul

Date: 2026-12-18
Release line: 0.3.0
Working branch: `rewrite/altare-performance`
Original snapshot: `backup/pre-altare-overhaul-20261218`

## Safety and scope

The original `master` branch was not modified. A backup branch was created at the
exact original commit before implementation. All work in this pass is isolated
on `rewrite/altare-performance`.

The current application is a Next.js 16 / React 19 application, not a small
static anime page. It includes anime, manga, drama, streaming, reader, history,
provider preferences and offline/PWA behavior. The rewrite therefore preserves
those existing product capabilities instead of replacing them with a nonworking
mockup.

## Changes in this pass

| File | Change | Reason |
| --- | --- | --- |
| `package.json` | Version `0.2.1` → `0.3.0` | Distinguishable overhaul release |
| `src/lib/ajest/client.ts` | Client fetches now use the browser's normal HTTP cache policy instead of forcing `no-store` globally | Allows response cache headers to work |
| `src/lib/ajest/upstream.ts` | Bounded in-memory cache (300 entries), LRU-style eviction, and existing in-flight request deduplication retained | Prevents unbounded growth from arbitrary search keys |
| `src/app/api/anime/catalog/route.ts` | Public browser/CDN cache headers with stale-while-revalidate | Reuses catalog results instead of repeatedly waiting on upstream providers |
| `src/app/api/anime/search/route.ts` | Short-lived public cache headers replace `no-store` | Search already has a server TTL cache; HTTP caching now respects it |
| `src/lib/ajest/themes.ts` | Added Ice, Teal, Indigo, Sakura, Forest and Neon accents | More appearance choices |
| `src/app/globals.css` | Added matching accent tokens and reduced-motion safeguards | Consistent themes and accessibility |
| `src/app/globals.css` | Reduced hover lift/shadow intensity | Less repaint/compositing work while scrolling |
| `src/components/ajest/SourceSettings.tsx` | Settings close/check icons now use Lucide React | Consistent Lucide SVG icon system |
| `src/components/ajest/Row.tsx` | Home content rails use `content-visibility: auto` with an intrinsic size | Defers offscreen rail rendering where supported |

## Design direction

The redesign direction is based on the Altare reference: restrained dark surfaces,
clean spacing, clear hierarchy, compact controls, subtle borders and purposeful
accent color. Avoid decorative gradients, oversized dashboard cards, emoji
controls and animation that does not communicate state.

Lucide React is already a project dependency. New panel icons should come from
`lucide-react`; avoid introducing a second icon package or hand-drawing new
icons unless an icon is genuinely product-specific.

## Performance strategy

1. Reuse cached public catalog/search responses where freshness permits.
2. Keep upstream request deduplication so concurrent identical requests share
   one network operation.
3. Bound in-memory caches so long-lived Node processes do not grow indefinitely.
4. Keep heavy playback/reader code in lazy-loaded chunks.
5. Defer offscreen content rendering and reduce expensive hover effects.
6. Keep video delivery and provider fallbacks intact; the dominant playback
   latency is often upstream provider/CDN behavior, not application language.
7. Measure before making claims. A 10x improvement is a target, not a verified
   result.

## Rust decision

A full Rust rewrite is not justified by the current evidence. The frontend,
React rendering, third-party provider latency and video CDN delivery dominate
many user-visible paths. Replacing those pieces with Rust would add operational
complexity without automatically making the experience faster.

Keep Next.js/React for the UI and current route integration. Consider a Rust
service only for a measured CPU-bound workload (for example, heavy parsing or
media processing) after profiling demonstrates that Node is the bottleneck.

## Validation status

This branch has been edited through GitHub's repository interface. A local
dependency install, lint, production build, browser performance trace and
real-device playback regression run have **not yet been executed**. Do not
treat this pass as benchmark-certified or production-ready until CI and
playback checks pass.

## Required next validation

- Run `npm ci`, `npx prisma generate`, `npm run lint` and `npm run build`.
- Test anime search/catalog and provider failover.
- Test HLS playback, seek/range requests, next episode and resume history.
- Test MangaDex chapters, MangaFire embed and offline reader behavior.
- Test drama catalog, mirrors and direct HLS.
- Verify settings persistence and all 14 accent themes.
- Compare cold/warm catalog and search latency, JS bundle size, LCP, INP and
  memory over a long browsing session on both desktop and a mid-range Android.
- Record baseline and post-change values before describing any speedup.
