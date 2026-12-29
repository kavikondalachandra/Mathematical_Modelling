// MathModel Studio - Main Application Hub
// Interactive 2D & 3D Mathematical Modelling Studio for Textbook Models
// Concept & Design by K.S.Chandra 2026
// Academic Reference: "Mathematical Modeling: Models, Analysis and Applications" (2nd Edition), Sandip Banerjee, IIT Roorkee, CRC Press

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { MODEL_DATABASE, CHAPTERS } from './models/modelDatabase';
import { runSimulation } from './models/solver';
import { BENCHMARK_DATASETS } from './models/benchmarkData';
import Navbar from './components/Navbar';
import Visualizer2D from './components/Visualizer2D';
import Visualizer3D from './components/Visualizer3D';
import ControlPanel from './components/ControlPanel';
import ModelExplainer from './components/ModelExplainer';
import ModelSelectorModal from './components/ModelSelectorModal';
import ExportModal from './components/ExportModal';
import ExternalDataModal from './components/ExternalDataModal';
import AcknowledgementModal from './components/AcknowledgementModal';
import { Sparkles, Cpu, BookOpen, Layers, Award, Database, ShieldCheck } from 'lucide-react';

export default function App() {
  // 1. Active Model & Parameter State
  const [activeModelId, setActiveModelId] = useState('tiger_extinction');
  const activeModel = useMemo(() => {
    return MODEL_DATABASE.find(m => m.id === activeModelId) || MODEL_DATABASE[0];
  }, [activeModelId]);

  // Parameters dictionary initialized from defaults
  const [params, setParams] = useState(() => {
    const init = {};
    activeModel.parameters.forEach(p => {
      init[p.key] = p.default;
    });
    return init;
  });

  // External Empirical Data state (auto-checks if model has pre-loaded benchmark)
  const [externalData, setExternalData] = useState(() => {
    const bench = BENCHMARK_DATASETS['tiger_extinction'];
    return bench ? { ...bench } : null;
  });

  // Re-initialize parameters & external data whenever model changes
  useEffect(() => {
    const newParams = {};
    activeModel.parameters.forEach(p => {
      newParams[p.key] = p.default;
    });
    setParams(newParams);
    setActiveFrameIndex(0);
    setIsPlaying(true);

    // Auto-load benchmark if available for active model
    const bench = BENCHMARK_DATASETS[activeModelId];
    setExternalData(bench ? { ...bench } : null);
  }, [activeModelId]);

  // 2. Numerical Simulation State
  const [simData, setSimData] = useState(() => runSimulation(activeModel, params));

  useEffect(() => {
    const data = runSimulation(activeModel, params);
    setSimData(data);
  }, [activeModel, params]);

  // 3. Animation State & Transport
  const [isPlaying, setIsPlaying] = useState(true);
  const [activeFrameIndex, setActiveFrameIndex] = useState(0); // 0 to 100
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const animReqRef = useRef(null);
  const lastTimeRef = useRef(performance.now());

  useEffect(() => {
    const stepAnim = (now) => {
      const dt = (now - lastTimeRef.current) / 1000;
      lastTimeRef.current = now;

      if (isPlaying) {
        setActiveFrameIndex((prev) => {
          const next = prev + dt * 25 * playbackSpeed;
          return next > 100 ? 0 : next;
        });
      }
      animReqRef.current = requestAnimationFrame(stepAnim);
    };

    lastTimeRef.current = performance.now();
    animReqRef.current = requestAnimationFrame(stepAnim);

    return () => {
      if (animReqRef.current) cancelAnimationFrame(animReqRef.current);
    };
  }, [isPlaying, playbackSpeed]);

  // 4. View Modes & Modal Toggles
  const [activeView, setActiveView] = useState('2d'); // '2d' or '3d'
  const [isModelSelectorOpen, setIsModelSelectorOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isExternalDataModalOpen, setIsExternalDataModalOpen] = useState(false);
  const [isAcknowledgementModalOpen, setIsAcknowledgementModalOpen] = useState(false);

  // Reference to 2D Canvas for snapshots
  const visualizer2DRef = useRef(null);

  // Parameter Change Handler
  const handleParamChange = (key, value) => {
    setParams(prev => ({ ...prev, [key]: value }));
  };

  // Preset Applicator
  const handleApplyPreset = (presetParams) => {
    setParams(prev => ({ ...prev, ...presetParams }));
    setActiveFrameIndex(0);
  };

  return (
    <div className="min-h-screen bg-[#050811] text-slate-100 flex flex-col selection:bg-cyan-500 selection:text-slate-950 font-sans">
      {/* Top Navigation */}
      <Navbar
        activeModel={activeModel}
        onOpenModelSelector={() => setIsModelSelectorOpen(true)}
        onOpenExportModal={() => setIsExportModalOpen(true)}
        onOpenExternalDataModal={() => setIsExternalDataModalOpen(true)}
        onOpenAcknowledgementModal={() => setIsAcknowledgementModalOpen(true)}
        activeView={activeView}
        onToggleView={(view) => setActiveView(view)}
        hasExternalData={!!externalData}
      />

      {/* Quick Chapter Selector Bar */}
      <div className="bg-slate-950/70 border-b border-slate-800/80 px-4 md:px-6 py-2 overflow-x-auto flex items-center justify-between gap-3 custom-scrollbar">
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mr-2 flex items-center gap-1.5 shrink-0">
            <Layers className="w-3.5 h-3.5 text-cyan-400" />
            Chapters:
          </span>
          {CHAPTERS.map(ch => {
            const isSelected = activeModel.chapterId === ch.id;
            return (
              <button
                key={ch.id}
                onClick={() => {
                  if (ch.id !== 'all') {
                    const firstOfChapter = MODEL_DATABASE.find(m => m.chapterId === ch.id);
                    if (firstOfChapter) setActiveModelId(firstOfChapter.id);
                  } else {
                    setIsModelSelectorOpen(true);
                  }
                }}
                className={`px-3 py-1 rounded-xl text-xs font-semibold whitespace-nowrap transition-all border shrink-0 ${
                  isSelected
                    ? 'bg-cyan-500/15 text-cyan-400 border-cyan-500/50 shadow-sm'
                    : 'bg-slate-900/60 text-slate-400 border-slate-800/80 hover:text-white hover:border-slate-700'
                }`}
              >
                {ch.label}
              </button>
            );
          })}
        </div>

        {/* Creator Attribution Pill */}
        <div
          onClick={() => setIsAcknowledgementModalOpen(true)}
          className="hidden xl:flex items-center gap-2 cursor-pointer bg-slate-900/80 hover:bg-slate-800/80 px-3 py-1 rounded-xl border border-slate-800 hover:border-cyan-500/40 text-[11px] font-bold text-cyan-400/90 transition-all shadow-sm"
        >
          <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
          <span>Concept & Design by K.S.Chandra 2026</span>
        </div>
      </div>

      {/* Main Workspace Body */}
      <main className="flex-1 max-w-[1740px] w-full mx-auto p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Interactive Control Panel & Parameters (4 cols on lg) */}
        <div className="lg:col-span-4 space-y-6">
          <ControlPanel
            model={activeModel}
            params={params}
            onParamChange={handleParamChange}
            onApplyPreset={handleApplyPreset}
            isPlaying={isPlaying}
            onTogglePlay={() => setIsPlaying(!isPlaying)}
            onReset={() => setActiveFrameIndex(0)}
            playbackSpeed={playbackSpeed}
            onChangeSpeed={(s) => setPlaybackSpeed(s)}
            activeFrameIndex={activeFrameIndex}
            onScrubTimeline={(val) => setActiveFrameIndex(val)}
          />

          {/* Quick Solver & Academic Citation Meta Card */}
          <div className="bg-slate-900/50 backdrop-blur-md border border-slate-800 rounded-2xl p-4 text-xs space-y-2.5">
            <div className="flex items-center justify-between text-slate-400">
              <span className="flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5 text-cyan-400" />
                Integration Engine:
              </span>
              <span className="font-mono font-bold text-white uppercase">
                {activeModel.category === 'discrete' && 'Discrete Recurrence'}
                {activeModel.category === 'ode' && '4th-Order Runge-Kutta (RK4)'}
                {activeModel.category === 'dde' && 'Method of Steps (Memory Buffer)'}
                {activeModel.category === 'sde' && 'Euler-Maruyama (Brownian Motion)'}
                {activeModel.category === 'pde1d' && 'Finite Difference (FTCS/Leapfrog)'}
                {activeModel.category === 'pde2d' && '2D Discrete 5-Pt Laplacian ∇²'}
              </span>
            </div>

            <div className="flex items-center justify-between text-slate-400">
              <span className="flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-emerald-400" />
                Book Source Citation:
              </span>
              <span className="text-slate-300 font-medium truncate max-w-[210px]">
                {activeModel.bookRef}
              </span>
            </div>

            <div className="flex items-center justify-between text-slate-400 pt-1 border-t border-slate-800/80">
              <span className="flex items-center gap-1.5">
                <Database className="w-3.5 h-3.5 text-amber-400" />
                Empirical Calibration:
              </span>
              <button
                onClick={() => setIsExternalDataModalOpen(true)}
                className="font-bold text-amber-400 hover:text-amber-300 transition-colors"
              >
                {externalData ? 'Active (View Metrics)' : '+ Add Field Data'}
              </button>
            </div>
          </div>
        </div>

        {/* Center & Right Column: Visualizer & Explainer (8 cols on lg) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Visualizer Display (2D or 3D based on activeView) */}
          <div className="relative">
            {activeView === '2d' ? (
              <Visualizer2D
                ref={visualizer2DRef}
                model={activeModel}
                simData={simData}
                activeFrameIndex={activeFrameIndex}
                isPlaying={isPlaying}
                externalData={externalData}
              />
            ) : (
              <Visualizer3D
                model={activeModel}
                simData={simData}
                activeFrameIndex={activeFrameIndex}
                isPlaying={isPlaying}
                onTogglePlay={() => setIsPlaying(!isPlaying)}
                onReset={() => setActiveFrameIndex(0)}
              />
            )}
          </div>

          {/* Deep Mathematical Explainer Card */}
          <ModelExplainer
            model={activeModel}
            params={params}
          />
        </div>
      </main>

      {/* Footer with Creator Attribution & Complete Academic Source Citation */}
      <footer className="mt-auto border-t border-slate-800/80 bg-slate-950/90 px-6 py-4 text-xs text-slate-400 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Sparkles className="w-4 h-4 text-cyan-400 shrink-0" />
          <span>
            <strong className="text-white">Concept & Design by K.S.Chandra 2026</strong> • MathModel Studio
          </span>
        </div>
        <div className="flex items-center gap-4 text-center sm:text-right">
          <span>
            Source: <em>Mathematical Modeling: Models, Analysis and Applications (2nd Ed)</em>, <strong>Sandip Banerjee</strong> (IIT Roorkee, CRC Press)
          </span>
          <button
            onClick={() => setIsAcknowledgementModalOpen(true)}
            className="text-cyan-400 hover:text-cyan-300 font-bold underline transition-colors"
          >
            Acknowledgements
          </button>
        </div>
      </footer>

      {/* Model Selector Modal */}
      <ModelSelectorModal
        isOpen={isModelSelectorOpen}
        onClose={() => setIsModelSelectorOpen(false)}
        activeModelId={activeModelId}
        onSelectModel={(id) => setActiveModelId(id)}
      />

      {/* Multi-Format Export Modal */}
      <ExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        model={activeModel}
        params={params}
        simData={simData}
        canvasRef={visualizer2DRef}
        externalData={externalData}
      />

      {/* External Empirical Data Modal */}
      <ExternalDataModal
        isOpen={isExternalDataModalOpen}
        onClose={() => setIsExternalDataModalOpen(false)}
        model={activeModel}
        simData={simData}
        externalData={externalData}
        onSaveExternalData={(data) => setExternalData(data)}
        onClearExternalData={() => setExternalData(null)}
      />

      {/* Source & Acknowledgements Modal */}
      <AcknowledgementModal
        isOpen={isAcknowledgementModalOpen}
        onClose={() => setIsAcknowledgementModalOpen(false)}
      />
    </div>
  );
}
