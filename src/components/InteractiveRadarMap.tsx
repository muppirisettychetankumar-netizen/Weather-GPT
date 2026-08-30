/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  Radar,
  Play,
  Pause,
  Layers,
  Wind,
  CloudRain,
  Thermometer,
  Cloud,
  Maximize2,
  Minimize2,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Sparkles
} from 'lucide-react';
import { LocationInfo } from '../types';

export type RadarLayerType = 'precipitation' | 'wind' | 'temperature' | 'clouds' | 'satellite';

interface InteractiveRadarMapProps {
  location: LocationInfo;
  onAskAiRadar: (layer: string) => void;
}

export function InteractiveRadarMap({ location, onAskAiRadar }: InteractiveRadarMapProps) {
  const [activeLayer, setActiveLayer] = useState<RadarLayerType>('precipitation');
  const [isPlaying, setIsPlaying] = useState(true);
  const [timeOffsetIndex, setTimeOffsetIndex] = useState(4); // 0 to 8 representing -2h to +6h
  const [zoomLevel, setZoomLevel] = useState(1);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  const timeLabels = ['-2h', '-1.5h', '-1h', '-30m', 'Live Now', '+1h', '+2h', '+4h', '+6h'];

  // Animation loop for radar sweep & particle advection
  useEffect(() => {
    let sweepAngle = 0;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let particles: { x: number; y: number; speed: number; angle: number; length: number }[] = [];
    for (let i = 0; i < 80; i++) {
      particles.push({
        x: Math.random() * 800,
        y: Math.random() * 500,
        speed: 1 + Math.random() * 2,
        angle: -0.4 + (Math.random() - 0.5) * 0.3,
        length: 8 + Math.random() * 15,
      });
    }

    const render = () => {
      const width = canvas.width;
      const height = canvas.height;

      // Base Map Canvas (Clean slate neutral land/ocean stylization)
      ctx.fillStyle = '#E2E8F0'; // Soft slate ocean
      ctx.fillRect(0, 0, width, height);

      // Draw stylized landmass contours
      ctx.fillStyle = '#F8FAFC';
      ctx.beginPath();
      ctx.ellipse(width * 0.45, height * 0.5, width * 0.4 * zoomLevel, height * 0.45 * zoomLevel, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#CBD5E1';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Range Rings (Radar distance markers)
      const centerX = width / 2;
      const centerY = height / 2;
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);

      [60, 120, 180, 240].forEach((r) => {
        ctx.beginPath();
        ctx.arc(centerX, centerY, r * zoomLevel, 0, Math.PI * 2);
        ctx.stroke();
      });
      ctx.setLineDash([]);

      // Layer-specific renderings
      if (activeLayer === 'precipitation') {
        // Doppler Precipitation Echoes
        const stormCenters = [
          { x: centerX - 60, y: centerY - 40, r: 80, intensity: 0.8 },
          { x: centerX + 80, y: centerY + 30, r: 110, intensity: 0.6 },
          { x: centerX + 20, y: centerY - 90, r: 50, intensity: 0.9 },
        ];

        stormCenters.forEach((storm, idx) => {
          const shiftX = (timeOffsetIndex - 4) * 15;
          const shiftY = (timeOffsetIndex - 4) * -8;
          const grad = ctx.createRadialGradient(
            storm.x + shiftX,
            storm.y + shiftY,
            5,
            storm.x + shiftX,
            storm.y + shiftY,
            storm.r * zoomLevel
          );

          if (storm.intensity > 0.7) {
            grad.addColorStop(0, 'rgba(239, 68, 68, 0.85)'); // Red (Heavy rain / hail)
            grad.addColorStop(0.3, 'rgba(245, 158, 11, 0.75)'); // Amber (Moderate)
            grad.addColorStop(0.7, 'rgba(34, 197, 94, 0.5)'); // Green (Light rain)
            grad.addColorStop(1, 'rgba(34, 197, 94, 0)');
          } else {
            grad.addColorStop(0, 'rgba(59, 130, 246, 0.8)'); // Blue (Showers)
            grad.addColorStop(0.6, 'rgba(147, 197, 253, 0.4)');
            grad.addColorStop(1, 'rgba(147, 197, 253, 0)');
          }

          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(storm.x + shiftX, storm.y + shiftY, storm.r * zoomLevel, 0, Math.PI * 2);
          ctx.fill();
        });

        // Rotating radar beam line & gradient wedge
        if (isPlaying) {
          sweepAngle += 0.035;
          ctx.save();
          ctx.translate(centerX, centerY);
          ctx.rotate(sweepAngle);

          const beamGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, 240 * zoomLevel);
          beamGrad.addColorStop(0, 'rgba(14, 165, 233, 0.4)');
          beamGrad.addColorStop(1, 'rgba(14, 165, 233, 0)');

          ctx.fillStyle = beamGrad;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.arc(0, 0, 240 * zoomLevel, -0.25, 0);
          ctx.closePath();
          ctx.fill();

          ctx.strokeStyle = 'rgba(2, 132, 199, 0.8)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(240 * zoomLevel, 0);
          ctx.stroke();
          ctx.restore();
        }
      } else if (activeLayer === 'wind') {
        // Wind Streamlines & Vectors
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.6)';
        ctx.lineWidth = 1.5;

        particles.forEach((p) => {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x + Math.cos(p.angle) * p.length, p.y + Math.sin(p.angle) * p.length);
          ctx.stroke();

          if (isPlaying) {
            p.x += Math.cos(p.angle) * p.speed;
            p.y += Math.sin(p.angle) * p.speed;
            if (p.x > width) p.x = 0;
            if (p.y > height) p.y = 0;
            if (p.x < 0) p.x = width;
            if (p.y < 0) p.y = height;
          }
        });
      } else if (activeLayer === 'temperature') {
        // Thermal Heatmap Gradients
        const grad = ctx.createLinearGradient(0, 0, width, height);
        grad.addColorStop(0, 'rgba(244, 63, 94, 0.35)'); // Hot
        grad.addColorStop(0.5, 'rgba(251, 146, 60, 0.3)');
        grad.addColorStop(1, 'rgba(56, 189, 248, 0.35)'); // Cool
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);
      } else if (activeLayer === 'clouds' || activeLayer === 'satellite') {
        // Cloud Top Infrared / Visible Satellite texture
        ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
        for (let i = 0; i < 6; i++) {
          ctx.beginPath();
          ctx.arc(centerX - 80 + i * 40, centerY - 50 + (i % 2) * 30, 60 * zoomLevel, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Location Marker & Target Crosshairs
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.arc(centerX, centerY, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Location City Label
      ctx.font = 'bold 12px Plus Jakarta Sans, sans-serif';
      ctx.fillStyle = '#0F172A';
      ctx.fillText(`📍 ${location.name}`, centerX + 10, centerY - 10);

      animationFrameRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [activeLayer, isPlaying, timeOffsetIndex, zoomLevel, location]);

  return (
    <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs flex flex-col gap-5">
      {/* Top Header & Layer Switcher Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-2xl bg-slate-900 text-white shadow-xs">
            <Radar className="w-5 h-5 text-amber-400" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Interactive Radar & Atmospheric Layers
            </h3>
            <p className="text-xs text-slate-500 font-medium">
              High-resolution Doppler radar, convective storm tracking & wind vectors
            </p>
          </div>
        </div>

        {/* Layer Selection Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto bg-slate-100 p-1 rounded-2xl border border-slate-200 text-xs font-bold scrollbar-none">
          <button
            onClick={() => setActiveLayer('precipitation')}
            className={`px-3 py-1.5 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
              activeLayer === 'precipitation' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <CloudRain className="w-3.5 h-3.5 text-blue-600" />
            <span>Doppler Precip</span>
          </button>

          <button
            onClick={() => setActiveLayer('wind')}
            className={`px-3 py-1.5 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
              activeLayer === 'wind' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Wind className="w-3.5 h-3.5 text-teal-600" />
            <span>Wind Streamlines</span>
          </button>

          <button
            onClick={() => setActiveLayer('temperature')}
            className={`px-3 py-1.5 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
              activeLayer === 'temperature' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Thermometer className="w-3.5 h-3.5 text-rose-500" />
            <span>Thermal Heatmap</span>
          </button>

          <button
            onClick={() => setActiveLayer('clouds')}
            className={`px-3 py-1.5 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
              activeLayer === 'clouds' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Cloud className="w-3.5 h-3.5 text-slate-600" />
            <span>Satellite Clouds</span>
          </button>
        </div>
      </div>

      {/* Radar Map Canvas Container */}
      <div className="relative w-full h-[400px] sm:h-[460px] rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 flex items-center justify-center">
        <canvas
          ref={canvasRef}
          width={800}
          height={460}
          className="w-full h-full object-cover"
        />

        {/* Map Overlay HUD (Top Left Legend) */}
        <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-md px-3.5 py-2.5 rounded-2xl border border-slate-200/80 shadow-xs text-xs font-sans">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="font-bold text-slate-900 capitalize">{activeLayer} Mode</span>
          </div>
          <div className="text-[10px] text-slate-500 mt-0.5">
            Coordinates: {location.latitude.toFixed(2)}°N, {location.longitude.toFixed(2)}°E
          </div>
        </div>

        {/* Zoom & Reset Controls (Top Right) */}
        <div className="absolute top-4 right-4 flex flex-col gap-1.5">
          <button
            onClick={() => setZoomLevel((z) => Math.min(2.0, z + 0.25))}
            className="p-2 rounded-xl bg-white/90 hover:bg-white border border-slate-200 text-slate-700 shadow-xs transition-all cursor-pointer"
            title="Zoom in"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            onClick={() => setZoomLevel((z) => Math.max(0.75, z - 0.25))}
            className="p-2 rounded-xl bg-white/90 hover:bg-white border border-slate-200 text-slate-700 shadow-xs transition-all cursor-pointer"
            title="Zoom out"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            onClick={() => setZoomLevel(1)}
            className="p-2 rounded-xl bg-white/90 hover:bg-white border border-slate-200 text-slate-700 shadow-xs transition-all cursor-pointer"
            title="Reset view"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        {/* Bottom Radar Color Bar Legend */}
        {activeLayer === 'precipitation' && (
          <div className="absolute bottom-4 left-4 right-4 sm:right-auto sm:w-72 bg-white/95 backdrop-blur-md p-3 rounded-2xl border border-slate-200 shadow-xs text-[10px]">
            <div className="flex justify-between font-bold text-slate-700 mb-1">
              <span>Light (0.1 mm)</span>
              <span>Moderate</span>
              <span>Heavy / Hail (&gt;50 mm)</span>
            </div>
            <div className="h-2 rounded-full w-full bg-gradient-to-r from-emerald-400 via-yellow-400 via-orange-500 to-rose-600" />
          </div>
        )}
      </div>

      {/* Time Player & Scrubber Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50 border border-slate-200/80 rounded-2xl p-4">
        {/* Play/Pause Button */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white transition-all shadow-xs cursor-pointer"
            title={isPlaying ? 'Pause radar loop' : 'Play radar loop'}
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </button>
          <div>
            <span className="text-xs font-bold text-slate-900 block font-mono">
              Timeline: {timeLabels[timeOffsetIndex]}
            </span>
            <span className="text-[10px] text-slate-500">
              {timeOffsetIndex < 4 ? 'Radar Observation History' : timeOffsetIndex === 4 ? 'Current Live Sweep' : 'High-Res AI HRRR Forecast Model'}
            </span>
          </div>
        </div>

        {/* Interactive Step Slider */}
        <div className="flex-1 max-w-md px-2">
          <input
            type="range"
            min={0}
            max={8}
            step={1}
            value={timeOffsetIndex}
            onChange={(e) => setTimeOffsetIndex(Number(e.target.value))}
            className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-slate-900"
          />
          <div className="flex justify-between text-[9px] font-mono font-bold text-slate-400 mt-1">
            <span>-2 Hours</span>
            <span className="text-slate-900 font-black">Live</span>
            <span>+6 Hours</span>
          </div>
        </div>

        {/* AI Radar Interpretation trigger */}
        <button
          onClick={() => onAskAiRadar(activeLayer)}
          className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-xs cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-300" />
          <span>AI Radar Diagnostic</span>
        </button>
      </div>
    </div>
  );
}
