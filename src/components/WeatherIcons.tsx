/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  Sun,
  Moon,
  CloudSun,
  CloudMoon,
  Cloud,
  CloudFog,
  CloudDrizzle,
  CloudRain,
  CloudLightning,
  CloudSnow,
  CloudHail,
  Wind,
} from 'lucide-react';
import { WeatherConditionCode } from '../types';

interface WeatherIconProps {
  code: WeatherConditionCode;
  className?: string;
}

export function WeatherIcon({ code, className = 'w-6 h-6' }: WeatherIconProps) {
  switch (code) {
    case 'clear_day':
      return <Sun className={`${className} text-amber-500`} />;
    case 'clear_night':
      return <Moon className={`${className} text-indigo-400`} />;
    case 'partly_cloudy_day':
      return <CloudSun className={`${className} text-amber-500`} />;
    case 'partly_cloudy_night':
      return <CloudMoon className={`${className} text-slate-400`} />;
    case 'cloudy':
    case 'overcast':
      return <Cloud className={`${className} text-slate-500`} />;
    case 'fog':
      return <CloudFog className={`${className} text-slate-400`} />;
    case 'drizzle':
      return <CloudDrizzle className={`${className} text-sky-500`} />;
    case 'rain':
    case 'heavy_rain':
    case 'freezing_rain':
      return <CloudRain className={`${className} text-blue-600`} />;
    case 'snow':
    case 'heavy_snow':
      return <CloudSnow className={`${className} text-sky-300`} />;
    case 'thunderstorm':
    case 'thunderstorm_heavy':
      return <CloudLightning className={`${className} text-purple-600`} />;
    case 'windy':
      return <Wind className={`${className} text-teal-600`} />;
    case 'hail':
      return <CloudHail className={`${className} text-cyan-600`} />;
    default:
      return <Sun className={`${className} text-amber-500`} />;
  }
}
