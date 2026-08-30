/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type WeatherConditionCode =
  | 'clear_day'
  | 'clear_night'
  | 'partly_cloudy_day'
  | 'partly_cloudy_night'
  | 'cloudy'
  | 'overcast'
  | 'fog'
  | 'drizzle'
  | 'rain'
  | 'heavy_rain'
  | 'freezing_rain'
  | 'snow'
  | 'heavy_snow'
  | 'thunderstorm'
  | 'thunderstorm_heavy'
  | 'windy'
  | 'hail';

export type AlertSeverity = 'EXTREME' | 'SEVERE' | 'MODERATE' | 'MINOR';

export interface WeatherAlert {
  id: string;
  severity: AlertSeverity;
  event: string;
  headline: string;
  description: string;
  instruction: string;
  areaDesc: string;
  effective: string;
  expires: string;
  senderName: string;
  urgency?: 'Immediate' | 'Expected' | 'Future';
}

export interface AirQualityData {
  aqi: number; // 0 - 500 US AQI
  category: 'Good' | 'Moderate' | 'Unhealthy for Sensitive Groups' | 'Unhealthy' | 'Very Unhealthy' | 'Hazardous';
  pm25: number; // µg/m³
  pm10: number; // µg/m³
  o3: number; // Ozone µg/m³
  no2: number; // Nitrogen Dioxide µg/m³
  so2: number; // Sulfur Dioxide µg/m³
  co: number; // Carbon Monoxide µg/m³
  pollenLevel: 'Low' | 'Moderate' | 'High' | 'Very High';
  healthAdvice: string;
}

export interface CurrentWeather {
  tempC: number;
  tempF: number;
  feelsLikeC: number;
  feelsLikeF: number;
  humidityPct: number;
  dewPointC: number;
  dewPointF: number;
  windSpeedKmh: number;
  windSpeedMph: number;
  windDirectionDeg: number;
  windDirectionCompass: string;
  windGustKmh: number;
  windGustMph: number;
  pressureHpa: number;
  pressureInHg: number;
  uvIndex: number;
  uvLevel: 'Low' | 'Moderate' | 'High' | 'Very High' | 'Extreme';
  visibilityKm: number;
  visibilityMiles: number;
  cloudCoverPct: number;
  conditionCode: WeatherConditionCode;
  conditionText: string;
  isDay: boolean;
  precipitationChancePct: number;
  precipitationMm: number;
  sunriseTime: string;
  sunsetTime: string;
  solarElevationDeg?: number;
}

export interface HourlyForecastItem {
  time: string; // ISO or formatted '2 PM'
  hour: number;
  tempC: number;
  tempF: number;
  feelsLikeC: number;
  feelsLikeF: number;
  conditionCode: WeatherConditionCode;
  conditionText: string;
  precipitationChancePct: number;
  precipitationMm: number;
  windSpeedKmh: number;
  windSpeedMph: number;
  windDirectionDeg: number;
  humidityPct: number;
  uvIndex: number;
}

export interface DailyForecastItem {
  date: string;
  dayName: string;
  conditionCode: WeatherConditionCode;
  conditionText: string;
  maxTempC: number;
  maxTempF: number;
  minTempC: number;
  minTempF: number;
  precipitationChancePct: number;
  precipitationMm: number;
  uvIndexMax: number;
  windMaxKmh: number;
  windMaxMph: number;
  sunriseTime: string;
  sunsetTime: string;
  aiSynopsis?: string;
}

export interface LocationInfo {
  name: string;
  region: string;
  country: string;
  latitude: number;
  longitude: number;
  timezone: string;
  elevationM?: number;
}

export interface ClothingAdvice {
  summary: string;
  umbrellaNeeded: boolean;
  jacketType: 'None' | 'Light Layer' | 'Windbreaker' | 'Heavy Coat' | 'Rain Parka' | 'Thermal Parka';
  recommendedItems: { icon: string; name: string; reason: string }[];
  uvProtection: string;
  footwear: string;
}

export interface LifestyleScore {
  activity: string;
  category: 'sports' | 'outdoor' | 'travel' | 'wellness' | 'home';
  score: number; // 0 - 100
  rating: 'Excellent' | 'Good' | 'Fair' | 'Poor';
  reason: string;
  optimalTimeWindow?: string;
}

export interface ClimateTrendPoint {
  year: number;
  tempAnomalyC: number; // e.g. +1.2°C relative to baseline
  precipitationAnomalyPct: number;
  co2Ppm: number;
  extremeHeatDays: number;
}

export interface FullWeatherReport {
  location: LocationInfo;
  current: CurrentWeather;
  hourly: HourlyForecastItem[];
  daily: DailyForecastItem[];
  airQuality: AirQualityData;
  alerts: WeatherAlert[];
  clothing: ClothingAdvice;
  lifestyle: LifestyleScore[];
  synopticAiSummary: string;
}

export interface ChatWeatherMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  attachedLocation?: LocationInfo;
  attachedCurrent?: CurrentWeather;
  attachedDaily?: DailyForecastItem[];
  attachedAlerts?: WeatherAlert[];
  attachedClothing?: ClothingAdvice;
  audioBase64?: string;
  isStreaming?: boolean;
}
