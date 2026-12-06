import { GalleryItem } from '@/data/gallery';

export type DesktopLayoutMode = 'empty' | 'adaptive' | 'jigsaw';

const EDITORIAL_GRID_ASPECT_CLASS: Record<GalleryItem['aspect'], string> = {
  'aspect-[16/9]': 'aspect-[4/3]',
  'aspect-[4/3]': 'aspect-[4/3]',
  'aspect-square': 'aspect-square',
  'aspect-[3/4]': 'aspect-[4/5]',
};

const GRID_HEIGHT_WEIGHT: Record<GalleryItem['aspect'], number> = {
  'aspect-[16/9]': 3 / 4, // rendered as 4:3 in masonry grids
  'aspect-[4/3]': 3 / 4,
  'aspect-square': 1,
  'aspect-[3/4]': 5 / 4, // rendered as 4:5 in masonry grids
};

const NATURAL_WIDTH_RATIO: Record<GalleryItem['aspect'], number> = {
  'aspect-[16/9]': 16 / 9,
  'aspect-[4/3]': 4 / 3,
  'aspect-square': 1,
  'aspect-[3/4]': 3 / 4,
};

// Perimeter priority so partial result sets still distribute cleanly if used
const HERO_PERIMETER_ORDER = [0, 3, 5, 7, 1, 4, 2, 6];

/**
 * Harmonize grid thumbnail proportions to avoid ultra-thin 16:9 strips or oversized 3:4 monoliths
 * inside multi-column masonry grids (full natural ratios remain preserved in the Lightbox).
 */
export function getEditorialGridAspect(aspect: GalleryItem['aspect']): string {
  return EDITORIAL_GRID_ASPECT_CLASS[aspect] ?? 'aspect-[4/3]';
}

/**
 * Pick desktop layout mode based on matched photo count:
 * - 'empty': 0 matches (compact message without 966px jigsaw void)
 * - 'adaptive': 1..7 matches (top header + bespoke gap-free grid/bento)
 * - 'jigsaw': 8+ matches (full 8-tile architectural jigsaw + adaptive continuation)
 */
export function getDesktopLayoutMode(count: number): DesktopLayoutMode {
  if (count === 0) return 'empty';
  if (count < 8) return 'adaptive';
  return 'jigsaw';
}

/**
 * Odd small mobile sets (3 or 5) render cleanly with 1 wide lead card followed by balanced pairs.
 */
export function shouldUseFeaturedMobileLead(count: number): boolean {
  return count === 3 || count === 5;
}

/**
 * Equalized aspect class for paired 2-card mobile rows so both frames align flush top & bottom.
 */
export function getPairEqualAspect(a: GalleryItem, b: GalleryItem): string {
  const rA = NATURAL_WIDTH_RATIO[a.aspect] ?? 1;
  const rB = NATURAL_WIDTH_RATIO[b.aspect] ?? 1;
  return rA > 1.1 && rB > 1.1 ? 'aspect-[4/3]' : 'aspect-[4/5]';
}

/**
 * Order items so widest landscape photos lead wide top bento slots cleanly.
 */
export function sortWidestFirst(photos: GalleryItem[]): GalleryItem[] {
  return [...photos].sort(
    (a, b) => (NATURAL_WIDTH_RATIO[b.aspect] ?? 1) - (NATURAL_WIDTH_RATIO[a.aspect] ?? 1)
  );
}

/**
 * Distributes gallery items greedily into the shortest column based on each photo's rendered
 * editorial aspect weight so columns stay balanced and prefix-invariant across View More loads.
 */
export function distributeBalancedColumns(
  items: GalleryItem[],
  colCount: number
): { item: GalleryItem; index: number }[][] {
  const columns: { item: GalleryItem; index: number }[][] = Array.from({ length: colCount }, () => []);
  const heights = new Array<number>(colCount).fill(0);

  items.forEach((item, index) => {
    let shortestIdx = 0;
    for (let c = 1; c < colCount; c++) {
      if (heights[c] < heights[shortestIdx]) {
        shortestIdx = c;
      }
    }
    columns[shortestIdx].push({ item, index });
    heights[shortestIdx] += (GRID_HEIGHT_WEIGHT[item.aspect] ?? 0.75) + 0.12;
  });

  return columns;
}

/**
 * Pairs up to `slotRatios.length` photos into active desktop hero slots by orientation,
 * placing portrait photos into tall slots and wide photos into landscape slots to minimize cropping.
 */
export function assignHeroSlots(
  photos: GalleryItem[],
  slotRatios: readonly number[]
): (GalleryItem | undefined)[] {
  const result: (GalleryItem | undefined)[] = new Array(slotRatios.length).fill(undefined);
  if (photos.length === 0) return result;

  const activeCount = Math.min(photos.length, slotRatios.length);
  const chosenSlots = HERO_PERIMETER_ORDER.slice(0, activeCount).sort(
    (a, b) => slotRatios[b] - slotRatios[a]
  );

  const sortedPhotos = photos
    .slice(0, activeCount)
    .map((photo, index) => ({
      photo,
      index,
      ratio: NATURAL_WIDTH_RATIO[photo.aspect] ?? 1,
    }))
    .sort((a, b) => b.ratio - a.ratio || a.index - b.index);

  for (let i = 0; i < activeCount; i++) {
    result[chosenSlots[i]] = sortedPhotos[i].photo;
  }

  return result;
}
