/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Search, MapPin, X, Compass, Globe, Check, Loader2 } from 'lucide-react';
import { LocationInfo } from '../types';
import { PRESET_CITIES } from '../data/presetCities';

interface LocationSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectLocation: (loc: LocationInfo) => void;
  onUseGeolocation: () => void;
  currentLocation: LocationInfo;
}

export function LocationSearchModal({
  isOpen,
  onClose,
  onSelectLocation,
  onUseGeolocation,
  currentLocation,
}: LocationSearchModalProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<LocationInfo[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  // Debounced geocoding search
  useEffect(() => {
    if (!searchQuery || searchQuery.trim().length < 2) {
      setSearchResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        const res = await fetch(`/api/geocode?q=${encodeURIComponent(searchQuery.trim())}`);
        const data = await res.json();
        setSearchResults(data.results || []);
      } catch (err) {
        console.error('Geocode search failed:', err);
        // Fallback filter from preset cities
        const matched = PRESET_CITIES.filter(
          (c) =>
            c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            c.country.toLowerCase().includes(searchQuery.toLowerCase())
        );
        setSearchResults(matched);
      } finally {
        setIsSearching(false);
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-xs">
      <div className="w-full max-w-lg bg-white border border-slate-200 rounded-3xl p-6 shadow-xl flex flex-col gap-4 animate-in fade-in zoom-in-95 duration-150">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-slate-100 text-slate-800">
              <MapPin className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Change Location</h3>
              <p className="text-xs text-slate-500">Search any city, district, or island worldwide</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search Input Bar */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          <input
            type="text"
            autoFocus
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search e.g. Tokyo, London, Paris, New York, Sydney..."
            className="w-full pl-10 pr-10 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-900 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-slate-900/10 focus:bg-white transition-all"
          />
          {isSearching && (
            <Loader2 className="w-4 h-4 text-slate-400 animate-spin absolute right-3.5 top-3.5" />
          )}
        </div>

        {/* Current Location GPS Button */}
        <button
          onClick={() => {
            onUseGeolocation();
            onClose();
          }}
          className="flex items-center justify-center gap-2 p-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
        >
          <Compass className="w-4 h-4 text-amber-300" />
          <span>Use My Current Device Location (GPS)</span>
        </button>

        {/* Search Results / Preset Cities List */}
        <div className="max-h-64 overflow-y-auto divide-y divide-slate-100 scrollbar-thin">
          {searchResults.length > 0 ? (
            searchResults.map((loc, idx) => (
              <div
                key={idx}
                onClick={() => {
                  onSelectLocation(loc);
                  onClose();
                }}
                className="py-2.5 px-3 hover:bg-slate-50 rounded-xl cursor-pointer flex items-center justify-between transition-all"
              >
                <div className="flex items-center gap-2.5">
                  <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                  <div>
                    <span className="text-xs font-bold text-slate-900 block">{loc.name}</span>
                    <span className="text-[11px] text-slate-500">
                      {loc.region ? `${loc.region}, ` : ''}{loc.country}
                    </span>
                  </div>
                </div>
                {currentLocation.name === loc.name && (
                  <Check className="w-4 h-4 text-emerald-600" />
                )}
              </div>
            ))
          ) : (
            <div>
              <span className="text-[11px] font-bold text-slate-400 uppercase block py-2 px-1">
                Popular World Metropolises
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {PRESET_CITIES.map((city) => (
                  <button
                    key={city.name}
                    onClick={() => {
                      onSelectLocation(city);
                      onClose();
                    }}
                    className={`p-2.5 rounded-xl border text-left text-xs font-semibold flex items-center justify-between transition-all cursor-pointer ${
                      currentLocation.name === city.name
                        ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                        : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-800'
                    }`}
                  >
                    <span className="truncate">{city.name}</span>
                    {currentLocation.name === city.name && (
                      <Check className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
