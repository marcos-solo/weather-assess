import React, { useState } from 'react';
import { MapPin, Navigation } from 'lucide-react';

const PRESETS = [
  { name: 'London', lat: '51.5074', lon: '-0.1278' },
  { name: 'New York', lat: '40.7128', lon: '-74.0060' },
  { name: 'Tokyo', lat: '35.6762', lon: '139.6503' },
  { name: 'Sydney', lat: '-33.8688', lon: '151.2093' },
  { name: 'Cairo', lat: '30.0444', lon: '31.2357' },
];

/**
 * SearchForm Component
 * Renders the coordinate inputs and preset quick-select buttons.
 */
export default function SearchForm({ onSearch, isLoading }) {
  const [lat, setLat] = useState('');
  const [lon, setLon] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    const parsedLat = parseFloat(lat);
    const parsedLon = parseFloat(lon);

    if (isNaN(parsedLat) || parsedLat < -90 || parsedLat > 90) {
      setError('Latitude must be a valid number between -90 and 90.');
      return;
    }

    if (isNaN(parsedLon) || parsedLon < -180 || parsedLon > 180) {
      setError('Longitude must be a valid number between -180 and 180.');
      return;
    }

    onSearch(parsedLat, parsedLon);
  };

  const handlePresetClick = (preset) => {
    setLat(preset.lat);
    setLon(preset.lon);
    setError('');
    onSearch(parseFloat(preset.lat), parseFloat(preset.lon));
  };

  const handleGetCurrentLocation = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.');
      return;
    }

    setError('');
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const currentLat = position.coords.latitude.toFixed(4);
        const currentLon = position.coords.longitude.toFixed(4);
        setLat(currentLat);
        setLon(currentLon);
        onSearch(parseFloat(currentLat), parseFloat(currentLon));
      },
      () => {
        setError('Unable to retrieve your location. Please enter coordinates manually.');
      }
    );
  };

  return (
    <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-6 shadow-2xl transition-all duration-300">
      <h2 className="text-xl font-semibold text-slate-100 mb-4 flex items-center gap-2">
        <MapPin className="w-5 h-5 text-indigo-400" />
        Enter Location Coordinates
      </h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="latitude" className="block text-sm font-medium text-slate-400 mb-1.5">
              Latitude
            </label>
            <input
              id="latitude"
              type="number"
              step="any"
              placeholder="e.g. 51.5074"
              value={lat}
              onChange={(e) => setLat(e.target.value)}
              className="w-full bg-slate-950/80 border border-slate-800 text-slate-100 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all placeholder:text-slate-600"
              required
            />
          </div>

          <div>
            <label htmlFor="longitude" className="block text-sm font-medium text-slate-400 mb-1.5">
              Longitude
            </label>
            <input
              id="longitude"
              type="number"
              step="any"
              placeholder="e.g. -0.1278"
              value={lon}
              onChange={(e) => setLon(e.target.value)}
              className="w-full bg-slate-950/80 border border-slate-800 text-slate-100 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all placeholder:text-slate-600"
              required
            />
          </div>
        </div>

        {error && (
          <p className="text-sm text-rose-400 bg-rose-500/10 border border-rose-500/20 px-3 py-2 rounded-lg">
            {error}
          </p>
        )}

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            type="submit"
            disabled={isLoading}
            className="flex-1 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 disabled:from-indigo-800 disabled:to-violet-800 text-white font-medium rounded-xl py-3 px-6 shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              'Get Weather'
            )}
          </button>

          <button
            type="button"
            onClick={handleGetCurrentLocation}
            disabled={isLoading}
            className="bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700/80 font-medium rounded-xl py-3 px-4 transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            title="Use current location"
          >
            <Navigation className="w-4 h-4" />
            <span className="sm:hidden lg:inline">My Location</span>
          </button>
        </div>
      </form>

      {/* Preset coordinates pill list */}
      <div className="mt-6 border-t border-slate-800/80 pt-4">
        <span className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2.5">
          Quick Presets
        </span>
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((preset) => (
            <button
              key={preset.name}
              type="button"
              onClick={() => handlePresetClick(preset)}
              disabled={isLoading}
              className="bg-slate-950/60 hover:bg-indigo-950/40 hover:text-indigo-300 hover:border-indigo-800/60 border border-slate-800/80 text-slate-350 text-sm py-1.5 px-3 rounded-full transition-all duration-200 cursor-pointer disabled:opacity-50"
            >
              {preset.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
