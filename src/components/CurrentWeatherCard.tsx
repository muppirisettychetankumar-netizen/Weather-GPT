/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  Wind,
  Droplets,
  Gauge,
  Sun,
  Eye,
  Umbrella,
  Compass,
  ArrowUp,
  ArrowDown,
  Sparkles,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';
import { CurrentWeather, LocationInfo, AirQualityData, WeatherAlert } from '../types';
import { WeatherIcon } from './WeatherIcons';
import { getAqiCategory, getUvCategory } from '../utils/weatherUtils';

interface CurrentWeatherCardProps {
  current: CurrentWeather;
  location: LocationInfo;
  airQuality: AirQualityData;
  alerts: WeatherAlert[];
  tempUnit: 'C' | 'F';
  onAskAi: (prompt: string) => void;
}

export function CurrentWeatherCard({
  current,
  location,
  airQuality,
  alerts,
  tempUnit,
  onAskAi,
}: CurrentWeatherCardProps) {
  const displayTemp = tempUnit === 'C' ? current.tempC : current.tempF;
  const displayFeelsLike = tempUnit === 'C' ? current.feelsLikeC : current.feelsLikeF;
  const displayWind = tempUnit === 'C' ? `${current.windSpeedKmh} km/h` : `${current.windSpeedMph} mph`;
  const displayGust = tempUnit === 'C' ? `${current.windGustKmh} km/h` : `${current.windGustMph} mph`;
  const displayPressure = tempUnit === 'C' ? `${current.pressureHpa} hPa` : `${current.pressureInHg} inHg`;
  const displayVisibility = tempUnit === 'C' ? `${current.visibilityKm} km` : `${current.visibilityMiles} mi`;

  const aqiInfo = getAqiCategory(airQuality.aqi);
  const uvInfo = getUvCategory(current.uvIndex);

  return (
    <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs flex flex-col gap-6">
      {/* Top Header: Location, Condition, and Active Alert Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-xl bg-slate-100 text-slate-800">
              <WeatherIcon code={current.conditionCode} className="w-6 h-6" />
            </span>
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                {location.name}
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                {location.region ? `${location.region}, ` : ''}{location.country} • {current.conditionText}
              </p>
            </div>
          </div>
        </div>

        {/* Severe Alert Pill if present */}
        {alerts.length > 0 && (
          <div className="flex items-center gap-2 px-3 py-2 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
            <span className="truncate max-w-xs">{alerts[0].event}: {alerts[0].headline}</span>
          </div>
        )}
      </div>

      {/* Main Temperature & Primary Metric Hero Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Left Big Temperature (5 cols) */}
        <div className="lg:col-span-5 flex items-baseline gap-4">
          <div className="text-6xl sm:text-7xl font-black text-slate-900 tracking-tighter font-mono">
            {displayTemp}°
          </div>
          <div>
            <div className="text-sm font-bold text-slate-700">
              Feels like {displayFeelsLike}°{tempUnit}
            </div>
            <div className="text-xs text-slate-500 mt-0.5">
              Dew point: {tempUnit === 'C' ? `${current.dewPointC}°C` : `${current.dewPointF}°F`}
            </div>
            <div className="mt-2 flex items-center gap-1.5">
              <span className="px-2.5 py-1 rounded-xl bg-slate-100 text-[11px] font-bold text-slate-700 border border-slate-200">
                {current.conditionText}
              </span>
            </div>
          </div>
        </div>

        {/* Right Atmospheric Matrix (7 cols) */}
        <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-3">
          {/* Wind */}
          <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3.5 shadow-xs flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-[11px] font-semibold">Wind</span>
              <Wind className="w-4 h-4 text-slate-700" />
            </div>
            <div className="mt-2">
              <div className="text-base font-bold text-slate-900 font-mono">
                {displayWind}
              </div>
              <div className="text-[10px] text-slate-500 font-medium">
                {current.windDirectionCompass} ({current.windDirectionDeg}°) • Gusts {displayGust}
              </div>
            </div>
          </div>

          {/* Humidity */}
          <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3.5 shadow-xs flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-[11px] font-semibold">Humidity</span>
              <Droplets className="w-4 h-4 text-sky-600" />
            </div>
            <div className="mt-2">
              <div className="text-base font-bold text-slate-900 font-mono">
                {current.humidityPct}%
              </div>
              <div className="text-[10px] text-slate-500 font-medium">
                {current.precipitationChancePct}% Rain chance
              </div>
            </div>
          </div>

          {/* UV Index */}
          <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3.5 shadow-xs flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-[11px] font-semibold">UV Index</span>
              <Sun className="w-4 h-4 text-amber-500" />
            </div>
            <div className="mt-2">
              <div className="text-base font-bold text-slate-900 font-mono">
                {current.uvIndex} <span className="text-xs font-normal text-slate-500">/ 11</span>
              </div>
              <div className={`text-[10px] font-bold ${uvInfo.color}`}>
                {uvInfo.level} Risk
              </div>
            </div>
          </div>

          {/* Air Quality (AQI) */}
          <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3.5 shadow-xs flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-[11px] font-semibold">Air Quality</span>
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="mt-2">
              <div className="text-base font-bold text-slate-900 font-mono">
                {airQuality.aqi} AQI
              </div>
              <div className={`text-[10px] font-bold ${aqiInfo.color}`}>
                {aqiInfo.category}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Secondary Metrics Bar: Pressure, Visibility, Cloud Cover, Sunrise & Sunset */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 border-t border-slate-100 pt-4 text-xs">
        <div className="flex items-center gap-2.5">
          <Gauge className="w-4 h-4 text-slate-400 shrink-0" />
          <div>
            <span className="text-slate-500 block text-[10px] font-semibold uppercase">Pressure</span>
            <span className="font-bold text-slate-800 font-mono">{displayPressure}</span>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <Eye className="w-4 h-4 text-slate-400 shrink-0" />
          <div>
            <span className="text-slate-500 block text-[10px] font-semibold uppercase">Visibility</span>
            <span className="font-bold text-slate-800 font-mono">{displayVisibility}</span>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <Sun className="w-4 h-4 text-amber-500 shrink-0" />
          <div>
            <span className="text-slate-500 block text-[10px] font-semibold uppercase">Sunrise / Sunset</span>
            <span className="font-bold text-slate-800 font-mono">{current.sunriseTime} / {current.sunsetTime}</span>
          </div>
        </div>

        <div className="flex items-center justify-end">
          <button
            onClick={() => onAskAi(`Give me a detailed weather analysis and outfit plan for ${location.name} right now.`)}
            className="w-full sm:w-auto px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-xs cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>AI Synoptic Briefing</span>
          </button>
        </div>
      </div>
    </div>
  );
}
