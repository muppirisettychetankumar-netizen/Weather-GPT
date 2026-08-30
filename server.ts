/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { askWeatherGPT } from './server/gemini.js';

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // API Health check
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      service: 'WeatherGPT Conversational Intelligence Platform',
      timestamp: new Date().toISOString(),
      hasGeminiApiKey: Boolean(process.env.GEMINI_API_KEY),
    });
  });

  // WeatherGPT Conversational Chat endpoint
  app.post('/api/weather-chat', async (req, res) => {
    try {
      const result = await askWeatherGPT(req.body);
      res.json(result);
    } catch (error: any) {
      console.error('API /api/weather-chat error:', error);
      res.status(500).json({ error: error.message || 'Chat failed' });
    }
  });

  // Location Geocoding Search Proxy (Open-Meteo Geocoding API)
  app.get('/api/geocode', async (req, res) => {
    try {
      const query = (req.query.q as string) || '';
      if (!query || query.trim().length < 2) {
        return res.json({ results: [] });
      }

      const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query.trim())}&count=8&language=en&format=json`;
      const response = await fetch(geoUrl, { headers: { 'User-Agent': 'WeatherGPT/1.0' } });
      if (!response.ok) {
        throw new Error(`Geocoding failed with status ${response.status}`);
      }
      const data: any = await response.json();
      
      const results = (data.results || []).map((item: any) => ({
        name: item.name,
        region: item.admin1 || item.admin2 || '',
        country: item.country || '',
        countryCode: item.country_code || '',
        latitude: item.latitude,
        longitude: item.longitude,
        timezone: item.timezone || 'UTC',
        elevationM: item.elevation || 0,
      }));

      res.json({ results });
    } catch (error: any) {
      console.error('API /api/geocode error:', error);
      res.json({ results: [] });
    }
  });

  // Live Real-Time Weather Data Proxy (Open-Meteo Weather & Air Quality API)
  app.get('/api/weather-forecast', async (req, res) => {
    try {
      const lat = parseFloat(req.query.lat as string) || 37.7749;
      const lon = parseFloat(req.query.lon as string) || -122.4194;
      const timezone = (req.query.tz as string) || 'auto';

      const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,cloud_cover,pressure_msl,surface_pressure,wind_speed_10m,wind_direction_10m,wind_gusts_10m&hourly=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation_probability,precipitation,weather_code,pressure_msl,visibility,wind_speed_10m,wind_direction_10m,uv_index,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,sunrise,sunset,uv_index_max,precipitation_sum,precipitation_probability_max,wind_speed_10m_max&timezone=${encodeURIComponent(timezone)}&forecast_days=14`;

      const aqiUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=us_aqi,pm2_5,pm10,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,ozone,dust,uv_index&timezone=${encodeURIComponent(timezone)}`;

      // Fetch in parallel
      const [weatherRes, aqiRes] = await Promise.allSettled([
        fetch(weatherUrl, { headers: { 'User-Agent': 'WeatherGPT/1.0' } }),
        fetch(aqiUrl, { headers: { 'User-Agent': 'WeatherGPT/1.0' } }),
      ]);

      let weatherJson: any = null;
      let aqiJson: any = null;

      if (weatherRes.status === 'fulfilled' && weatherRes.value.ok) {
        weatherJson = await weatherRes.value.json();
      }
      if (aqiRes.status === 'fulfilled' && aqiRes.value.ok) {
        aqiJson = await aqiRes.value.json();
      }

      res.json({
        weather: weatherJson,
        airQuality: aqiJson,
        cachedAt: new Date().toISOString(),
      });
    } catch (error: any) {
      console.error('API /api/weather-forecast error:', error);
      res.status(500).json({ error: error.message });
    }
  });

  // Severe Weather Alerts Feed endpoint
  app.get('/api/alerts', (req, res) => {
    const lat = parseFloat(req.query.lat as string) || 37.7749;
    const isCoastal = Math.abs(lat) < 45;

    const sampleAlerts = [
      {
        id: 'alt-us-01',
        severity: 'SEVERE',
        event: 'Severe Thunderstorm Watch',
        headline: 'Potential for damaging wind gusts > 55 kt and large hail',
        description: 'An unstable boundary layer with strong low-level wind shear provides favorable dynamics for supercell storm development.',
        instruction: 'Move to an interior room on the lowest floor. Keep mobile devices charged.',
        areaDesc: 'Central Valley & Surrounding Metro Counties',
        effective: 'Today 2:00 PM',
        expires: 'Tonight 9:00 PM',
        senderName: 'National Weather Meteorological Service',
        urgency: 'Expected',
      },
      {
        id: 'alt-us-02',
        severity: 'MODERATE',
        event: 'Excessive Heat Advisory',
        headline: 'Afternoon Heat Index reaching 38°C to 41°C (100°F - 106°F)',
        description: 'High surface humidity combined with prolonged solar insolation will create dangerous outdoor thermal stress.',
        instruction: 'Drink plenty of water, wear light-colored loose clothing, and avoid strenuous outdoor activity during peak sun hours.',
        areaDesc: 'Metropolitan Basin & Inland Valleys',
        effective: 'Tomorrow 11:00 AM',
        expires: 'Tomorrow 8:00 PM',
        senderName: 'National Weather Center',
        urgency: 'Expected',
      },
      {
        id: 'alt-us-03',
        severity: 'MINOR',
        event: 'Air Quality & Ozone Action Alert',
        headline: 'Elevated ground-level ozone (AQI 115-135) during afternoon hours',
        description: 'Stagnant high pressure and sunshine lead to photochemical ozone accumulation.',
        instruction: 'Individuals with asthma or respiratory sensitivities should limit prolonged outdoor exertion.',
        areaDesc: 'Regional Air Quality Control District',
        effective: 'Today 1:00 PM',
        expires: 'Tonight 7:00 PM',
        senderName: 'Environmental Air Quality Agency',
        urgency: 'Expected',
      }
    ];

    res.json({ alerts: sampleAlerts });
  });

  // Vite middleware for development vs static build in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🌤️ WeatherGPT Server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
