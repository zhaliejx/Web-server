import type { AnimeCard as AnimeCardType, DramaItem } from '@/lib/ajest/types';

/** Convert a drama catalogue entry to the shared player/history card shape. */
export function dramaAsCard(drama: DramaItem): AnimeCardType {
  return {
    id: `dc:${drama.slug}`,
    title: drama.title,
    cover: drama.cover,
    format: 'DRAMA',
    seasonYear: drama.year ? parseInt(drama.year, 10) || undefined : undefined,
    status: drama.status,
  };
}
