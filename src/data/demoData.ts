import {
  ConnectionLocationInput,
  ConnectionRecord,
  LifeLocation,
  UserProfile,
} from '@/types';
import { detectCrossings } from '@/utils/crossingAlgorithm';

export const DEMO_USER_PROFILE: UserProfile = {
  id: 'demo-user-aarav',
  username: 'aarav_sharma',
  full_name: 'Aarav Sharma (Demo)',
  bio: 'Fictional sample profile for exploring Paths Crossed.',
  privacy_level: 'connections_only',
  invite_code: 'RED-AARAV-2019',
  created_at: '2025-01-10T09:00:00.000Z',
  is_demo: true,
};

export const DEMO_PERSON_A_LOCATIONS: LifeLocation[] = [
  {
    id: 'demo-a-du',
    user_id: DEMO_USER_PROFILE.id,
    place_name: 'Delhi University (North Campus)',
    city: 'New Delhi',
    country: 'India',
    latitude: 28.688,
    longitude: 77.2116,
    location_type: 'College',
    start_date: '2018-07',
    end_date: '2022-05',
    description: 'Undergraduate years around Kamla Nagar & Hudson Lane.',
    created_at: '2025-01-10T09:05:00.000Z',
  },
  {
    id: 'demo-a-cp',
    user_id: DEMO_USER_PROFILE.id,
    place_name: 'Connaught Place',
    city: 'New Delhi',
    country: 'India',
    latitude: 28.6315,
    longitude: 77.2167,
    location_type: 'Travel',
    start_date: '2019-02',
    end_date: '2019-11',
    description: 'Weekend bookstore visits near Oxford Bookstore and Janpath.',
    created_at: '2025-01-10T09:10:00.000Z',
  },
  {
    id: 'demo-a-jaipur',
    user_id: DEMO_USER_PROFILE.id,
    place_name: 'Jaipur (Hawa Mahal & C-Scheme)',
    city: 'Jaipur',
    country: 'India',
    latitude: 26.9124,
    longitude: 75.7873,
    location_type: 'Travel',
    start_date: '2021-01',
    end_date: '2021-12',
    description: 'Winter literature festival and café hopping in C-Scheme.',
    created_at: '2025-01-10T09:15:00.000Z',
  },
  {
    id: 'demo-a-chandigarh',
    user_id: DEMO_USER_PROFILE.id,
    place_name: 'Chandigarh (Sector 17)',
    city: 'Chandigarh',
    country: 'India',
    latitude: 30.7333,
    longitude: 76.7794,
    location_type: 'Workplace',
    start_date: '2022-07',
    end_date: '2022-12',
    description: 'First design internship after graduating.',
    created_at: '2025-01-10T09:20:00.000Z',
  },
];

export const DEMO_PERSON_B_LOCATIONS: ConnectionLocationInput[] = [
  {
    id: 'demo-b-delhi',
    person_identifier: 'B',
    place_name: 'Civil Lines, Delhi',
    city: 'Delhi',
    country: 'India',
    latitude: 28.6725,
    longitude: 77.2248,
    location_type: 'Home',
    start_date: '2019-03',
    end_date: '2021-09',
    description: 'Lived with cousins while preparing for design entrances.',
  },
  {
    id: 'demo-b-cp',
    person_identifier: 'B',
    place_name: 'Connaught Place',
    city: 'New Delhi',
    country: 'India',
    latitude: 28.6318,
    longitude: 77.217,
    location_type: 'Travel',
    start_date: '2020-01',
    end_date: '2020-12',
    description: 'Evening walks around Inner Circle and coffee shops.',
  },
  {
    id: 'demo-b-jaipur',
    person_identifier: 'B',
    place_name: 'Jaipur (C-Scheme)',
    city: 'Jaipur',
    country: 'India',
    latitude: 26.9102,
    longitude: 75.7891,
    location_type: 'Travel',
    start_date: '2021-03',
    end_date: '2021-10',
    description: 'Architectural photography fellowship across Jaipur.',
  },
  {
    id: 'demo-b-chandigarh',
    person_identifier: 'B',
    place_name: 'Chandigarh (Sector 17)',
    city: 'Chandigarh',
    country: 'India',
    latitude: 30.7336,
    longitude: 76.7798,
    location_type: 'Workplace',
    start_date: '2023-02',
    end_date: '2023-11',
    description: 'Worked at an independent studio — just one year later.',
  },
];

/**
 * Sample registered profiles searchable in "Connect with Registered User" demo mode.
 */
export const SAMPLE_DIRECTORY_PROFILES: Array<{
  profile: UserProfile;
  locations: ConnectionLocationInput[];
}> = [
  {
    profile: {
      id: 'sample-meera',
      username: 'meera_kapoor',
      full_name: 'Meera Kapoor (Sample)',
      bio: 'Architect & photographer. Fictional sample profile.',
      privacy_level: 'public',
      invite_code: 'RED-MEERA-2021',
      created_at: '2025-01-11T10:00:00.000Z',
      is_demo: true,
    },
    locations: DEMO_PERSON_B_LOCATIONS,
  },
  {
    profile: {
      id: 'sample-kabir',
      username: 'kabir_sen',
      full_name: 'Kabir Sen (Sample)',
      bio: 'Indie musician & traveler. Fictional sample profile.',
      privacy_level: 'connections_only',
      invite_code: 'RED-KABIR-2020',
      created_at: '2025-01-12T11:00:00.000Z',
      is_demo: true,
    },
    locations: [
      {
        id: 'kabir-1',
        person_identifier: 'B',
        place_name: 'Kamla Nagar Market',
        city: 'New Delhi',
        country: 'India',
        latitude: 28.6808,
        longitude: 77.2057,
        location_type: 'Other',
        start_date: '2019-08',
        end_date: '2020-03',
        description: 'Open mic nights near North Campus.',
      },
      {
        id: 'kabir-2',
        person_identifier: 'B',
        place_name: 'Bandra West, Mumbai',
        city: 'Mumbai',
        country: 'India',
        latitude: 19.0596,
        longitude: 72.8295,
        location_type: 'Workplace',
        start_date: '2022-01',
        end_date: '2024-06',
        description: 'Recording studio sessions.',
      },
    ],
  },
];

export function buildDemoConnection(): ConnectionRecord {
  const connectionId = 'demo-connection-aarav-meera';
  const locationsA: ConnectionLocationInput[] = DEMO_PERSON_A_LOCATIONS.map((loc) => ({
    id: loc.id,
    person_identifier: 'A',
    place_name: loc.place_name,
    city: loc.city,
    country: loc.country,
    latitude: loc.latitude,
    longitude: loc.longitude,
    location_type: loc.location_type,
    start_date: loc.start_date,
    end_date: loc.end_date,
    is_ongoing: loc.is_ongoing,
    description: loc.description,
  }));

  const locationsB = DEMO_PERSON_B_LOCATIONS;

  // At 5km ('neighborhood'), detects:
  // 1) Jaipur 2021 <-> Jaipur 2021 (~0.3 km)
  // 2) Delhi University (2018-2022) <-> Civil Lines Delhi (2019-2021) (~2.1 km)
  // 3) Connaught Place (2019) <-> Civil Lines Delhi (2019-2021) (~4.6 km)
  const results = detectCrossings({
    connectionId,
    personAName: 'Aarav (Demo)',
    personBName: 'Meera (Demo)',
    locationsA,
    locationsB,
    maxDistanceKm: 5,
  });

  return {
    id: connectionId,
    user_id: DEMO_USER_PROFILE.id,
    other_user_id: 'sample-meera',
    guest_name: 'Meera Kapoor (Sample)',
    person_a_name: 'Aarav (Demo)',
    person_b_name: 'Meera (Demo)',
    title: 'Aarav & Meera — Delhi to Jaipur',
    proximity_preset: 'neighborhood',
    max_distance_km: 5,
    locations_a: locationsA,
    locations_b: locationsB,
    results,
    is_demo: true,
    share_code: 'DEMO-RED-STRING',
    created_at: '2025-02-01T14:30:00.000Z',
  };
}
