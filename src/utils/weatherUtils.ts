/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { WeatherConditionCode } from '../types';

export function wmoCodeToCondition(code: number, isDay: boolean = true): { code: WeatherConditionCode; text: string } {
  // WMO Weather interpretation codes (WW)
  switch (code) {
    case 0:
      return {
        code: isDay ? 'clear_day' : 'clear_night',
        text: isDay ? 'Clear Sky' : 'Clear Night',
      };
    case 1:
    case 2:
      return {
        code: isDay ? 'partly_cloudy_day' : 'partly_cloudy_night',
        text: 'Partly Cloudy',
      };
    case 3:
      return {
        code: 'overcast',
        text: 'Overcast',
      };
    case 45:
    case 48:
      return {
        code: 'fog',
        text: 'Foggy / Depositing Rime',
      };
    case 51:
    case 53:
    case 55:
      return {
        code: 'drizzle',
        text: 'Light Drizzle',
      };
    case 56:
    case 57:
      return {
        code: 'freezing_rain',
        text: 'Freezing Drizzle',
      };
    case 61:
      return {
        code: 'rain',
        text: 'Slight Rain',
      };
    case 63:
      return {
        code: 'rain',
        text: 'Moderate Rain',
      };
    case 65:
      return {
        code: 'heavy_rain',
        text: 'Heavy Rain',
      };
    case 66:
    case 67:
      return {
        code: 'freezing_rain',
        text: 'Freezing Rain',
      };
    case 71:
      return {
        code: 'snow',
        text: 'Slight Snow Fall',
      };
    case 73:
      return {
        code: 'snow',
        text: 'Moderate Snow',
      };
    case 75:
      return {
        code: 'heavy_snow',
        text: 'Heavy Snow Fall',
      };
    case 77:
      return {
        code: 'snow',
        text: 'Snow Grains',
      };
    case 80:
    case 81:
      return {
        code: 'rain',
        text: 'Rain Showers',
      };
    case 82:
      return {
        code: 'heavy_rain',
        text: 'Violent Rain Showers',
      };
    case 85:
    case 86:
      return {
        code: 'snow',
        text: 'Snow Showers',
      };
    case 95:
      return {
        code: 'thunderstorm',
        text: 'Thunderstorm',
      };
    case 96:
    case 99:
      return {
        code: 'thunderstorm_heavy',
        text: 'Severe Thunderstorm with Hail',
      };
    default:
      return {
        code: isDay ? 'partly_cloudy_day' : 'partly_cloudy_night',
        text: 'Partly Cloudy',
      };
  }
}

export function degToCompass(deg: number): string {
  const val = Math.floor((deg / 22.5) + 0.5);
  const arr = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"];
  return arr[(val % 16)];
}

export function cToF(c: number): number {
  return Math.round((c * 9) / 5 + 32);
}

export function fToC(f: number): number {
  return Math.round(((f - 32) * 5) / 9);
}

export function kmhToMph(kmh: number): number {
  return Math.round(kmh * 0.621371);
}

export function hpaToInHg(hpa: number): number {
  return +(hpa * 0.02953).toFixed(2);
}

export function getAqiCategory(aqi: number): {
  category: 'Good' | 'Moderate' | 'Unhealthy for Sensitive Groups' | 'Unhealthy' | 'Very Unhealthy' | 'Hazardous';
  color: string;
  bgLight: string;
  border: string;
} {
  if (aqi <= 50) {
    return { category: 'Good', color: 'text-emerald-700', bgLight: 'bg-emerald-50', border: 'border-emerald-200' };
  }
  if (aqi <= 100) {
    return { category: 'Moderate', color: 'text-amber-700', bgLight: 'bg-amber-50', border: 'border-amber-200' };
  }
  if (aqi <= 150) {
    return { category: 'Unhealthy for Sensitive Groups', color: 'text-orange-700', bgLight: 'bg-orange-50', border: 'border-orange-200' };
  }
  if (aqi <= 200) {
    return { category: 'Unhealthy', color: 'text-rose-700', bgLight: 'bg-rose-50', border: 'border-rose-200' };
  }
  if (aqi <= 300) {
    return { category: 'Very Unhealthy', color: 'text-purple-700', bgLight: 'bg-purple-50', border: 'border-purple-200' };
  }
  return { category: 'Hazardous', color: 'text-red-900', bgLight: 'bg-red-50', border: 'border-red-300' };
}

export function getUvCategory(uv: number): {
  level: 'Low' | 'Moderate' | 'High' | 'Very High' | 'Extreme';
  color: string;
  advice: string;
} {
  if (uv < 3) return { level: 'Low', color: 'text-emerald-700', advice: 'No protection required. Safe for normal outdoor exposure.' };
  if (uv < 6) return { level: 'Moderate', color: 'text-amber-700', advice: 'Wear sunglasses, apply SPF 30+ sunscreen, seek shade during midday.' };
  if (uv < 8) return { level: 'High', color: 'text-orange-700', advice: 'Protection required. Wear wide-brim hat, sunglasses, and reapply SPF 30+ every 2h.' };
  if (uv < 11) return { level: 'Very High', color: 'text-rose-700', advice: 'Extra precaution needed. Minimize sun exposure between 10am and 4pm.' };
  return { level: 'Extreme', color: 'text-purple-700', advice: 'Dangerous exposure level! Stay indoors or take all protective measures.' };
}
