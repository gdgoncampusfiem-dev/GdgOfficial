'use client';

import { useState, useMemo, useRef, useEffect, useCallback, useSyncExternalStore, type RefObject } from 'react';
import { motion, AnimatePresence, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { useLenis } from 'lenis/react';

const EDITORIAL_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];
import { GalleryItem, EVENT_GALLERIES, EventGallery } from '@/data/gallery';
import { Search, X, ChevronDown, ChevronUp, ArrowRight } from 'lucide-react';
import { PhotoFlipCard } from './PhotoFlipCard';
import { EditorialCameraMark } from './EditorialCameraMark';
import { MobileCardHandDeck } from './MobileCardHandDeck';
import {
  assignHeroSlots,
  distributeBalancedColumns,
  getDesktopLayoutMode,
  getEditorialGridAspect,
  getPairEqualAspect,
  shouldUseFeaturedMobileLead,
  sortWidestFirst,
} from '@/lib/galleryLayout';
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
  introComplete?: boolean;
  hideCameraForIntro?: boolean;
  mobileCameraRef?: RefObject<HTMLSpanElement | null>;
  desktopCameraRef?: RefObject<HTMLSpanElement | null>;
}

// Target display width/height aspect ratio of each slot inside the 1400x966 desktop collage
const HERO_SLOT_RATIOS = [1.32, 0.84, 0.85, 0.90, 1.32, 1.93, 1.17, 0.81] as const;

const emptySubscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

function subscribeResize(callback: () => void) {
  window.addEventListener('resize', callback, { passive: true });
  return () => window.removeEventListener('resize', callback);
}

function getDesktopColSnapshot(): 3 | 4 {
  if (typeof window === 'undefined') return 4;
  return window.innerWidth >= 1280 ? 4 : 3;
}

function getDesktopServerSnapshot(): 3 | 4 {
  return 4;
}

function getIsDesktopSnapshot(): boolean {
  if (typeof window === 'undefined') return true;
  return window.innerWidth >= 1024;
}

function getIsDesktopServerSnapshot(): boolean {
  return true;
}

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

/**
 * Architectural Typography Split:
 * Matches "Photo Gallery" by rendering leading words Light (300) and the final word Black (900).
 */
function renderEditorialSplitTitle(title: string) {
  const words = title.trim().split(/\s+/);
  if (words.length <= 1) {
    return <span className="font-black tracking-[-0.02em] text-[#050505]">{title}</span>;
  }
  const leading = words.slice(0, -1).join(' ');
  const trailing = words[words.length - 1];
  return (
    <>
      <span className="font-light tracking-[0.04em] text-[#27272A]">{leading}</span>{' '}
      <span className="font-black tracking-[-0.02em] text-[#050505]">{trailing}</span>
    </>
  );
}

export function GalleryMasonry({
  items,
  onSelectImage,
  selectedEventId,
  onSelectEvent,
  introComplete = true,
  hideCameraForIntro = false,
  mobileCameraRef,
  desktopCameraRef,
}: GalleryCollageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const desktopGridRef = useRef<HTMLDivElement>(null);
  const lenis = useLenis();
  const mobileInputRef = useRef<HTMLInputElement>(null);
  const desktopInputRef = useRef<HTMLInputElement>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [committedQuery, setCommittedQuery] = useState('');
  const [revealNonce, setRevealNonce] = useState(0);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isSuggestionsOpen, setIsSuggestionsOpen] = useState(false);
  const [activeSuggestionIdx, setActiveSuggestionIdx] = useState(-1);
  const [mobilePagesShown, setMobilePagesShown] = useState(1);
  const [desktopPagesShown, setDesktopPagesShown] = useState(1);
  const [pinnedFlipId, setPinnedFlipId] = useState<string | null>(null);
  const [hoverFlipId, setHoverFlipId] = useState<string | null>(null);
  const shouldReduceMotion = useReducedMotion();
  const isMounted = useSyncExternalStore(emptySubscribe, getClientSnapshot, getServerSnapshot);
  const desktopColCount = useSyncExternalStore(
    subscribeResize,
    getDesktopColSnapshot,
    getDesktopServerSnapshot
  );
  const isDesktopView = useSyncExternalStore(
    subscribeResize,
    getIsDesktopSnapshot,
    getIsDesktopServerSnapshot
  );
  const MobileHeadingTag = isDesktopView ? 'p' : 'h1';
  const DesktopHeadingTag = isDesktopView ? 'h1' : 'p';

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
        setCommittedQuery((prev) => {
          if (prev) setRevealNonce((n) => n + 1);
          return '';
        });
        setIsSearchOpen(false);
        setMobilePagesShown(1);
        setDesktopPagesShown(1);
        setPinnedFlipId(null);
        setHoverFlipId(null);
        mobileInputRef.current?.blur();
        desktopInputRef.current?.blur();
        onSelectEvent?.('all');
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [onSelectEvent]);

  const trimmedQuery = searchQuery.trim().toLowerCase();
  const committedTrimmedQuery = committedQuery.trim().toLowerCase();
  const showExpandedSearch = isSearchOpen || trimmedQuery.length > 0;

  // Filter & rank photos using tokenized, field-weighted, typo-tolerant search on settled query
  const filteredPhotos = useMemo(() => {
    if (!committedTrimmedQuery) {
      if (selectedEventId && selectedEventId !== 'all') {
        const evt = EVENT_GALLERIES.find((e) => e.id === selectedEventId);
        return evt?.photos ?? items;
      }
      return items;
    }

    if (selectedEventId && selectedEventId !== 'all') {
      const evt = EVENT_GALLERIES.find((e) => e.id === selectedEventId);
      if (evt && evt.name.toLowerCase() === committedTrimmedQuery) {
        return evt.photos;
      }
    }

    return searchGalleryPhotos(items, EVENT_GALLERIES, committedQuery);
  }, [items, committedQuery, committedTrimmedQuery, selectedEventId]);

  // Only promote headline to an EventGallery when explicitly selected or unambiguously matched
  const matchedEvent: EventGallery | null = useMemo(
    () => resolveMatchedEvent(EVENT_GALLERIES, filteredPhotos, committedQuery, selectedEventId),
    [filteredPhotos, committedQuery, selectedEventId]
  );

  // Ranked, deduplicated autocomplete suggestions stay 0ms instantaneous while typing
  const searchSuggestions: SearchSuggestion[] = useMemo(
    () => buildSearchSuggestions(items, EVENT_GALLERIES, searchQuery, 5),
    [items, searchQuery]
  );

  const hasNoMatches = committedTrimmedQuery.length > 0 && filteredPhotos.length === 0;
  const effectiveItems = filteredPhotos.length > 0 ? filteredPhotos : items;

  // Key tracking submitted search/filter cycle so cards animate clearly after submit
  const searchCycleKey = `${
    matchedEvent
      ? matchedEvent.id
      : committedTrimmedQuery
      ? `q-${committedTrimmedQuery}`
      : selectedEventId || 'all'
  }-${revealNonce}`;

  const waitingForIntro = !introComplete;
  const entryLeadOffset = 0.18;
  const shouldAnimateCards = isMounted && (revealNonce > 0 || introComplete);

  const isFiltered = Boolean(
    committedTrimmedQuery ||
      (matchedEvent && matchedEvent.id !== 'all') ||
      (selectedEventId && selectedEventId !== 'all')
  );

  // Curated 8 featured picks for the default desktop architectural spread
  const defaultHeroPicks = useMemo(() => {
    const indices = [8, 15, 1, 22, 26, 18, 0, 27];
    const seen = new Set<string>();
    const picks: GalleryItem[] = [];
    indices.forEach((idx) => {
      const item = items[idx];
      if (item && !seen.has(item.id)) {
        seen.add(item.id);
        picks.push(item);
      }
    });
    for (const item of items) {
      if (picks.length >= 8) break;
      if (!seen.has(item.id)) {
        seen.add(item.id);
        picks.push(item);
      }
    }
    return picks;
  }, [items]);

  // Orientation-aware slot assignment for top 8 desktop frames (zero repeated cards)
  const desktopHeroSlots = useMemo(() => {
    if (hasNoMatches) return new Array<GalleryItem | undefined>(8).fill(undefined);
    const pool = isFiltered ? filteredPhotos.slice(0, 8) : defaultHeroPicks;
    return assignHeroSlots(pool, HERO_SLOT_RATIOS);
  }, [hasNoMatches, isFiltered, filteredPhotos, defaultHeroPicks]);

  const [p1, p2, p3, p4, p5, p6, p7, p8] = desktopHeroSlots;

  // Seamless desktop continuation photos below the hero spread (remaining unique items)
  const desktopContinuationItems = useMemo(() => {
    if (hasNoMatches) return [];
    if (isFiltered) return filteredPhotos.slice(8);
    const heroIds = new Set(defaultHeroPicks.map((p) => p.id));
    return items.filter((it) => !heroIds.has(it.id));
  }, [hasNoMatches, isFiltered, filteredPhotos, defaultHeroPicks, items]);

  const desktopBatchSize = desktopColCount === 4 ? 8 : 6;
  const desktopVisibleCount = Math.min(
    desktopContinuationItems.length,
    desktopPagesShown * desktopBatchSize
  );
  const desktopVisibleItems = useMemo(
    () => desktopContinuationItems.slice(0, desktopVisibleCount),
    [desktopContinuationItems, desktopVisibleCount]
  );
  const desktopColumns = useMemo(
    () => distributeBalancedColumns(desktopVisibleItems, desktopColCount),
    [desktopVisibleItems, desktopColCount]
  );
  const desktopHasMore = desktopVisibleCount < desktopContinuationItems.length;

  // Unified Android gallery order: featured picks first, then remaining unique photos
  const mobileBatchSize = 12;
  const mobileOrderedItems = useMemo(() => {
    if (hasNoMatches) return [];
    if (isFiltered) return filteredPhotos;
    const priorityPicks = defaultHeroPicks.slice(0, 5);
    const seen = new Set(priorityPicks.map((it) => it.id));
    const rest = effectiveItems.filter((it) => !seen.has(it.id));
    return [...priorityPicks, ...rest];
  }, [hasNoMatches, isFiltered, filteredPhotos, effectiveItems, defaultHeroPicks]);

  const mobileVisibleCount = Math.min(
    mobileOrderedItems.length,
    mobilePagesShown * mobileBatchSize
  );
  const mobileVisibleItems = useMemo(
    () => mobileOrderedItems.slice(0, mobileVisibleCount),
    [mobileOrderedItems, mobileVisibleCount]
  );
  const mobileUseLead = shouldUseFeaturedMobileLead(mobileVisibleItems.length);
  const mobileColumns = useMemo(
    () => distributeBalancedColumns(mobileUseLead ? mobileVisibleItems.slice(1) : mobileVisibleItems, 2),
    [mobileVisibleItems, mobileUseLead]
  );
  const mobileHasMore = mobileVisibleCount < mobileOrderedItems.length;
  const mobileRemainingItems = useMemo(
    () => mobileOrderedItems.slice(mobileVisibleCount),
    [mobileOrderedItems, mobileVisibleCount]
  );

  const desktopActiveCount = hasNoMatches
    ? 0
    : isFiltered
    ? filteredPhotos.length
    : items.length;
  const desktopLayoutMode = getDesktopLayoutMode(desktopActiveCount);

  const activeFlippedId = pinnedFlipId ?? hoverFlipId;

  const handlePinOpen = useCallback((id: string) => {
    setPinnedFlipId((prev) => (prev === id ? null : id));
  }, []);

  const handleFlipBack = useCallback((id: string) => {
    setPinnedFlipId((prev) => (prev === id ? null : prev));
    setHoverFlipId((prev) => (prev === id ? null : prev));
  }, []);

  const handleHoverStart = useCallback((id: string) => {
    setHoverFlipId(id);
  }, []);

  const handleHoverEnd = useCallback((id: string) => {
    setHoverFlipId((prev) => (prev === id ? null : prev));
  }, []);

  const handleOpenLightboxFromCard = useCallback(
    (item: GalleryItem) => {
      setPinnedFlipId(null);
      setHoverFlipId(null);
      onSelectImage(item, effectiveItems);
    },
    [onSelectImage, effectiveItems]
  );

  const handleOpenSearch = () => {
    setIsSearchOpen(true);
    setIsSuggestionsOpen(false);
    setActiveSuggestionIdx(-1);
    focusActiveInput();
  };

  const executeSearch = (queryText: string, eventId?: string, isDesktop?: boolean) => {
    setMobilePagesShown(1);
    setDesktopPagesShown(1);
    setPinnedFlipId(null);
    setHoverFlipId(null);
    setSearchQuery(queryText);
    setCommittedQuery(queryText);
    setRevealNonce((prev) => prev + 1);
    setIsSuggestionsOpen(false);
    setActiveSuggestionIdx(-1);
    onSelectEvent?.(eventId || 'all');
    if (isDesktop === true) {
      desktopInputRef.current?.blur();
    } else if (isDesktop === false) {
      mobileInputRef.current?.blur();
    }
  };

  const handleCloseSearch = () => {
    const hadActiveCommit = Boolean(committedQuery.trim() || (selectedEventId && selectedEventId !== 'all'));
    setSearchQuery('');
    setCommittedQuery('');
    if (hadActiveCommit) {
      setRevealNonce((prev) => prev + 1);
    }
    setIsSearchOpen(false);
    setIsSuggestionsOpen(false);
    setActiveSuggestionIdx(-1);
    setPinnedFlipId(null);
    setHoverFlipId(null);
    setMobilePagesShown(1);
    setDesktopPagesShown(1);
    mobileInputRef.current?.blur();
    desktopInputRef.current?.blur();
    onSelectEvent?.('all');
  };

  const handleQueryChange = (val: string) => {
    setSearchQuery(val);
    setIsSuggestionsOpen(val.trim().length > 0);
    setActiveSuggestionIdx(-1);
  };

  const handleSelectSuggestion = (suggestion: SearchSuggestion, isDesktop: boolean) => {
    executeSearch(suggestion.label, suggestion.eventId, isDesktop);
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, isDesktop: boolean) => {
    if (!isSuggestionsOpen || searchSuggestions.length === 0) {
      if (e.key === 'Escape') handleCloseSearch();
      if (e.key === 'Enter') {
        e.preventDefault();
        executeSearch(searchQuery, undefined, isDesktop);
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
        executeSearch(searchQuery, undefined, isDesktop);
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
            className={`w-full pl-10 ${
              trimmedQuery.length > 0 ? 'pr-16' : 'pr-9'
            } py-2.5 sm:py-2 rounded-xl border-2 border-[#050505] bg-white text-[#050505] placeholder:text-[#575550]/60 text-xs font-mono font-medium shadow-[2px_2px_0px_#050505] focus:shadow-[3px_3px_0px_#050505] focus:outline-none transition-all`}
            aria-label="Search gallery events"
          />
          <div className="absolute right-2 flex items-center gap-1">
            {trimmedQuery.length > 0 && (
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  executeSearch(searchQuery, undefined, isDesktop);
                }}
                className="p-1.5 rounded-lg bg-[#050505] text-white hover:bg-[#050505]/85 active:scale-95 transition-all cursor-pointer"
                aria-label="Run search"
                title="Search photos (Enter)"
              >
                <ArrowRight className="w-3 h-3" />
              </button>
            )}
            <button
              type="button"
              onClick={handleCloseSearch}
              className="p-1 rounded-full text-[#575550] hover:text-[#050505] hover:bg-[#050505]/10 transition-colors cursor-pointer"
              aria-label="Close search"
              title="Close search (Esc)"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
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

  const renderMobileFrame = (
    item: GalleryItem | undefined,
    slotKey: string,
    frameClass: string,
    priority = false,
    growLast = false,
    hintPeek = false,
    cascadeIndex = 0
  ) => {
    if (!item) return null;
    const isBelowFold = !priority && cascadeIndex >= 6;
    const enterDelay = isBelowFold
      ? Math.min(cascadeIndex % 4, 3) * 0.06
      : Math.max(0.04, 0.24 - entryLeadOffset) + Math.min(cascadeIndex, 5) * 0.08;
    const isEven = cascadeIndex % 2 === 0;
    const flyFrom =
      cascadeIndex === 0 && mobileVisibleItems.length === 1
        ? { x: 0, y: 64, scale: 0.68, rotate: -5 }
        : { x: isEven ? -44 : 44, y: 58, scale: 0.68, rotate: isEven ? -6 : 6 };
    return (
      <PhotoFlipCard
        key={`${slotKey}-${searchCycleKey}-${item.id}`}
        item={item}
        formattedDate={formatEditorialDate(item.date)}
        isFlipped={activeFlippedId === item.id}
        onPinOpen={handlePinOpen}
        onFlipBack={handleFlipBack}
        onHoverStart={handleHoverStart}
        onHoverEnd={handleHoverEnd}
        onOpenLightbox={handleOpenLightboxFromCard}
        sizes="(max-width: 640px) 60vw, 48vw"
        priority={priority}
        quality={85}
        cardRoundedClass="rounded-xl"
        aspectClass={frameClass}
        className={growLast ? 'grow' : ''}
        compact
        hintPeek={hintPeek}
        waitForIntro={waitingForIntro}
        animateEnter={shouldAnimateCards}
        lazyInView={isBelowFold}
        enterDelay={enterDelay}
        enterFrom={flyFrom}
      />
    );
  };

  const renderDesktopCard = (
    photo: GalleryItem,
    keyPrefix: string,
    sizes: string,
    className = '',
    aspectClass = 'h-full',
    cascadeIndex = 0,
    lazyInView = false
  ) => {
    const enterDelay = lazyInView
      ? Math.min(cascadeIndex % 4, 3) * 0.06
      : Math.max(0.06, 0.32 - entryLeadOffset) + Math.min(cascadeIndex % 8, 6) * 0.1;
    const isEven = cascadeIndex % 2 === 0;
    const flyFrom = {
      x: isEven ? -78 : 78,
      y: 64,
      scale: 0.66,
      rotate: isEven ? -7 : 7,
    };
    return (
      <PhotoFlipCard
        key={`${keyPrefix}-${searchCycleKey}-${photo.id}`}
        item={photo}
        formattedDate={formatEditorialDate(photo.date)}
        isFlipped={activeFlippedId === photo.id}
        onPinOpen={handlePinOpen}
        onFlipBack={handleFlipBack}
        onHoverStart={handleHoverStart}
        onHoverEnd={handleHoverEnd}
        onOpenLightbox={handleOpenLightboxFromCard}
        sizes={sizes}
        priority={!lazyInView}
        quality={85}
        className={className}
        aspectClass={aspectClass}
        waitForIntro={waitingForIntro}
        animateEnter={shouldAnimateCards}
        lazyInView={lazyInView}
        enterDelay={enterDelay}
        enterFrom={flyFrom}
      />
    );
  };

  // Gap-free responsive composition for small/medium desktop sets (1..7 items or 1..5 remainders)
  const renderAdaptiveDesktopSet = (photos: GalleryItem[], keyPrefix: string) => {
    const count = photos.length;
    if (count === 0) return null;

    if (count === 1) {
      const only = photos[0];
      const maxW =
        only.aspect === 'aspect-[3/4]' || only.aspect === 'aspect-square'
          ? 'max-w-sm'
          : 'max-w-xl';
      return (
        <div className={`${maxW} mx-auto`}>
          {renderDesktopCard(
            only,
            `${keyPrefix}-1`,
            '(min-width: 1024px) 520px, 90vw',
            '',
            getEditorialGridAspect(only.aspect)
          )}
        </div>
      );
    }

    if (count === 2) {
      return (
        <div className="max-w-4xl mx-auto grid grid-cols-2 gap-5">
          {photos.map((photo, idx) =>
            renderDesktopCard(
              photo,
              `${keyPrefix}-2`,
              '42vw',
              'h-[340px] xl:h-[380px]',
              'h-full',
              idx
            )
          )}
        </div>
      );
    }

    if (count === 3) {
      return (
        <div className="grid grid-cols-3 gap-5">
          {photos.map((photo, idx) =>
            renderDesktopCard(
              photo,
              `${keyPrefix}-3`,
              '30vw',
              'h-[300px] xl:h-[340px]',
              'h-full',
              idx
            )
          )}
        </div>
      );
    }

    if (count === 4) {
      return (
        <div className="grid grid-cols-4 gap-4">
          {photos.map((photo, idx) =>
            renderDesktopCard(
              photo,
              `${keyPrefix}-4`,
              '24vw',
              'h-[290px] xl:h-[330px]',
              'h-full',
              idx
            )
          )}
        </div>
      );
    }

    if (count === 5) {
      const ordered = sortWidestFirst(photos);
      return (
        <div className="grid grid-cols-12 gap-4 xl:gap-5">
          {ordered.slice(0, 2).map((photo, idx) => (
            <div key={photo.id} className="col-span-6">
              {renderDesktopCard(
                photo,
                `${keyPrefix}-5t`,
                '45vw',
                'h-[310px] xl:h-[360px]',
                'h-full',
                idx
              )}
            </div>
          ))}
          {ordered.slice(2, 5).map((photo, idx) => (
            <div key={photo.id} className="col-span-4">
              {renderDesktopCard(
                photo,
                `${keyPrefix}-5b`,
                '30vw',
                'h-[250px] xl:h-[295px]',
                'h-full',
                idx + 2
              )}
            </div>
          ))}
        </div>
      );
    }

    if (count === 6) {
      return (
        <div className="grid grid-cols-3 gap-5">
          {photos.map((photo, idx) =>
            renderDesktopCard(
              photo,
              `${keyPrefix}-6`,
              '30vw',
              'h-[275px] xl:h-[320px]',
              'h-full',
              idx
            )
          )}
        </div>
      );
    }

    // count === 7: 3 wide-ish cards top + 4 cards bottom (zero gaps)
    const ordered7 = sortWidestFirst(photos);
    return (
      <div className="grid grid-cols-12 gap-4 xl:gap-5">
        {ordered7.slice(0, 3).map((photo, idx) => (
          <div key={photo.id} className="col-span-4">
            {renderDesktopCard(
              photo,
              `${keyPrefix}-7t`,
              '30vw',
              'h-[260px] xl:h-[305px]',
              'h-full',
              idx
            )}
          </div>
        ))}
        {ordered7.slice(3, 7).map((photo, idx) => (
          <div key={photo.id} className="col-span-3">
            {renderDesktopCard(
              photo,
              `${keyPrefix}-7b`,
              '23vw',
              'h-[240px] xl:h-[280px]',
              'h-full',
              idx + 3
            )}
          </div>
        ))}
      </div>
    );
  };

  return (
    <div ref={containerRef} className="w-full max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 pb-16 sm:pb-20 lg:pb-24 overflow-x-clip">
      {/* =========================================================================
          MOBILE & TABLET VIEW (lg:hidden)
          2-column masonry with full-color high-res photos
         ========================================================================= */}
      {(!isMounted || !isDesktopView) && (
      <div className="lg:hidden">
        {/* Top Heading & Search Bar */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className={`text-center px-1 flex flex-col items-center ${!matchedEvent && !hasNoMatches && !committedTrimmedQuery ? 'pt-9 sm:pt-10 pb-6' : 'pt-2 pb-6'}`}
        >

          <MobileHeadingTag
            aria-hidden={isDesktopView ? true : undefined}
            className="text-[2rem] sm:text-4xl font-black text-[#050505] tracking-tight uppercase leading-[1.08] font-sans"
          >
            {matchedEvent ? (
              renderEditorialSplitTitle(matchedEvent.name)
            ) : hasNoMatches ? (
              'No Matches'
            ) : committedTrimmedQuery ? (
              `"${committedQuery}"`
            ) : (
              <span className="group/title relative inline-block px-1">
                <span className="font-light tracking-[0.06em] text-[#27272A]">Photo</span>{' '}
                <span className="font-black tracking-[-0.025em] text-[#050505]">Gallery</span>
                <EditorialCameraMark
                  compact
                  cameraRef={mobileCameraRef}
                  hideCamera={hideCameraForIntro}
                  hidePrint={waitingForIntro}
                />
              </span>
            )}
          </MobileHeadingTag>
          {(matchedEvent || hasNoMatches || committedTrimmedQuery) && (
            <>
              {!matchedEvent && (
                <p className="text-[11px] text-[#575550] mt-2 font-mono font-bold tracking-[0.18em] uppercase">
                  {hasNoMatches
                    ? 'Try searching "Study Jam", "DevFest", or "Hackathon"'
                    : `${filteredPhotos.length} matching photos`}
                </p>
              )}
            </>
          )}

          {/* Expandable Search Trigger OR Full Input Bar */}
          <AnimatePresence mode="wait">
            {!showExpandedSearch ? (
              <motion.button
                key="trigger-btn-mobile"
                type="button"
                onClick={handleOpenSearch}
                initial={
                  waitingForIntro
                    ? { opacity: 0, scaleX: 0.42, scaleY: 0.14 }
                    : { opacity: 0, scale: 0.96 }
                }
                animate={
                  waitingForIntro
                    ? { opacity: 0, scaleX: 0.42, scaleY: 0.14 }
                    : { opacity: 1, scaleX: 1, scaleY: 1, scale: 1 }
                }
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{
                  duration: waitingForIntro ? 0 : 0.48,
                  ease: [0.19, 1, 0.22, 1],
                }}
                className="mt-3.5 px-4 py-2 rounded-full border-[1.5px] border-[#050505] bg-white text-[#050505] shadow-[3px_3px_0px_#050505] hover:bg-[#050505] hover:text-[#F3F0E8] hover:shadow-[4px_4px_0px_#4285F4] active:translate-x-[1px] active:translate-y-[1px] active:shadow-[1px_1px_0px_#050505] flex items-center gap-2 cursor-pointer transition-all"
                aria-label="Open search"
              >
                <Search className="w-3.5 h-3.5" />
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

        {/* Adaptive Mobile Photo Layout Across All Result Counts */}
        {mobileVisibleItems.length === 1 ? (
          <div className="max-w-sm mx-auto">
            {renderMobileFrame(
              mobileVisibleItems[0],
              `mob-solo-${mobileVisibleItems[0].id}`,
              getEditorialGridAspect(mobileVisibleItems[0].aspect),
              true,
              false,
              true
            )}
          </div>
        ) : mobileVisibleItems.length === 2 ? (
          <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
            {mobileVisibleItems.map((photo, idx) =>
              renderMobileFrame(
                photo,
                `mob-pair-${photo.id}`,
                getPairEqualAspect(mobileVisibleItems[0], mobileVisibleItems[1]),
                true,
                false,
                idx === 0,
                idx
              )
            )}
          </div>
        ) : mobileVisibleItems.length > 0 ? (
          <div>
            {mobileUseLead && (
              <div className="mb-2.5 sm:mb-4">
                {renderMobileFrame(
                  mobileVisibleItems[0],
                  `mob-lead-${mobileVisibleItems[0].id}`,
                  'aspect-[4/3]',
                  true,
                  false,
                  true
                )}
              </div>
            )}
            <div className="grid grid-cols-2 gap-2.5 sm:gap-4 items-stretch">
              {mobileColumns.map((colItems, colIdx) => (
                <div key={`mob-col-${colIdx}`} className="flex flex-col gap-2.5 sm:gap-4 h-full">
                  {colItems.map(({ item: photo, index: itemIdx }, itemPos) => {
                    const isLastInCol = itemPos === colItems.length - 1;
                    const pairFallbackAspect =
                      mobileUseLead && mobileVisibleItems.length === 3
                        ? getPairEqualAspect(mobileVisibleItems[1], mobileVisibleItems[2])
                        : getEditorialGridAspect(photo.aspect);

                    return renderMobileFrame(
                      photo,
                      `mob-grid-${photo.id}`,
                      pairFallbackAspect,
                      (mobileUseLead ? itemIdx + 1 : itemIdx) < 6,
                      isLastInCol,
                      !mobileUseLead && itemIdx === 0,
                      mobileUseLead ? itemIdx + 1 : itemIdx
                    );
                  })}
                </div>
              ))}
            </div>

            {mobileOrderedItems.length > mobileBatchSize && (
              <MobileCardHandDeck
                key={`hand-${searchCycleKey}-${mobilePagesShown}`}
                remainingItems={mobileRemainingItems}
                hasMore={mobileHasMore}
                onExpandMore={() => setMobilePagesShown((prev) => prev + 1)}
                onCollapse={() => {
                  setMobilePagesShown(1);
                  if (lenis && containerRef.current) {
                    lenis.scrollTo(containerRef.current, { duration: 0.9 });
                  } else {
                    containerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }
                }}
                onSelectPhoto={(photo) => onSelectImage(photo, effectiveItems)}
              />
            )}
          </div>
        ) : null}
      </div>
      )}

      {/* =========================================================================
          DESKTOP VIEW (hidden lg:block)
          Adaptive across all result counts (0 compact, 1-7 bento, 8+ signature jigsaw)
         ========================================================================= */}
      {(!isMounted || isDesktopView) && (
      <div className="hidden lg:block">
        <div className={desktopLayoutMode === 'jigsaw' ? 'relative w-full aspect-[1400/966]' : 'relative w-full'}>
          {/* --- PERSISTENT TITLE & SEARCH BAR (glides smoothly center <-> top without unmounting input) --- */}
          <motion.div
            layout="position"
            transition={{ duration: 0.68, ease: [0.19, 1, 0.22, 1] }}
            className={
              desktopLayoutMode === 'jigsaw'
                ? `absolute flex items-center justify-center ${showExpandedSearch ? 'z-40' : 'z-20'} p-2 sm:p-4`
                : `relative flex items-center justify-center ${showExpandedSearch ? 'z-40' : 'z-20'} max-w-4xl mx-auto ${
                    desktopLayoutMode === 'empty' ? 'min-h-[300px] py-12' : 'pt-2 pb-8'
                  }`
            }
            style={
              desktopLayoutMode === 'jigsaw'
                ? {
                    left: '30.70%',
                    top: '34.19%',
                    width: '40.78%',
                    height: '31.41%',
                  }
                : undefined
            }
          >
            <div className={`text-center flex flex-col items-center justify-center w-full ${desktopLayoutMode === 'jigsaw' && !matchedEvent && !hasNoMatches && !committedTrimmedQuery ? 'pt-3 xl:pt-4' : ''}`}>
              {/* Dynamic Title Animated Transformation */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={matchedEvent ? matchedEvent.id : committedTrimmedQuery ? `q-${committedTrimmedQuery}` : 'default'}
                  initial={{ opacity: 0, y: shouldReduceMotion ? 4 : 10, scale: shouldReduceMotion ? 1 : 0.985 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: shouldReduceMotion ? -4 : -8, scale: shouldReduceMotion ? 1 : 0.985 }}
                  transition={{ duration: shouldReduceMotion ? 0.2 : 0.28, ease: EDITORIAL_EASE }}
                  className="flex flex-col items-center justify-center w-full"
                >

                  {/* Heading - Larger editorial display scale when placed at top; compact inside jigsaw center */}
                  <DesktopHeadingTag
                    aria-hidden={!isDesktopView ? true : undefined}
                    className={`text-[#050505] leading-[1.08] tracking-tight font-black uppercase mx-auto font-sans ${
                      desktopLayoutMode === 'jigsaw' ? 'max-w-lg' : 'max-w-4xl'
                    }`}
                    style={{
                      fontSize: matchedEvent
                        ? desktopLayoutMode === 'jigsaw'
                          ? 'clamp(1.2rem, 1.8vw, 2.1rem)'
                          : 'clamp(2.15rem, 3.5vw, 3.55rem)'
                        : hasNoMatches
                        ? 'clamp(1.75rem, 2.6vw, 2.75rem)'
                        : 'clamp(2.2rem, 3.6vw, 3.7rem)',
                    }}
                  >
                    {matchedEvent ? (
                      renderEditorialSplitTitle(matchedEvent.name)
                    ) : hasNoMatches ? (
                      'No Matches'
                    ) : committedTrimmedQuery ? (
                      `"${committedQuery}"`
                    ) : (
                      <span className="group/title relative inline-block px-1.5">
                        <span className="font-light tracking-[0.06em] text-[#27272A]">Photo</span>{' '}
                        <span className="font-black tracking-[-0.025em] text-[#050505]">Gallery</span>
                        <EditorialCameraMark
                          cameraRef={desktopCameraRef}
                          hideCamera={hideCameraForIntro}
                          hidePrint={waitingForIntro}
                        />
                      </span>
                    )}
                  </DesktopHeadingTag>
                  {(matchedEvent || hasNoMatches || committedTrimmedQuery) && (
                    <>
                      {!matchedEvent && (
                        <p className="text-[#575550] mt-2 font-mono font-bold text-xs tracking-[0.2em] uppercase max-w-sm mx-auto line-clamp-1">
                          {hasNoMatches
                            ? 'Try searching "Study Jam", "DevFest", or "Hackathon"'
                            : `${filteredPhotos.length} matching photos`}
                        </p>
                      )}
                    </>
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
                    initial={
                      waitingForIntro
                        ? { opacity: 0, scaleX: 0.42, scaleY: 0.14 }
                        : { opacity: 0, scale: 0.95 }
                    }
                    animate={
                      waitingForIntro
                        ? { opacity: 0, scaleX: 0.42, scaleY: 0.14 }
                        : { opacity: 1, scaleX: 1, scaleY: 1, scale: 1 }
                    }
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{
                      duration: waitingForIntro ? 0 : 0.48,
                      ease: [0.19, 1, 0.22, 1],
                    }}
                    whileHover={{ y: -1, x: -1, boxShadow: '4px 4px 0px #4285F4' }}
                    whileTap={{ y: 1, x: 1, boxShadow: '1px 1px 0px #050505' }}
                    className="mt-3.5 px-5 py-2.5 rounded-full border-[1.5px] border-[#050505] bg-white text-[#050505] shadow-[3px_3px_0px_#050505] hover:bg-[#050505] hover:text-[#F3F0E8] flex items-center justify-center gap-2.5 group cursor-pointer transition-colors"
                    aria-label="Open event search"
                    title="Click to search events"
                  >
                    <Search className="w-3.5 h-3.5 group-hover:scale-110 transition-transform" />
                    <span className="font-mono text-xs font-bold uppercase tracking-wider">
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
          </motion.div>

          {/* 8-Tile Interlocking Desktop Jigsaw (Only when 8+ images are active so zero slots are missing) */}
          {desktopLayoutMode === 'jigsaw' &&
            [
              { item: p1, left: '0%',    top: '0%',     width: '28.60%', height: '31.41%', y: yTop,    priority: true,  from: { x: -92, y: -70, scale: 0.66, rotate: -7 }, delay: 0.36 },
              { item: p2, left: '30.70%',top: '0%',     width: '18.25%', height: '31.41%', y: yTop,    priority: true,  from: { x: -28, y: -88, scale: 0.66, rotate: -5 }, delay: 0.51 },
              { item: p3, left: '51.05%',top: '0%',     width: '18.33%', height: '31.41%', y: yTop,    priority: true,  from: { x: 28,  y: -88, scale: 0.66, rotate: 5  }, delay: 0.66 },
              { item: p4, left: '71.48%',top: '0%',     width: '28.52%', height: '45.88%', y: yTop,    priority: true,  from: { x: 92,  y: -70, scale: 0.66, rotate: 7  }, delay: 0.81 },
              { item: p5, left: '0%',    top: '34.19%', width: '28.60%', height: '31.41%', y: yMid,    priority: true,  from: { x: -96, y: 14,  scale: 0.66, rotate: -6 }, delay: 1.41 },
              { item: p6, left: '0%',    top: '68.59%', width: '41.90%', height: '31.41%', y: yBottom, priority: true,  from: { x: -86, y: 74,  scale: 0.66, rotate: -7 }, delay: 1.26 },
              { item: p7, left: '44.00%',top: '68.59%', width: '25.32%', height: '31.41%', y: yBottom, priority: true,  from: { x: 0,   y: 88,  scale: 0.66, rotate: 5  }, delay: 1.11 },
              { item: p8, left: '71.48%',top: '48.85%', width: '28.52%', height: '51.15%', y: yBottom, priority: true,  from: { x: 92,  y: 70,  scale: 0.66, rotate: 7  }, delay: 0.96 },
            ].map((cfg, idx) => {
              const itm = cfg.item;
              if (!itm) return null;

              return (
                <motion.div
                  key={`slot-${idx}`}
                  style={{
                    left: cfg.left,
                    top: cfg.top,
                    width: cfg.width,
                    height: cfg.height,
                    y: shouldReduceMotion ? 0 : cfg.y,
                    willChange: shouldReduceMotion ? undefined : 'transform',
                    backfaceVisibility: 'hidden',
                  }}
                  className={`absolute pointer-events-auto ${activeFlippedId === itm.id ? 'z-30' : 'z-10'}`}
                >
                  <PhotoFlipCard
                    key={`card-${searchCycleKey}-${itm.id}-${idx}`}
                    item={itm}
                    formattedDate={formatEditorialDate(itm.date)}
                    isFlipped={activeFlippedId === itm.id}
                    onPinOpen={handlePinOpen}
                    onFlipBack={handleFlipBack}
                    onHoverStart={handleHoverStart}
                    onHoverEnd={handleHoverEnd}
                    onOpenLightbox={handleOpenLightboxFromCard}
                    sizes="(min-width: 1280px) 38vw, 48vw"
                    priority={cfg.priority}
                    quality={85}
                    className="h-full"
                    aspectClass="h-full"
                    waitForIntro={waitingForIntro}
                    animateEnter={shouldAnimateCards}
                    enterDelay={Math.max(0.04, cfg.delay - 0.3)}
                    enterFrom={cfg.from}
                  />
                </motion.div>
              );
            })}
        </div>

        {/* Adaptive Showcase Grid for 1..7 Search Matches (Zero Missing Jigsaw Holes) */}
        {desktopLayoutMode === 'adaptive' && renderAdaptiveDesktopSet(filteredPhotos, 'desk-adaptive')}

        {/* Seamless Desktop Continuation below 8-Tile Jigsaw */}
        {desktopLayoutMode === 'jigsaw' && desktopContinuationItems.length > 0 && (
          <div ref={desktopGridRef} className="mt-7">
            {desktopContinuationItems.length <= 7 ? (
              renderAdaptiveDesktopSet(desktopContinuationItems, 'desk-cont-bento')
            ) : (
              <>
                <div className="grid grid-cols-3 xl:grid-cols-4 gap-4 items-stretch">
                  {desktopColumns.map((colItems, colIdx) => (
                    <div key={`desk-col-${desktopColCount}-${colIdx}`} className="flex flex-col gap-4 h-full">
                      {colItems.map(({ item: photo, index: itemIdx }, itemPos) => {
                        const isLastInCol = itemPos === colItems.length - 1;
                        const aspectClass = getEditorialGridAspect(photo.aspect);
                        const enterDelay = Math.min(itemIdx % 4, 3) * 0.06;
                        const isEven = itemIdx % 2 === 0;
                        return (
                          <PhotoFlipCard
                            key={`desk-grid-${searchCycleKey}-${photo.id}`}
                            item={photo}
                            formattedDate={formatEditorialDate(photo.date)}
                            isFlipped={activeFlippedId === photo.id}
                            onPinOpen={handlePinOpen}
                            onFlipBack={handleFlipBack}
                            onHoverStart={handleHoverStart}
                            onHoverEnd={handleHoverEnd}
                            onOpenLightbox={handleOpenLightboxFromCard}
                            sizes="(min-width: 1280px) 32vw, 42vw"
                            quality={85}
                            aspectClass={aspectClass}
                            className={isLastInCol ? 'grow' : ''}
                            waitForIntro={waitingForIntro}
                            animateEnter={shouldAnimateCards}
                            lazyInView
                            enterDelay={enterDelay}
                            enterFrom={{ x: isEven ? -78 : 78, y: 64, scale: 0.66, rotate: isEven ? -7 : 7 }}
                          />
                        );
                      })}
                    </div>
                  ))}
                </div>

                {desktopContinuationItems.length > desktopBatchSize && (
                  <div className="mt-10 flex justify-center">
                    {desktopHasMore ? (
                      <button
                        type="button"
                        onClick={() => setDesktopPagesShown((prev) => prev + 1)}
                        className="px-5 py-2.5 rounded-full border-[1.5px] border-[#050505] bg-white text-[#050505] font-mono text-xs font-bold uppercase tracking-wider shadow-[3px_3px_0px_#050505] hover:bg-[#050505] hover:text-[#F3F0E8] hover:shadow-[4px_4px_0px_#4285F4] hover:-translate-x-[1px] hover:-translate-y-[1px] active:translate-x-[1px] active:translate-y-[1px] active:shadow-[1px_1px_0px_#050505] transition-all cursor-pointer inline-flex items-center gap-2"
                      >
                        <span>View More</span>
                        <ChevronDown className="w-3.5 h-3.5" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setDesktopPagesShown(1);
                          if (lenis && desktopGridRef.current) {
                            lenis.scrollTo(desktopGridRef.current, { duration: 0.9 });
                          } else {
                            desktopGridRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                          }
                        }}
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
        )}
      </div>
      )}
    </div>
  );
}
