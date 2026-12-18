'use client';

import { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Check,
  Clapperboard,
  Info,
  Palette,
  RotateCcw,
  Tv,
  X,
} from 'lucide-react';
import {
  PROVIDER_ORDER, PROVIDERS,
  MANGA_SOURCE_ORDER, MANGA_SOURCES,
  DRAMA_SOURCE_ORDER, DRAMA_SOURCES,
  useSourcePrefs, useMangaSourcePrefs, useDramaSourcePrefs,
} from '@/lib/ajest/prefs';
import { THEMES, useTheme } from '@/lib/ajest/themes';

const CREDITS = [
  ['AniList', 'Catalog, titles & artwork'],
  ['Kitsu', 'Mirror catalog & fallback data'],
  ['ani.zip', 'Episode metadata & ID mappings'],
  ['ani.pm', 'HD embed playback (sub & dub)'],
  ['Gogoanime', 'Direct stream sources'],
  ['AnimeKaizen', 'Latest-episode mirror'],
  ['YouTube', 'Official channel uploads'],
  ['Dramacool', 'Drama catalog, direct HLS & hoster mirrors'],
  ['MyAsianTV', 'Independent drama episode mirror'],
  ['Rakuten Viki', 'Official drama matches and outbound links'],
  ['MangaFire', 'Embedded manga reader'],
  ['MangaDex', 'Manga catalog and reader'],
  ['MangaRead', 'Manga mirror and chapter fallback'],
  ['MangaPill', 'Manga mirror and chapter fallback'],
  ['hls.js', 'Adaptive stream playback'],
] as const;

type Tab = 'appearance' | 'anime' | 'manga' | 'drama' | 'about';
type SourceMeta = { label: string; badge: string; blurb: string; kind?: string };

function SourceToggleList<T extends string>({
  title,
  description,
  order,
  sources,
  disabled,
  onToggle,
  onReset,
  showReset = true,
}: {
  title: string;
  description: string;
  order: readonly T[];
  sources: Record<T, SourceMeta>;
  disabled: readonly T[];
  onToggle: (id: T) => void;
  onReset: () => void;
  showReset?: boolean;
}) {
  const enabled = order.length - disabled.length;

  return (
    <section className="space-y-3">
      <div className="space-y-1">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-sm font-semibold text-white">{title}</h3>
          <span className="rounded-full border border-white/[0.08] bg-white/[0.035] px-2.5 py-1 text-[10px] font-medium tabular-nums text-white/50">
            {enabled}/{order.length} enabled
          </span>
        </div>
        <p className="max-w-2xl text-xs leading-relaxed text-white/45">{description}</p>
      </div>

      <div className="overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.018]">
        {order.map((id, index) => {
          const meta = sources[id];
          const active = !disabled.includes(id);
          return (
            <button
              key={id}
              type="button"
              role="switch"
              aria-checked={active}
              onClick={() => onToggle(id)}
              className={`flex w-full items-center gap-3 px-3.5 py-3 text-left transition-colors hover:bg-white/[0.045] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--aj-acc)] ${index ? 'border-t border-white/[0.055]' : ''}`}
            >
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-2">
                  <span className={`text-[13px] font-semibold ${active ? 'text-white/90' : 'text-white/40'}`}>
                    {meta.label}
                  </span>
                  <span className="rounded-md bg-white/[0.055] px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-white/40">
                    {meta.badge}
                  </span>
                </span>
                <span className={`mt-1 block text-[11px] leading-relaxed ${active ? 'text-white/45' : 'text-white/25'}`}>
                  {meta.blurb}
                </span>
              </span>
              <span className={`relative h-[22px] w-10 shrink-0 rounded-full transition-colors ${active ? 'bg-[var(--aj-acc)]' : 'bg-white/[0.13]'}`}>
                <span className={`absolute top-[3px] h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${active ? 'translate-x-[21px]' : 'translate-x-[3px]'}`} />
              </span>
            </button>
          );
        })}
      </div>

      {showReset && disabled.length > 0 && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold text-white/45 transition hover:bg-white/[0.05] hover:text-white/80"
          >
            <RotateCcw size={12} />
            Reset defaults
          </button>
        </div>
      )}
    </section>
  );
}

const TABS = [
  { id: 'appearance', label: 'Appearance', Icon: Palette },
  { id: 'anime', label: 'Anime', Icon: Tv },
  { id: 'manga', label: 'Manga', Icon: BookOpen },
  { id: 'drama', label: 'Drama', Icon: Clapperboard },
  { id: 'about', label: 'About', Icon: Info },
] as const;

export function SourceSettings({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { disabled, toggle, reset } = useSourcePrefs();
  const mangaPrefs = useMangaSourcePrefs();
  const dramaPrefs = useDramaSourcePrefs();
  const { theme, setTheme } = useTheme();
  const [tab, setTab] = useState<Tab>('appearance');
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    const onPointerDown = (event: PointerEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target as Node)) onClose();
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/75 p-3 sm:p-6">
      <div
        ref={wrapRef}
        role="dialog"
        aria-modal="true"
        aria-label="Ajest settings"
        className="flex max-h-[min(88vh,760px)] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-white/[0.09] bg-[#11141b] shadow-[0_28px_100px_rgba(0,0,0,0.65)]"
      >
        <header className="flex items-center justify-between border-b border-white/[0.07] px-5 py-4 sm:px-6">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--aj-acc-hi)]">Preferences</p>
            <h2 className="mt-1 text-lg font-semibold tracking-tight text-white">Settings</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.08] text-white/55 transition hover:bg-white/[0.06] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aj-acc)]"
          >
            <X size={17} strokeWidth={1.8} />
          </button>
        </header>

        <nav className="no-scrollbar flex shrink-0 gap-1 overflow-x-auto border-b border-white/[0.07] px-3 py-2 sm:px-5" role="tablist" aria-label="Settings sections">
          {TABS.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aj-acc)] ${tab === id ? 'bg-white/[0.085] text-white' : 'text-white/45 hover:bg-white/[0.04] hover:text-white/80'}`}
            >
              <Icon size={14} strokeWidth={1.8} />
              {label}
            </button>
          ))}
        </nav>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-5 sm:px-6">
          {tab === 'appearance' && (
            <section role="tabpanel" className="space-y-5">
              <div>
                <h3 className="text-sm font-semibold text-white">Accent color</h3>
                <p className="mt-1 text-xs text-white/45">A single accent is used across active controls, progress and navigation.</p>
              </div>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5">
                {THEMES.map((item) => {
                  const active = theme === item.id;
                  return (
                    <button
                      key={item.id || 'ember'}
                      type="button"
                      onClick={() => setTheme(item.id)}
                      aria-pressed={active}
                      className={`group flex items-center gap-2.5 rounded-xl border px-3 py-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aj-acc)] ${active ? 'border-white/25 bg-white/[0.07]' : 'border-white/[0.07] bg-white/[0.02] hover:bg-white/[0.055]'}`}
                    >
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full" style={{ backgroundColor: item.acc }}>
                        {active && <Check size={13} className="text-black" strokeWidth={2.5} />}
                      </span>
                      <span className={`truncate text-[11px] font-medium ${active ? 'text-white' : 'text-white/55'}`}>{item.name}</span>
                    </button>
                  );
                })}
              </div>
              <div className="rounded-xl border border-white/[0.07] bg-white/[0.025] p-4">
                <p className="text-xs font-medium text-white/80">Interface principles</p>
                <p className="mt-1.5 text-[11px] leading-relaxed text-white/45">
                  Low-noise surfaces, compact controls and restrained motion. Your accent selection is saved on this device.
                </p>
              </div>
            </section>
          )}

          {tab === 'anime' && (
            <div role="tabpanel">
              <SourceToggleList
                title="Anime streaming sources"
                description="Sources are attempted in order. Disabled providers are skipped during resolution. Direct relays can use more server bandwidth."
                order={PROVIDER_ORDER}
                sources={PROVIDERS}
                disabled={disabled}
                onToggle={toggle}
                onReset={reset}
              />
            </div>
          )}

          {tab === 'manga' && (
            <div role="tabpanel">
              <SourceToggleList
                title="Manga and manhwa sources"
                description="Search combines enabled sources. When MangaDex has no readable chapters, enabled mirrors can complete the chapter list."
                order={MANGA_SOURCE_ORDER}
                sources={MANGA_SOURCES}
                disabled={mangaPrefs.disabled}
                onToggle={mangaPrefs.toggle}
                onReset={mangaPrefs.reset}
              />
            </div>
          )}

          {tab === 'drama' && (
            <div role="tabpanel">
              <SourceToggleList
                title="Drama streaming sources"
                description="Mirror embeds use their provider player. Direct HLS relays video through Ajest and can consume server bandwidth."
                order={DRAMA_SOURCE_ORDER}
                sources={DRAMA_SOURCES}
                disabled={dramaPrefs.disabled}
                onToggle={dramaPrefs.toggle}
                onReset={dramaPrefs.reset}
                showReset={dramaPrefs.disabled.some((id) => id !== 'dc-hls')}
              />
            </div>
          )}

          {tab === 'about' && (
            <section role="tabpanel" className="space-y-4">
              <div>
                <h3 className="text-sm font-semibold text-white">Data and playback providers</h3>
                <p className="mt-1 text-xs text-white/45">Ajest brings independent catalogs and playback sources together.</p>
              </div>
              <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {CREDITS.map(([name, role]) => (
                  <li key={name} className="rounded-lg border border-white/[0.065] bg-white/[0.02] px-3 py-2.5">
                    <p className="text-xs font-semibold text-white/80">{name}</p>
                    <p className="mt-0.5 text-[10.5px] leading-relaxed text-white/40">{role}</p>
                  </li>
                ))}
              </ul>
              <p className="text-[10.5px] leading-relaxed text-white/30">
                Ajest is a non-commercial fan project. It does not host video; playback is served by credited third-party providers, and metadata belongs to its respective owners.
              </p>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
