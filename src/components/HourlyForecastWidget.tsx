/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Clock, Droplets, Wind, ChevronLeft, ChevronRight } from 'lucide-react';
import { HourlyForecastItem } from '../types';
import { WeatherIcon } from './WeatherIcons';

interface HourlyForecastWidgetProps {
  hourly: HourlyForecastItem[];
  tempUnit: 'C' | 'F';
}

export function HourlyForecastWidget({ hourly, tempUnit }: HourlyForecastWidgetProps) {
  const [metricMode, setMetricMode] = useState<'temp' | 'rain' | 'wind'>('temp');

  const items = hourly.slice(0, 24);

  return (
    <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2">
          <Clock className="w-5 h-5 text-slate-800" />
          <h3 className="text-base font-bold text-slate-900">24-Hour Forecast Timeline</h3>
        </div>

        {/* View metric toggle */}
        <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs font-bold">
          <button
            onClick={() => setMetricMode('temp')}
            className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
              metricMode === 'temp' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Temperature
          </button>
          <button
            onClick={() => setMetricMode('rain')}
            className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
              metricMode === 'rain' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Rain Chance
          </button>
          <button
            onClick={() => setMetricMode('wind')}
            className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
              metricMode === 'wind' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Wind & Gusts
          </button>
        </div>
      </div>

      {/* Horizontal Scrollable Timeline Strip */}
      <div className="overflow-x-auto pb-2 scrollbar-thin">
        <div className="flex gap-3 min-w-[700px] sm:min-w-full">
          {items.map((item, index) => {
            const displayTemp = tempUnit === 'C' ? item.tempC : item.tempF;
            const displayWind = tempUnit === 'C' ? `${item.windSpeedKmh}` : `${item.windSpeedMph}`;

            return (
              <div
                key={index}
                className="flex-1 min-w-[70px] bg-slate-50 border border-slate-200/70 rounded-2xl p-3 flex flex-col items-center justify-between gap-2.5 hover:bg-slate-100/70 transition-all text-center"
              >
                {/* Time Label */}
                <span className="text-[11px] font-bold text-slate-600 font-mono">
                  {item.time}
                </span>

                {/* Weather Icon */}
                <div className="my-1">
                  <WeatherIcon code={item.conditionCode} className="w-5 h-5" />
                </div>

                {/* Main Selected Metric Value */}
                {metricMode === 'temp' && (
                  <div>
                    <span className="text-sm font-black text-slate-900 font-mono">
                      {displayTemp}°
                    </span>
                    <div className="text-[10px] text-slate-400 font-medium">
                      {item.humidityPct}%
                    </div>
                  </div>
                )}

                {metricMode === 'rain' && (
                  <div className="w-full flex flex-col items-center">
                    <span className="text-xs font-bold text-blue-600 font-mono">
                      {item.precipitationChancePct}%
                    </span>
                    <div className="w-full bg-slate-200 h-1.5 rounded-full mt-1 overflow-hidden">
                      <div
                        className="bg-blue-500 h-full rounded-full"
                        style={{ width: `${item.precipitationChancePct}%` }}
                      />
                    </div>
                  </div>
                )}

                {metricMode === 'wind' && (
                  <div>
                    <span className="text-xs font-bold text-slate-800 font-mono">
                      {displayWind}
                    </span>
                    <span className="text-[9px] text-slate-400 block font-semibold">
                      {tempUnit === 'C' ? 'km/h' : 'mph'}
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
