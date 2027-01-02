'use client';

import { useState, useMemo, useSyncExternalStore } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { useLenis } from 'lenis/react';
import { Maximize2, MapPin, Camera, ChevronDown, ChevronUp } from 'lucide-react';
import { GalleryItem } from '@/data/gallery';
import { distributeBalancedColumns } from '@/lib/galleryLayout';

interface AllPhotosGalleryProps {
  photos: GalleryItem[];
  onSelectImage: (item: GalleryItem, allPhotos: GalleryItem[]) => void;
}

function subscribeResize(callback: () => void) {
  window.addEventListener('resize', callback, { passive: true });
  return () => window.removeEventListener('resize', callback);
}

function getColumnCountSnapshot(): 1 | 2 | 3 {
  if (typeof window === 'undefined') return 3;
  if (window.innerWidth >= 1024) return 3;
  if (window.innerWidth >= 640) return 2;
  return 1;
}

function getServerColumnCountSnapshot(): 1 | 2 | 3 {
  return 3;
}

export function AllPhotosGallery({ photos, onSelectImage }: AllPhotosGalleryProps) {
  const lenis = useLenis();
  const colCount = useSyncExternalStore(
    subscribeResize,
    getColumnCountSnapshot,
    getServerColumnCountSnapshot
  );
  const [pagesShown, setPagesShown] = useState(1);

  const batchSize = colCount === 3 ? 9 : colCount === 2 ? 8 : 6;
  const visibleCount = Math.min(photos.length, pagesShown * batchSize);
  const visiblePhotos = useMemo(() => photos.slice(0, visibleCount), [photos, visibleCount]);
  const columns = useMemo(
    () => distributeBalancedColumns(visiblePhotos, colCount),
    [visiblePhotos, colCount]
  );

  const hasMore = visibleCount < photos.length;

  const handleShowLess = () => {
    setPagesShown(1);
    if (lenis) {
      lenis.scrollTo('#all-photos', { duration: 0.9 });
      return;
    }
    const el = document.getElementById('all-photos');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section
      id="all-photos"
      className="hidden lg:block relative w-full pt-16 pb-24 md:pb-32 overflow-hidden border-t-2 border-[#050505]/10 bg-[#F3F0E8]"
    >
      <div className="relative z-10 w-full max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10">
        {/* Clean Architectural Header */}
        <div className="mb-7 sm:mb-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6">
            <div className="max-w-3xl">
              {/* Venue & Location Badge */}
              <div className="mb-3.5">
                <span className="inline-flex items-center gap-1.5 py-1 px-3 rounded-full border-[1.5px] border-[#050505] bg-white text-[#050505] text-[10px] sm:text-[11px] font-mono font-bold uppercase tracking-wider shadow-[2.5px_2.5px_0px_#050505]">
                  <MapPin className="w-3.5 h-3.5 text-[#050505]" />
                  <span>FIEM Kolkata</span>
                </span>
              </div>

              {/* Section Heading */}
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#050505] uppercase tracking-tight leading-[0.95] font-sans">
                All Captured Moments
              </h2>
            </div>

            {/* Right: Clean Captured Photos Counter Badge */}
            <div className="flex-shrink-0 self-start md:self-end">
              <div className="inline-flex items-center gap-2 py-1 px-3.5 rounded-full border-[1.5px] border-[#050505] bg-white text-[11px] font-mono font-bold uppercase tracking-wider text-[#050505] shadow-[2.5px_2.5px_0px_#050505]">
                <Camera className="w-3.5 h-3.5 text-[#050505]" />
                <span>{photos.length} Captured Photos</span>
              </div>
            </div>
          </div>
        </div>

        {/* Height-Balanced Photo Masonry Grid with Level Bottom Edge */}
        {photos.length === 0 ? (
          <div className="rounded-2xl border border-[#050505]/15 bg-white p-14 text-center shadow-[0_4px_18px_-4px_rgba(5,5,5,0.05)]">
            <p className="font-mono text-xs sm:text-sm font-bold text-[#575550] uppercase tracking-wider">
              No photos archived yet.
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 items-stretch">
              {columns.map((colItems, colIdx) => (
                <div key={`col-${colCount}-${colIdx}`} className="flex flex-col gap-4 sm:gap-5 h-full">
                  {colItems.map(({ item: photo, index: pIdx }, itemPos) => {
                    const isLastInCol = itemPos === colItems.length - 1;
                    return (
                      <motion.div
                        key={`all-photos-${photo.id}`}
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.1 }}
                        transition={{
                          duration: 0.45,
                          delay: Math.min((pIdx % batchSize) * 0.03, 0.18),
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        className={`${isLastInCol ? 'grow ' : ''}group relative overflow-hidden rounded-2xl border border-[#050505]/15 bg-[#E5E0D8] shadow-[0_4px_20px_-3px_rgba(5,5,5,0.06),0_1px_3px_rgba(5,5,5,0.04)] hover:shadow-[0_20px_40px_-10px_rgba(5,5,5,0.18)] hover:border-[#050505]/40 hover:-translate-y-1.5 hover:scale-[1.01] cursor-pointer transition-all duration-300 ease-out`}
                        onClick={() => onSelectImage(photo, photos)}
                        role="button"
                        tabIndex={0}
                        aria-label={`View ${photo.title}`}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            onSelectImage(photo, photos);
                          }
                        }}
                      >
                        <div className={`relative w-full ${isLastInCol ? 'h-full ' : ''}${photo.aspect} overflow-hidden bg-[#E5E0D8]`}>
                          <Image
                            src={photo.imageUrl}
                            alt={photo.title}
                            fill
                            loading="lazy"
                            decoding="async"
                            quality={85}
                            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                            className="object-cover saturate-[1.06] contrast-[1.02] transition-transform duration-700 ease-out group-hover:scale-105"
                          />
                          {/* Hover Expand Icon — Bottom Left Corner Only */}
                          <div className="pointer-events-none absolute bottom-3 left-3 z-20 p-2 rounded-full bg-black/55 backdrop-blur-md text-white opacity-0 group-hover:opacity-100 transition-all duration-200">
                            <Maximize2 className="w-3.5 h-3.5" />
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              ))}
            </div>

            {/* Pagination Control: View More / Show Less */}
            {photos.length > batchSize && (
              <div className="mt-10 sm:mt-12 flex justify-center">
                {hasMore ? (
                  <button
                    type="button"
                    onClick={() => setPagesShown((prev) => prev + 1)}
                    className="px-5 py-2.5 rounded-full border-[1.5px] border-[#050505] bg-white text-[#050505] font-mono text-xs font-bold uppercase tracking-wider shadow-[3px_3px_0px_#050505] hover:bg-[#050505] hover:text-[#F3F0E8] hover:shadow-[4px_4px_0px_#4285F4] hover:-translate-x-[1px] hover:-translate-y-[1px] active:translate-x-[1px] active:translate-y-[1px] active:shadow-[1px_1px_0px_#050505] transition-all cursor-pointer inline-flex items-center gap-2"
                  >
                    <span>View More</span>
                    <ChevronDown className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleShowLess}
                    className="px-5 py-2.5 rounded-full border-[1.5px] border-[#050505] bg-white text-[#050505] font-mono text-xs font-bold uppercase tracking-wider shadow-[3px_3px_0px_#050505] hover:bg-[#050505] hover:text-[#F3F0E8] hover:shadow-[4px_4px_0px_#4285F4] hover:-translate-x-[1px] hover:-translate-y-[1px] active:translate-x-[1px] active:translate-y-[1px] active:shadow-[1px_1px_0px_#050505] transition-all cursor-pointer inline-flex items-center gap-2"
                  >
                    <span>Show Less</span>
                    <ChevronUp className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
