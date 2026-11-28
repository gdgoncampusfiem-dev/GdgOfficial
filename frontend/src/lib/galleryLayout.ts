import { GalleryItem } from '@/data/gallery';

const ASPECT_HEIGHT_WEIGHT: Record<GalleryItem['aspect'], number> = {
  'aspect-[16/9]': 9 / 16,
  'aspect-[4/3]': 3 / 4,
  'aspect-square': 1,
  'aspect-[3/4]': 4 / 3,
};

/**
 * Distributes gallery items greedily into the shortest column based on each photo's aspect ratio
 * so multi-column masonry stays balanced in height and prefix-invariant across View More loads.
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
    heights[shortestIdx] += (ASPECT_HEIGHT_WEIGHT[item.aspect] ?? 0.75) + 0.12;
  });

  return columns;
}
