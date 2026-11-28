'use client';

import { useState, useMemo, useRef, useEffect, useSyncExternalStore } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import { GalleryItem, EVENT_GALLERIES, EventGallery } from '@/data/gallery';
import { Maximize2, Search, X, ChevronDown, ChevronUp } from 'lucide-react';
import { distributeBalancedColumns } from '@/lib/galleryLayout';
import {
  buildSearchSuggestions,
  getHighlightSegments,
  resolveMatchedEvent,
  searchGalleryPhotos,
  SearchSuggestion,
} from '@/lib/gallerySearch';

interface GalleryCollageProps {
  items: GalleryItem[];
  onSelectImage: (item: GalleryItem, currentPhotos?: GalleryItem[]) => void;
  selectedEventId?: string;
  onSelectEvent?: (eventId: string) => void;
}




const emptySubscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

/**
 * Editorial Date Formatter
 * Formats dates like "OCT 18, 2025" -> "18 OCT 25" for clean, minimalist presentation
 */
function formatEditorialDate(dateStr: string): string {
  if (!dateStr) return '';
  const m1 = dateStr.match(/^([A-Za-z]+)\s+(\d{1,2}),\s+(\d{4})$/);
  if (m1) {
    const [, month, day, year] = m1;
    return `${day.padStart(2, '0')} ${month.toUpperCase()} ${year.slice(-2)}`;
  }
  const m2 = dateStr.match(/^([A-Za-z]+)\s+([0-9–-]+),\s+(\d{4})$/);
  if (m2) {
    const [, month, days, year] = m2;
    return `${days} ${month.toUpperCase()} ${year.slice(-2)}`;
  }
  return dateStr.toUpperCase();
}

export function GalleryMasonry({
  items,
  onSelectImage,
  selectedEventId,
  onSelectEvent,
}: GalleryCollageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mobileInputRef = useRef<HTMLInputElement>(null);
  const desktopInputRef = useRef<HTMLInputElement>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isSuggestionsOpen, setIsSuggestionsOpen] = useState(false);
  const [activeSuggestionIdx, setActiveSuggestionIdx] = useState(-1);
  const [mobilePagesShown, setMobilePagesShown] = useState(1);
  const isMounted = useSyncExternalStore(emptySubscribe, getClientSnapshot, getServerSnapshot);

  // Subtle Multi-Plane Scroll Parallax
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  const yTop = useTransform(scrollYProgress, [0, 1], [-20, 20]);
  const yMid = useTransform(scrollYProgress, [0, 1], [-8, 8]);
  const yBottom = useTransform(scrollYProgress, [0, 1], [22, -22]);

  const focusActiveInput = () => {
    const tryFocus = () => {
      if (window.innerWidth >= 1024) {
        desktopInputRef.current?.focus();
      } else {
        mobileInputRef.current?.focus();
      }
    };
    setTimeout(tryFocus, 60);
    setTimeout(tryFocus, 260);
  };

  // Global / Keyboard shortcut listener for instantaneous search activation
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if (['input', 'textarea'].includes((e.target as HTMLElement)?.tagName?.toLowerCase())) return;
      if (e.key === '/') {
        e.preventDefault();
        setIsSearchOpen(true);
        focusActiveInput();
      }
      if (e.key === 'Escape') {
        setSearchQuery('');
        setIsSearchOpen(false);
        setMobilePagesShown(1);
        mobileInputRef.current?.blur();
        desktopInputRef.current?.blur();
        onSelectEvent?.('all');
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [onSelectEvent]);

  const trimmedQuery = searchQuery.trim().toLowerCase();
  const showExpandedSearch = isSearchOpen || trimmedQuery.length > 0;

  // Filter & rank photos using tokenized, field-weighted, typo-tolerant search
  const filteredPhotos = useMemo(() => {
    if (!trimmedQuery) {
      if (selectedEventId && selectedEventId !== 'all') {
        const evt = EVENT_GALLERIES.find((e) => e.id === selectedEventId);
        return evt?.photos ?? items;
      }
      return items;
    }

    if (selectedEventId && selectedEventId !== 'all') {
      const evt = EVENT_GALLERIES.find((e) => e.id === selectedEventId);
      if (evt && evt.name.toLowerCase() === trimmedQuery) {
        return evt.photos;
      }
    }

    return searchGalleryPhotos(items, EVENT_GALLERIES, searchQuery);
  }, [items, searchQuery, trimmedQuery, selectedEventId]);

  // Only promote headline to an EventGallery when explicitly selected or unambiguously matched
  const matchedEvent: EventGallery | null = useMemo(
    () => resolveMatchedEvent(EVENT_GALLERIES, filteredPhotos, searchQuery, selectedEventId),
    [filteredPhotos, searchQuery, selectedEventId]
  );

  // Ranked, deduplicated autocomplete suggestions (Events > Categories > Photos)
  const searchSuggestions: SearchSuggestion[] = useMemo(
    () => buildSearchSuggestions(items, EVENT_GALLERIES, searchQuery, 5),
    [items, searchQuery]
  );

  const hasNoMatches = trimmedQuery.length > 0 && filteredPhotos.length === 0;
  const effectiveItems = filteredPhotos.length > 0 ? filteredPhotos : items;

  // Key tracking active search/filter state to trigger coordinated arise animation
  const searchCycleKey = matchedEvent
    ? matchedEvent.id
    : trimmedQuery
    ? `q-${trimmedQuery}`
    : selectedEventId || 'all';

  const isFiltered = Boolean(
    trimmedQuery || (matchedEvent && matchedEvent.id !== 'all') || (selectedEventId && selectedEventId !== 'all')
  );

  // When searching, show only unique matches without repeating cards across empty slots
  const getDefaultSlot = (preferredIdx: number, fallbackIdx: number) => items[preferredIdx] || items[fallbackIdx];
  const getFilteredSlot = (idx: number): GalleryItem | undefined =>
    hasNoMatches ? undefined : filteredPhotos[idx];

  const p1 = isFiltered ? getFilteredSlot(0) : getDefaultSlot(8, 0);
  const p2 = isFiltered ? getFilteredSlot(1) : getDefaultSlot(15, 1);
  const p3 = isFiltered ? getFilteredSlot(2) : getDefaultSlot(1, 5);
  const p4 = isFiltered ? getFilteredSlot(3) : getDefaultSlot(22, 3);
  const p5 = isFiltered ? getFilteredSlot(4) : getDefaultSlot(26, 4);
  const p6 = isFiltered ? getFilteredSlot(5) : getDefaultSlot(18, 6);
  const p7 = isFiltered ? getFilteredSlot(6) : getDefaultSlot(0, 2);
  const p8 = isFiltered ? getFilteredSlot(7) : getDefaultSlot(27, 7);

  // Unified Android gallery order: featured picks first, then remaining unique photos
  const mobileBatchSize = 8;
  const mobileOrderedItems = useMemo(() => {
    if (hasNoMatches) return [];
    if (isFiltered) return filteredPhotos;
    const priorityPicks = [p1, p2, p3, p4, p5].filter((it): it is GalleryItem => Boolean(it));
    const seen = new Set(priorityPicks.map((it) => it.id));
    const rest = effectiveItems.filter((it) => !seen.has(it.id));
    return [...priorityPicks, ...rest];
  }, [hasNoMatches, isFiltered, filteredPhotos, effectiveItems, p1, p2, p3, p4, p5]);

  const mobileVisibleCount = Math.min(
    mobileOrderedItems.length,
    mobilePagesShown * mobileBatchSize
  );
  const mobileVisibleItems = useMemo(
    () => mobileOrderedItems.slice(0, mobileVisibleCount),
    [mobileOrderedItems, mobileVisibleCount]
  );
  const mobileColumns = useMemo(
    () => distributeBalancedColumns(mobileVisibleItems, 2),
    [mobileVisibleItems]
  );
  const mobileHasMore = mobileVisibleCount < mobileOrderedItems.length;

  const handleOpenSearch = () => {
    setIsSearchOpen(true);
    setIsSuggestionsOpen(false);
    setActiveSuggestionIdx(-1);
    focusActiveInput();
  };

  const handleCloseSearch = () => {
    setSearchQuery('');
    setIsSearchOpen(false);
    setIsSuggestionsOpen(false);
    setActiveSuggestionIdx(-1);
    setMobilePagesShown(1);
    mobileInputRef.current?.blur();
    desktopInputRef.current?.blur();
    onSelectEvent?.('all');
  };

  const handleQueryChange = (val: string) => {
    setMobilePagesShown(1);
    setSearchQuery(val);
    setIsSuggestionsOpen(val.trim().length > 0);
    setActiveSuggestionIdx(-1);
    onSelectEvent?.('all');
  };

  const handleSelectSuggestion = (suggestion: SearchSuggestion, isDesktop: boolean) => {
    setMobilePagesShown(1);
    setSearchQuery(suggestion.label);
    setIsSuggestionsOpen(false);
    setActiveSuggestionIdx(-1);
    onSelectEvent?.(suggestion.eventId || 'all');
    if (isDesktop) {
      desktopInputRef.current?.blur();
    } else {
      mobileInputRef.current?.blur();
    }
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, isDesktop: boolean) => {
    if (!isSuggestionsOpen || searchSuggestions.length === 0) {
      if (e.key === 'Escape') handleCloseSearch();
      if (e.key === 'Enter') {
        setIsSuggestionsOpen(false);
      }
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveSuggestionIdx((prev) => (prev + 1) % searchSuggestions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveSuggestionIdx((prev) => (prev <= 0 ? searchSuggestions.length - 1 : prev - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (activeSuggestionIdx >= 0) {
        handleSelectSuggestion(searchSuggestions[activeSuggestionIdx], isDesktop);
      } else {
        setIsSuggestionsOpen(false);
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setIsSuggestionsOpen(false);
      setActiveSuggestionIdx(-1);
    }
  };

  const renderSearchBarWithDropdown = (isDesktop: boolean) => {
    const showDropdown = isSuggestionsOpen && trimmedQuery.length > 0 && searchSuggestions.length > 0;
    const listboxId = isDesktop ? 'gallery-search-list-desktop' : 'gallery-search-list-mobile';
    const activeOptionId =
      showDropdown && activeSuggestionIdx >= 0
        ? `${listboxId}-opt-${activeSuggestionIdx}`
        : undefined;

    return (
      <div className="relative w-full">
        <div className="relative flex items-center">
          <Search className="absolute left-3.5 w-4 h-4 text-[#050505]/50 pointer-events-none" />
          <input
            ref={isDesktop ? desktopInputRef : mobileInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => handleQueryChange(e.target.value)}
            onFocus={() => {
              if (trimmedQuery.length > 0 && searchSuggestions.length > 0) {
                setIsSuggestionsOpen(true);
              }
            }}
            onBlur={() => {
              setTimeout(() => setIsSuggestionsOpen(false), 120);
            }}
            onKeyDown={(e) => handleInputKeyDown(e, isDesktop)}
            placeholder="Search events, topics, dates..."
            role="combobox"
            aria-expanded={showDropdown}
            aria-controls={listboxId}
            aria-activedescendant={activeOptionId}
            aria-autocomplete="list"
            className="w-full pl-10 pr-9 py-2.5 sm:py-2 rounded-xl border-2 border-[#050505] bg-white text-[#050505] placeholder:text-[#575550]/60 text-xs font-mono font-medium shadow-[2px_2px_0px_#050505] focus:shadow-[3px_3px_0px_#050505] focus:outline-none transition-all"
            aria-label="Search gallery events"
          />
          <button
            type="button"
            onClick={handleCloseSearch}
            className="absolute right-3 p-1 rounded-full text-[#575550] hover:text-[#050505] hover:bg-[#050505]/10 transition-colors cursor-pointer"
            aria-label="Close search"
            title="Close search (Esc)"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Ranked, Highlighted Autocomplete Dropdown */}
        {showDropdown && (
          <ul
            id={listboxId}
            role="listbox"
            className="absolute left-0 right-0 mt-1.5 z-50 rounded-xl border-2 border-[#050505] bg-white shadow-[3px_3px_0px_#050505] overflow-hidden divide-y divide-[#050505]/10 text-left"
          >
            {searchSuggestions.map((item, idx) => {
              const isActive = idx === activeSuggestionIdx;
              const segments = getHighlightSegments(item.label, searchQuery);
              const kindLabel =
                item.kind === 'event'
                  ? `${item.matchCount} photos`
                  : item.kind === 'category'
                  ? `${item.matchCount} photos`
                  : 'Photo';

              return (
                <li
                  key={`${item.kind}-${item.label}`}
                  id={`${listboxId}-opt-${idx}`}
                  role="option"
                  aria-selected={isActive}
                >
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      handleSelectSuggestion(item, isDesktop);
                    }}
                    className={`w-full px-3.5 py-2.5 flex items-center justify-between gap-2.5 text-xs font-mono transition-colors cursor-pointer text-left ${
                      isActive
                        ? 'bg-[#050505] text-white'
                        : 'bg-white text-[#050505] hover:bg-[#F3F0E8]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Search className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-white/70' : 'text-[#575550]'}`} />
                      <span className="truncate font-medium">
                        {segments.map((seg, sIdx) =>
                          seg.highlighted ? (
                            <mark
                              key={sIdx}
                              className={`bg-transparent font-black underline underline-offset-2 ${
                                isActive
                                  ? 'text-white decoration-white/60'
                                  : 'text-[#050505] decoration-[#050505]/40'
                              }`}
                            >
                              {seg.text}
                            </mark>
                          ) : (
                            <span key={sIdx}>{seg.text}</span>
                          )
                        )}
                      </span>
                    </span>
                    <span
                      className={`shrink-0 text-[10px] uppercase tracking-wider font-bold ${
                        isActive ? 'text-white/65' : 'text-[#575550]/75'
                      }`}
                    >
                      {kindLabel}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    );
  };

  const renderMobileFrame = (item: GalleryItem | undefined, slotKey: string, frameClass: string, priority = false, growLast = false) => {
    if (!item) return null;
    return (
      <div
        key={slotKey}
        className={`${growLast ? 'grow ' : ''}group relative overflow-hidden rounded-xl sm:rounded-2xl border border-[#050505]/20 bg-[#E5E0D8] shadow-[0_4px_16px_-4px_rgba(5,5,5,0.08)] active:scale-[0.99] cursor-pointer transition-all duration-300 isolate ${frameClass}`}
        onClick={() => onSelectImage(item, effectiveItems)}
        role="button"
        tabIndex={0}
        aria-label={`View ${item.title}`}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelectImage(item, effectiveItems);
          }
        }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={`${slotKey}-${searchCycleKey}-${item.id}`}
            initial={isMounted ? { opacity: 0 } : false}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.18 } }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full h-full overflow-hidden"
          >
            <Image
              src={item.imageUrl}
              alt={item.title}
              fill
              priority={priority}
              quality={90}
              sizes="48vw"
              className="object-cover saturate-[1.06] contrast-[1.02] transition-transform duration-700 ease-out group-hover:scale-105"
            />
            <div className="pointer-events-none absolute bottom-2.5 left-2.5 z-20 p-1.5 rounded-full bg-black/55 backdrop-blur-md text-white opacity-0 group-hover:opacity-100 transition-all duration-200">
              <Maximize2 className="w-3.5 h-3.5" />
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    );
  };

  return (
    <div ref={containerRef} className="w-full max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 pb-10 sm:pb-14">
      {/* =========================================================================
          MOBILE & TABLET VIEW (lg:hidden)
          2-column masonry with full-color high-res photos
         ========================================================================= */}
      <div className="lg:hidden">
        {/* Top Heading & Search Bar */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="text-center pt-2 pb-6 px-1 flex flex-col items-center"
        >

          <h1 className="text-[2rem] sm:text-4xl font-black text-[#050505] tracking-tight uppercase leading-none font-sans">
            {matchedEvent ? (
              matchedEvent.name
            ) : hasNoMatches ? (
              'No Matches'
            ) : trimmedQuery ? (
              `"${searchQuery}"`
            ) : (
              <>
                Photo <span className="font-bold">Gallery</span>
              </>
            )}
          </h1>
          {(matchedEvent || hasNoMatches || trimmedQuery) && (
            <p className="text-[11px] text-[#575550] mt-2 font-mono font-bold tracking-[0.18em] uppercase">
              {matchedEvent
                ? formatEditorialDate(matchedEvent.date)
                : hasNoMatches
                ? 'Try searching "Study Jam", "DevFest", or "Hackathon"'
                : `${filteredPhotos.length} matching photos`}
            </p>
          )}

          {/* Expandable Search Trigger OR Full Input Bar */}
          <AnimatePresence mode="wait">
            {!showExpandedSearch ? (
              <motion.button
                key="trigger-btn-mobile"
                type="button"
                onClick={handleOpenSearch}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                className="mt-3.5 px-4 py-2 rounded-xl border-2 border-[#050505] bg-white text-[#050505] shadow-[2.5px_2.5px_0px_#050505] active:translate-y-0.5 flex items-center gap-2 cursor-pointer transition-all"
                aria-label="Open search"
              >
                <Search className="w-3.5 h-3.5 text-[#050505]" />
                <span className="font-mono text-xs font-bold uppercase tracking-wider">
                  Search Events
                </span>
              </motion.button>
            ) : (
              <motion.div
                key="expanded-search-mobile"
                initial={{ opacity: 0, y: 6, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 6, scale: 0.98 }}
                transition={{ duration: 0.2 }}
                className="relative z-30 w-full max-w-sm mx-auto mt-3.5 px-1"
              >
                {renderSearchBarWithDropdown(false)}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Balanced 2-Column Masonry with Flush Top & Level Bottom */}
        {mobileVisibleItems.length > 0 && (
          <div>
            <div className="grid grid-cols-2 gap-2.5 sm:gap-4 items-stretch">
              {mobileColumns.map((colItems, colIdx) => (
                <div key={`mob-col-${colIdx}`} className="flex flex-col gap-2.5 sm:gap-4 h-full">
                  {colItems.map(({ item: photo }, itemPos) => {
                    const isLastInCol = itemPos === colItems.length - 1;
                    return renderMobileFrame(
                      photo,
                      `mob-grid-${photo.id}`,
                      photo.aspect,
                      itemPos === 0,
                      isLastInCol
                    );
                  })}
                </div>
              ))}
            </div>

            {mobileOrderedItems.length > mobileBatchSize && (
              <div className="mt-8 flex justify-center">
                {mobileHasMore ? (
                  <button
                    type="button"
                    onClick={() => setMobilePagesShown((prev) => prev + 1)}
                    className="px-5 py-2.5 rounded-xl border-2 border-[#050505] bg-white text-[#050505] font-mono text-xs font-bold uppercase tracking-wider shadow-[3px_3px_0px_#050505] active:translate-y-0.5 transition-all cursor-pointer inline-flex items-center gap-2"
                  >
                    <span>View More</span>
                    <ChevronDown className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setMobilePagesShown(1);
                      containerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }}
                    className="px-5 py-2.5 rounded-xl border-2 border-[#050505] bg-white text-[#050505] font-mono text-xs font-bold uppercase tracking-wider shadow-[3px_3px_0px_#050505] active:translate-y-0.5 transition-all cursor-pointer inline-flex items-center gap-2"
                  >
                    <span>Show Less</span>
                    <ChevronUp className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* =========================================================================
          DESKTOP VIEW (hidden lg:block)
          High-Res Colorful Interlocking Canvas with Full Vibe Effects
         ========================================================================= */}
      <div className="hidden lg:block">
        <div className="relative w-full aspect-[1400/966]">
          {/* --- CENTER EMBEDDED TITLE & SEARCH BAR --- */}
          <div
            className={`absolute flex items-center justify-center ${showExpandedSearch ? 'z-40' : 'z-20'} p-2 sm:p-4`}
            style={{
              left: '30.70%',
              top: '34.19%',
              width: '40.78%',
              height: '31.41%',
            }}
          >
            <div className="text-center flex flex-col items-center justify-center w-full">
              {/* Dynamic Title Animated Transformation */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={matchedEvent ? matchedEvent.id : trimmedQuery ? `q-${trimmedQuery}` : 'default'}
                  initial={{ opacity: 0, y: 12, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.98 }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  className="flex flex-col items-center justify-center w-full"
                >

                  {/* Heading - Transforms smoothly to Event Name */}
                  <h1
                    className="text-[#050505] leading-[1.12] tracking-tight font-black uppercase max-w-lg mx-auto font-sans"
                    style={{
                      fontSize: matchedEvent
                        ? 'clamp(1.2rem, 1.8vw, 2.1rem)'
                        : hasNoMatches
                        ? 'clamp(1.5rem, 2.2vw, 2.4rem)'
                        : 'clamp(2.1rem, 3.4vw, 3.6rem)',
                    }}
                  >
                    {matchedEvent ? (
                      matchedEvent.name
                    ) : hasNoMatches ? (
                      'No Matches'
                    ) : trimmedQuery ? (
                      `"${searchQuery}"`
                    ) : (
                      <>
                        Photo <span className="font-bold">Gallery</span>
                      </>
                    )}
                  </h1>
                  {(matchedEvent || hasNoMatches || trimmedQuery) && (
                    <p className="text-[#575550] mt-1.5 font-mono font-bold text-xs tracking-[0.2em] uppercase max-w-sm mx-auto line-clamp-1">
                      {matchedEvent
                        ? formatEditorialDate(matchedEvent.date)
                        : hasNoMatches
                        ? 'Try searching "Study Jam", "DevFest", or "Hackathon"'
                        : `${filteredPhotos.length} matching photos`}
                    </p>
                  )}
                </motion.div>
              </AnimatePresence>

              {/* Expandable Search Trigger OR Full Search Input Bar */}
              <AnimatePresence mode="wait">
                {!showExpandedSearch ? (
                  /* Magnifying Glass Trigger Button */
                  <motion.button
                    key="trigger-btn-desktop"
                    type="button"
                    onClick={handleOpenSearch}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    whileHover={{ y: -2, boxShadow: '4px 4px 0px #050505' }}
                    whileTap={{ y: 0, boxShadow: '2px 2px 0px #050505' }}
                    className="mt-3.5 px-4 py-2 rounded-xl border-2 border-[#050505] bg-white text-[#050505] shadow-[3px_3px_0px_#050505] flex items-center justify-center gap-2.5 group cursor-pointer transition-all"
                    aria-label="Open event search"
                    title="Click to search events"
                  >
                    <Search className="w-3.5 h-3.5 text-[#050505] group-hover:scale-110 transition-transform" />
                    <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#050505]">
                      Search Events
                    </span>
                  </motion.button>
                ) : (
                  /* Full Architectural Search Bar & Quick Suggest Chips */
                  <motion.div
                    key="expanded-search-desktop"
                    initial={{ opacity: 0, y: 6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.98 }}
                    transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                    className="relative z-40 w-full max-w-sm sm:max-w-md mx-auto mt-3 px-2"
                  >
                    {renderSearchBarWithDropdown(true)}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Interlocking Desktop Frames — Silky Architectural Convergence & Pro Camera Capture */}
          {[
            { item: p1, left: '0%',    top: '0%',     width: '28.60%', height: '31.41%', y: yTop,    dirX: -1, dirY: -1, scR: -2.5, snapDelay: 0.04, priority: true  },
            { item: p2, left: '30.70%',top: '0%',     width: '18.25%', height: '31.41%', y: yTop,    dirX:  0, dirY: -1, scR: -1.5, snapDelay: 0.08, priority: true  },
            { item: p3, left: '51.05%',top: '0%',     width: '18.33%', height: '31.41%', y: yTop,    dirX:  0, dirY: -1, scR:  1.5, snapDelay: 0.12, priority: true  },
            { item: p4, left: '71.48%',top: '0%',     width: '28.52%', height: '45.88%', y: yTop,    dirX:  1, dirY: -1, scR:  2.5, snapDelay: 0.16, priority: false },
            { item: p5, left: '0%',    top: '34.19%', width: '28.60%', height: '31.41%', y: yMid,    dirX: -1, dirY:  0, scR: -2.0, snapDelay: 0.10, priority: false },
            { item: p6, left: '0%',    top: '68.59%', width: '41.90%', height: '31.41%', y: yBottom, dirX: -1, dirY:  1, scR: -2.0, snapDelay: 0.20, priority: false },
            { item: p7, left: '44.00%',top: '68.59%', width: '25.32%', height: '31.41%', y: yBottom, dirX:  0, dirY:  1, scR:  0.0, snapDelay: 0.14, priority: false },
            { item: p8, left: '71.48%',top: '48.85%', width: '28.52%', height: '51.15%', y: yBottom, dirX:  1, dirY:  1, scR:  2.0, snapDelay: 0.24, priority: false },
          ].map((cfg, idx) => {
            const itm = cfg.item;
            if (!itm) return null;

            return (
              <motion.div
                key={`slot-${idx}`}
                style={{ left: cfg.left, top: cfg.top, width: cfg.width, height: cfg.height, y: cfg.y }}
                className="absolute pointer-events-auto"
              >
                <AnimatePresence mode="popLayout">
                  <motion.figure
                    key={`card-${searchCycleKey}-${itm.id}-${idx}`}
                    onClick={() => onSelectImage(itm, effectiveItems)}
                    initial={isMounted ? { opacity: 0 } : false}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0, transition: { duration: 0.2 } }}
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    className="relative w-full h-full overflow-hidden rounded-2xl border border-[#050505]/15 bg-[#E5E0D8] shadow-[0_4px_22px_-3px_rgba(5,5,5,0.07),0_1px_3px_rgba(5,5,5,0.04)] hover:shadow-[0_22px_45px_-10px_rgba(5,5,5,0.18)] hover:border-[#050505]/40 hover:-translate-y-1.5 hover:scale-[1.012] cursor-pointer group transition-shadow transition-[border-color] duration-300 ease-out isolate"
                  >
                    <Image
                        src={itm.imageUrl}
                        alt={itm.title}
                        fill
                        priority={cfg.priority}
                        quality={90}
                        sizes="(min-width: 1024px) 35vw, 50vw"
                        className="object-cover saturate-[1.06] contrast-[1.02] transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                    {/* Hover Expand Icon — Bottom Left Corner Only */}
                    <div className="pointer-events-none absolute bottom-3.5 left-3.5 z-20 p-2 rounded-full bg-black/55 backdrop-blur-md text-white opacity-0 group-hover:opacity-100 transition-all duration-200">
                      <Maximize2 className="w-4 h-4" />
                    </div>
                  </motion.figure>
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
