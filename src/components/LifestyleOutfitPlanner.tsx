/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  Shirt,
  Umbrella,
  Sun,
  Activity,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Footprints,
  Layers,
  Heart
} from 'lucide-react';
import { ClothingAdvice, LifestyleScore, LocationInfo, CurrentWeather } from '../types';

interface LifestyleOutfitPlannerProps {
  clothing: ClothingAdvice;
  lifestyle: LifestyleScore[];
  location: LocationInfo;
  current: CurrentWeather;
  tempUnit: 'C' | 'F';
  onAskAiOutfit: () => void;
}

export function LifestyleOutfitPlanner({
  clothing,
  lifestyle,
  location,
  current,
  tempUnit,
  onAskAiOutfit,
}: LifestyleOutfitPlannerProps) {
  const displayTemp = tempUnit === 'C' ? `${current.tempC}°C` : `${current.tempF}°F`;
  const displayFeelsLike = tempUnit === 'C' ? `${current.feelsLikeC}°C` : `${current.feelsLikeF}°F`;

  const getScoreColor = (rating: string) => {
    switch (rating) {
      case 'Excellent':
        return 'text-emerald-700 bg-emerald-50 border-emerald-200';
      case 'Good':
        return 'text-blue-700 bg-blue-50 border-blue-200';
      case 'Fair':
        return 'text-amber-700 bg-amber-50 border-amber-200';
      default:
        return 'text-rose-700 bg-rose-50 border-rose-200';
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-slate-900 text-white shadow-xs">
            <Shirt className="w-5 h-5 text-amber-300" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900">
              Outfits & Lifestyle AI Recommendation Engine
            </h3>
            <p className="text-xs text-slate-500 font-medium">
              Real-time clothing layers, outdoor activity feasibility & sun protection advice
            </p>
          </div>
        </div>

        <button
          onClick={onAskAiOutfit}
          className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-300" />
          <span>Ask AI Custom Outfit</span>
        </button>
      </div>

      {/* Main Grid: Outfit Recommendation on Left (5 cols), Activity Feasibility on Right (7 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: What to Wear Card */}
        <div className="lg:col-span-5 bg-slate-50 border border-slate-200 rounded-2xl p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between border-b border-slate-200/70 pb-3">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">
                Current Thermal Feel
              </span>
              <div className="text-base font-bold text-slate-900 font-mono">
                {displayTemp} (Feels like {displayFeelsLike})
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-xl bg-white text-xs font-bold text-slate-800 border border-slate-200 shadow-xs">
                {clothing.jacketType}
              </span>
            </div>
          </div>

          <p className="text-xs text-slate-700 leading-relaxed font-medium">
            {clothing.summary}
          </p>

          {/* Recommended Items Grid */}
          <div className="space-y-2.5 pt-2">
            <span className="text-[11px] font-bold text-slate-900 block">Recommended Wardrobe Elements:</span>
            {clothing.recommendedItems.map((item, idx) => (
              <div
                key={idx}
                className="bg-white border border-slate-200/80 rounded-xl p-3 flex items-start gap-2.5 shadow-xs"
              >
                <div className="p-1.5 rounded-lg bg-slate-100 text-slate-700 shrink-0 mt-0.5">
                  <Shirt className="w-3.5 h-3.5" />
                </div>
                <div>
                  <span className="font-bold text-slate-900 text-xs block">{item.name}</span>
                  <span className="text-[11px] text-slate-500">{item.reason}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Umbrella & UV Protection Badges */}
          <div className="mt-auto pt-3 border-t border-slate-200 grid grid-cols-2 gap-2 text-xs">
            <div className="flex items-center gap-2 p-2 bg-white rounded-xl border border-slate-200">
              <Umbrella className={`w-4 h-4 ${clothing.umbrellaNeeded ? 'text-blue-600' : 'text-slate-400'}`} />
              <div>
                <span className="text-[10px] text-slate-400 font-semibold block">Umbrella</span>
                <span className="font-bold text-slate-800">
                  {clothing.umbrellaNeeded ? 'Recommended' : 'Not Required'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 p-2 bg-white rounded-xl border border-slate-200">
              <Sun className="w-4 h-4 text-amber-500" />
              <div>
                <span className="text-[10px] text-slate-400 font-semibold block">Sunscreen</span>
                <span className="font-bold text-slate-800">SPF 30+ Midday</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Lifestyle & Activity Feasibility Matrix */}
        <div className="lg:col-span-7 flex flex-col gap-3">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <span className="text-xs font-bold text-slate-900">Outdoor Activity Feasibility Ratings</span>
            <span className="text-[10px] text-slate-500">Ranked by meteorological suitability</span>
          </div>

          <div className="space-y-3">
            {lifestyle.map((act, index) => {
              const badgeClass = getScoreColor(act.rating);

              return (
                <div
                  key={index}
                  className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 flex flex-col gap-2 hover:bg-slate-100/70 transition-all"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Activity className="w-4 h-4 text-slate-700" />
                      <span className="font-bold text-xs text-slate-900">{act.activity}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold font-mono text-slate-800">{act.score}/100</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${badgeClass}`}>
                        {act.rating}
                      </span>
                    </div>
                  </div>

                  <p className="text-[11px] text-slate-600 leading-snug">
                    {act.reason}
                  </p>

                  {act.optimalTimeWindow && (
                    <div className="text-[10px] font-mono text-slate-500 flex items-center gap-1.5 pt-1 border-t border-slate-200/60">
                      <span className="font-bold text-slate-700">Optimal Window:</span>
                      <span>{act.optimalTimeWindow}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
