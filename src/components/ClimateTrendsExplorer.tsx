/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  TrendingUp,
  Globe2,
  Flame,
  Droplets,
  CloudLightning,
  Sparkles,
  Info
} from 'lucide-react';
import { GLOBAL_CLIMATE_TRENDS } from '../data/presetCities';
import { LocationInfo } from '../types';

interface ClimateTrendsExplorerProps {
  location: LocationInfo;
  onAskAiClimate: (topic: string) => void;
}

export function ClimateTrendsExplorer({ location, onAskAiClimate }: ClimateTrendsExplorerProps) {
  const [selectedTopic, setSelectedTopic] = useState<'temp' | 'co2' | 'extreme'>('temp');

  const maxAnomaly = Math.max(...GLOBAL_CLIMATE_TRENDS.map((d) => d.tempAnomalyC));
  const maxCo2 = Math.max(...GLOBAL_CLIMATE_TRENDS.map((d) => d.co2Ppm));
  const maxEvents = Math.max(...GLOBAL_CLIMATE_TRENDS.map((d) => d.extremeHeatDays));

  return (
    <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-slate-900 text-white shadow-xs">
            <Globe2 className="w-5 h-5 text-teal-400" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900">
              Climate Intelligence & 50-Year Atmospheric Reanalysis
            </h3>
            <p className="text-xs text-slate-500 font-medium">
              Global surface temperature anomalies, atmospheric CO2 curves & extreme weather frequencies
            </p>
          </div>
        </div>

        {/* Metric Selector Tabs */}
        <div className="flex items-center bg-slate-100 p-1 rounded-2xl border border-slate-200 text-xs font-bold">
          <button
            onClick={() => setSelectedTopic('temp')}
            className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
              selectedTopic === 'temp' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Temperature Anomaly
          </button>
          <button
            onClick={() => setSelectedTopic('co2')}
            className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
              selectedTopic === 'co2' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            CO2 Concentration
          </button>
          <button
            onClick={() => setSelectedTopic('extreme')}
            className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
              selectedTopic === 'extreme' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Extreme Days Index
          </button>
        </div>
      </div>

      {/* Main Climate Visualizer Chart */}
      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-900 block font-mono">
              {selectedTopic === 'temp' && 'Global Surface Temp Anomaly (°C relative to 1951-1980 baseline)'}
              {selectedTopic === 'co2' && 'Mauna Loa Atmospheric Carbon Dioxide (PPM)'}
              {selectedTopic === 'extreme' && 'Annual Frequency of Extreme Heat Days (Baseline >35°C)'}
            </span>
            <span className="text-[10px] text-slate-500">
              Source: NOAA / NASA GISS / Copernicus Atmospheric Reanalysis
            </span>
          </div>

          <div className="text-right">
            <span className="text-sm font-black text-slate-900 font-mono">
              {selectedTopic === 'temp' && '+1.34°C (2026 Peak)'}
              {selectedTopic === 'co2' && '426 PPM'}
              {selectedTopic === 'extreme' && '61 Days/Year'}
            </span>
          </div>
        </div>

        {/* Bar Chart Visualization */}
        <div className="h-56 flex items-end justify-between gap-2 pt-6 pb-2 border-b border-slate-200">
          {GLOBAL_CLIMATE_TRENDS.map((item) => {
            let heightPct = 10;
            let barColor = 'bg-blue-400';
            let labelVal = '';

            if (selectedTopic === 'temp') {
              heightPct = Math.max(12, (item.tempAnomalyC / maxAnomaly) * 100);
              barColor = item.tempAnomalyC > 0.8 ? 'bg-rose-500' : item.tempAnomalyC > 0.4 ? 'bg-amber-500' : 'bg-blue-400';
              labelVal = `+${item.tempAnomalyC}°`;
            } else if (selectedTopic === 'co2') {
              heightPct = Math.max(15, ((item.co2Ppm - 300) / (maxCo2 - 300)) * 100);
              barColor = 'bg-teal-600';
              labelVal = `${item.co2Ppm}`;
            } else {
              heightPct = Math.max(12, (item.extremeHeatDays / maxEvents) * 100);
              barColor = 'bg-orange-500';
              labelVal = `${item.extremeHeatDays}d`;
            }

            return (
              <div key={item.year} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end group">
                <span className="text-[9px] font-mono font-bold text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity">
                  {labelVal}
                </span>
                <div
                  className={`w-full max-w-[28px] rounded-t-xl transition-all duration-300 ${barColor}`}
                  style={{ height: `${heightPct}%` }}
                />
                <span className="text-[10px] font-mono font-bold text-slate-600">
                  {item.year}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Regional Climate Context & Quick AI Prompts */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div
          onClick={() => onAskAiClimate(`How has the regional climate in ${location.name} evolved over the past 30 years?`)}
          className="bg-slate-50 border border-slate-200 rounded-2xl p-4 cursor-pointer hover:bg-slate-100/80 transition-all flex flex-col justify-between gap-3 shadow-xs"
        >
          <div className="flex items-center gap-2 text-slate-800 font-bold text-xs">
            <Flame className="w-4 h-4 text-rose-500" />
            <span>Local Warming In {location.name}</span>
          </div>
          <p className="text-[11px] text-slate-600 leading-relaxed">
            Urban heat island and maritime boundary interactions modulate regional temperature variability.
          </p>
          <div className="flex items-center gap-1 text-[10px] font-bold text-slate-900">
            <Sparkles className="w-3 h-3 text-amber-500" />
            <span>Ask WeatherGPT Analysis →</span>
          </div>
        </div>

        <div
          onClick={() => onAskAiClimate(`Explain the global impact of El Niño vs La Niña on weather extremes.`)}
          className="bg-slate-50 border border-slate-200 rounded-2xl p-4 cursor-pointer hover:bg-slate-100/80 transition-all flex flex-col justify-between gap-3 shadow-xs"
        >
          <div className="flex items-center gap-2 text-slate-800 font-bold text-xs">
            <Droplets className="w-4 h-4 text-blue-500" />
            <span>ENSO Cycle (El Niño / La Niña)</span>
          </div>
          <p className="text-[11px] text-slate-600 leading-relaxed">
            Tropical Pacific sea surface temperature oscillations governing global storm tracks and monsoons.
          </p>
          <div className="flex items-center gap-1 text-[10px] font-bold text-slate-900">
            <Sparkles className="w-3 h-3 text-amber-500" />
            <span>Explore Teleconnections →</span>
          </div>
        </div>

        <div
          onClick={() => onAskAiClimate(`What are the projected sea level rise and precipitation shifts for coastal and river basin cities?`)}
          className="bg-slate-50 border border-slate-200 rounded-2xl p-4 cursor-pointer hover:bg-slate-100/80 transition-all flex flex-col justify-between gap-3 shadow-xs"
        >
          <div className="flex items-center gap-2 text-slate-800 font-bold text-xs">
            <CloudLightning className="w-4 h-4 text-purple-600" />
            <span>Precipitation & Flash Droughts</span>
          </div>
          <p className="text-[11px] text-slate-600 leading-relaxed">
            Higher atmospheric moisture capacity (Clausius-Clapeyron ~7% per °C) intensifying storm downpours.
          </p>
          <div className="flex items-center gap-1 text-[10px] font-bold text-slate-900">
            <Sparkles className="w-3 h-3 text-amber-500" />
            <span>Explain Physics →</span>
          </div>
        </div>
      </div>
    </div>
  );
}
