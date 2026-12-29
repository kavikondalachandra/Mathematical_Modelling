// Control Panel Component: Parameter Sliders, Animation Playhead, Speed & Presets

import React from 'react';
import { Play, Pause, RotateCcw, FastForward, Sliders, BookmarkCheck, Gauge } from 'lucide-react';

export default function ControlPanel({
  model,
  params,
  onParamChange,
  onApplyPreset,
  isPlaying,
  onTogglePlay,
  onReset,
  playbackSpeed,
  onChangeSpeed,
  activeFrameIndex,
  onScrubTimeline
}) {
  return (
    <div className="bg-slate-900/70 backdrop-blur-xl border border-slate-800 rounded-2xl p-5 shadow-2xl space-y-6">
      {/* 1. Presets Section */}
      {model.presets && model.presets.length > 0 && (
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5">
            <BookmarkCheck className="w-3.5 h-3.5 text-cyan-400" />
            Book Example Presets
          </div>
          <div className="flex flex-wrap gap-2">
            {model.presets.map((preset, idx) => (
              <button
                key={idx}
                onClick={() => onApplyPreset(preset.params)}
                className="px-3 py-1.5 text-xs font-medium rounded-xl bg-slate-800/80 hover:bg-cyan-500/20 hover:border-cyan-500/50 border border-slate-700 text-slate-300 hover:text-cyan-300 transition-all shadow-sm"
              >
                {preset.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 2. Interactive Parameter Sliders */}
      <div>
        <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
          <div className="flex items-center gap-2">
            <Sliders className="w-3.5 h-3.5 text-purple-400" />
            Live Parameters
          </div>
          <span className="text-[11px] text-slate-500 font-normal">Real-time simulation sync</span>
        </div>

        <div className="space-y-4 max-h-[340px] overflow-y-auto pr-1 custom-scrollbar">
          {model.parameters.map(p => {
            const curVal = params[p.key] !== undefined ? params[p.key] : p.default;
            return (
              <div key={p.key} className="bg-slate-950/40 p-3 rounded-xl border border-slate-800/80">
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-slate-200">
                    {p.name}
                  </label>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] font-mono text-cyan-400 font-bold bg-cyan-950/60 px-2 py-0.5 rounded-md border border-cyan-800/50">
                      {curVal}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-[10px] font-mono text-slate-500">{p.min}</span>
                  <input
                    type="range"
                    min={p.min}
                    max={p.max}
                    step={p.step || (p.max - p.min) / 100}
                    value={curVal}
                    onChange={(e) => onParamChange(p.key, parseFloat(e.target.value))}
                    className="flex-1 h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                  />
                  <span className="text-[10px] font-mono text-slate-500">{p.max}</span>
                </div>

                {p.desc && (
                  <p className="text-[11px] text-slate-400 mt-1.5 leading-tight">
                    {p.desc}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. Animation Transport & Timeline Scrubber */}
      <div className="border-t border-slate-800 pt-5 space-y-4">
        {/* Scrubber Bar */}
        <div>
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1.5">
            <span className="font-semibold text-slate-300">Animation Timeline</span>
            <span className="font-mono text-cyan-400">{Math.round(activeFrameIndex)}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            step="1"
            value={activeFrameIndex}
            onChange={(e) => onScrubTimeline(parseFloat(e.target.value))}
            className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
          />
        </div>

        {/* Buttons: Play, Reset, Speed */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              onClick={onTogglePlay}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-lg ${
                isPlaying
                  ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-amber-500/20'
                  : 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-cyan-500/20'
              }`}
            >
              {isPlaying ? (
                <>
                  <Pause className="w-3.5 h-3.5 fill-current" />
                  Pause
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-current" />
                  Play
                </>
              )}
            </button>

            <button
              onClick={onReset}
              className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-xl border border-slate-700 transition-colors"
              title="Reset Timeline to t = 0"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          {/* Speed Selector */}
          <div className="flex items-center gap-1 bg-slate-800/80 p-1 rounded-xl border border-slate-700">
            <Gauge className="w-3.5 h-3.5 text-slate-400 ml-1.5" />
            {[0.5, 1, 2, 4].map(s => (
              <button
                key={s}
                onClick={() => onChangeSpeed(s)}
                className={`px-2 py-1 text-[11px] font-bold rounded-lg transition-all ${
                  playbackSpeed === s
                    ? 'bg-cyan-500 text-slate-950'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {s}x
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
