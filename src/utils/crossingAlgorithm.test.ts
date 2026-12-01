import { describe, expect, it } from 'vitest';
import {
  detectCrossings,
  haversineDistanceKm,
  parseLocationInterval,
  validateDateRange,
} from './crossingAlgorithm';
import { buildDemoConnection } from '@/data/demoData';

describe('Crossing Detection Algorithm', () => {
  it('computes accurate Haversine distance between Connaught Place and Delhi University', () => {
    const km = haversineDistanceKm(28.6315, 77.2167, 28.688, 77.2116);
    expect(km).toBeGreaterThan(5.8);
    expect(km).toBeLessThan(6.8);
  });

  it('handles year-only, month-level, ongoing, and unknown dates', () => {
    const yearOnly = parseLocationInterval('2019', '2019');
    expect(new Date(yearOnly.startMs).getUTCFullYear()).toBe(2019);
    expect(new Date(yearOnly.endMs).getUTCFullYear()).toBe(2019);
    expect(yearOnly.precision).toBe('year');

    const ongoing = parseLocationInterval('2021-03', null, true, Date.UTC(2025, 0, 1));
    expect(ongoing.endMs).toBe(Date.UTC(2025, 0, 1));

    const unknown = parseLocationInterval(null, null, false, Date.UTC(2025, 0, 1));
    expect(unknown.precision).toBe('inferred');
    expect(unknown.endMs).toBe(Date.UTC(2025, 0, 1));
  });

  it('rejects reversed date ranges in validation', () => {
    const invalid = validateDateRange('2022', '2019');
    expect(invalid.valid).toBe(false);
    const valid = validateDateRange('2019', '2022');
    expect(valid.valid).toBe(true);
  });

  it('detects 3 realistic crossings in demo data within 5 km neighborhood preset', () => {
    const demo = buildDemoConnection();
    expect(demo.results.length).toBe(3);
    expect(demo.results[0].confidence_score).toBeGreaterThanOrEqual(
      demo.results[1].confidence_score
    );
    // Chandigarh 2022 vs 2023 must NOT match because timelines do not overlap
    const chandigarhMatch = demo.results.find((r) =>
      r.location_a.city.toLowerCase().includes('chandigarh')
    );
    expect(chandigarhMatch).toBeUndefined();
  });

  it('respects strict 100m proximity threshold vs wider 15km threshold', () => {
    const locA = [
      {
        id: 'a1',
        person_identifier: 'A' as const,
        place_name: 'Point A',
        city: 'Delhi',
        country: 'India',
        latitude: 28.6315,
        longitude: 77.2167,
        location_type: 'Travel' as const,
        start_date: '2020',
        end_date: '2020',
      },
    ];
    const locB = [
      {
        id: 'b1',
        person_identifier: 'B' as const,
        place_name: 'Point B (~2 km away)',
        city: 'Delhi',
        country: 'India',
        latitude: 28.649,
        longitude: 77.2167,
        location_type: 'Workplace' as const,
        start_date: '2020',
        end_date: '2020',
      },
    ];

    const strict = detectCrossings({
      personAName: 'A',
      personBName: 'B',
      locationsA: locA,
      locationsB: locB,
      maxDistanceKm: 0.1,
    });
    expect(strict).toHaveLength(0);

    const city = detectCrossings({
      personAName: 'A',
      personBName: 'B',
      locationsA: locA,
      locationsB: locB,
      maxDistanceKm: 15,
    });
    expect(city).toHaveLength(1);
    expect(city[0].distance_km).toBeGreaterThan(1.5);
  });
});
