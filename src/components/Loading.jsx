import React from 'react';

/**
 * Loading Component
 * Displays a premium weather/AIthemed spinner while content is being fetched.
 */
export default function Loading() {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 bg-slate-900/40 backdrop-blur-xl border border-slate-800/80 rounded-2xl shadow-xl transition-all duration-300">
      <div className="relative flex items-center justify-center mb-6">
        {/* Outer glowing spinning ring */}
        <div className="w-16 h-16 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
        
        {/* Inner reverse spinning ring */}
        <div className="absolute w-10 h-10 border-4 border-violet-500/10 border-b-violet-500 rounded-full animate-spin [animation-direction:reverse] [animation-duration:1.5s]" />
        
        {/* Center glowing core */}
        <div className="absolute w-4 h-4 bg-indigo-400 rounded-full animate-ping opacity-75" />
      </div>

      <h3 className="text-lg font-semibold text-slate-200 tracking-wide mb-1 animate-pulse">
        Consulting WeatherAI
      </h3>
      <p className="text-xs text-slate-500 tracking-wider uppercase font-semibold">
        Fetching real-time conditions & generating AI analysis...
      </p>
    </div>
  );
}
