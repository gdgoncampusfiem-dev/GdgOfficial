import { EventGallery, GalleryCategory, GalleryItem } from '@/data/gallery';

export interface SearchSuggestion {
  label: string;
  eventId?: string;
  kind: 'event' | 'category' | 'photo';
  matchCount: number;
  score: number;
}

const CATEGORY_LABELS: Record<Exclude<GalleryCategory, 'all'>, string> = {
  devfest: 'DevFest',
  workshops: 'Workshops',
  hackathons: 'Hackathons',
  community: 'Community',
};

/**
 * Split camelCase transitions (e.g. "DevFest" -> "Dev Fest", "GenAI" -> "Gen AI")
 * and normalize punctuation into spaces for token & collapsed comparisons.
 */
export function normalizeSearchText(input: string): string {
  if (!input) return '';
  return input
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function tokenizeSearchQuery(input: string): string[] {
  const norm = normalizeSearchText(input);
  return norm ? norm.split(' ') : [];
}

function collapseSpaces(normText: string): string {
  return normText.replace(/\s+/g, '');
}

function maxAllowedTypos(tokenLength: number): number {
  if (tokenLength <= 4) return 0;
  if (tokenLength <= 7) return 1;
  return 2;
}

/**
 * Bounded Levenshtein edit distance with early abort when difference exceeds maxDist.
 */
function boundedLevenshtein(a: string, b: string, maxDist: number): number {
  const lenA = a.length;
  const lenB = b.length;
  if (Math.abs(lenA - lenB) > maxDist) return maxDist + 1;
  if (a === b) return 0;

  let prev = Array.from({ length: lenB + 1 }, (_, i) => i);

  for (let i = 1; i <= lenA; i++) {
    const curr = new Array<number>(lenB + 1);
    curr[0] = i;
    let rowMin = curr[0];
    const chA = a.charCodeAt(i - 1);

    for (let j = 1; j <= lenB; j++) {
      const cost = chA === b.charCodeAt(j - 1) ? 0 : 1;
      curr[j] = Math.min(
        prev[j] + 1,
        curr[j - 1] + 1,
        prev[j - 1] + cost
      );
      if (curr[j] < rowMin) rowMin = curr[j];
    }

    if (rowMin > maxDist) return maxDist + 1;
    prev = curr;
  }

  return prev[lenB];
}

/**
 * Score a single normalized token against a raw text field.
 * Returns 0 if no match, otherwise a normalized strength in (0, 1].
 */
function scoreTokenInField(token: string, rawField?: string, allowFuzzy = false): number {
  if (!token || !rawField) return 0;
  const norm = normalizeSearchText(rawField);
  if (!norm) return 0;

  const words = norm.split(' ');
  const collapsed = collapseSpaces(norm);

  if (norm === token || collapsed === token) return 1.0;
  if (norm.startsWith(token) || collapsed.startsWith(token)) return 0.92;
  if (words.some((w) => w === token)) return 0.86;
  if (words.some((w) => w.startsWith(token))) return 0.78;

  // Avoid false-positive mid-word matches for 1-2 character tokens (e.g. "ai" in "main")
  if (token.length <= 2) return 0;

  if (norm.includes(token) || collapsed.includes(token)) {
    return 0.52;
  }

  if (!allowFuzzy) return 0;

  const maxTypos = maxAllowedTypos(token.length);
  if (maxTypos === 0) return 0;

  const fuzzyCandidates = [...words];
  for (let i = 0; i < words.length - 1; i++) {
    fuzzyCandidates.push(`${words[i]}${words[i + 1]}`);
  }

  let bestDist = maxTypos + 1;
  for (const word of fuzzyCandidates) {
    if (word.length < 4 || word[0] !== token[0]) continue;
    const fullDist = boundedLevenshtein(token, word, maxTypos);
    if (fullDist < bestDist) bestDist = fullDist;

    // Also allow typing-prefix typo tolerance against longer words (e.g. "flutr" -> "flutter")
    if (word.length > token.length + 1) {
      const prefixDist = boundedLevenshtein(token, word.slice(0, token.length), 1);
      if (prefixDist < bestDist) bestDist = prefixDist;
    }

    if (bestDist === 1) break;
  }

  if (bestDist > maxTypos) return 0;
  if (bestDist === 1) return 0.34;
  return 0.22;
}

function buildEventMap(events: EventGallery[]): Map<string, EventGallery> {
  const map = new Map<string, EventGallery>();
  for (const evt of events) {
    if (evt.id !== 'all') {
      map.set(evt.id, evt);
    }
  }
  return map;
}

function scoreGalleryItem(
  item: GalleryItem,
  tokens: string[],
  collapsedQuery: string,
  eventMap: Map<string, EventGallery>,
  allowFuzzy: boolean
): number {
  if (tokens.length === 0) return 1;

  const evt = item.eventId ? eventMap.get(item.eventId) : undefined;
  const weightedFields: { text?: string; weight: number }[] = [
    { text: item.eventName, weight: 120 },
    { text: CATEGORY_LABELS[item.category], weight: 95 },
    { text: evt?.categoryLabel, weight: 90 },
    { text: item.title, weight: 80 },
    { text: item.location, weight: 45 },
    { text: item.date, weight: 40 },
    { text: evt?.date, weight: 35 },
    { text: item.subtitle, weight: 30 },
    { text: evt?.tagline, weight: 25 },
  ];

  // Check whole space-collapsed phrase for multi-word / merged terms ("dev fest" / "studyjam")
  let collapsedPhraseBonus = 0;
  if (collapsedQuery.length >= 4) {
    for (const field of weightedFields.slice(0, 4)) {
      if (!field.text) continue;
      const collapsedField = collapseSpaces(normalizeSearchText(field.text));
      if (collapsedField.includes(collapsedQuery)) {
        collapsedPhraseBonus = Math.max(collapsedPhraseBonus, field.weight * 0.9);
      }
    }
  }

  let totalScore = 0;
  for (const token of tokens) {
    let bestTokenScore = 0;
    for (const field of weightedFields) {
      const s = scoreTokenInField(token, field.text, allowFuzzy) * field.weight;
      if (s > bestTokenScore) bestTokenScore = s;
    }

    if (bestTokenScore === 0) {
      if (collapsedPhraseBonus > 0) {
        return collapsedPhraseBonus;
      }
      return 0;
    }
    totalScore += bestTokenScore;
  }

  return totalScore + collapsedPhraseBonus;
}

/**
 * Filter and rank gallery photos using two-pass (strict first, typo-tolerant fallback)
 * tokenized & field-weighted search.
 */
export function searchGalleryPhotos(
  items: GalleryItem[],
  events: EventGallery[],
  rawQuery: string
): GalleryItem[] {
  const tokens = tokenizeSearchQuery(rawQuery);
  if (tokens.length === 0) return items;

  const collapsedQuery = collapseSpaces(tokens.join(' '));
  const eventMap = buildEventMap(events);

  const runPass = (allowFuzzy: boolean) => {
    const scored: { item: GalleryItem; score: number; index: number }[] = [];
    items.forEach((item, index) => {
      const score = scoreGalleryItem(item, tokens, collapsedQuery, eventMap, allowFuzzy);
      if (score > 0) {
        scored.push({ item, score, index });
      }
    });
    scored.sort((a, b) => b.score - a.score || a.index - b.index);
    return scored.map((entry) => entry.item);
  };

  const strictMatches = runPass(false);
  if (strictMatches.length > 0) return strictMatches;

  return runPass(true);
}

/**
 * Resolve an EventGallery headline only when explicitly selected or when search results
 * unambiguously point to a single event (prevents partial keywords like "cloud" from locking
 * onto whichever event mentions "cloud" first in the array).
 */
export function resolveMatchedEvent(
  events: EventGallery[],
  matchedPhotos: GalleryItem[],
  rawQuery: string,
  selectedEventId?: string
): EventGallery | null {
  const eventMap = buildEventMap(events);
  const normQuery = normalizeSearchText(rawQuery);

  if (!normQuery) {
    if (selectedEventId && selectedEventId !== 'all') {
      return eventMap.get(selectedEventId) || null;
    }
    return null;
  }

  if (selectedEventId && selectedEventId !== 'all') {
    const chosen = eventMap.get(selectedEventId);
    if (chosen && normalizeSearchText(chosen.name) === normQuery) {
      return chosen;
    }
  }

  if (matchedPhotos.length === 0) return null;

  const distinctEventIds = new Set(
    matchedPhotos.map((p) => p.eventId).filter((id): id is string => Boolean(id))
  );

  if (distinctEventIds.size === 1) {
    const [onlyId] = Array.from(distinctEventIds);
    return eventMap.get(onlyId) || null;
  }

  for (const evt of events) {
    if (evt.id !== 'all' && normalizeSearchText(evt.name) === normQuery) {
      return evt;
    }
  }

  return null;
}

/**
 * Generate ranked, deduplicated autocomplete suggestions prioritizing:
 * Events > Categories > Photo Titles, with strict matches before typo fallbacks.
 */
export function buildSearchSuggestions(
  items: GalleryItem[],
  events: EventGallery[],
  rawQuery: string,
  limit = 5
): SearchSuggestion[] {
  const tokens = tokenizeSearchQuery(rawQuery);
  if (tokens.length === 0) return [];

  const normQuery = tokens.join(' ');
  const collapsedQuery = collapseSpaces(normQuery);
  const eventMap = buildEventMap(events);

  const collectPass = (allowFuzzy: boolean): SearchSuggestion[] => {
    const seenLabels = new Set<string>();
    const candidates: SearchSuggestion[] = [];

    const scoreCandidateLabel = (label: string, secondaryText?: string): number => {
      const normLabel = normalizeSearchText(label);
      if (normLabel === normQuery) return 0;

      const collapsedLabel = collapseSpaces(normLabel);
      let labelScore = 0;

      for (const token of tokens) {
        const sPrimary = scoreTokenInField(token, label, allowFuzzy);
        const sSecondary = secondaryText
          ? scoreTokenInField(token, secondaryText, allowFuzzy) * 0.45
          : 0;
        const best = Math.max(sPrimary, sSecondary);
        if (best === 0) {
          if (collapsedQuery.length >= 4 && collapsedLabel.includes(collapsedQuery)) {
            labelScore += 0.7;
            continue;
          }
          return 0;
        }
        labelScore += best;
      }

      if (normLabel.startsWith(normQuery)) {
        labelScore += 0.35;
      }

      return labelScore / tokens.length;
    };

    const tryPush = (
      label: string,
      kind: SearchSuggestion['kind'],
      kindWeight: number,
      matchCount: number,
      eventId?: string,
      secondaryText?: string
    ) => {
      const key = label.trim().toLowerCase();
      if (!key || seenLabels.has(key)) return;

      const quality = scoreCandidateLabel(label, secondaryText);
      if (quality <= 0) return;

      seenLabels.add(key);
      candidates.push({
        label,
        eventId,
        kind,
        matchCount,
        score: quality * 100 + kindWeight,
      });
    };

    // 1. Official Events (highest priority)
    events.forEach((evt) => {
      if (evt.id === 'all') return;
      tryPush(
        evt.name,
        'event',
        75,
        evt.photos.length,
        evt.id,
        `${evt.categoryLabel} ${evt.date}`
      );
    });

    // 2. Categories
    (Object.keys(CATEGORY_LABELS) as Exclude<GalleryCategory, 'all'>[]).forEach((catKey) => {
      const count = items.filter((item) => item.category === catKey).length;
      tryPush(CATEGORY_LABELS[catKey], 'category', 45, count);
    });

    // 3. Individual Photo Titles
    items.forEach((item) => {
      const matchCount = searchGalleryPhotos(items, events, item.title).length;
      const evt = item.eventId ? eventMap.get(item.eventId) : undefined;
      tryPush(item.title, 'photo', 10, matchCount, undefined, evt?.name);
    });

    candidates.sort((a, b) => b.score - a.score || b.matchCount - a.matchCount);
    return candidates.slice(0, limit);
  };

  const strictSuggestions = collectPass(false);
  if (strictSuggestions.length > 0) return strictSuggestions;

  return collectPass(true);
}

/**
 * Split a suggestion label into non-matching and matching segments for clean JSX highlighting.
 */
export function getHighlightSegments(
  label: string,
  rawQuery: string
): { text: string; highlighted: boolean }[] {
  const onlySingleCharTokens = tokenizeSearchQuery(rawQuery).every((t) => t.length === 1);
  const tokens = tokenizeSearchQuery(rawQuery)
    .filter((t) => t.length >= 2 || onlySingleCharTokens)
    .sort((a, b) => b.length - a.length);

  if (tokens.length === 0) {
    return [{ text: label, highlighted: false }];
  }

  const escaped = tokens.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const regex = new RegExp(`(${escaped.join('|')})`, 'ig');
  const parts = label.split(regex);

  if (parts.length <= 1) {
    return [{ text: label, highlighted: false }];
  }

  const tokenSet = new Set(tokens.map((t) => t.toLowerCase()));
  return parts
    .filter((p) => p.length > 0)
    .map((part) => ({
      text: part,
      highlighted: tokenSet.has(part.toLowerCase()),
    }));
}
