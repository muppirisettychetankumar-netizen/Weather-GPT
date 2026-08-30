/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  AlertTriangle,
  AlertOctagon,
  ShieldAlert,
  Bell,
  CheckCircle2,
  Info,
  Clock,
  Sparkles,
  LifeBuoy
} from 'lucide-react';
import { WeatherAlert, AlertSeverity, LocationInfo } from '../types';

interface SevereAlertsCenterProps {
  alerts: WeatherAlert[];
  location: LocationInfo;
  onAskAiEmergency: (alertEvent: string) => void;
}

export function SevereAlertsCenter({ alerts, location, onAskAiEmergency }: SevereAlertsCenterProps) {
  const [filterSeverity, setFilterSeverity] = useState<AlertSeverity | 'ALL'>('ALL');
  const [customAlerts, setCustomAlerts] = useState<WeatherAlert[]>(alerts);
  const [selectedAlert, setSelectedAlert] = useState<WeatherAlert | null>(alerts.length > 0 ? alerts[0] : null);

  const filtered = filterSeverity === 'ALL'
    ? customAlerts
    : customAlerts.filter((a) => a.severity === filterSeverity);

  const getSeverityBadge = (sev: AlertSeverity) => {
    switch (sev) {
      case 'EXTREME':
        return { bg: 'bg-red-100 text-red-900 border-red-300', icon: AlertOctagon };
      case 'SEVERE':
        return { bg: 'bg-rose-100 text-rose-900 border-rose-300', icon: AlertTriangle };
      case 'MODERATE':
        return { bg: 'bg-amber-100 text-amber-900 border-amber-300', icon: AlertTriangle };
      case 'MINOR':
        return { bg: 'bg-blue-100 text-blue-900 border-blue-300', icon: Info };
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-amber-500 text-white shadow-xs">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900">
              Severe Weather Alert & Emergency Watch Center
            </h3>
            <p className="text-xs text-slate-500 font-medium">
              National meteorological bulletins, convective warnings & civil protection protocols
            </p>
          </div>
        </div>

        {/* Severity Filter Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto bg-slate-100 p-1 rounded-2xl border border-slate-200 text-xs font-bold scrollbar-none">
          {(['ALL', 'EXTREME', 'SEVERE', 'MODERATE', 'MINOR'] as const).map((sev) => (
            <button
              key={sev}
              onClick={() => setFilterSeverity(sev)}
              className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer whitespace-nowrap ${
                filterSeverity === sev ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {sev}
            </button>
          ))}
        </div>
      </div>

      {/* Main Grid: Alerts List on Left, Detailed Bulletin & Safety Plan on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Alerts List (5 cols) */}
        <div className="lg:col-span-5 flex flex-col gap-3 max-h-[500px] overflow-y-auto pr-1 scrollbar-thin">
          {filtered.length === 0 ? (
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 text-center text-xs text-slate-500 flex flex-col items-center gap-2">
              <CheckCircle2 className="w-6 h-6 text-emerald-600" />
              <span className="font-bold text-slate-800">No Active Warnings in this Category</span>
              <p>Atmospheric stability is within nominal safety margins for {location.name}.</p>
            </div>
          ) : (
            filtered.map((alert) => {
              const { bg, icon: IconComponent } = getSeverityBadge(alert.severity);
              const isSelected = selectedAlert?.id === alert.id;

              return (
                <div
                  key={alert.id}
                  onClick={() => setSelectedAlert(alert)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col gap-2 ${
                    isSelected
                      ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                      : 'bg-slate-50 hover:bg-slate-100/80 border-slate-200 text-slate-900'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${bg}`}>
                      {alert.severity}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {alert.effective}
                    </span>
                  </div>

                  <h4 className="text-xs font-bold leading-snug">
                    {alert.event}
                  </h4>
                  <p className={`text-[11px] line-clamp-2 ${isSelected ? 'text-slate-300' : 'text-slate-500'}`}>
                    {alert.headline}
                  </p>
                </div>
              );
            })
          )}
        </div>

        {/* Right: Detailed Bulletin & AI Safety Protocols (7 cols) */}
        <div className="lg:col-span-7 bg-slate-50 border border-slate-200 rounded-2xl p-5 flex flex-col gap-4">
          {selectedAlert ? (
            <>
              <div className="border-b border-slate-200 pb-3 flex items-start justify-between gap-3">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">
                    Issuing Authority: {selectedAlert.senderName}
                  </span>
                  <h3 className="text-base font-bold text-slate-900 mt-0.5">
                    {selectedAlert.event}
                  </h3>
                  <p className="text-xs text-slate-600 font-medium mt-1">
                    📍 Area: {selectedAlert.areaDesc}
                  </p>
                </div>

                <button
                  onClick={() => onAskAiEmergency(selectedAlert.event)}
                  className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-1.5 transition-all shadow-xs cursor-pointer shrink-0"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  <span>AI Safety Checklist</span>
                </button>
              </div>

              {/* Full Description & Instructions */}
              <div className="space-y-3 text-xs leading-relaxed text-slate-700">
                <div>
                  <span className="font-bold text-slate-900 block mb-1">Detailed Meteorological Analysis:</span>
                  <p className="bg-white p-3.5 rounded-xl border border-slate-200 text-slate-700">
                    {selectedAlert.description}
                  </p>
                </div>

                <div>
                  <span className="font-bold text-slate-900 block mb-1">Recommended Emergency Action:</span>
                  <div className="bg-amber-50/80 border border-amber-200 p-3.5 rounded-xl text-amber-950 flex items-start gap-2.5">
                    <LifeBuoy className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <p className="font-medium">{selectedAlert.instruction}</p>
                  </div>
                </div>
              </div>

              {/* Validity timeline */}
              <div className="mt-auto pt-3 border-t border-slate-200 text-[11px] text-slate-500 flex justify-between font-mono">
                <span>Effective: {selectedAlert.effective}</span>
                <span>Expires: {selectedAlert.expires}</span>
              </div>
            </>
          ) : (
            <div className="h-full flex flex-col items-center justify-center p-8 text-center text-slate-400">
              <ShieldAlert className="w-10 h-10 mb-2 opacity-40" />
              <p className="text-xs font-semibold">Select an alert item from the left to view detailed meteorological directives.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
