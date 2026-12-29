// Source Information & Acknowledgements Modal
// Concept & Design by K.S.Chandra 2026

import React from 'react';
import { X, Award, BookOpen, Sparkles, Heart, Building2, CheckCircle2, ShieldCheck, Layers } from 'lucide-react';

export default function AcknowledgementModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-700/80 rounded-3xl p-6 md:p-8 shadow-2xl flex flex-col overflow-hidden">
        {/* Glow Ambient Highlights */}
        <div className="absolute top-0 right-0 w-72 h-72 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-72 h-72 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-gradient-to-tr from-cyan-500 to-purple-600 p-0.5 text-white">
              <div className="bg-slate-950 p-2 rounded-[14px]">
                <Award className="w-5 h-5 text-cyan-400" />
              </div>
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">Source & Acknowledgements</h3>
              <p className="text-xs text-slate-400">Academic Citation, Provenance & Creative Attribution</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Creator Honor Card */}
        <div className="mb-6 p-5 rounded-2xl bg-gradient-to-r from-cyan-950/40 via-purple-950/30 to-slate-900 border border-cyan-500/40 shadow-xl relative overflow-hidden">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-500 via-blue-500 to-purple-600 p-0.5 shadow-lg shadow-cyan-500/20 shrink-0">
              <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-cyan-400 animate-pulse" />
              </div>
            </div>
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" />
                Creative & Architectural Direction
              </div>
              <h2 className="text-2xl font-black text-white tracking-tight mt-0.5">
                Concept & Design by K.S.Chandra 2026
              </h2>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                Conceptualized and architected as an interactive, multi-dimensional simulation studio transforming classical mathematical modelling into an accessible, vibrant, visual, and practical laboratory.
              </p>
            </div>
          </div>
        </div>

        {/* Academic Source Information Card */}
        <div className="space-y-4 mb-6">
          <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400 mb-2">
              <BookOpen className="w-4 h-4" />
              Foundational Textbook Reference
            </div>
            <div className="text-sm font-bold text-white">
              Mathematical Modeling: Models, Analysis and Applications
            </div>
            <div className="text-xs text-slate-300 mt-1">
              Second Edition
            </div>
            <div className="mt-3 pt-3 border-t border-slate-800/80 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-slate-500 block">Author:</span>
                <span className="font-semibold text-slate-200">Sandip Banerjee</span>
                <span className="text-slate-400 block text-[11px]">Indian Institute of Technology (IIT) Roorkee, India</span>
              </div>
              <div>
                <span className="text-slate-500 block">Publisher & Imprint:</span>
                <span className="font-semibold text-slate-200">CRC Press • Taylor & Francis Group</span>
                <span className="text-slate-400 block text-[11px]">A Chapman & Hall Book (Boca Raton, London, New York)</span>
              </div>
            </div>
          </div>

          {/* Core Objectives & Verification Card */}
          <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 text-xs text-slate-300 space-y-2">
            <div className="font-bold text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-cyan-400" />
              Scope of Mathematical Coverage:
            </div>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-slate-400">
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                Ch 2: Difference Equations & Cobweb Chaos
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                Ch 3: Continuous ODEs & RK4 Attractors
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                Ch 4: Spatial 2D PDEs & Morphogenesis
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                Ch 5: Delay DDEs & Cheyne-Stokes Cycles
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                Ch 6: Stochastic SDEs & Brownian Motion
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                Practical Empirical Calibration & Verification
              </li>
            </ul>
          </div>
        </div>

        {/* Footer */}
        <div className="pt-4 border-t border-slate-800 flex items-center justify-between text-xs text-slate-500">
          <span>MathModel Studio • 2026 Edition</span>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold transition-all shadow-md shadow-cyan-500/20"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
