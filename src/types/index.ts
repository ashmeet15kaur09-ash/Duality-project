export type LocationType =
  | 'Home'
  | 'School'
  | 'College'
  | 'Workplace'
  | 'Travel'
  | 'Other';

export type PrivacyLevel = 'private' | 'connections_only' | 'public';

export type ProximityPreset = 'exact' | 'nearby' | 'neighborhood' | 'city';

export type CrossingConfidenceLabel =
  | 'Strong possibility'
  | 'Possible crossing'
  | 'Nearby paths';

export interface UserProfile {
  id: string;
  username: string;
  full_name: string;
  avatar_url?: string | null;
  bio?: string | null;
  privacy_level: PrivacyLevel;
  invite_code: string;
  created_at: string;
  is_demo?: boolean;
}

export interface LifeLocation {
  id: string;
  user_id: string;
  place_name: string;
  city: string;
  country: string;
  latitude: number;
  longitude: number;
  location_type: LocationType;
  /** Supports YYYY, YYYY-MM, YYYY-MM-DD, or empty/null for unknown */
  start_date: string | null;
  /** Supports YYYY, YYYY-MM, YYYY-MM-DD, or empty/null for ongoing/unknown */
  end_date: string | null;
  is_ongoing?: boolean;
  description?: string | null;
  created_at: string;
}

export interface ConnectionLocationInput {
  id: string;
  person_identifier: 'A' | 'B';
  place_name: string;
  city: string;
  country: string;
  latitude: number;
  longitude: number;
  location_type: LocationType;
  start_date: string | null;
  end_date: string | null;
  is_ongoing?: boolean;
  description?: string | null;
}

export interface CrossingResult {
  id: string;
  connection_id: string;
  location_a_id: string;
  location_b_id: string;
  location_a: ConnectionLocationInput;
  location_b: ConnectionLocationInput;
  distance_km: number;
  overlap_start: string | null;
  overlap_end: string | null;
  overlap_months: number;
  date_precision: 'exact' | 'month' | 'year' | 'inferred';
  confidence_score: number; // 0 - 100
  crossing_type: CrossingConfidenceLabel;
  narrative: string;
  headline: string;
  reason_a: string;
  reason_b: string;
  midpoint: {
    latitude: number;
    longitude: number;
  };
  created_at: string;
}

export interface ConnectionRecord {
  id: string;
  user_id: string;
  other_user_id: string | null;
  guest_name: string | null;
  person_a_name: string;
  person_b_name: string;
  title: string;
  proximity_preset: ProximityPreset;
  max_distance_km: number;
  locations_a: ConnectionLocationInput[];
  locations_b: ConnectionLocationInput[];
  results: CrossingResult[];
  is_demo?: boolean;
  share_code?: string;
  created_at: string;
}

export interface GeocodingSuggestion {
  id: string;
  place_name: string;
  display_name: string;
  city: string;
  country: string;
  latitude: number;
  longitude: number;
}
