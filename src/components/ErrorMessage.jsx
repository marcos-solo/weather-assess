import React from 'react';
import { AlertCircle, RefreshCw, Key, WifiOff, MapPin } from 'lucide-react';

/**
 * ErrorMessage Component
 * Displays friendly, actionable error messages based on the exception.
 */
export default function ErrorMessage({ message, onRetry }) {
  // Determine error type to display custom advice/icons
  const isUnauthorized = message?.toLowerCase().includes('unauthorized') || message?.toLowerCase().includes('api key');
  const isNetwork = message?.toLowerCase().includes('network') || message?.toLowerCase().includes('connect');
  const isCoordinates = message?.toLowerCase().includes('coordinate') || message?.toLowerCase().includes('latitude') || message?.toLowerCase().includes('longitude');

  return (
    <div className="bg-rose-950/25 border border-rose-500/35 backdrop-blur-xl rounded-2xl p-6 shadow-2xl relative overflow-hidden">
      {/* Decorative background glow */}
      <div className="absolute top-0 right-0 w-24 h-24 bg-rose-500/10 rounded-full blur-2xl pointer-events-none" />

      <div className="flex gap-4">
        <div className="flex-shrink-0 mt-0.5">
          {isUnauthorized ? (
            <div className="p-3 bg-amber-500/10 text-amber-400 rounded-xl border border-amber-500/25">
              <Key className="w-6 h-6" />
            </div>
          ) : isNetwork ? (
            <div className="p-3 bg-rose-500/10 text-rose-400 rounded-xl border border-rose-500/25">
              <WifiOff className="w-6 h-6" />
            </div>
          ) : isCoordinates ? (
            <div className="p-3 bg-rose-500/10 text-rose-400 rounded-xl border border-rose-500/25">
              <MapPin className="w-6 h-6" />
            </div>
          ) : (
            <div className="p-3 bg-rose-500/10 text-rose-400 rounded-xl border border-rose-500/25">
              <AlertCircle className="w-6 h-6" />
            </div>
          )}
        </div>

        <div className="flex-1 space-y-3">
          <div>
            <h4 className="text-lg font-semibold text-slate-100">
              {isUnauthorized ? 'Authentication Failed' : isNetwork ? 'Network Connection Issue' : isCoordinates ? 'Invalid Coordinates' : 'Something Went Wrong'}
            </h4>
            <p className="text-rose-200/80 text-sm mt-1 leading-relaxed">
              {message}
            </p>
          </div>

          {/* Actionable troubleshooting tips */}
          <div className="bg-slate-950/40 rounded-xl p-3.5 border border-slate-800/80 text-xs text-slate-400 space-y-1.5">
            <span className="font-semibold text-slate-300 block uppercase tracking-wider text-[10px]">Troubleshooting Tips:</span>
            {isUnauthorized && (
              <ul className="list-disc pl-4 space-y-1">
                <li>Check that you have created a <code className="bg-slate-900 px-1 py-0.5 rounded text-amber-300 font-mono">.env</code> file in the project root.</li>
                <li>Verify your key variable name is exactly <code className="bg-slate-900 px-1 py-0.5 rounded text-amber-300 font-mono">VITE_WEATHER_API_KEY</code>.</li>
                <li>Make sure you restarted the Vite development server after changing the key.</li>
              </ul>
            )}
            {isNetwork && (
              <ul className="list-disc pl-4 space-y-1">
                <li>Verify your computer is connected to the internet.</li>
                <li>Make sure the WeatherAI API service status is online.</li>
                <li>If you are running an ad-blocker or proxy, it might block the request.</li>
              </ul>
            )}
            {isCoordinates && (
              <ul className="list-disc pl-4 space-y-1">
                <li>Latitude must be between <span className="text-slate-200 font-semibold">-90 and 90</span>.</li>
                <li>Longitude must be between <span className="text-slate-200 font-semibold">-180 and 180</span>.</li>
                <li>Ensure there are no letters or special characters other than decimal points or negative signs.</li>
              </ul>
            )}
            {!isUnauthorized && !isNetwork && !isCoordinates && (
              <p>Please double-check the values and try again. If the problem persists, feel free to reload the page or update the API configuration.</p>
            )}
          </div>

          {onRetry && (
            <button
              onClick={onRetry}
              className="inline-flex items-center gap-2 bg-slate-850 hover:bg-slate-800 border border-slate-700 text-slate-200 font-medium text-sm py-2 px-4 rounded-xl transition-all duration-200 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              Try Again
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
