/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Bot,
  CloudSun,
  FileText,
  AlertTriangle,
  RefreshCw,
  Compass,
  MapPin,
  TrendingUp,
  Shirt,
  Radar,
  ArrowRight
} from 'lucide-react';
import {
  LocationInfo,
  FullWeatherReport,
  CurrentWeather,
  HourlyForecastItem,
  DailyForecastItem,
  AirQualityData,
  WeatherAlert
} from './types';
import { PRESET_CITIES, generateDefaultReport } from './data/presetCities';
import { wmoCodeToCondition, degToCompass, cToF, kmhToMph, hpaToInHg } from './utils/weatherUtils';
import { Navbar, ActiveTab } from './components/Navbar';
import { CurrentWeatherCard } from './components/CurrentWeatherCard';
import { HourlyForecastWidget } from './components/HourlyForecastWidget';
import { DailyForecastWidget } from './components/DailyForecastWidget';
import { WeatherGPTChat } from './components/WeatherGPTChat';
import { InteractiveRadarMap } from './components/InteractiveRadarMap';
import { SevereAlertsCenter } from './components/SevereAlertsCenter';
import { ClimateTrendsExplorer } from './components/ClimateTrendsExplorer';
import { LifestyleOutfitPlanner } from './components/LifestyleOutfitPlanner';
import { LocationSearchModal } from './components/LocationSearchModal';
import { BulletinExportModal } from './components/BulletinExportModal';

export function App() {
  const [currentLocation, setCurrentLocation] = useState<LocationInfo>(PRESET_CITIES[0]);
  const [weatherReport, setWeatherReport] = useState<FullWeatherReport>(() => generateDefaultReport(PRESET_CITIES[0]));
  const [tempUnit, setTempUnit] = useState<'C' | 'F'>('C');
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [isLoading, setIsLoading] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isBulletinOpen, setIsBulletinOpen] = useState(false);
  const [chatPromptTrigger, setChatPromptTrigger] = useState<string | undefined>(undefined);

  // Fetch live weather data whenever location changes
  const fetchWeather = async (loc: LocationInfo) => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/weather-forecast?lat=${loc.latitude}&lon=${loc.longitude}&tz=${encodeURIComponent(loc.timezone || 'auto')}`);
      if (!res.ok) throw new Error('Weather API request failed');

      const data = await res.json();
      if (!data.weather || !data.weather.current) {
        throw new Error('Incomplete weather payload, using fallback');
      }

      const cw = data.weather.current;
      const hw = data.weather.hourly;
      const dw = data.weather.daily;
      const aq = data.airQuality?.current;

      const currentCond = wmoCodeToCondition(cw.weather_code, cw.is_day === 1);
      const tempC = Math.round(cw.temperature_2m);
      const tempF = cToF(tempC);
      const feelsC = Math.round(cw.apparent_temperature);
      const feelsF = cToF(feelsC);
      const windKmh = Math.round(cw.wind_speed_10m);
      const windMph = kmhToMph(windKmh);
      const gustKmh = Math.round(cw.wind_gusts_10m || windKmh * 1.3);
      const gustMph = kmhToMph(gustKmh);
      const pressureHpa = Math.round(cw.pressure_msl || 1013);
      const pressureInHg = hpaToInHg(pressureHpa);

      const parsedCurrent: CurrentWeather = {
        tempC,
        tempF,
        feelsLikeC: feelsC,
        feelsLikeF: feelsF,
        humidityPct: Math.round(cw.relative_humidity_2m),
        dewPointC: Math.round(cw.temperature_2m - (100 - cw.relative_humidity_2m) / 5),
        dewPointF: cToF(Math.round(cw.temperature_2m - (100 - cw.relative_humidity_2m) / 5)),
        windSpeedKmh: windKmh,
        windSpeedMph: windMph,
        windDirectionDeg: cw.wind_direction_10m,
        windDirectionCompass: degToCompass(cw.wind_direction_10m),
        windGustKmh: gustKmh,
        windGustMph: gustMph,
        pressureHpa,
        pressureInHg,
        uvIndex: Math.round(aq?.uv_index || 5),
        uvLevel: (aq?.uv_index || 5) > 7 ? 'High' : (aq?.uv_index || 5) > 3 ? 'Moderate' : 'Low',
        visibilityKm: 16,
        visibilityMiles: 10,
        cloudCoverPct: Math.round(cw.cloud_cover || 20),
        conditionCode: currentCond.code,
        conditionText: currentCond.text,
        isDay: cw.is_day === 1,
        precipitationChancePct: Math.round(hw?.precipitation_probability?.[0] || 10),
        precipitationMm: cw.precipitation || 0,
        sunriseTime: dw?.sunrise?.[0]?.split('T')?.[1]?.substring(0, 5) || '06:30',
        sunsetTime: dw?.sunset?.[0]?.split('T')?.[1]?.substring(0, 5) || '19:45',
      };

      // Parse Hourly
      const parsedHourly: HourlyForecastItem[] = (hw?.time || []).slice(0, 24).map((tStr: string, idx: number) => {
        const hTempC = Math.round(hw.temperature_2m[idx]);
        const hFeelC = Math.round(hw.apparent_temperature[idx]);
        const hWindKmh = Math.round(hw.wind_speed_10m[idx]);
        const hCond = wmoCodeToCondition(hw.weather_code[idx], hw.is_day[idx] === 1);
        const hourNum = new Date(tStr).getHours();

        return {
          time: `${hourNum % 12 === 0 ? 12 : hourNum % 12} ${hourNum >= 12 ? 'PM' : 'AM'}`,
          hour: hourNum,
          tempC: hTempC,
          tempF: cToF(hTempC),
          feelsLikeC: hFeelC,
          feelsLikeF: cToF(hFeelC),
          conditionCode: hCond.code,
          conditionText: hCond.text,
          precipitationChancePct: Math.round(hw.precipitation_probability[idx] || 0),
          precipitationMm: hw.precipitation[idx] || 0,
          windSpeedKmh: hWindKmh,
          windSpeedMph: kmhToMph(hWindKmh),
          windDirectionDeg: hw.wind_direction_10m[idx] || 0,
          humidityPct: Math.round(hw.relative_humidity_2m[idx] || 50),
          uvIndex: Math.round(hw.uv_index?.[idx] || 0),
        };
      });

      // Parse Daily
      const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const parsedDaily: DailyForecastItem[] = (dw?.time || []).map((dateStr: string, idx: number) => {
        const dObj = new Date(dateStr);
        const dayName = idx === 0 ? 'Today' : daysOfWeek[dObj.getDay()];
        const maxC = Math.round(dw.temperature_2m_max[idx]);
        const minC = Math.round(dw.temperature_2m_min[idx]);
        const dCond = wmoCodeToCondition(dw.weather_code[idx], true);

        return {
          date: dateStr,
          dayName,
          conditionCode: dCond.code,
          conditionText: dCond.text,
          maxTempC: maxC,
          maxTempF: cToF(maxC),
          minTempC: minC,
          minTempF: cToF(minC),
          precipitationChancePct: Math.round(dw.precipitation_probability_max?.[idx] || 0),
          precipitationMm: dw.precipitation_sum?.[idx] || 0,
          uvIndexMax: Math.round(dw.uv_index_max?.[idx] || 6),
          windMaxKmh: Math.round(dw.wind_speed_10m_max?.[idx] || 20),
          windMaxMph: kmhToMph(Math.round(dw.wind_speed_10m_max?.[idx] || 20)),
          sunriseTime: dw.sunrise?.[idx]?.split('T')?.[1]?.substring(0, 5) || '06:30 AM',
          sunsetTime: dw.sunset?.[idx]?.split('T')?.[1]?.substring(0, 5) || '07:45 PM',
          aiSynopsis: `Anticipated ${dCond.text} with daytime high reaching ${maxC}°C and overnight minimum around ${minC}°C.`,
        };
      });

      // Parse Air Quality
      const aqiVal = Math.round(aq?.us_aqi || 38);
      const parsedAirQuality: AirQualityData = {
        aqi: aqiVal,
        category: aqiVal <= 50 ? 'Good' : aqiVal <= 100 ? 'Moderate' : aqiVal <= 150 ? 'Unhealthy for Sensitive Groups' : 'Unhealthy',
        pm25: +(aq?.pm2_5 || 8.4).toFixed(1),
        pm10: +(aq?.pm10 || 16.2).toFixed(1),
        o3: +(aq?.ozone || 42.0).toFixed(1),
        no2: +(aq?.nitrogen_dioxide || 12.0).toFixed(1),
        so2: +(aq?.sulphur_dioxide || 3.0).toFixed(1),
        co: +(aq?.carbon_monoxide || 0.4).toFixed(1),
        pollenLevel: aqiVal > 100 ? 'Moderate' : 'Low',
        healthAdvice: aqiVal <= 50 ? 'Air quality is satisfactory and poses little or no risk.' : 'Sensitive individuals should limit prolonged outdoor exertion.',
      };

      const defaultFallback = generateDefaultReport(loc);

      setWeatherReport({
        location: loc,
        current: parsedCurrent,
        hourly: parsedHourly.length > 0 ? parsedHourly : defaultFallback.hourly,
        daily: parsedDaily.length > 0 ? parsedDaily : defaultFallback.daily,
        airQuality: parsedAirQuality,
        alerts: defaultFallback.alerts,
        clothing: defaultFallback.clothing,
        lifestyle: defaultFallback.lifestyle,
        synopticAiSummary: defaultFallback.synopticAiSummary,
      });
    } catch (err) {
      console.warn('Using deterministic report fallback due to:', err);
      setWeatherReport(generateDefaultReport(loc));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchWeather(currentLocation);
  }, [currentLocation]);

  // Geolocation Handler
  const handleUseGeolocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }

    setIsLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        try {
          const res = await fetch(`/api/geocode?q=${lat.toFixed(2)},${lon.toFixed(2)}`);
          const data = await res.json();
          const detectedCity: LocationInfo = data.results?.[0] || {
            name: 'Local Coordinates',
            region: 'Current Position',
            country: 'GPS Fix',
            latitude: lat,
            longitude: lon,
            timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
          };
          setCurrentLocation(detectedCity);
        } catch {
          setCurrentLocation({
            name: 'Local Position',
            region: 'GPS Detected',
            country: '',
            latitude: lat,
            longitude: lon,
            timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
          });
        }
      },
      (err) => {
        console.error('Geolocation error:', err);
        alert('Could not retrieve GPS location. Please select a city manually.');
        setIsLoading(false);
      }
    );
  };

  const handleAskAiWithPrompt = (prompt: string) => {
    setChatPromptTrigger(prompt);
    setActiveTab('chat');
  };

  return (
    <div className="min-h-screen bg-[#F1F5F9] text-slate-900 flex flex-col font-sans selection:bg-slate-900 selection:text-white">
      {/* Top Main Navigation Bar */}
      <Navbar
        currentLocation={currentLocation}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenSearch={() => setIsSearchOpen(true)}
        onUseGeolocation={handleUseGeolocation}
        tempUnit={tempUnit}
        onToggleTempUnit={() => setTempUnit(tempUnit === 'C' ? 'F' : 'C')}
        alerts={weatherReport.alerts}
        isLoading={isLoading}
        onRefreshWeather={() => fetchWeather(currentLocation)}
      />

      {/* Main App Content View Switcher */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* TAB 1: Main Forecast Dashboard */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            {/* Current Weather Card */}
            <CurrentWeatherCard
              current={weatherReport.current}
              location={currentLocation}
              airQuality={weatherReport.airQuality}
              alerts={weatherReport.alerts}
              tempUnit={tempUnit}
              onAskAi={handleAskAiWithPrompt}
            />

            {/* 24-Hour Timeline */}
            <HourlyForecastWidget
              hourly={weatherReport.hourly}
              tempUnit={tempUnit}
            />

            {/* Grid: 7/14-Day Forecast on Left (7 cols) + AI Quick Overview & Bulletin Action on Right (5 cols) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7">
                <DailyForecastWidget
                  daily={weatherReport.daily}
                  tempUnit={tempUnit}
                  onAskAiDay={(dayName) =>
                    handleAskAiWithPrompt(
                      `Give me a complete hourly forecast, outfit plan, and outdoor activity recommendations for ${dayName} in ${currentLocation.name}.`
                    )
                  }
                />
              </div>

              {/* Right Column: AI Synoptic Intelligence & Export Card */}
              <div className="lg:col-span-5 flex flex-col gap-6">
                {/* AI Synoptic Synopsis Card */}
                <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs flex flex-col gap-4">
                  <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
                    <div className="p-2 rounded-xl bg-slate-900 text-white">
                      <Sparkles className="w-4 h-4 text-amber-300" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">AI Synoptic Intelligence</h4>
                      <p className="text-[11px] text-slate-500">Gemini atmospheric reasoning</p>
                    </div>
                  </div>

                  <p className="text-xs text-slate-700 leading-relaxed">
                    {weatherReport.synopticAiSummary}
                  </p>

                  <div className="space-y-2 pt-2 border-t border-slate-100">
                    <button
                      onClick={() =>
                        handleAskAiWithPrompt(
                          `What are the best hours for outdoor workouts and coffee today in ${currentLocation.name}?`
                        )
                      }
                      className="w-full text-left p-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-800 text-xs font-semibold flex items-center justify-between transition-all cursor-pointer"
                    >
                      <span>🏃 Optimal Running & Coffee Hours</span>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                    </button>

                    <button
                      onClick={() =>
                        handleAskAiWithPrompt(
                          `Give me a detailed clothing and packing guide for ${currentLocation.name} this weekend.`
                        )
                      }
                      className="w-full text-left p-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-800 text-xs font-semibold flex items-center justify-between transition-all cursor-pointer"
                    >
                      <span>🧥 Wardrobe & Outfit Suggestions</span>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                    </button>
                  </div>

                  <div className="pt-2">
                    <button
                      onClick={() => setIsBulletinOpen(true)}
                      className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-xs cursor-pointer"
                    >
                      <FileText className="w-4 h-4 text-amber-300" />
                      <span>Export Official Weather Bulletin</span>
                    </button>
                  </div>
                </div>

                {/* Radar Shortcut Widget */}
                <div
                  onClick={() => setActiveTab('radar')}
                  className="bg-white border border-slate-200 rounded-3xl p-5 shadow-xs cursor-pointer hover:border-slate-300 transition-all flex items-center justify-between gap-4 group"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-3 rounded-2xl bg-slate-100 text-slate-800 group-hover:bg-slate-900 group-hover:text-white transition-all">
                      <Radar className="w-5 h-5 text-amber-500" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900">Live Doppler Radar & Wind Streamlines</h4>
                      <p className="text-[11px] text-slate-500">View real-time precipitation sweeps & cloud vectors</p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: WeatherGPT AI Chat */}
        {activeTab === 'chat' && (
          <WeatherGPTChat
            location={currentLocation}
            weatherReport={weatherReport}
            tempUnit={tempUnit}
            externalPrompt={chatPromptTrigger}
            onClearExternalPrompt={() => setChatPromptTrigger(undefined)}
          />
        )}

        {/* TAB 3: Interactive Radar & Atmospheric Layers */}
        {activeTab === 'radar' && (
          <InteractiveRadarMap
            location={currentLocation}
            onAskAiRadar={(layer) =>
              handleAskAiWithPrompt(
                `Provide a deep synoptic AI interpretation of the current ${layer} radar observations and storm advection near ${currentLocation.name}.`
              )
            }
          />
        )}

        {/* TAB 4: Severe Alerts & Emergency Watch */}
        {activeTab === 'alerts' && (
          <SevereAlertsCenter
            alerts={weatherReport.alerts}
            location={currentLocation}
            onAskAiEmergency={(alertEvent) =>
              handleAskAiWithPrompt(
                `Create an immediate safety checklist and emergency readiness protocol for ${alertEvent} in ${currentLocation.name}.`
              )
            }
          />
        )}

        {/* TAB 5: Climate Intelligence & Long-Term Trends */}
        {activeTab === 'climate' && (
          <ClimateTrendsExplorer
            location={currentLocation}
            onAskAiClimate={handleAskAiWithPrompt}
          />
        )}

        {/* TAB 6: Outfits & Lifestyle AI Planner */}
        {activeTab === 'lifestyle' && (
          <LifestyleOutfitPlanner
            clothing={weatherReport.clothing}
            lifestyle={weatherReport.lifestyle}
            location={currentLocation}
            current={weatherReport.current}
            tempUnit={tempUnit}
            onAskAiOutfit={() =>
              handleAskAiWithPrompt(
                `What should I wear today in ${currentLocation.name} for morning meetings, outdoor walks, and evening dining?`
              )
            }
          />
        )}
      </main>

      {/* Location Search Modal */}
      <LocationSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelectLocation={setCurrentLocation}
        onUseGeolocation={handleUseGeolocation}
        currentLocation={currentLocation}
      />

      {/* Official Weather Bulletin Export Modal */}
      <BulletinExportModal
        isOpen={isBulletinOpen}
        onClose={() => setIsBulletinOpen(false)}
        report={weatherReport}
        tempUnit={tempUnit}
      />
    </div>
  );
}

export default App;
