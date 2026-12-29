// 2D Visualizer Component for Mathematical Modelling App
// Supports: Time-Series with External Empirical Data Overlay, Phase Plane (x vs y), Cobweb (y=x), and Spatial 2D Heatmap

import React, { useRef, useEffect, useState, useImperativeHandle, forwardRef } from 'react';
import { Activity, GitCommit, Grid, Eye, Compass, Maximize2, Database, CheckCircle2 } from 'lucide-react';

const Visualizer2D = forwardRef(function Visualizer2D({
  model,
  simData,
  activeFrameIndex = 0,
  isPlaying = false,
  externalData = null
}, ref) {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);

  // Available Views: 'timeseries', 'phase', 'cobweb', 'spatial'
  const is1DDiscrete = model.category === 'discrete' && model.variables.length === 1 && model.cobwebFunc;
  const is2DPDE = model.category === 'pde2d';
  const hasPhase = model.variables.length >= 2;

  const [activeTab, setActiveTab] = useState(is2DPDE ? 'spatial' : 'timeseries');
  const [hoverData, setHoverData] = useState(null);

  // Expose canvas to parent for multi-format export (PDF, Infographic)
  useImperativeHandle(ref, () => ({
    getCanvas: () => canvasRef.current
  }));

  // Auto-switch tabs when model changes
  useEffect(() => {
    if (is2DPDE) {
      setActiveTab('spatial');
    } else if (activeTab === 'spatial' && !is2DPDE) {
      setActiveTab('timeseries');
    }
  }, [model.id, is2DPDE]);

  // Main Canvas Render Effect
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !simData) return;
    const ctx = canvas.getContext('2d');

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const width = rect.width || 800;
    const height = rect.height || 500;

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    // Dark sleek background
    ctx.fillStyle = '#0a0f1d';
    ctx.fillRect(0, 0, width, height);

    if (activeTab === 'spatial' && simData.frames) {
      renderSpatialHeatmap(ctx, simData, activeFrameIndex, width, height);
    } else if (activeTab === 'cobweb' && simData.cobweb) {
      renderCobwebPlot(ctx, model, simData, activeFrameIndex, width, height);
    } else if (activeTab === 'phase' && simData.timeSeries && simData.timeSeries.length > 1) {
      renderPhasePlane(ctx, model, simData, activeFrameIndex, width, height);
    } else if (simData.timeSeries && simData.timeSeries.length > 0) {
      renderTimeSeries(ctx, model, simData, activeFrameIndex, width, height, hoverData, externalData);
    }
  }, [model, simData, activeTab, activeFrameIndex, hoverData, externalData]);

  // Handle Mouse Hover on Canvas for Interactive Crosshairs
  const handleMouseMove = (e) => {
    if (activeTab !== 'timeseries' || !simData || !simData.timeSeries) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const padLeft = 65, padRight = 35;
    const plotWidth = rect.width - padLeft - padRight;
    if (mouseX < padLeft || mouseX > rect.width - padRight) {
      setHoverData(null);
      return;
    }

    const series = simData.timeSeries;
    const ratio = (mouseX - padLeft) / plotWidth;
    const idx = Math.min(series.length - 1, Math.max(0, Math.round(ratio * (series.length - 1))));

    // Check if close to an external data point
    let nearEmpirical = null;
    if (externalData && externalData.points) {
      const curT = series[idx].t !== undefined ? series[idx].t : series[idx].n;
      nearEmpirical = externalData.points.find(p => Math.abs(p.t - curT) < (series[series.length - 1].t || series.length) * 0.05);
    }

    setHoverData({ index: idx, point: series[idx], mouseX, mouseY, nearEmpirical });
  };

  const handleMouseLeave = () => {
    setHoverData(null);
  };

  return (
    <div className="relative w-full h-[520px] rounded-2xl overflow-hidden border border-slate-700/60 bg-[#0a0f1d] shadow-2xl flex flex-col">
      {/* Top Header & Tab Controls */}
      <div className="px-5 py-3 border-b border-slate-800/80 bg-slate-900/60 backdrop-blur-md flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <Activity className="w-4 h-4 text-cyan-400" />
          <span className="font-semibold text-sm text-white">2D Dynamic Visualization</span>

          {externalData && externalData.fitMetrics && (
            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-[11px] font-bold text-amber-400">
              <Database className="w-3 h-3" />
              <span>Empirical Data Active:</span>
              <span className="font-mono text-white">R² = {externalData.fitMetrics.rSquared}</span>
            </div>
          )}
        </div>

        {/* View Tabs */}
        <div className="flex items-center gap-1 bg-slate-800/70 p-1 rounded-xl border border-slate-700/60 text-xs">
          <button
            onClick={() => setActiveTab('timeseries')}
            className={`px-3 py-1 font-medium rounded-lg transition-all ${
              activeTab === 'timeseries' ? 'bg-cyan-500 text-slate-950 font-semibold shadow-md' : 'text-slate-300 hover:text-white'
            }`}
          >
            Time-Series
          </button>

          {hasPhase && (
            <button
              onClick={() => setActiveTab('phase')}
              className={`px-3 py-1 font-medium rounded-lg transition-all ${
                activeTab === 'phase' ? 'bg-cyan-500 text-slate-950 font-semibold shadow-md' : 'text-slate-300 hover:text-white'
              }`}
            >
              Phase Plane (x, y)
            </button>
          )}

          {is1DDiscrete && (
            <button
              onClick={() => setActiveTab('cobweb')}
              className={`px-3 py-1 font-medium rounded-lg transition-all ${
                activeTab === 'cobweb' ? 'bg-cyan-500 text-slate-950 font-semibold shadow-md' : 'text-slate-300 hover:text-white'
              }`}
            >
              Cobweb (y = x)
            </button>
          )}

          {is2DPDE && (
            <button
              onClick={() => setActiveTab('spatial')}
              className={`px-3 py-1 font-medium rounded-lg transition-all ${
                activeTab === 'spatial' ? 'bg-cyan-500 text-slate-950 font-semibold shadow-md' : 'text-slate-300 hover:text-white'
              }`}
            >
              Spatial Grid Heatmap
            </button>
          )}
        </div>
      </div>

      {/* Canvas Viewport */}
      <div ref={containerRef} className="relative flex-1 w-full h-full">
        <canvas
          ref={canvasRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          className="w-full h-full block cursor-crosshair"
        />

        {/* Tooltip Overlay */}
        {hoverData && (
          <div
            className="absolute pointer-events-none bg-slate-900/95 backdrop-blur-md px-3.5 py-2.5 rounded-xl border border-slate-700 text-xs shadow-2xl z-20"
            style={{
              left: Math.min(hoverData.mouseX + 15, (containerRef.current?.clientWidth || 600) - 200),
              top: Math.max(10, hoverData.mouseY - 80)
            }}
          >
            <div className="font-semibold text-cyan-400 mb-1 border-b border-slate-800 pb-1 flex items-center justify-between">
              <span>{hoverData.point.t !== undefined ? `t = ${hoverData.point.t}` : `Step n = ${hoverData.point.n}`}</span>
              <span className="text-[10px] text-slate-500">Model Coordinates</span>
            </div>
            {model.variables.map(v => (
              <div key={v.key} className="flex items-center justify-between gap-4 py-0.5">
                <span className="flex items-center gap-1.5" style={{ color: v.color }}>
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: v.color }} />
                  {v.name}:
                </span>
                <span className="font-mono font-bold text-white">
                  {typeof hoverData.point[v.key] === 'number'
                    ? hoverData.point[v.key].toFixed(4)
                    : hoverData.point[v.key]}
                </span>
              </div>
            ))}

            {hoverData.nearEmpirical && (
              <div className="mt-1 pt-1 border-t border-slate-800 flex items-center justify-between gap-4 text-amber-400 font-bold">
                <span className="flex items-center gap-1">
                  <span>◆ Observed Data:</span>
                </span>
                <span className="font-mono">{hoverData.nearEmpirical.val}</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bottom Legend Pill Bar */}
      <div className="px-5 py-2.5 bg-slate-900/80 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
        <div className="flex items-center gap-4 flex-wrap">
          <span className="font-semibold text-slate-300">Model Variables:</span>
          {model.variables.map(v => (
            <div key={v.key} className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full shadow-sm" style={{ backgroundColor: v.color }} />
              <span className="text-slate-200 font-medium">{v.name}</span>
            </div>
          ))}

          {externalData && (
            <div className="flex items-center gap-1.5 pl-3 border-l border-slate-700">
              <span className="text-amber-400 text-sm">◆</span>
              <span className="text-amber-300 font-semibold">{externalData.title}</span>
            </div>
          )}
        </div>

        <div className="text-slate-500 font-mono text-[11px] hidden sm:block">
          {activeTab === 'timeseries' && 'Hover to inspect values • Drag sliders to update'}
          {activeTab === 'phase' && 'Parametric state trajectory (x, y)'}
          {activeTab === 'cobweb' && 'Iterated map f(x) vs identity line y = x'}
          {activeTab === 'spatial' && '2D field intensity concentration'}
        </div>
      </div>
    </div>
  );
});

export default Visualizer2D;

// ============================================================================
// Canvas Plotting Functions
// ============================================================================

// 1. Time-Series Plotter with Empirical Data Overlay
function renderTimeSeries(ctx, model, simData, activeFrameIndex, width, height, hoverData, externalData) {
  const series = simData.timeSeries;
  const vars = model.variables;
  const padLeft = 65, padRight = 35, padTop = 30, padBottom = 45;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  // Extents calculation including empirical points
  let minY = Infinity, maxY = -Infinity;
  series.forEach(d => {
    vars.forEach(v => {
      const val = d[v.key];
      if (typeof val === 'number' && isFinite(val)) {
        if (val < minY) minY = val;
        if (val > maxY) maxY = val;
      }
    });
  });

  if (externalData && externalData.points) {
    externalData.points.forEach(pt => {
      if (isFinite(pt.val)) {
        if (pt.val < minY) minY = pt.val;
        if (pt.val > maxY) maxY = pt.val;
      }
    });
  }

  if (minY === maxY) { minY -= 1; maxY += 1; }
  const padY = (maxY - minY) * 0.1;
  minY -= padY;
  maxY += padY;

  // X range
  const minX = series[0].t !== undefined ? series[0].t : series[0].n;
  const maxX = series[series.length - 1].t !== undefined ? series[series.length - 1].t : series[series.length - 1].n;
  const spanX = Math.max(1e-4, maxX - minX);

  // Background Grid Lines
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
  ctx.lineWidth = 1;
  const numGridY = 5;
  ctx.fillStyle = '#64748b';
  ctx.font = '11px Consolas, monospace';
  ctx.textAlign = 'right';

  for (let i = 0; i <= numGridY; i++) {
    const gy = padTop + (plotH / numGridY) * i;
    ctx.beginPath();
    ctx.moveTo(padLeft, gy);
    ctx.lineTo(width - padRight, gy);
    ctx.stroke();

    const val = maxY - (i / numGridY) * (maxY - minY);
    ctx.fillText(formatNumber(val), padLeft - 10, gy + 4);
  }

  // X Axis Grid & Labels
  const numGridX = 6;
  ctx.textAlign = 'center';
  for (let i = 0; i <= numGridX; i++) {
    const gx = padLeft + (plotW / numGridX) * i;
    ctx.beginPath();
    ctx.moveTo(gx, padTop);
    ctx.lineTo(gx, height - padBottom);
    ctx.stroke();

    const idx = Math.round((i / numGridX) * (series.length - 1));
    const pt = series[idx];
    const xLabel = pt ? (pt.t !== undefined ? pt.t : pt.n) : i;
    ctx.fillText(String(xLabel), gx, height - padBottom + 18);
  }

  // Baseline zero line if 0 is in range
  if (minY < 0 && maxY > 0) {
    const zeroY = padTop + plotH - ((0 - minY) / (maxY - minY)) * plotH;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(padLeft, zeroY);
    ctx.lineTo(width - padRight, zeroY);
    ctx.stroke();
  }

  // Animation active slice index
  const progressRatio = Math.max(0.01, Math.min(1, activeFrameIndex / 100));
  const activeLength = Math.max(2, Math.round(progressRatio * series.length));

  // Plot Each Theoretical Variable Curve
  vars.forEach(v => {
    ctx.strokeStyle = v.color || '#38bdf8';
    ctx.lineWidth = 2.5;
    ctx.lineJoin = 'round';
    ctx.beginPath();

    for (let i = 0; i < activeLength; i++) {
      const curT = series[i].t !== undefined ? series[i].t : series[i].n;
      const px = padLeft + ((curT - minX) / spanX) * plotW;
      const val = series[i][v.key];
      const py = padTop + plotH - ((val - minY) / (maxY - minY)) * plotH;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Pulsing current playhead dot
    if (activeLength > 0 && activeLength <= series.length) {
      const lastIdx = activeLength - 1;
      const curT = series[lastIdx].t !== undefined ? series[lastIdx].t : series[lastIdx].n;
      const px = padLeft + ((curT - minX) / spanX) * plotW;
      const val = series[lastIdx][v.key];
      const py = padTop + plotH - ((val - minY) / (maxY - minY)) * plotH;

      ctx.fillStyle = v.color || '#38bdf8';
      ctx.beginPath();
      ctx.arc(px, py, 5, 0, Math.PI * 2);
      ctx.fill();

      // Outer glow ring
      ctx.strokeStyle = v.color || '#38bdf8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(px, py, 9, 0, Math.PI * 2);
      ctx.stroke();
    }
  });

  // Superimpose External Empirical Observed Data Points
  if (externalData && externalData.points) {
    externalData.points.forEach(pt => {
      if (pt.t < minX || pt.t > maxX) return;
      const px = padLeft + ((pt.t - minX) / spanX) * plotW;
      const py = padTop + plotH - ((pt.val - minY) / (maxY - minY)) * plotH;

      // Draw Diamond Marker for Empirical Data
      ctx.fillStyle = '#f59e0b'; // amber-500
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(px, py - 6);
      ctx.lineTo(px + 6, py);
      ctx.lineTo(px, py + 6);
      ctx.lineTo(px - 6, py);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Outer subtle pulse ring
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.4)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(px, py, 9, 0, Math.PI * 2);
      ctx.stroke();
    });
  }

  // Vertical Playhead Bar
  const playheadX = padLeft + (activeLength / series.length) * plotW;
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(playheadX, padTop);
  ctx.lineTo(playheadX, height - padBottom);
  ctx.stroke();
  ctx.setLineDash([]);

  // Hover crosshairs
  if (hoverData) {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.lineWidth = 1;
    ctx.setLineDash([2, 2]);
    ctx.beginPath();
    ctx.moveTo(hoverData.mouseX, padTop);
    ctx.lineTo(hoverData.mouseX, height - padBottom);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

// 2. Phase Plane Plotter (x vs y)
function renderPhasePlane(ctx, model, simData, activeFrameIndex, width, height) {
  const series = simData.timeSeries;
  const v1 = model.variables[0];
  const v2 = model.variables[1];
  const pad = 60;
  const plotW = width - 2 * pad;
  const plotH = height - 2 * pad;

  let minX = Infinity, maxX = -Infinity;
  let minY = Infinity, maxY = -Infinity;

  series.forEach(d => {
    const x = d[v1.key], y = d[v2.key];
    if (isFinite(x)) { minX = Math.min(minX, x); maxX = Math.max(maxX, x); }
    if (isFinite(y)) { minY = Math.min(minY, y); maxY = Math.max(maxY, y); }
  });

  if (minX === maxX) { minX -= 1; maxX += 1; }
  if (minY === maxY) { minY -= 1; maxY += 1; }
  const padX = (maxX - minX) * 0.1;
  const padY = (maxY - minY) * 0.1;
  minX -= padX; maxX += padX;
  minY -= padY; maxY += padY;

  // Grid
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 5; i++) {
    const gx = pad + (plotW / 5) * i;
    const gy = pad + (plotH / 5) * i;
    ctx.beginPath(); ctx.moveTo(gx, pad); ctx.lineTo(gx, height - pad); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(pad, gy); ctx.lineTo(width - pad, gy); ctx.stroke();
  }

  // Axes labels
  ctx.fillStyle = v1.color || '#38bdf8';
  ctx.font = 'bold 12px "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${v1.name} →`, width / 2, height - 20);

  ctx.fillStyle = v2.color || '#ec4899';
  ctx.save();
  ctx.translate(20, height / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.fillText(`${v2.name} →`, 0, 0);
  ctx.restore();

  // Progress slice
  const progressRatio = Math.max(0.01, Math.min(1, activeFrameIndex / 100));
  const activeLength = Math.max(2, Math.round(progressRatio * series.length));

  // Trajectory with neon gradient
  const grad = ctx.createLinearGradient(pad, height - pad, width - pad, pad);
  grad.addColorStop(0, v1.color || '#38bdf8');
  grad.addColorStop(1, v2.color || '#ec4899');

  ctx.strokeStyle = grad;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let i = 0; i < activeLength; i++) {
    const xVal = series[i][v1.key];
    const yVal = series[i][v2.key];
    const px = pad + ((xVal - minX) / (maxX - minX)) * plotW;
    const py = pad + plotH - ((yVal - minY) / (maxY - minY)) * plotH;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();

  // Start point
  const startX = pad + ((series[0][v1.key] - minX) / (maxX - minX)) * plotW;
  const startY = pad + plotH - ((series[0][v2.key] - minY) / (maxY - minY)) * plotH;
  ctx.fillStyle = '#10b981';
  ctx.beginPath();
  ctx.arc(startX, startY, 5, 0, Math.PI * 2);
  ctx.fill();

  // Current position glowing dot
  const curXVal = series[activeLength - 1][v1.key];
  const curYVal = series[activeLength - 1][v2.key];
  const curPX = pad + ((curXVal - minX) / (maxX - minX)) * plotW;
  const curPY = pad + plotH - ((curYVal - minY) / (maxY - minY)) * plotH;

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(curPX, curPY, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(curPX, curPY, 10, 0, Math.PI * 2);
  ctx.stroke();
}

// 3. Cobweb Diagram Plotter (y = x vs f(x))
function renderCobwebPlot(ctx, model, simData, activeFrameIndex, width, height) {
  const cobweb = simData.cobweb || [];
  const pad = 65;
  const plotW = width - 2 * pad;
  const plotH = height - 2 * pad;

  let minVal = 0;
  let maxVal = 1;
  cobweb.forEach(pt => {
    if (isFinite(pt.x)) maxVal = Math.max(maxVal, pt.x);
    if (isFinite(pt.y)) maxVal = Math.max(maxVal, pt.y);
  });
  maxVal *= 1.15;

  // Grid
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 5; i++) {
    const gx = pad + (plotW / 5) * i;
    const gy = pad + (plotH / 5) * i;
    ctx.beginPath(); ctx.moveTo(gx, pad); ctx.lineTo(gx, height - pad); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(pad, gy); ctx.lineTo(width - pad, gy); ctx.stroke();
  }

  // Identity diagonal y = x
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(pad, height - pad);
  ctx.lineTo(pad + plotW, pad);
  ctx.stroke();
  ctx.setLineDash([]);

  // Plot f(x) curve
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  const samples = 150;
  for (let i = 0; i <= samples; i++) {
    const x = (i / samples) * maxVal;
    const fx = model.cobwebFunc(x, simData.params || {});
    const px = pad + (x / maxVal) * plotW;
    const py = pad + plotH - (fx / maxVal) * plotH;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();

  // Draw animated Cobweb stairs
  const progressRatio = Math.max(0.01, Math.min(1, activeFrameIndex / 100));
  const activeSteps = Math.max(2, Math.round(progressRatio * cobweb.length));

  ctx.strokeStyle = '#ec4899';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < activeSteps; i++) {
    const pt = cobweb[i];
    const px = pad + (pt.x / maxVal) * plotW;
    const py = pad + plotH - (pt.y / maxVal) * plotH;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();

  // Step points
  ctx.fillStyle = '#f59e0b';
  for (let i = 0; i < activeSteps; i++) {
    const pt = cobweb[i];
    const px = pad + (pt.x / maxVal) * plotW;
    const py = pad + plotH - (pt.y / maxVal) * plotH;
    ctx.beginPath();
    ctx.arc(px, py, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Label
  ctx.fillStyle = '#38bdf8';
  ctx.font = '12px "Segoe UI", sans-serif';
  ctx.fillText('f(x) curve (cyan)', pad + 10, pad + 20);
  ctx.fillStyle = '#64748b';
  ctx.fillText('y = x diagonal (dashed)', pad + 10, pad + 38);
  ctx.fillStyle = '#ec4899';
  ctx.fillText('Cobweb Iteration (pink)', pad + 10, pad + 56);
}

// 4. Spatial Grid 2D Heatmap (PDEs)
function renderSpatialHeatmap(ctx, simData, activeFrameIndex, width, height) {
  const frames = simData.frames || [];
  if (frames.length === 0) return;

  const fIdx = Math.min(frames.length - 1, Math.max(0, Math.floor((activeFrameIndex / 100) * frames.length)));
  const frame = frames[fIdx];
  const U = frame.U;
  const N = frame.gridSize || 32;

  // Find min/max for colormap
  let minU = Infinity, maxU = -Infinity;
  for (let i = 0; i < U.length; i++) {
    if (U[i] < minU) minU = U[i];
    if (U[i] > maxU) maxU = U[i];
  }
  const span = Math.max(1e-4, maxU - minU);

  const pad = 40;
  const plotSize = Math.min(width - 2 * pad, height - 2 * pad);
  const startX = (width - plotSize) / 2;
  const startY = (height - plotSize) / 2;

  const cellSize = plotSize / N;

  for (let i = 0; i < N; i++) {
    for (let j = 0; j < N; j++) {
      const idx = i * N + j;
      const val = U[idx];
      const norm = Math.max(0, Math.min(1, (val - minU) / span));

      ctx.fillStyle = getHeatmapColor(norm);
      ctx.fillRect(startX + i * cellSize, startY + j * cellSize, cellSize + 0.5, cellSize + 0.5);
    }
  }

  // Heatmap Color Scale Bar at bottom
  const barW = plotSize;
  const barH = 12;
  const barY = startY + plotSize + 15;

  const grad = ctx.createLinearGradient(startX, barY, startX + barW, barY);
  grad.addColorStop(0, '#0f172a');
  grad.addColorStop(0.33, '#06b6d4');
  grad.addColorStop(0.66, '#f59e0b');
  grad.addColorStop(1, '#ef4444');

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(startX, barY, barW, barH, 4);
  ctx.fill();

  ctx.fillStyle = '#94a3b8';
  ctx.font = '10px monospace';
  ctx.fillText(`Min: ${minU.toFixed(3)}`, startX, barY + 22);
  ctx.textAlign = 'right';
  ctx.fillText(`Max: ${maxU.toFixed(3)}`, startX + barW, barY + 22);
  ctx.textAlign = 'left';
}

function getHeatmapColor(norm) {
  if (norm < 0.33) {
    const t = norm / 0.33;
    const r = Math.round(15 + t * (6 - 15));
    const g = Math.round(23 + t * (182 - 23));
    const b = Math.round(42 + t * (212 - 42));
    return `rgb(${r},${g},${b})`;
  } else if (norm < 0.66) {
    const t = (norm - 0.33) / 0.33;
    const r = Math.round(6 + t * (245 - 6));
    const g = Math.round(182 + t * (158 - 182));
    const b = Math.round(212 + t * (11 - 212));
    return `rgb(${r},${g},${b})`;
  } else {
    const t = (norm - 0.66) / 0.34;
    const r = Math.round(245 + t * (239 - 245));
    const g = Math.round(158 + t * (68 - 158));
    const b = Math.round(11 + t * (68 - 11));
    return `rgb(${r},${g},${b})`;
  }
}

function formatNumber(val) {
  if (Math.abs(val) >= 1e5 || (Math.abs(val) < 1e-2 && val !== 0)) {
    return val.toExponential(2);
  }
  return parseFloat(val.toFixed(2)).toString();
}
