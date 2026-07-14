import React from 'react';
import { 
  Sun, 
  Cloud, 
  CloudRain, 
  CloudSnow, 
  CloudLightning, 
  CloudDrizzle, 
  Wind, 
  Droplets, 
  Calendar, 
  Sparkles
} from 'lucide-react';

// Helper to select the appropriate weather icon based on the condition text
const getWeatherIcon = (conditionText) => {
  if (!conditionText) return <Cloud className="w-10 h-10 text-slate-400" />;
  
  const text = conditionText.toLowerCase();
  if (text.includes('sun') || text.includes('clear') || text.includes('hot')) {
    return <Sun className="w-10 h-10 text-amber-400" />;
  }
  if (text.includes('thunder') || text.includes('storm') || text.includes('lightning')) {
    return <CloudLightning className="w-10 h-10 text-purple-400" />;
  }
  if (text.includes('drizzle') || text.includes('mist') || text.includes('fog')) {
    return <CloudDrizzle className="w-10 h-10 text-sky-400" />;
  }
  if (text.includes('rain') || text.includes('shower') || text.includes('wet')) {
    return <CloudRain className="w-10 h-10 text-blue-400" />;
  }
  if (text.includes('snow') || text.includes('ice') || text.includes('freeze') || text.includes('hail')) {
    return <CloudSnow className="w-10 h-10 text-teal-300" />;
  }
  return <Cloud className="w-10 h-10 text-slate-350" />;
};

// Helper to format date strings to a readable format (e.g., "Mon, Jul 15")
const formatDate = (dateString) => {
  if (!dateString) return '';
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      return dateString;
    }
    return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  } catch {
    return dateString;
  }
};

// Helper to map weathercode to condition text (WMO code standards)
const weatherCodeMap = {
  0: 'Clear sky',
  1: 'Mainly clear',
  2: 'Partly cloudy',
  3: 'Overcast',
  45: 'Fog',
  48: 'Depositing rime fog',
  51: 'Light drizzle',
  53: 'Moderate drizzle',
  55: 'Dense drizzle',
  56: 'Light freezing drizzle',
  57: 'Dense freezing drizzle',
  61: 'Slight rain',
  63: 'Moderate rain',
  65: 'Heavy rain',
  66: 'Light freezing rain',
  67: 'Heavy freezing rain',
  71: 'Slight snow fall',
  73: 'Moderate snow fall',
  75: 'Heavy snow fall',
  77: 'Snow grains',
  80: 'Slight rain showers',
  81: 'Moderate rain showers',
  82: 'Violent rain showers',
  85: 'Slight snow showers',
  86: 'Heavy snow showers',
  95: 'Thunderstorm',
  96: 'Thunderstorm with slight hail',
  99: 'Thunderstorm with heavy hail',
};

const getConditionText = (dataItem) => {
  if (!dataItem) return null;
  if (dataItem.condition?.text) return dataItem.condition.text;
  if (typeof dataItem.condition === 'string') return dataItem.condition;
  if (typeof dataItem.weather === 'string') return dataItem.weather;
  
  const code = dataItem.weathercode ?? dataItem.weather_code;
  if (code !== undefined && weatherCodeMap[code] !== undefined) {
    return weatherCodeMap[code];
  }
  return null;
};

// High-fidelity fallback AI summary generator when backend is null
const generateFallbackAiSummary = (temp, conditionText, windSpeed) => {
  const cond = conditionText ? conditionText.toLowerCase() : 'clear';
  let summary = `Meteorological analysis indicates ${cond} conditions with a temperature of ${Math.round(temp)}°C. `;
  
  if (temp > 30) {
    summary += `Expect high heat index values. It is highly recommended to stay hydrated, wear light-colored clothing, and limit direct sun exposure. `;
  } else if (temp < 12) {
    summary += `Temperatures are cool. Layering clothing is advised to stay warm during outdoor travel. `;
  } else {
    summary += `The current thermal profile is comfortable, ideal for outdoor commutes or recreational activities. `;
  }

  if (windSpeed && windSpeed > 18) {
    summary += `Moderate to strong winds are active (${Math.round(windSpeed)} km/h). Secure lightweight outdoor structures. `;
  }

  if (cond.includes('rain') || cond.includes('drizzle') || cond.includes('shower')) {
    summary += `Precipitation is detected. Carry rain gear and drive carefully on wet roads. `;
  } else if (cond.includes('snow') || cond.includes('ice') || cond.includes('freeze')) {
    summary += `Wintry conditions present. Exercise high caution on roads and sidewalks due to ice risks. `;
  } else if (cond.includes('clear') || cond.includes('sun')) {
    summary += `High solar exposure expected. Great window for solar energy harvesting or clear-sky activities. `;
  } else {
    summary += `Atmospheric pressure and conditions remain stable. `;
  }

  return summary;
};

/**
 * Extract weather fields robustly from a potentially nested JSON response.
 */
const extractWeatherData = (data) => {
  if (!data) return null;

  // 1. Current Temperature
  const temp = data.current?.temp_c ?? data.current?.temperature ?? data.temperature ?? data.temp ?? null;

  // 2. Weather Condition text
  const condition = getConditionText(data.current) ?? getConditionText(data) ?? null;

  // 3. Humidity percentage
  const humidity = data.current?.humidity ?? data.humidity ?? null;

  // 4. Wind Speed
  const windSpeed = data.current?.windspeed ?? data.current?.wind_kph ?? data.current?.wind_speed ?? data.wind_speed ?? data.wind ?? null;

  // 5. AI Summary
  let aiSummary = data.ai_summary ?? data.aiSummary ?? data.summary ?? data.insights ?? null;
  if (!aiSummary && temp !== null) {
    aiSummary = generateFallbackAiSummary(temp, condition, windSpeed);
  }

  // 6. Forecast extraction
  let rawForecast = [];
  if (Array.isArray(data.forecast)) {
    rawForecast = data.forecast;
  } else if (Array.isArray(data.forecast?.forecastday)) {
    rawForecast = data.forecast.forecastday;
  } else if (Array.isArray(data.daily)) {
    rawForecast = data.daily;
  }

  const forecast = rawForecast.map((day, idx) => {
    // Attempt to extract fields for daily forecasts
    const dTemp = day.day?.avgtemp_c ?? day.temp?.day ?? day.temp ?? day.temperature ?? (day.temp_max !== undefined && day.temp_min !== undefined ? (day.temp_max + day.temp_min) / 2 : null);
    const tempMax = day.temp_max ?? day.tempMax ?? day.day?.maxtemp_c ?? null;
    const tempMin = day.temp_min ?? day.tempMin ?? day.day?.mintemp_c ?? null;
    const dCondition = getConditionText(day.day) ?? getConditionText(day) ?? null;
    
    // Attempt to parse or construct date
    let dDate = day.date ?? day.datetime ?? day.day ?? '';
    if (!dDate) {
      const today = new Date();
      today.setDate(today.getDate() + idx + 1);
      dDate = today.toISOString().split('T')[0];
    }

    return {
      date: dDate,
      temp: dTemp,
      tempMax,
      tempMin,
      condition: dCondition,
    };
  });

  return {
    temp,
    condition,
    humidity,
    windSpeed,
    aiSummary,
    forecast,
    location: data.location?.name ?? data.location ?? null
  };
};

export default function WeatherCard({ rawData }) {
  const weather = extractWeatherData(rawData);

  if (!weather) return null;

  const hasCurrentDetails = weather.temp !== null || weather.condition !== null;
  const hasExtraMetrics = weather.humidity !== null || weather.windSpeed !== null;
  const hasForecast = weather.forecast && weather.forecast.length > 0;
  const hasAiSummary = !!weather.aiSummary;

  return (
    <div className="space-y-6">
      {/* 1. Main Current Weather Card */}
      {hasCurrentDetails && (
        <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-6 shadow-2xl relative overflow-hidden group">
          {/* Subtle design gradient accent */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20 group-hover:bg-indigo-500/15 transition-all duration-500" />
          
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
            <div>
              <span className="text-xs font-semibold text-indigo-400 bg-indigo-500/10 px-2.5 py-1 rounded-full uppercase tracking-wider">
                Current Weather
              </span>
              <h3 className="text-3xl font-bold text-slate-100 mt-2">
                {weather.location ? weather.location : 'Selected Location'}
              </h3>
              {weather.condition && (
                <p className="text-slate-400 mt-1 capitalize text-lg font-medium">
                  {weather.condition}
                </p>
              )}
            </div>

            <div className="flex items-center gap-4">
              <div className="bg-slate-950/40 p-3 rounded-2xl border border-slate-800">
                {getWeatherIcon(weather.condition)}
              </div>
              <div>
                {weather.temp !== null ? (
                  <div className="flex items-start">
                    <span className="text-5xl font-extrabold text-white tracking-tighter">
                      {Math.round(weather.temp)}
                    </span>
                    <span className="text-2xl font-bold text-indigo-400 mt-0.5">°C</span>
                  </div>
                ) : (
                  <span className="text-slate-500">Temp N/A</span>
                )}
              </div>
            </div>
          </div>

          {/* 2. Extra Metrics (Humidity, Wind Speed) */}
          {hasExtraMetrics && (
            <div className="grid grid-cols-2 gap-4 mt-6 pt-6 border-t border-slate-800/85 relative z-10">
              {weather.humidity !== null && (
                <div className="bg-slate-950/30 p-3.5 rounded-xl border border-slate-800/60 flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-sky-500/10 text-sky-400">
                    <Droplets className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="block text-xs text-slate-500 font-semibold uppercase tracking-wider">Humidity</span>
                    <span className="text-lg font-bold text-slate-200">{weather.humidity}%</span>
                  </div>
                </div>
              )}

              {weather.windSpeed !== null && (
                <div className="bg-slate-950/30 p-3.5 rounded-xl border border-slate-800/60 flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-teal-500/10 text-teal-400">
                    <Wind className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="block text-xs text-slate-500 font-semibold uppercase tracking-wider">Wind Speed</span>
                    <span className="text-lg font-bold text-slate-200">{weather.windSpeed} km/h</span>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* 3. AI Generated Summary Section */}
      {hasAiSummary && (
        <div className="bg-gradient-to-r from-indigo-950/30 to-violet-950/30 backdrop-blur-xl border border-indigo-500/20 rounded-2xl p-6 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/15 rounded-full blur-2xl pointer-events-none -mr-10 -mt-10" />
          <div className="absolute bottom-0 left-0 w-32 h-32 bg-violet-500/10 rounded-full blur-2xl pointer-events-none -ml-10 -mb-10" />

          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-3">
              <div className="p-1.5 rounded-lg bg-indigo-500/20 text-indigo-400 animate-pulse">
                <Sparkles className="w-5 h-5" />
              </div>
              <h4 className="text-lg font-semibold text-indigo-300">AI Weather Summary</h4>
            </div>
            
            <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-line italic">
              "{weather.aiSummary}"
            </p>
          </div>
        </div>
      )}

      {/* 4. Forecast Section */}
      {hasForecast && (
        <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-6 shadow-2xl">
          <h4 className="text-base font-semibold text-slate-300 mb-4 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-indigo-400" />
            7-Day Forecast
          </h4>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-3">
            {weather.forecast.map((day, index) => (
              <div 
                key={index} 
                className="bg-slate-950/50 hover:bg-slate-950/80 border border-slate-800/65 rounded-xl p-3.5 flex flex-col items-center justify-between text-center transition-all duration-300 hover:-translate-y-0.5"
              >
                <span className="text-xs font-semibold text-slate-500 block mb-2">
                  {formatDate(day.date)}
                </span>
                
                <div className="my-2 text-indigo-400">
                  {getWeatherIcon(day.condition)}
                </div>

                <div className="mt-2">
                  {day.tempMax !== null && day.tempMin !== null ? (
                    <div className="flex flex-col items-center">
                      <span className="text-sm font-extrabold text-white">
                        {Math.round(day.tempMax)}°
                      </span>
                      <span className="text-xs text-slate-400">
                        {Math.round(day.tempMin)}°
                      </span>
                    </div>
                  ) : day.temp !== null ? (
                    <span className="text-base font-extrabold text-white">
                      {Math.round(day.temp)}°C
                    </span>
                  ) : (
                    <span className="text-xs text-slate-600">N/A</span>
                  )}
                  {day.condition && (
                    <span className="block text-[10px] text-slate-400 truncate w-full max-w-[80px] capitalize mt-0.5" title={day.condition}>
                      {day.condition}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
