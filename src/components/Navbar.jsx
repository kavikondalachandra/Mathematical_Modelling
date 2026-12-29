// Navigation Bar Component with Creator Attribution & Action Modals Trigger
// Concept & Design by K.S.Chandra 2026

import React from 'react';
import { Box, Activity, Download, Database, Award, Sparkles, ChevronDown, CheckCircle2 } from 'lucide-react';

export default function Navbar({
  activeModel,
  onOpenModelSelector,
  onOpenExportModal,
  onOpenExternalDataModal,
  onOpenAcknowledgementModal,
  activeView,
  onToggleView,
  hasExternalData
}) {
  return (
    <header className="sticky top-0 z-40 bg-slate-950/90 backdrop-blur-xl border-b border-slate-800/80 px-4 md:px-6 py-3 flex items-center justify-between gap-3">
      {/* Brand & Active Model Selector */}
      <div className="flex items-center gap-3 md:gap-4 flex-wrap">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500 via-blue-600 to-purple-600 p-0.5 shadow-lg shadow-cyan-500/20 flex items-center justify-center">
            <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-cyan-400 animate-pulse" />
            </div>
          </div>
          <div>
            <h1 className="text-base font-extrabold text-white tracking-tight flex items-center gap-1.5 leading-none">
              MathModel <span className="text-cyan-400">Studio</span>
            </h1>
            <p className="text-[10px] text-cyan-400/90 font-bold tracking-wide mt-1">
              Concept & Design by K.S.Chandra 2026
            </p>
          </div>
        </div>

        <div className="h-6 w-[1px] bg-slate-800 hidden md:block" />

        {/* Model Selector Dropdown Button */}
        <button
          onClick={onOpenModelSelector}
          className="flex items-center gap-2 px-3 py-1.5 bg-slate-900/90 hover:bg-slate-800/90 border border-slate-700/80 hover:border-cyan-500/50 rounded-xl transition-all shadow-sm group"
        >
          <div className="flex items-center gap-1.5 text-left">
            <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-cyan-950/80 text-cyan-400 border border-cyan-800/60">
              {activeModel.chapterId.toUpperCase()}
            </span>
            <span className="text-xs font-semibold text-white group-hover:text-cyan-300 transition-colors truncate max-w-[180px] sm:max-w-[220px]">
              {activeModel.name}
            </span>
          </div>
          <ChevronDown className="w-3.5 h-3.5 text-slate-400 group-hover:text-cyan-400 transition-transform group-hover:translate-y-0.5" />
        </button>
      </div>

      {/* Center / Right: Data Verification, Acknowledgements, 2D/3D & Export */}
      <div className="flex items-center gap-2 md:gap-3 flex-wrap">
        {/* External Empirical Data Input Button */}
        <button
          onClick={onOpenExternalDataModal}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all shadow-sm ${
            hasExternalData
              ? 'bg-amber-500/15 text-amber-300 border-amber-500/50 shadow-amber-500/10'
              : 'bg-slate-900/80 hover:bg-slate-800 text-slate-300 hover:text-white border-slate-700/80'
          }`}
          title="Input or upload real-world empirical data for verification"
        >
          <Database className="w-3.5 h-3.5 text-amber-400" />
          <span className="hidden sm:inline">Data Verification</span>
          {hasExternalData && (
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
          )}
        </button>

        {/* Source & Acknowledgements Button */}
        <button
          onClick={onOpenAcknowledgementModal}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-900/80 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700/80 transition-all shadow-sm"
          title="Source Information & Acknowledgements"
        >
          <Award className="w-3.5 h-3.5 text-purple-400" />
          <span className="hidden sm:inline">Source & Credits</span>
        </button>

        {/* 2D vs 3D View Switcher */}
        <div className="flex items-center bg-slate-900/90 p-1 rounded-xl border border-slate-800">
          <button
            onClick={() => onToggleView('2d')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
              activeView === '2d'
                ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            2D
          </button>
          <button
            onClick={() => onToggleView('3d')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
              activeView === '3d'
                ? 'bg-purple-500 text-slate-950 shadow-md shadow-purple-500/20'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Box className="w-3.5 h-3.5" />
            3D
          </button>
        </div>

        {/* Multi-Format Export Button */}
        <button
          onClick={onOpenExportModal}
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold text-xs shadow-lg shadow-cyan-500/20 transition-all transform active:scale-95"
        >
          <Download className="w-3.5 h-3.5 fill-current" />
          <span>Export</span>
        </button>
      </div>
    </header>
  );
}
