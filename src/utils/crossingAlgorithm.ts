import {
  ConnectionLocationInput,
  CrossingConfidenceLabel,
  CrossingResult,
  LocationType,
  ProximityPreset,
} from '@/types';
import { formatDistance, formatOverlapDuration, generateId } from '@/lib/utils';

export const PROXIMITY_PRESETS: Record<
  ProximityPreset,
  { label: string; distanceKm: number; description: string; shortLabel: string }
> = {
  exact: {
    label: 'Exact location (100 m)',
    shortLabel: '100 m',
    distanceKm: 0.1,
    description: 'Same café, campus building, bookstore, or street corner.',
  },
  nearby: {
    label: 'Nearby (1 km)',
    shortLabel: '1 km',
    distanceKm: 1,
    description: 'Walking distance — same plaza, metro stop, or block.',
  },
  neighborhood: {
    label: 'Same neighborhood (5 km)',
    shortLabel: '5 km',
    distanceKm: 5,
    description: 'Shared district, university area, or daily commute radius.',
  },
  city: {
    label: 'Same city (15 km)',
    shortLabel: '15 km',
    distanceKm: 15,
    description: 'Same metropolitan area during the same chapter of life.',
  },
};

const EARTH_RADIUS_KM = 6371;

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

/**
 * Computes the great-circle distance between two GPS coordinates using the Haversine formula.
 */
export function haversineDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_KM * c;
}

export type DatePrecision = 'exact' | 'month' | 'year' | 'inferred';

interface ParsedInterval {
  startMs: number;
  endMs: number;
  precision: DatePrecision;
  isValid: boolean;
}

function daysInMonth(year: number, monthOneIndexed: number): number {
  return new Date(Date.UTC(year, monthOneIndexed, 0)).getUTCDate();
}

function parseBoundary(
  raw: string | null | undefined,
  bound: 'start' | 'end'
): { ms: number; precision: DatePrecision } | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  // YYYY
  if (/^\d{4}$/.test(trimmed)) {
    const year = Number(trimmed);
    if (year < 1900 || year > 2100) return null;
    const ms =
      bound === 'start'
        ? Date.UTC(year, 0, 1, 0, 0, 0)
        : Date.UTC(year, 11, 31, 23, 59, 59);
    return { ms, precision: 'year' };
  }

  // YYYY-MM
  if (/^\d{4}-\d{2}$/.test(trimmed)) {
    const [yStr, mStr] = trimmed.split('-');
    const year = Number(yStr);
    const month = Number(mStr);
    if (year < 1900 || year > 2100 || month < 1 || month > 12) return null;
    const ms =
      bound === 'start'
        ? Date.UTC(year, month - 1, 1, 0, 0, 0)
        : Date.UTC(year, month - 1, daysInMonth(year, month), 23, 59, 59);
    return { ms, precision: 'month' };
  }

  // YYYY-MM-DD (or ISO datetime)
  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})/.exec(trimmed);
  if (isoMatch) {
    const year = Number(isoMatch[1]);
    const month = Number(isoMatch[2]);
    const day = Number(isoMatch[3]);
    if (year < 1900 || year > 2100 || month < 1 || month > 12 || day < 1 || day > 31) {
      return null;
    }
    const ms =
      bound === 'start'
        ? Date.UTC(year, month - 1, day, 0, 0, 0)
        : Date.UTC(year, month - 1, day, 23, 59, 59);
    return { ms, precision: 'exact' };
  }

  // Fallback native Date parse
  const parsed = Date.parse(trimmed);
  if (!Number.isNaN(parsed)) {
    return { ms: parsed, precision: 'exact' };
  }

  return null;
}

const PRECISION_RANK: Record<DatePrecision, number> = {
  exact: 3,
  month: 2,
  year: 1,
  inferred: 0,
};

function combinePrecision(a: DatePrecision, b: DatePrecision): DatePrecision {
  return PRECISION_RANK[a] <= PRECISION_RANK[b] ? a : b;
}

/**
 * Validates that a start/end date pair is logically consistent.
 */
export function validateDateRange(
  startDate: string | null | undefined,
  endDate: string | null | undefined,
  isOngoing?: boolean
): { valid: boolean; error?: string } {
  const s = parseBoundary(startDate, 'start');
  if (startDate && startDate.trim() && !s) {
    return {
      valid: false,
      error: 'Start date must be YYYY, YYYY-MM, or YYYY-MM-DD.',
    };
  }
  if (isOngoing) {
    return { valid: true };
  }
  const e = parseBoundary(endDate, 'end');
  if (endDate && endDate.trim() && !e) {
    return {
      valid: false,
      error: 'End date must be YYYY, YYYY-MM, or YYYY-MM-DD.',
    };
  }
  if (s && e && e.ms < s.ms) {
    return {
      valid: false,
      error: 'End date cannot be earlier than start date.',
    };
  }
  return { valid: true };
}

/**
 * Parses a location's start/end dates into a normalized UTC millisecond interval.
 * Handles unknown dates, year-only dates, open-ended/ongoing dates, and swapped ranges.
 */
export function parseLocationInterval(
  startDate: string | null | undefined,
  endDate: string | null | undefined,
  isOngoing?: boolean,
  referenceNowMs = Date.now()
): ParsedInterval {
  const s = parseBoundary(startDate, 'start');
  const e = isOngoing
    ? { ms: referenceNowMs, precision: 'month' as DatePrecision }
    : parseBoundary(endDate, 'end');

  // Both present
  if (s && e) {
    if (e.ms < s.ms) {
      // Handle invalid reversed ranges gracefully by swapping boundaries
      return {
        startMs: e.ms,
        endMs: s.ms,
        precision: combinePrecision(s.precision, e.precision),
        isValid: false,
      };
    }
    return {
      startMs: s.ms,
      endMs: e.ms,
      precision: combinePrecision(s.precision, e.precision),
      isValid: true,
    };
  }

  // Only start date provided: if ongoing, runs to now; otherwise spans that unit (year/month/day)
  if (s && !e) {
    const inferredEnd = parseBoundary(startDate, 'end');
    return {
      startMs: s.ms,
      endMs: isOngoing ? referenceNowMs : (inferredEnd?.ms ?? s.ms),
      precision: s.precision,
      isValid: true,
    };
  }

  // Only end date provided: infer a 1-year window leading up to end date
  if (!s && e) {
    const oneYearMs = 365 * 24 * 60 * 60 * 1000;
    return {
      startMs: e.ms - oneYearMs,
      endMs: e.ms,
      precision: 'inferred',
      isValid: true,
    };
  }

  // Unknown dates on both ends
  return {
    startMs: Date.UTC(2000, 0, 1),
    endMs: referenceNowMs,
    precision: 'inferred',
    isValid: true,
  };
}

function formatMsToLabel(ms: number, precision: DatePrecision): string {
  const d = new Date(ms);
  const year = d.getUTCFullYear();
  if (precision === 'year' || precision === 'inferred') {
    return `${year}`;
  }
  const monthNames = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ];
  const month = monthNames[d.getUTCMonth()];
  if (precision === 'month') {
    return `${month} ${year}`;
  }
  return `${month} ${d.getUTCDate()}, ${year}`;
}

function describeActivity(type: LocationType, placeName: string): string {
  switch (type) {
    case 'Home':
      return `lived near ${placeName}`;
    case 'School':
      return `went to school around ${placeName}`;
    case 'College':
      return `was studying at ${placeName}`;
    case 'Workplace':
      return `was working near ${placeName}`;
    case 'Travel':
      return `visited ${placeName}`;
    default:
      return `spent time around ${placeName}`;
  }
}

function buildCrossingNarrative(
  locA: ConnectionLocationInput,
  locB: ConnectionLocationInput,
  personAName: string,
  personBName: string,
  distanceKm: number,
  overlapStartLabel: string,
  overlapEndLabel: string,
  overlapMonths: number,
  confidenceLabel: CrossingConfidenceLabel
): { headline: string; narrative: string; reasonA: string; reasonB: string } {
  const samePeriod =
    overlapStartLabel === overlapEndLabel
      ? `in ${overlapStartLabel}`
      : `between ${overlapStartLabel} and ${overlapEndLabel}`;

  const reasonA = `${personAName} ${describeActivity(locA.location_type, locA.place_name)}.`;
  const reasonB = `${personBName} ${describeActivity(locB.location_type, locB.place_name)}.`;

  let headline = `Your paths possibly crossed here.`;
  let poeticLine = `You may have been closer than you think.`;

  if (confidenceLabel === 'Strong possibility') {
    if (distanceKm <= 0.25) {
      headline = `You were in the very same spot ${samePeriod}.`;
      poeticLine = `Two separate stories unfolding within ${formatDistance(distanceKm)} of each other.`;
    } else {
      headline = `Your paths may have crossed ${samePeriod}.`;
      poeticLine = `You may have walked the same streets for ${formatOverlapDuration(overlapMonths).toLowerCase()}.`;
    }
  } else if (confidenceLabel === 'Possible crossing') {
    headline = `Your paths possibly crossed ${samePeriod}.`;
    poeticLine = `Same neighborhood, overlapping chapters — only ${formatDistance(distanceKm)} apart.`;
  } else {
    headline = `Same city. Overlapping chapter. Different stories.`;
    poeticLine = `Your timelines aligned ${samePeriod} within ${formatDistance(distanceKm)}.`;
  }

  return {
    headline,
    narrative: poeticLine,
    reasonA,
    reasonB,
  };
}

export interface DetectCrossingsOptions {
  connectionId?: string;
  personAName: string;
  personBName: string;
  locationsA: ConnectionLocationInput[];
  locationsB: ConnectionLocationInput[];
  maxDistanceKm: number;
}

/**
 * Runs the geographic + temporal crossing detection algorithm on two people's location lists.
 */
export function detectCrossings(options: DetectCrossingsOptions): CrossingResult[] {
  const {
    connectionId = generateId('conn'),
    personAName,
    personBName,
    locationsA,
    locationsB,
    maxDistanceKm,
  } = options;

  const results: CrossingResult[] = [];
  const nowMs = Date.now();

  for (const locA of locationsA) {
    const intA = parseLocationInterval(
      locA.start_date,
      locA.end_date,
      locA.is_ongoing,
      nowMs
    );

    for (const locB of locationsB) {
      const distanceKm = haversineDistanceKm(
        locA.latitude,
        locA.longitude,
        locB.latitude,
        locB.longitude
      );

      if (distanceKm > maxDistanceKm) {
        continue;
      }

      const intB = parseLocationInterval(
        locB.start_date,
        locB.end_date,
        locB.is_ongoing,
        nowMs
      );

      const overlapStartMs = Math.max(intA.startMs, intB.startMs);
      const overlapEndMs = Math.min(intA.endMs, intB.endMs);

      // No temporal overlap
      if (overlapStartMs > overlapEndMs) {
        continue;
      }

      const overlapMs = overlapEndMs - overlapStartMs;
      const msPerMonth = 30.4375 * 24 * 60 * 60 * 1000;
      const overlapMonths = Math.max(0.25, Math.round((overlapMs / msPerMonth) * 10) / 10);

      const combinedPrecision = combinePrecision(intA.precision, intB.precision);

      // Score components (0-100):
      // 1. Geographic proximity (up to 48 pts)
      const ratio = Math.min(1, distanceKm / Math.max(0.1, maxDistanceKm));
      const baseGeoScore = 48 * (1 - Math.pow(ratio, 0.72));
      const exactBonus = distanceKm <= 0.15 ? 8 : distanceKm <= 1 ? 4 : 0;

      // 2. Temporal overlap duration (up to 28 pts)
      // Logarithmic curve so 1 month ~ 10 pts, 6 months ~ 19 pts, 12+ months ~ 24-28 pts
      const durationScore = Math.min(28, 7 + Math.log2(1 + overlapMonths) * 5.2);

      // 3. Date precision & certainty (up to 16 pts)
      const precisionScoreMap: Record<DatePrecision, number> = {
        exact: 16,
        month: 13,
        year: 10,
        inferred: 4,
      };
      const precisionScore = precisionScoreMap[combinedPrecision];

      const rawScore = Math.round(
        Math.min(98, Math.max(18, baseGeoScore + exactBonus + durationScore + precisionScore))
      );

      let crossingType: CrossingConfidenceLabel = 'Nearby paths';
      if (rawScore >= 72) {
        crossingType = 'Strong possibility';
      } else if (rawScore >= 48) {
        crossingType = 'Possible crossing';
      }

      const overlapStartLabel = formatMsToLabel(overlapStartMs, combinedPrecision);
      const overlapEndLabel = formatMsToLabel(overlapEndMs, combinedPrecision);
      const roundedDistanceKm = Math.round(distanceKm * 100) / 100;

      const { headline, narrative, reasonA, reasonB } = buildCrossingNarrative(
        locA,
        locB,
        personAName,
        personBName,
        roundedDistanceKm,
        overlapStartLabel,
        overlapEndLabel,
        overlapMonths,
        crossingType
      );

      results.push({
        id: generateId('cross'),
        connection_id: connectionId,
        location_a_id: locA.id,
        location_b_id: locB.id,
        location_a: locA,
        location_b: locB,
        distance_km: roundedDistanceKm,
        overlap_start: overlapStartLabel,
        overlap_end: overlapEndLabel,
        overlap_months: overlapMonths,
        date_precision: combinedPrecision,
        confidence_score: rawScore,
        crossing_type: crossingType,
        headline,
        narrative,
        reason_a: reasonA,
        reason_b: reasonB,
        midpoint: {
          latitude: (locA.latitude + locB.latitude) / 2,
          longitude: (locA.longitude + locB.longitude) / 2,
        },
        created_at: new Date().toISOString(),
      });
    }
  }

  // Sort by highest confidence first, then closest distance
  return results.sort((a, b) => {
    if (b.confidence_score !== a.confidence_score) {
      return b.confidence_score - a.confidence_score;
    }
    return a.distance_km - b.distance_km;
  });
}
