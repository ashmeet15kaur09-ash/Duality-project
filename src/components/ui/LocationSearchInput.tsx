import React, { useEffect, useState } from 'react';
import { Loader2, MapPin, Search } from 'lucide-react';
import { GeocodingSuggestion } from '@/types';
import { getQuickPresetPlaces, searchPlaces } from '@/services/geocoding';

interface LocationSearchInputProps {
  onSelect: (suggestion: GeocodingSuggestion) => void;
  initialQuery?: string;
}

export const LocationSearchInput: React.FC<LocationSearchInputProps> = ({
  onSelect,
  initialQuery = '',
}) => {
  const [query, setQuery] = useState(initialQuery);
  const [suggestions, setSuggestions] = useState<GeocodingSuggestion[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setSuggestions([]);
      return;
    }

    const timer = window.setTimeout(async () => {
      setIsSearching(true);
      const results = await searchPlaces(trimmed);
      setSuggestions(results);
      setIsSearching(false);
      setIsOpen(true);
    }, 320);

    return () => window.clearTimeout(timer);
  }, [query]);

  const presets = getQuickPresetPlaces();

  return (
    <div className="space-y-2.5">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#30213F]/60" />
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            if (e.target.value.trim().length >= 2) setIsOpen(true);
          }}
          onFocus={() => {
            if (suggestions.length > 0) setIsOpen(true);
          }}
          placeholder="Search any city, university, café, street, or landmark..."
          className="h-11 w-full rounded-2xl border border-[#C7B5D9] bg-[#F3EAF7]/50 pl-10 pr-10 text-sm text-[#21172F] placeholder:text-[#30213F]/50 focus:border-[#A8324A] focus:outline-none focus:ring-2 focus:ring-[#A8324A]/15"
        />
        {isSearching && (
          <Loader2 className="absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-[#A8324A]" />
        )}

        {isOpen && suggestions.length > 0 && (
          <div className="absolute left-0 right-0 top-12 z-30 max-h-60 overflow-y-auto rounded-2xl border border-[#C7B5D9] bg-[#FFF9FC] p-1.5 shadow-xl">
            {suggestions.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelect(item);
                  setQuery(item.place_name);
                  setIsOpen(false);
                }}
                className="flex w-full items-start gap-2.5 rounded-xl px-3 py-2.5 text-left hover:bg-[#F3EAF7] transition"
              >
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#A8324A]" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-[#21172F]">
                    {item.place_name}
                  </p>
                  <p className="truncate text-xs text-[#30213F]/65">{item.display_name}</p>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[11px] font-medium uppercase tracking-wider text-[#30213F]/65">
          Quick fill:
        </span>
        {presets.slice(0, 5).map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => {
              onSelect(p);
              setQuery(p.place_name);
              setIsOpen(false);
            }}
            className="rounded-full border border-[#C7B5D9] bg-[#F3EAF7] px-2.5 py-0.5 text-xs text-[#30213F] hover:border-[#A8324A]/50 hover:bg-[#E8DDF2] transition"
          >
            {p.place_name.split('(')[0].trim()}
          </button>
        ))}
      </div>
    </div>
  );
};
