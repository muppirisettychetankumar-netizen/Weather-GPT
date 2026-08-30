/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { FullWeatherReport, LocationInfo, ClimateTrendPoint } from '../types';

export const PRESET_CITIES: LocationInfo[] = [
  {
    name: 'San Francisco',
    region: 'California',
    country: 'United States',
    latitude: 37.7749,
    longitude: -122.4194,
    timezone: 'America/Los_Angeles',
    elevationM: 16,
  },
  {
    name: 'Tokyo',
    region: 'Kanto',
    country: 'Japan',
    latitude: 35.6762,
    longitude: 139.6503,
    timezone: 'Asia/Tokyo',
    elevationM: 40,
  },
  {
    name: 'London',
    region: 'Greater London',
    country: 'United Kingdom',
    latitude: 51.5074,
    longitude: -0.1278,
    timezone: 'Europe/London',
    elevationM: 25,
  },
  {
    name: 'New York',
    region: 'New York',
    country: 'United States',
    latitude: 40.7128,
    longitude: -74.0060,
    timezone: 'America/New_York',
    elevationM: 10,
  },
  {
    name: 'Paris',
    region: 'Île-de-France',
    country: 'France',
    latitude: 48.8566,
    longitude: 2.3522,
    timezone: 'Europe/Paris',
    elevationM: 35,
  },
  {
    name: 'Sydney',
    region: 'New South Wales',
    country: 'Australia',
    latitude: -33.8688,
    longitude: 151.2093,
    timezone: 'Australia/Sydney',
    elevationM: 19,
  },
  {
    name: 'Dubai',
    region: 'Dubai Emirate',
    country: 'United Arab Emirates',
    latitude: 25.2048,
    longitude: 55.2708,
    timezone: 'Asia/Dubai',
    elevationM: 5,
  },
  {
    name: 'Singapore',
    region: 'Central',
    country: 'Singapore',
    latitude: 1.3521,
    longitude: 103.8198,
    timezone: 'Asia/Singapore',
    elevationM: 15,
  },
  {
    name: 'Reykjavik',
    region: 'Capital Region',
    country: 'Iceland',
    latitude: 64.1466,
    longitude: -21.9426,
    timezone: 'Atlantic/Reykjavik',
    elevationM: 18,
  },
  {
    name: 'Honolulu',
    region: 'Hawaii',
    country: 'United States',
    latitude: 21.3069,
    longitude: -157.8583,
    timezone: 'Pacific/Honolulu',
    elevationM: 6,
  },
];

export function generateDefaultReport(loc: LocationInfo): FullWeatherReport {
  const isTropical = Math.abs(loc.latitude) < 23.5;
  const isCold = Math.abs(loc.latitude) > 55;
  
  const baseTemp = isCold ? 8 : isTropical ? 29 : 19;
  const currentTempC = baseTemp;
  const currentTempF = Math.round((currentTempC * 9) / 5 + 32);

  const hourly = Array.from({ length: 24 }).map((_, i) => {
    const hour = (new Date().getHours() + i) % 24;
    const isDay = hour >= 6 && hour <= 19;
    const tempVar = Math.sin((hour - 4) * (Math.PI / 12)) * 4;
    const hTempC = Math.round(baseTemp + tempVar);
    const hTempF = Math.round((hTempC * 9) / 5 + 32);
    const rainProb = Math.min(80, Math.max(5, Math.round(20 + Math.sin(i * 0.8) * 25)));

    return {
      time: `${hour % 12 === 0 ? 12 : hour % 12} ${hour >= 12 ? 'PM' : 'AM'}`,
      hour,
      tempC: hTempC,
      tempF: hTempF,
      feelsLikeC: hTempC - 1,
      feelsLikeF: hTempF - 2,
      conditionCode: (rainProb > 40 ? 'rain' : isDay ? 'partly_cloudy_day' : 'partly_cloudy_night') as any,
      conditionText: rainProb > 40 ? 'Passing Showers' : 'Partly Cloudy',
      precipitationChancePct: rainProb,
      precipitationMm: rainProb > 40 ? 1.4 : 0.0,
      windSpeedKmh: 14 + (i % 5),
      windSpeedMph: Math.round((14 + (i % 5)) * 0.62),
      windDirectionDeg: (210 + i * 5) % 360,
      humidityPct: 62 + (i % 12),
      uvIndex: isDay ? Math.max(0, Math.round(7 * Math.sin((hour - 6) * (Math.PI / 13)))) : 0,
    };
  });

  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const todayIdx = new Date().getDay();

  const daily = Array.from({ length: 7 }).map((_, i) => {
    const dayName = i === 0 ? 'Today' : daysOfWeek[(todayIdx + i) % 7];
    const dMaxC = Math.round(baseTemp + 3 + (i % 3) - (i % 2));
    const dMinC = Math.round(baseTemp - 4 + (i % 2));
    const dMaxF = Math.round((dMaxC * 9) / 5 + 32);
    const dMinF = Math.round((dMinC * 9) / 5 + 32);
    const pChance = (i * 17) % 65;

    return {
      date: new Date(Date.now() + i * 86400000).toISOString().split('T')[0],
      dayName,
      conditionCode: (pChance > 45 ? 'rain' : 'partly_cloudy_day') as any,
      conditionText: pChance > 45 ? 'Scattered Rain' : 'Mostly Sunny',
      maxTempC: dMaxC,
      maxTempF: dMaxF,
      minTempC: dMinC,
      minTempF: dMinF,
      precipitationChancePct: pChance,
      precipitationMm: pChance > 45 ? 4.2 : 0.0,
      uvIndexMax: isTropical ? 9 : 6,
      windMaxKmh: 22,
      windMaxMph: 14,
      sunriseTime: '06:24 AM',
      sunsetTime: '07:48 PM',
      aiSynopsis: `Moderate ridge influences temperature patterns. Stable atmospheric boundary layer with light afternoon breezes.`,
    };
  });

  return {
    location: loc,
    current: {
      tempC: currentTempC,
      tempF: currentTempF,
      feelsLikeC: currentTempC - 1,
      feelsLikeF: currentTempF - 1,
      humidityPct: 58,
      dewPointC: 11,
      dewPointF: 52,
      windSpeedKmh: 16,
      windSpeedMph: 10,
      windDirectionDeg: 240,
      windDirectionCompass: 'WSW',
      windGustKmh: 26,
      windGustMph: 16,
      pressureHpa: 1016,
      pressureInHg: 30.01,
      uvIndex: 5,
      uvLevel: 'Moderate',
      visibilityKm: 16,
      visibilityMiles: 10,
      cloudCoverPct: 35,
      conditionCode: 'partly_cloudy_day',
      conditionText: 'Partly Cloudy & Pleasant',
      isDay: true,
      precipitationChancePct: 15,
      precipitationMm: 0,
      sunriseTime: '06:24 AM',
      sunsetTime: '07:48 PM',
      solarElevationDeg: 42,
    },
    hourly,
    daily,
    airQuality: {
      aqi: 38,
      category: 'Good',
      pm25: 8.4,
      pm10: 16.2,
      o3: 42.1,
      no2: 12.0,
      so2: 3.2,
      co: 0.3,
      pollenLevel: 'Low',
      healthAdvice: 'Air quality is ideal for all outdoor activities and physical exercise.',
    },
    alerts: [
      {
        id: 'alt-1',
        severity: 'MODERATE',
        event: 'Coastal Small Craft Advisory',
        headline: `Wind gusts up to 25 kt expected across coastal waters of ${loc.name}`,
        description: 'Brisk onshore winds will generate steep chop. Inexperienced mariners should exercise caution.',
        instruction: 'Secure light dock lines and verify VHF marine weather alerts before departure.',
        areaDesc: `${loc.name} Coastal Waters & Outer Bay`,
        effective: 'Today 12:00 PM',
        expires: 'Tonight 10:00 PM',
        senderName: 'National Weather Meteorological Bureau',
        urgency: 'Expected',
      }
    ],
    clothing: {
      summary: `Comfortable mild weather in ${loc.name}. A breathable short-sleeve or light cotton shirt paired with a light windbreaker or cardigan for evening breezes is optimal.`,
      umbrellaNeeded: false,
      jacketType: 'Light Layer',
      recommendedItems: [
        { icon: 'Shirt', name: 'Cotton T-Shirt / Polo', reason: 'Comfortable in 19°C afternoon warmth' },
        { icon: 'Layers', name: 'Light Cardigan / Zip Hoodie', reason: 'For cooler evening temperature drops' },
        { icon: 'Sun', name: 'Sunglasses & SPF 30+', reason: 'UV index of 5 during peak daylight hours' },
        { icon: 'Footprints', name: 'Comfortable Sneakers', reason: 'Dry pavement and comfortable ambient walkability' },
      ],
      uvProtection: 'Moderate UV (SPF 30+ recommended for midday sun)',
      footwear: 'Breathable walking shoes or casual sneakers',
    },
    lifestyle: [
      {
        activity: 'Outdoor Running & Jogging',
        category: 'sports',
        score: 92,
        rating: 'Excellent',
        reason: 'Optimal 18°C temperature with crisp 58% relative humidity.',
        optimalTimeWindow: '7:00 AM – 10:30 AM & 5:30 PM – 7:30 PM',
      },
      {
        activity: 'Road Cycling',
        category: 'sports',
        score: 88,
        rating: 'Excellent',
        reason: 'Dry asphalt, low crosswind component, and clear visibility.',
        optimalTimeWindow: '8:00 AM – 11:00 AM',
      },
      {
        activity: 'Dining & Patio Coffee',
        category: 'outdoor',
        score: 95,
        rating: 'Excellent',
        reason: 'Pleasant gentle breeze with partial cloud shading.',
        optimalTimeWindow: '12:00 PM – 4:00 PM',
      },
      {
        activity: 'Stargazing & Astronomy',
        category: 'outdoor',
        score: 74,
        rating: 'Good',
        reason: 'Low cloud cover clearing after 9:30 PM with minimal atmospheric scintillation.',
        optimalTimeWindow: '10:00 PM – 2:00 AM',
      },
      {
        activity: 'Lawn & Garden Watering',
        category: 'home',
        score: 65,
        rating: 'Fair',
        reason: 'Low evaporation rate; best to water early morning to preserve soil moisture.',
        optimalTimeWindow: '6:30 AM – 8:00 AM',
      },
    ],
    synopticAiSummary: `Synoptic pattern over ${loc.name} is governed by a stable mid-tropospheric high pressure cell. Mild advection from the maritime boundary layer maintains comfortable temperatures with low convective precipitation risk over the next 48 hours.`,
  };
}

export const GLOBAL_CLIMATE_TRENDS: ClimateTrendPoint[] = [
  { year: 1980, tempAnomalyC: 0.12, precipitationAnomalyPct: -1.2, co2Ppm: 338, extremeHeatDays: 14 },
  { year: 1985, tempAnomalyC: 0.18, precipitationAnomalyPct: -0.8, co2Ppm: 346, extremeHeatDays: 16 },
  { year: 1990, tempAnomalyC: 0.35, precipitationAnomalyPct: +0.4, co2Ppm: 354, extremeHeatDays: 19 },
  { year: 1995, tempAnomalyC: 0.42, precipitationAnomalyPct: +1.1, co2Ppm: 360, extremeHeatDays: 22 },
  { year: 2000, tempAnomalyC: 0.51, precipitationAnomalyPct: +1.8, co2Ppm: 369, extremeHeatDays: 25 },
  { year: 2005, tempAnomalyC: 0.65, precipitationAnomalyPct: +2.5, co2Ppm: 379, extremeHeatDays: 29 },
  { year: 2010, tempAnomalyC: 0.72, precipitationAnomalyPct: +3.1, co2Ppm: 389, extremeHeatDays: 34 },
  { year: 2015, tempAnomalyC: 0.90, precipitationAnomalyPct: +4.2, co2Ppm: 400, extremeHeatDays: 41 },
  { year: 2020, tempAnomalyC: 1.02, precipitationAnomalyPct: +5.0, co2Ppm: 414, extremeHeatDays: 48 },
  { year: 2024, tempAnomalyC: 1.28, precipitationAnomalyPct: +6.4, co2Ppm: 422, extremeHeatDays: 56 },
  { year: 2026, tempAnomalyC: 1.34, precipitationAnomalyPct: +7.1, co2Ppm: 426, extremeHeatDays: 61 },
];
