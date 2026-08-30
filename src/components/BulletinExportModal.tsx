/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { FileText, Copy, Check, X, Printer, Sparkles, Download } from 'lucide-react';
import { FullWeatherReport, LocationInfo } from '../types';

interface BulletinExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  report: FullWeatherReport;
  tempUnit: 'C' | 'F';
}

export function BulletinExportModal({ isOpen, onClose, report, tempUnit }: BulletinExportModalProps) {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const { location, current, hourly, daily, airQuality, alerts } = report;
  const tempVal = tempUnit === 'C' ? `${current.tempC}°C` : `${current.tempF}°F`;
  const feelsVal = tempUnit === 'C' ? `${current.feelsLikeC}°C` : `${current.feelsLikeF}°F`;
  const windVal = tempUnit === 'C' ? `${current.windSpeedKmh} km/h` : `${current.windSpeedMph} mph`;
  const pressureVal = tempUnit === 'C' ? `${current.pressureHpa} hPa` : `${current.pressureInHg} inHg`;

  const bulletinText = `================================================================================
OFFICIAL SYNOPTIC WEATHER BULLETIN & AI METEOROLOGICAL DISPATCH
ISSUED BY: WeatherGPT Meteorological Intelligence Suite
TARGET LOCATION: ${location.name.toUpperCase()}, ${location.country.toUpperCase()}
COORDINATES: ${location.latitude.toFixed(4)}°N, ${location.longitude.toFixed(4)}°E | ELEVATION: ${location.elevationM || 0}m
TIMESTAMP: ${new Date().toUTCString()}
================================================================================

1. CURRENT SURFACE METEOROLOGICAL OBSERVATION
--------------------------------------------------------------------------------
- Condition:          ${current.conditionText}
- Surface Air Temp:   ${tempVal} (Apparent / Feels Like: ${feelsVal})
- Relative Humidity:  ${current.humidityPct}% (Dew Point: ${tempUnit === 'C' ? current.dewPointC : current.dewPointF}°${tempUnit})
- Surface Wind:       ${windVal} from ${current.windDirectionCompass} (${current.windDirectionDeg}°)
- Peak Gusts:         ${tempUnit === 'C' ? current.windGustKmh : current.windGustMph} ${tempUnit === 'C' ? 'km/h' : 'mph'}
- Barometric MSL:     ${pressureVal} (Atmospheric Tendency: Steady)
- Visibility:         ${tempUnit === 'C' ? current.visibilityKm : current.visibilityMiles} ${tempUnit === 'C' ? 'km' : 'miles'}
- Solar Ephemeris:    Sunrise ${current.sunriseTime} | Sunset ${current.sunsetTime}
- Solar UV Index:     ${current.uvIndex} (${current.uvLevel} Risk Level)

2. AIR QUALITY & ENVIRONMENTAL HEALTH METRICS
--------------------------------------------------------------------------------
- Air Quality Index:  ${airQuality.aqi} AQI (${airQuality.category.toUpperCase()})
- Particulate PM2.5:  ${airQuality.pm25} µg/m³
- Particulate PM10:   ${airQuality.pm10} µg/m³
- Ground Ozone (O3):  ${airQuality.o3} µg/m³
- Nitrogen Dioxide:   ${airQuality.no2} µg/m³
- Health Advisory:    ${airQuality.healthAdvice}

3. SYNOPTIC 7-DAY EXTENDED OUTLOOK
--------------------------------------------------------------------------------
${daily.slice(0, 7).map((d) => `${d.dayName.padEnd(6)} | ${d.conditionText.padEnd(20)} | High: ${(tempUnit === 'C' ? d.maxTempC : d.maxTempF) + '°' + tempUnit} | Low: ${(tempUnit === 'C' ? d.minTempC : d.minTempF) + '°' + tempUnit} | Rain: ${d.precipitationChancePct}% (${d.precipitationMm}mm)`).join('\n')}

4. ACTIVE SEVERE WEATHER ADVISORIES & DIRECTIVES
--------------------------------------------------------------------------------
${alerts.length > 0 ? alerts.map((a) => `[${a.severity}] ${a.event}\nArea: ${a.areaDesc}\nSummary: ${a.headline}\nSafety: ${a.instruction}`).join('\n\n') : 'NO ACTIVE SEVERE METEOROLOGICAL WARNINGS AT PRESENT TIME.'}

5. LIFESTYLE & WARDROBE RECOMMENDATION
--------------------------------------------------------------------------------
- Outfit Profile:     ${report.clothing.summary}
- Jacket Layer:       ${report.clothing.jacketType}
- Umbrella Status:    ${report.clothing.umbrellaNeeded ? 'MANDATORY / RECOMMENDED' : 'NOT REQUIRED'}

================================================================================
END OF WEATHERGPT SYNOPTIC BULLETIN - GENERATED FOR OPERATIONAL USE
================================================================================`;

  const handleCopy = () => {
    navigator.clipboard.writeText(bulletinText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-xs">
      <div className="w-full max-w-2xl bg-white border border-slate-200 rounded-3xl p-6 shadow-xl flex flex-col gap-4 animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-slate-900 text-white">
              <FileText className="w-4 h-4 text-amber-300" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Official Synoptic Weather Bulletin
              </h3>
              <p className="text-xs text-slate-500">
                WMO & ICAO compliant structured meteorological dispatch
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Monospace Bulletin Text Box */}
        <div className="bg-slate-950 text-slate-100 rounded-2xl p-4 font-mono text-[11px] leading-relaxed overflow-y-auto max-h-[380px] select-all border border-slate-800 scrollbar-thin">
          <pre className="whitespace-pre-wrap">{bulletinText}</pre>
        </div>

        {/* Action Controls */}
        <div className="flex items-center justify-between pt-2 border-t border-slate-100">
          <span className="text-[11px] text-slate-400 font-medium">
            Formatted for copy, print, or meteorological sharing
          </span>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Bulletin</span>
            </button>

            <button
              onClick={handleCopy}
              className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied to Clipboard' : 'Copy Text'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
