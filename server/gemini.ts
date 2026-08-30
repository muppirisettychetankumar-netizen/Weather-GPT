/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GoogleGenAI } from "@google/genai";

let aiClient: GoogleGenAI | null = null;

export function getGeminiClient(): GoogleGenAI | null {
  if (!aiClient && process.env.GEMINI_API_KEY) {
    aiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

export interface WeatherChatRequest {
  message: string;
  conversationHistory?: { role: 'user' | 'assistant'; content: string }[];
  location?: {
    name: string;
    region?: string;
    country?: string;
    latitude: number;
    longitude: number;
  };
  weatherContext?: any;
}

export async function askWeatherGPT(input: WeatherChatRequest) {
  const ai = getGeminiClient();
  const { message, conversationHistory = [], location, weatherContext } = input;

  const locName = location?.name || 'Current Location';
  const currentTemp = weatherContext?.current?.tempC !== undefined ? `${weatherContext.current.tempC}°C (${weatherContext.current.tempF}°F)` : 'Mild';
  const condition = weatherContext?.current?.conditionText || 'Partly Cloudy';
  const humidity = weatherContext?.current?.humidityPct || 60;
  const wind = weatherContext?.current?.windSpeedKmh || 15;
  const aqi = weatherContext?.airQuality?.aqi || 40;

  const systemInstruction = `You are WeatherGPT, the world's most intelligent, friendly, and authoritative AI Synoptic Meteorologist and Climate Assistant.
Your mission is to provide accurate weather forecasts, severe meteorological alerts, climate analysis, lifestyle advice (clothing, outdoor sports, travel, events), and atmospheric science explanations.

Guidelines:
1. Always be conversational, crystal-clear, helpful, and scientifically accurate.
2. Structure your response using markdown with neat bullet points, bold highlights, and clear sections.
3. If the user asks for a forecast, what to wear, outdoor activity planning, travel weather, or climate questions, provide direct, actionable answers with temperature, precipitation chance, wind, and UV/AQI considerations.
4. When relevant, provide specific lifestyle tips (e.g. umbrella reminder, best hours for running/cycling, SPF advice, heating/cooling energy tips).
5. Ground your answers on real meteorological data provided in the prompt context.

Location Context: ${locName}, ${location?.country || ''}
Current Weather Context: ${condition}, Temp: ${currentTemp}, Humidity: ${humidity}%, Wind: ${wind} km/h, AQI: ${aqi}.
`;

  if (!ai) {
    // Deterministic smart offline responder
    return generateOfflineWeatherResponse(message, locName, weatherContext);
  }

  try {
    const formattedHistory = conversationHistory.slice(-6).map((msg) => `${msg.role === 'user' ? 'User' : 'WeatherGPT'}: ${msg.content}`).join('\n\n');
    const prompt = `${formattedHistory ? `Recent Conversation:\n${formattedHistory}\n\n` : ''}User Question: "${message}"

Please respond as WeatherGPT using the current location and weather context.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
      config: {
        systemInstruction,
      },
    });

    const replyText = response.text || generateOfflineWeatherResponse(message, locName, weatherContext).reply;

    return {
      reply: replyText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
  } catch (error: any) {
    console.error("Gemini WeatherGPT error:", error);
    return generateOfflineWeatherResponse(message, locName, weatherContext);
  }
}

function generateOfflineWeatherResponse(message: string, locName: string, weatherContext: any) {
  const lower = message.toLowerCase();
  const current = weatherContext?.current;
  const tempC = current?.tempC ?? 20;
  const tempF = current?.tempF ?? 68;
  const cond = current?.conditionText ?? 'Partly Cloudy';
  const rainChance = current?.precipitationChancePct ?? 20;
  const windKmh = current?.windSpeedKmh ?? 14;

  let reply = '';

  if (lower.includes('wear') || lower.includes('cloth') || lower.includes('jacket') || lower.includes('outfit')) {
    reply = `### 🧥 Recommended Outfit for ${locName}\n\n` +
      `Current conditions in **${locName}** are **${tempC}°C (${tempF}°F)** with **${cond}**.\n\n` +
      `* **Base Layer:** Breathable cotton t-shirt or light button-up.\n` +
      `* **Outer Layer:** ${tempC < 15 ? 'A mid-weight jacket or fleece is recommended.' : tempC < 22 ? 'A light cardigan, sweater, or windbreaker for shaded areas and evening.' : 'No heavy jacket needed during the day.'}\n` +
      `* **Precipitation / Accessories:** ${rainChance > 40 ? '🌧️ Carry a compact umbrella or water-resistant jacket.' : '☀️ Sunglasses and SPF 30+ recommended for UV protection.'}\n` +
      `* **Footwear:** Comfortable dry walking shoes or sneakers.`;
  } else if (lower.includes('rain') || lower.includes('umbrella') || lower.includes('shower')) {
    reply = `### 🌧️ Rain & Precipitation Outlook for ${locName}\n\n` +
      `* **Current Precipitation Probability:** **${rainChance}%** chance of rain.\n` +
      `* **Condition:** ${cond}\n` +
      `* **Synoptic Summary:** ${rainChance > 50 ? 'Precipitation is likely over the next few hours. Keep an umbrella handy!' : 'Low probability of sustained showers today. Any passing moisture is expected to be brief and light.'}`;
  } else if (lower.includes('forecast') || lower.includes('tomorrow') || lower.includes('weekend') || lower.includes('week')) {
    reply = `### 🌤️ Weather Forecast for ${locName}\n\n` +
      `* **Current:** ${tempC}°C (${tempF}°F) | ${cond}\n` +
      `* **Wind & Pressure:** ${windKmh} km/h from ${current?.windDirectionCompass || 'WSW'} | ${current?.pressureHpa || 1014} hPa\n` +
      `* **Humidity & UV:** ${current?.humidityPct || 55}% humidity | UV Index ${current?.uvIndex || 5} (${current?.uvLevel || 'Moderate'})\n\n` +
      `**7-Day Synoptic Outlook:** Stable atmospheric patterns dominate with comfortable diurnal temperature swings. Daytime highs will remain around **${tempC + 2}°C**, cooling down to **${tempC - 4}°C** overnight.`;
  } else if (lower.includes('alert') || lower.includes('severe') || lower.includes('warning') || lower.includes('storm')) {
    reply = `### ⚠️ Severe Weather & Alert Diagnostic for ${locName}\n\n` +
      `* **Active Advisories:** ${weatherContext?.alerts?.length ? weatherContext.alerts.map((a: any) => `**${a.event}** (${a.severity})`).join(', ') : 'No immediate severe thunderstorm or tornado warnings active.'}\n` +
      `* **Barometric Stability:** Atmospheric pressure is steady at **${current?.pressureHpa || 1014} hPa**.\n` +
      `* **Safety Advisory:** Remain weather-aware, especially near coastal and open outdoor areas where wind gusts may reach **${current?.windGustKmh || 25} km/h**.`;
  } else if (lower.includes('climate') || lower.includes('warming') || lower.includes('el nino') || lower.includes('la nina')) {
    reply = `### 🌍 Climate Intelligence & Synoptic Insights\n\n` +
      `* **Global Temperature Anomaly:** 2024–2026 data shows an average global land-ocean temperature anomaly of approximately **+1.3°C** above the pre-industrial baseline.\n` +
      `* **Atmospheric Drivers:** ENSO (El Niño / Southern Oscillation) phase transitions influence jet stream steering vectors, shifting tropical storm genesis zones and regional drought/precipitation anomalies.\n` +
      `* **Local Climate Context:** Regional urban heat islands and maritime boundary layers modulate temperature extremes in coastal and metropolitan basins.`;
  } else {
    reply = `### 🌤️ WeatherGPT Report for ${locName}\n\n` +
      `Currently in **${locName}**, it is **${tempC}°C (${tempF}°F)** with **${cond}**.\n\n` +
      `* 💨 **Wind:** ${windKmh} km/h ${current?.windDirectionCompass || 'WSW'}\n` +
      `* 💧 **Humidity:** ${current?.humidityPct || 55}%\n` +
      `* ☀️ **UV Index:** ${current?.uvIndex || 5} (${current?.uvLevel || 'Moderate'})\n` +
      `* 🍃 **Air Quality:** AQI ${weatherContext?.airQuality?.aqi || 38} (${weatherContext?.airQuality?.category || 'Good'})\n\n` +
      `Feel free to ask for hourly forecasts, what to wear, weekend trip planning, severe alerts, or climate details!`;
  }

  return {
    reply,
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  };
}
