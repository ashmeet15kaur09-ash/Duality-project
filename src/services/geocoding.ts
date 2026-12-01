import { GeocodingSuggestion } from '@/types';

/**
 * Curated high-precision gazetteer for instant offline suggestions and hackathon demos.
 */
const CURATED_PLACES: GeocodingSuggestion[] = [
  {
    id: 'curated-du',
    place_name: 'Delhi University (North Campus)',
    display_name: 'Delhi University, North Campus, New Delhi, Delhi, India',
    city: 'New Delhi',
    country: 'India',
    latitude: 28.688,
    longitude: 77.2116,
  },
  {
    id: 'curated-cp',
    place_name: 'Connaught Place',
    display_name: 'Connaught Place, New Delhi, Delhi, India',
    city: 'New Delhi',
    country: 'India',
    latitude: 28.6315,
    longitude: 77.2167,
  },
  {
    id: 'curated-delhi',
    place_name: 'Delhi (Civil Lines)',
    display_name: 'Civil Lines, Delhi, India',
    city: 'Delhi',
    country: 'India',
    latitude: 28.6758,
    longitude: 77.2248,
  },
  {
    id: 'curated-jaipur',
    place_name: 'Jaipur (Pink City)',
    display_name: 'Jaipur, Rajasthan, India',
    city: 'Jaipur',
    country: 'India',
    latitude: 26.9124,
    longitude: 75.7873,
  },
  {
    id: 'curated-chandigarh',
    place_name: 'Chandigarh (Sector 17)',
    display_name: 'Sector 17, Chandigarh, India',
    city: 'Chandigarh',
    country: 'India',
    latitude: 30.7398,
    longitude: 76.7827,
  },
  {
    id: 'curated-mumbai',
    place_name: 'Bandra West, Mumbai',
    display_name: 'Bandra West, Mumbai, Maharashtra, India',
    city: 'Mumbai',
    country: 'India',
    latitude: 19.0596,
    longitude: 72.8295,
  },
  {
    id: 'curated-bengaluru',
    place_name: 'Indiranagar, Bengaluru',
    display_name: 'Indiranagar, Bengaluru, Karnataka, India',
    city: 'Bengaluru',
    country: 'India',
    latitude: 12.9784,
    longitude: 77.6408,
  },
  {
    id: 'curated-pune',
    place_name: 'Koregaon Park, Pune',
    display_name: 'Koregaon Park, Pune, Maharashtra, India',
    city: 'Pune',
    country: 'India',
    latitude: 18.5362,
    longitude: 73.894,
  },
  {
    id: 'curated-london',
    place_name: 'Soho, London',
    display_name: 'Soho, London, United Kingdom',
    city: 'London',
    country: 'United Kingdom',
    latitude: 51.5136,
    longitude: -0.1365,
  },
  {
    id: 'curated-tokyo',
    place_name: 'Shibuya Crossing, Tokyo',
    display_name: 'Shibuya, Tokyo, Japan',
    city: 'Tokyo',
    country: 'Japan',
    latitude: 35.6595,
    longitude: 139.7004,
  },
  {
    id: 'curated-nyc',
    place_name: 'Washington Square Park, New York',
    display_name: 'Greenwich Village, New York, NY, United States',
    city: 'New York',
    country: 'United States',
    latitude: 40.7308,
    longitude: -73.9973,
  },
  {
    id: 'curated-paris',
    place_name: 'Shakespeare and Company, Paris',
    display_name: 'Latin Quarter, Paris, France',
    city: 'Paris',
    country: 'France',
    latitude: 48.8526,
    longitude: 2.3471,
  },
];

interface NominatimItem {
  place_id: number;
  display_name: string;
  name?: string;
  lat: string;
  lon: string;
  address?: {
    city?: string;
    town?: string;
    village?: string;
    state_district?: string;
    state?: string;
    country?: string;
  };
}

/**
 * Searches OpenStreetMap Nominatim for geocoded place suggestions, falling back cleanly
 * to the curated gazetteer if offline or rate-limited.
 */
export async function searchPlaces(query: string): Promise<GeocodingSuggestion[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) {
    return [];
  }

  const lower = trimmed.toLowerCase();
  const curatedMatches = CURATED_PLACES.filter(
    (p) =>
      p.place_name.toLowerCase().includes(lower) ||
      p.city.toLowerCase().includes(lower) ||
      p.country.toLowerCase().includes(lower)
  );

  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 4500);
    const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=6&q=${encodeURIComponent(
      trimmed
    )}`;

    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
      },
    });
    window.clearTimeout(timer);

    if (!response.ok) {
      return curatedMatches;
    }

    const data = (await response.json()) as NominatimItem[];
    const nominatimResults: GeocodingSuggestion[] = data.map((item) => {
      const parts = item.display_name.split(',').map((s) => s.trim());
      const placeName = item.name || parts[0] || trimmed;
      const city =
        item.address?.city ||
        item.address?.town ||
        item.address?.village ||
        item.address?.state_district ||
        item.address?.state ||
        parts[1] ||
        placeName;
      const country = item.address?.country || parts[parts.length - 1] || 'Unknown';

      return {
        id: `osm-${item.place_id}`,
        place_name: placeName,
        display_name: item.display_name,
        city,
        country,
        latitude: Number(item.lat),
        longitude: Number(item.lon),
      };
    });

    // Merge curated matches first if any, deduplicating roughly by name
    const seen = new Set(curatedMatches.map((c) => c.place_name.toLowerCase()));
    const merged = [
      ...curatedMatches,
      ...nominatimResults.filter((n) => !seen.has(n.place_name.toLowerCase())),
    ];
    return merged.slice(0, 7);
  } catch {
    return curatedMatches;
  }
}

export function getQuickPresetPlaces(): GeocodingSuggestion[] {
  return CURATED_PLACES.slice(0, 8);
}
