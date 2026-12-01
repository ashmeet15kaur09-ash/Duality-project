import React, { useEffect, useState } from 'react';
import { MapPin } from 'lucide-react';
import { GeocodingSuggestion, LocationType } from '@/types';
import { validateDateRange } from '@/utils/crossingAlgorithm';
import { Button } from './Button';
import { LocationSearchInput } from './LocationSearchInput';
import { Modal } from './Modal';

export interface LocationFormValues {
  place_name: string;
  city: string;
  country: string;
  latitude: number;
  longitude: number;
  location_type: LocationType;
  start_date: string | null;
  end_date: string | null;
  is_ongoing: boolean;
  description: string;
}

const LOCATION_TYPES: LocationType[] = [
  'Home',
  'School',
  'College',
  'Workplace',
  'Travel',
  'Other',
];

interface LocationFormModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (values: LocationFormValues) => Promise<void> | void;
  initialValues?: Partial<LocationFormValues> | null;
  title?: string;
  subtitle?: string;
}

export const LocationFormModal: React.FC<LocationFormModalProps> = ({
  open,
  onClose,
  onSave,
  initialValues,
  title = 'Add a Life Place',
  subtitle = 'Search a location to pin its coordinates and timeline.',
}) => {
  const [placeName, setPlaceName] = useState('');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('');
  const [latitude, setLatitude] = useState<string>('');
  const [longitude, setLongitude] = useState<string>('');
  const [locationType, setLocationType] = useState<LocationType>('Travel');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [isOngoing, setIsOngoing] = useState(false);
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setPlaceName(initialValues?.place_name || '');
      setCity(initialValues?.city || '');
      setCountry(initialValues?.country || '');
      setLatitude(
        initialValues?.latitude !== undefined ? String(initialValues.latitude) : ''
      );
      setLongitude(
        initialValues?.longitude !== undefined ? String(initialValues.longitude) : ''
      );
      setLocationType(initialValues?.location_type || 'Travel');
      setStartDate(initialValues?.start_date || '');
      setEndDate(initialValues?.end_date || '');
      setIsOngoing(Boolean(initialValues?.is_ongoing));
      setDescription(initialValues?.description || '');
      setError(null);
    }
  }, [open, initialValues]);

  const handlePlaceSelect = (s: GeocodingSuggestion) => {
    setPlaceName(s.place_name);
    setCity(s.city);
    setCountry(s.country);
    setLatitude(s.latitude.toFixed(5));
    setLongitude(s.longitude.toFixed(5));
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!placeName.trim() || !city.trim() || !country.trim()) {
      setError('Please enter or select a place name, city, and country.');
      return;
    }

    const lat = Number(latitude);
    const lon = Number(longitude);
    if (
      latitude.trim() === '' ||
      longitude.trim() === '' ||
      Number.isNaN(lat) ||
      Number.isNaN(lon) ||
      lat < -90 ||
      lat > 90 ||
      lon < -180 ||
      lon > 180
    ) {
      setError(
        'Please select a location from search so valid coordinates are filled.'
      );
      return;
    }

    const dateCheck = validateDateRange(startDate || null, endDate || null, isOngoing);
    if (!dateCheck.valid) {
      setError(dateCheck.error || 'Invalid date range.');
      return;
    }

    setSaving(true);
    try {
      await onSave({
        place_name: placeName.trim(),
        city: city.trim(),
        country: country.trim(),
        latitude: lat,
        longitude: lon,
        location_type: locationType,
        start_date: startDate.trim() || null,
        end_date: isOngoing ? null : endDate.trim() || null,
        is_ongoing: isOngoing,
        description: description.trim(),
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save location.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={title} subtitle={subtitle}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#777783]">
            Search Place (Geocoding)
          </label>
          <LocationSearchInput
            onSelect={handlePlaceSelect}
            initialQuery={initialValues?.place_name || ''}
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-medium text-[#191923]">
              Place Name *
            </label>
            <input
              type="text"
              value={placeName}
              onChange={(e) => setPlaceName(e.target.value)}
              placeholder="e.g. Delhi University, Connaught Place"
              className="h-10 w-full rounded-xl border border-[#191923]/15 px-3 text-sm focus:border-[#C91F3D] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#191923]">
              City *
            </label>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="e.g. New Delhi"
              className="h-10 w-full rounded-xl border border-[#191923]/15 px-3 text-sm focus:border-[#C91F3D] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#191923]">
              Country *
            </label>
            <input
              type="text"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              placeholder="e.g. India"
              className="h-10 w-full rounded-xl border border-[#191923]/15 px-3 text-sm focus:border-[#C91F3D] focus:outline-none"
            />
          </div>
        </div>

        <div className="rounded-xl bg-[#FCE8ED]/45 px-3.5 py-2.5 text-xs text-[#777783] flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[#191923] font-medium">
            <MapPin className="h-3.5 w-3.5 text-[#C91F3D]" />
            Coordinates
          </span>
          <div className="flex items-center gap-2">
            <input
              type="number"
              step="any"
              value={latitude}
              onChange={(e) => setLatitude(e.target.value)}
              placeholder="Lat"
              aria-label="Latitude"
              className="w-24 rounded-lg border border-[#191923]/12 bg-white px-2 py-1 text-xs text-[#191923]"
            />
            <input
              type="number"
              step="any"
              value={longitude}
              onChange={(e) => setLongitude(e.target.value)}
              placeholder="Lng"
              aria-label="Longitude"
              className="w-24 rounded-lg border border-[#191923]/12 bg-white px-2 py-1 text-xs text-[#191923]"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-[#191923]">
            Life Chapter Type
          </label>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
            {LOCATION_TYPES.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setLocationType(type)}
                className={`rounded-xl border px-2.5 py-2 text-xs font-medium transition ${
                  locationType === type
                    ? 'border-[#C91F3D] bg-[#FCE8ED] text-[#C91F3D]'
                    : 'border-[#191923]/12 bg-white text-[#777783] hover:border-[#C91F3D]/35'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#191923]">
              Start Year or Date{' '}
              <span className="text-[#777783] font-normal">(YYYY or YYYY-MM)</span>
            </label>
            <input
              type="text"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              placeholder="e.g. 2019 or 2019-07"
              className="h-10 w-full rounded-xl border border-[#191923]/15 px-3 text-sm focus:border-[#C91F3D] focus:outline-none"
            />
          </div>
          <div>
            <div className="mb-1 flex items-center justify-between">
              <label className="text-xs font-medium text-[#191923]">
                End Year or Date
              </label>
              <label className="inline-flex items-center gap-1.5 text-xs text-[#777783] cursor-pointer">
                <input
                  type="checkbox"
                  checked={isOngoing}
                  onChange={(e) => setIsOngoing(e.target.checked)}
                  className="rounded accent-[#C91F3D]"
                />
                Ongoing
              </label>
            </div>
            <input
              type="text"
              value={isOngoing ? 'Present' : endDate}
              disabled={isOngoing}
              onChange={(e) => setEndDate(e.target.value)}
              placeholder="e.g. 2021 or 2021-05"
              className="h-10 w-full rounded-xl border border-[#191923]/15 px-3 text-sm disabled:bg-gray-50 disabled:text-[#777783] focus:border-[#C91F3D] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-[#191923]">
            Memory / Note <span className="text-[#777783] font-normal">(optional)</span>
          </label>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="e.g. Late evenings at the campus café or bookshop..."
            className="w-full rounded-xl border border-[#191923]/15 p-3 text-sm focus:border-[#C91F3D] focus:outline-none"
          />
        </div>

        {error && (
          <p className="rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700 border border-red-200">
            {error}
          </p>
        )}

        <div className="flex items-center justify-end gap-3 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={saving}>
            Save Location
          </Button>
        </div>
      </form>
    </Modal>
  );
};
