import React, { useState, useEffect } from 'react';
import { CloudSun, Sparkles, Key, AlertTriangle } from 'lucide-react';
import SearchForm from './components/SearchForm';
import WeatherCard from './components/WeatherCard';
import Loading from './components/Loading';
import ErrorMessage from './components/ErrorMessage';
import { getWeather } from './services/weatherApi';

export default function App() {
  const [weatherData, setWeatherData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [lastCoords, setLastCoords] = useState(null);
  const [isApiKeyConfigured, setIsApiKeyConfigured] = useState(true);

  // Check if API key is set on mount
  useEffect(() => {
    const key = import.meta.env.VITE_WEATHER_API_KEY;
    if (!key || key === 'YOUR_API_KEY') {
      setIsApiKeyConfigured(false);
    } else {
      setIsApiKeyConfigured(true);
    }
  }, []);

  const handleSearch = async (lat, lon) => {
    setIsLoading(true);
    setError(null);
    setWeatherData(null);
    setLastCoords({ lat, lon });

    try {
      const data = await getWeather(lat, lon);
      setWeatherData(data);
    } catch (err) {
      setError(err.message || 'An error occurred while fetching the weather data.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRetry = () => {
    if (lastCoords) {
      handleSearch(lastCoords.lat, lastCoords.lon);
    }
  };

  return (
    <div className="min-height-100vh flex flex-col justify-between bg-[#0b0f19] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-[#0b0f19] to-[#05070a] text-slate-100 selection:bg-indigo-500/30">
      
      {/* 1. Header Bar */}
      <header className="border-b border-slate-800/60 bg-slate-950/40 backdrop-blur-md sticky top-0 z-50 px-4 py-4 sm:px-8">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="bg-gradient-to-tr from-indigo-500 to-violet-500 p-2 rounded-xl shadow-lg shadow-indigo-500/20">
              <CloudSun className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white tracking-tight m-0 flex items-center gap-2">
                WeatherAI
                <span className="text-[10px] font-semibold tracking-wider text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded-full uppercase border border-indigo-500/15">
                  Demo
                </span>
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {!isApiKeyConfigured ? (
              <span className="flex items-center gap-1.5 text-xs font-medium text-amber-400 bg-amber-500/10 border border-amber-500/20 px-3 py-1.5 rounded-xl">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>API Key Missing</span>
              </span>
            ) : (
              <span className="flex items-center gap-1.5 text-xs font-medium text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-xl">
                <Sparkles className="w-3.5 h-3.5 animate-pulse" />
                <span>AI Agent Connected</span>
              </span>
            )}
          </div>
        </div>
      </header>

      {/* 2. Main Content */}
      <main className="flex-grow max-w-6xl w-full mx-auto px-4 py-8 sm:px-8 flex flex-col justify-center">
        
        {/* Hero introduction section */}
        <section className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
            AI-Powered Weather Intelligence
          </h2>
          <p className="text-slate-400 text-base sm:text-lg mt-3 leading-relaxed">
            Enter global coordinates below to retrieve instant meteorological conditions, multi-day forecasts, and expert AI-generated summaries.
          </p>
        </section>

        {/* API key configuration warning alert if not set */}
        {!isApiKeyConfigured && (
          <section className="max-w-4xl mx-auto w-full mb-8 bg-amber-950/20 border border-amber-500/30 rounded-2xl p-5 backdrop-blur-md">
            <div className="flex gap-3">
              <Key className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-semibold text-slate-100">Setup Required</h4>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  To fetch live weather data, please create a <code className="bg-slate-950 px-1.5 py-0.5 rounded font-mono text-amber-300">.env</code> file in the project root directory and add your key:
                </p>
                <pre className="bg-slate-950 p-2 rounded-lg border border-slate-800 mt-2 text-xs font-mono text-amber-400 overflow-x-auto">
                  VITE_WEATHER_API_KEY=your_actual_api_key_here
                </pre>
                <p className="text-xs text-slate-400 mt-2">
                  Once set, restart the local development server so Vite loads the new environment variable.
                </p>
              </div>
            </div>
          </section>
        )}

        {/* Search and results grid */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start max-w-5xl mx-auto w-full">
          {/* Left panel: Search */}
          <div className="lg:col-span-5 space-y-6">
            <SearchForm onSearch={handleSearch} isLoading={isLoading} />
          </div>

          {/* Right panel: Results / States */}
          <div className="lg:col-span-7">
            {isLoading && <Loading />}

            {error && (
              <ErrorMessage message={error} onRetry={handleRetry} />
            )}

            {weatherData && !isLoading && !error && (
              <WeatherCard rawData={weatherData} />
            )}

            {!weatherData && !isLoading && !error && (
              <div className="bg-slate-900/30 border border-slate-800/50 border-dashed rounded-2xl p-10 text-center flex flex-col items-center justify-center min-h-[300px] transition-all duration-300">
                <div className="p-4 bg-slate-950/60 rounded-full border border-slate-800/80 text-indigo-400/80 mb-4 animate-bounce">
                  <CloudSun className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-semibold text-slate-350">No Weather Data Loaded</h3>
                <p className="text-sm text-slate-500 max-w-sm mt-2">
                  Please enter latitude and longitude coordinates or click one of our quick presets on the left to request the weather.
                </p>
              </div>
            )}
          </div>
        </section>

      </main>

      {/* 3. Footer */}
      <footer className="border-t border-slate-900/60 bg-slate-950/60 py-6 px-4 text-center text-xs text-slate-500">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-3">
          <p>
            &copy; {new Date().getFullYear()} WeatherAI Demo Portal. Built with React & Tailwind.
          </p>
          <p className="font-medium text-slate-400 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-ping" />
            Powered by <a href="https://weather-ai.co" target="_blank" rel="noopener noreferrer" className="hover:text-indigo-400 underline transition-all">WeatherAI API</a>
          </p>
        </div>
      </footer>
    </div>
  );
}
