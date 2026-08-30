/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Calendar, Droplets, Wind, Sun, ChevronDown, ChevronUp, Sparkles } from 'lucide-react';
import { DailyForecastItem } from '../types';
import { WeatherIcon } from './WeatherIcons';

interface DailyForecastWidgetProps {
  daily: DailyForecastItem[];
  tempUnit: 'C' | 'F';
  onAskAiDay: (dayName: string) => void;
}

export function DailyForecastWidget({ daily, tempUnit, onAskAiDay }: DailyForecastWidgetProps) {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
  const [show14Days, setShow14Days] = useState(false);

  const items = show14Days ? daily : daily.slice(0, 7);

  // Find min and max across all displayed days for the relative temperature range bar
  const allMins = items.map((d) => (tempUnit === 'C' ? d.minTempC : d.minTempF));
  const allMaxs = items.map((d) => (tempUnit === 'C' ? d.maxTempC : d.maxTempF));
  const globalMin = Math.min(...allMins);
  const globalMax = Math.max(...allMaxs);
  const tempRange = Math.max(1, globalMax - globalMin);

  return (
    <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs flex flex-col gap-4">
      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2">
          <Calendar className="w-5 h-5 text-slate-800" />
          <h3 className="text-base font-bold text-slate-900">
            {show14Days ? '14-Day Extended Synoptic Outlook' : '7-Day Synoptic Outlook'}
          </h3>
        </div>

        <button
          onClick={() => setShow14Days(!show14Days)}
          className="px-3 py-1 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-all cursor-pointer border border-slate-200"
        >
          {show14Days ? 'Show 7 Days' : 'Extend to 14 Days'}
        </button>
      </div>

      {/* Daily Rows */}
      <div className="flex flex-col divide-y divide-slate-100">
        {items.map((item, idx) => {
          const isExpanded = expandedIndex === idx;
          const minT = tempUnit === 'C' ? item.minTempC : item.minTempF;
          const maxT = tempUnit === 'C' ? item.maxTempC : item.maxTempF;

          // Compute left offset and width for the temperature bar
          const leftPct = ((minT - globalMin) / tempRange) * 100;
          const barWidthPct = Math.max(8, ((maxT - minT) / tempRange) * 100);

          return (
            <div key={item.date || idx} className="py-3 flex flex-col gap-2">
              <div
                onClick={() => setExpandedIndex(isExpanded ? null : idx)}
                className="flex items-center justify-between gap-3 cursor-pointer hover:bg-slate-50 p-2 rounded-2xl transition-all"
              >
                {/* Day name & icon */}
                <div className="flex items-center gap-3 w-36 shrink-0">
                  <div className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center shrink-0">
                    <WeatherIcon code={item.conditionCode} className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-slate-900 block font-mono">
                      {item.dayName}
                    </span>
                    <span className="text-[10px] text-slate-500 block truncate max-w-[90px]">
                      {item.conditionText}
                    </span>
                  </div>
                </div>

                {/* Rain probability */}
                <div className="flex items-center gap-1 w-16 shrink-0 text-right justify-end">
                  {item.precipitationChancePct > 15 && (
                    <div className="flex items-center gap-1 text-[11px] font-bold text-blue-600 font-mono">
                      <Droplets className="w-3 h-3" />
                      <span>{item.precipitationChancePct}%</span>
                    </div>
                  )}
                </div>

                {/* Temperature Range Bar */}
                <div className="flex-1 hidden sm:flex items-center gap-2 px-4">
                  <span className="text-xs font-mono font-bold text-slate-500 w-8 text-right">
                    {minT}°
                  </span>
                  <div className="flex-1 bg-slate-100 h-2 rounded-full relative overflow-hidden">
                    <div
                      className="absolute top-0 bottom-0 bg-gradient-to-r from-blue-400 via-amber-400 to-rose-400 rounded-full"
                      style={{
                        left: `${leftPct}%`,
                        width: `${barWidthPct}%`,
                      }}
                    />
                  </div>
                  <span className="text-xs font-mono font-bold text-slate-900 w-8">
                    {maxT}°
                  </span>
                </div>

                {/* Mobile temp fallback */}
                <div className="flex sm:hidden items-center gap-2 text-xs font-bold font-mono">
                  <span className="text-slate-400">{minT}°</span>
                  <span className="text-slate-900">{maxT}°</span>
                </div>

                {/* Expand / collapse chevron */}
                <div className="text-slate-400 shrink-0">
                  {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </div>
              </div>

              {/* Expanded Day Details & AI Synopsis */}
              {isExpanded && (
                <div className="mt-1 bg-slate-50 border border-slate-200/80 rounded-2xl p-4 text-xs flex flex-col gap-3">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div>
                      <span className="text-[10px] text-slate-500 font-semibold uppercase block">Precipitation Sum</span>
                      <span className="font-bold text-slate-800 font-mono">{item.precipitationMm} mm</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 font-semibold uppercase block">Max Wind Gusts</span>
                      <span className="font-bold text-slate-800 font-mono">
                        {tempUnit === 'C' ? `${item.windMaxKmh} km/h` : `${item.windMaxMph} mph`}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 font-semibold uppercase block">Peak UV Index</span>
                      <span className="font-bold text-slate-800 font-mono">{item.uvIndexMax} of 11</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 font-semibold uppercase block">Sunrise / Sunset</span>
                      <span className="font-bold text-slate-800 font-mono">{item.sunriseTime} - {item.sunsetTime}</span>
                    </div>
                  </div>

                  {item.aiSynopsis && (
                    <div className="p-3 bg-white border border-slate-200 rounded-xl text-slate-700 text-xs flex items-start gap-2">
                      <Sparkles className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold text-slate-900 block mb-0.5">AI Synoptic Briefing:</span>
                        <p>{item.aiSynopsis}</p>
                      </div>
                    </div>
                  )}

                  <div className="flex justify-end">
                    <button
                      onClick={() => onAskAiDay(item.dayName)}
                      className="px-3 py-1.5 rounded-xl bg-slate-900 text-white font-bold text-[11px] flex items-center gap-1.5 hover:bg-slate-800 transition-all cursor-pointer shadow-xs"
                    >
                      <Sparkles className="w-3 h-3 text-amber-300" />
                      <span>Ask AI for {item.dayName}&apos;s Agenda</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
