/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  CloudSun,
  Search,
  MapPin,
  Bot,
  Radar,
  AlertTriangle,
  TrendingUp,
  Shirt,
  Sparkles,
  RefreshCw,
  Compass,
  Volume2
} from 'lucide-react';
import { LocationInfo, WeatherAlert } from '../types';

export type ActiveTab = 'dashboard' | 'chat' | 'radar' | 'alerts' | 'climate' | 'lifestyle';

interface NavbarProps {
  currentLocation: LocationInfo;
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  onOpenSearch: () => void;
  onUseGeolocation: () => void;
  tempUnit: 'C' | 'F';
  onToggleTempUnit: () => void;
  alerts: WeatherAlert[];
  isLoading: boolean;
  onRefreshWeather: () => void;
}

export function Navbar({
  currentLocation,
  activeTab,
  onSelectTab,
  onOpenSearch,
  onUseGeolocation,
  tempUnit,
  onToggleTempUnit,
  alerts,
  isLoading,
  onRefreshWeather,
}: NavbarProps) {
  const severeAlertsCount = alerts.filter((a) => a.severity === 'EXTREME' || a.severity === 'SEVERE').length;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-3">
          {/* Logo & Brand */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="w-10 h-10 rounded-2xl bg-slate-900 text-white flex items-center justify-center shadow-xs">
              <CloudSun className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-extrabold text-slate-900 tracking-tight">
                  WeatherGPT
                </h1>
                <span className="px-2 py-0.5 rounded-full bg-slate-100 text-[10px] font-bold font-mono text-slate-700 border border-slate-200">
                  AI v3.7
                </span>
              </div>
              <p className="text-[11px] text-slate-500 hidden sm:block">
                Conversational AI & Meteorological Intelligence
              </p>
            </div>
          </div>

          {/* Center: Location Pill & Quick Search */}
          <div className="flex items-center gap-2 max-w-md w-full justify-center">
            <button
              onClick={onOpenSearch}
              className="flex items-center gap-2 px-3.5 py-1.5 rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-semibold transition-all shadow-xs group cursor-pointer max-w-[240px] sm:max-w-xs truncate"
            >
              <MapPin className="w-3.5 h-3.5 text-slate-900 shrink-0 group-hover:scale-110 transition-transform" />
              <span className="truncate">{currentLocation.name}, {currentLocation.country}</span>
              <Search className="w-3 h-3 text-slate-400 ml-auto shrink-0" />
            </button>

            <button
              onClick={onUseGeolocation}
              title="Detect My Location via GPS"
              className="p-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 hover:text-slate-900 transition-all cursor-pointer shadow-xs shrink-0"
            >
              <Compass className="w-4 h-4" />
            </button>

            <button
              onClick={onRefreshWeather}
              disabled={isLoading}
              title="Refresh Forecast Data"
              className="p-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 hover:text-slate-900 transition-all cursor-pointer shadow-xs shrink-0 disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-slate-900' : ''}`} />
            </button>
          </div>

          {/* Right Controls: Unit Toggle & Chat Shortcut */}
          <div className="flex items-center gap-2 shrink-0">
            {/* °C / °F Switcher */}
            <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
              <button
                onClick={() => tempUnit !== 'C' && onToggleTempUnit()}
                className={`px-2 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  tempUnit === 'C' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                °C
              </button>
              <button
                onClick={() => tempUnit !== 'F' && onToggleTempUnit()}
                className={`px-2 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  tempUnit === 'F' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                °F
              </button>
            </div>

            {/* AI Assistant Quick Tab Action */}
            <button
              onClick={() => onSelectTab('chat')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-xs cursor-pointer ${
                activeTab === 'chat'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-900 hover:bg-slate-800 text-white'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span className="hidden sm:inline">Ask AI</span>
            </button>
          </div>
        </div>

        {/* Bottom Tabs Navigation */}
        <div className="flex items-center gap-1.5 overflow-x-auto py-2 border-t border-slate-100 scrollbar-none">
          <button
            onClick={() => onSelectTab('dashboard')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'dashboard'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <CloudSun className="w-3.5 h-3.5" />
            <span>Forecast Suite</span>
          </button>

          <button
            onClick={() => onSelectTab('chat')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'chat'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Bot className="w-3.5 h-3.5" />
            <span>WeatherGPT Chat</span>
          </button>

          <button
            onClick={() => onSelectTab('radar')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'radar'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Radar className="w-3.5 h-3.5" />
            <span>Live Radar & Layers</span>
          </button>

          <button
            onClick={() => onSelectTab('alerts')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'alerts'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
            <span>Severe Alerts</span>
            {severeAlertsCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-rose-500 text-white text-[10px] font-bold">
                {severeAlertsCount}
              </span>
            )}
          </button>

          <button
            onClick={() => onSelectTab('climate')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'climate'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Climate Reanalysis</span>
          </button>

          <button
            onClick={() => onSelectTab('lifestyle')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'lifestyle'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Shirt className="w-3.5 h-3.5" />
            <span>Outfits & Lifestyle</span>
          </button>
        </div>
      </div>
    </header>
  );
}
