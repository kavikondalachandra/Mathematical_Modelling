// External Data Input & Model Verification Modal
// Allows loading empirical / laboratory data to calibrate, verify, and validate mathematical models

import React, { useState, useEffect } from 'react';
import { X, Upload, Database, CheckCircle2, AlertCircle, FileSpreadsheet, Sparkles, Trash2, ArrowRight } from 'lucide-react';
import { BENCHMARK_DATASETS, computeModelFitMetrics } from '../models/benchmarkData';

export default function ExternalDataModal({
  isOpen,
  onClose,
  model,
  simData,
  externalData,
  onSaveExternalData,
  onClearExternalData
}) {
  const [selectedVarKey, setSelectedVarKey] = useState(model.variables[0]?.key || 'x');
  const [inputMode, setInputMode] = useState('benchmark'); // 'benchmark', 'paste', 'file'
  const [rawText, setRawText] = useState('');
  const [parsedPoints, setParsedPoints] = useState([]);
  const [datasetTitle, setDatasetTitle] = useState('');
  const [parseError, setParseError] = useState(null);

  // Check if a pre-loaded benchmark exists for this model
  const benchmark = BENCHMARK_DATASETS[model.id];

  // Initialize from existing externalData or benchmark
  useEffect(() => {
    if (externalData && externalData.points) {
      setParsedPoints(externalData.points);
      setSelectedVarKey(externalData.varKey || model.variables[0]?.key);
      setDatasetTitle(externalData.title || 'Custom Empirical Dataset');
      setRawText(externalData.points.map(p => `${p.t}, ${p.val}`).join('\n'));
    } else if (benchmark) {
      setParsedPoints(benchmark.points);
      setSelectedVarKey(benchmark.varKey);
      setDatasetTitle(benchmark.title);
      setRawText(benchmark.points.map(p => `${p.t}, ${p.val}`).join('\n'));
    } else {
      setParsedPoints([]);
      setDatasetTitle('');
      setRawText('');
    }
  }, [model.id, externalData, isOpen]);

  // Compute live verification fit metrics
  const fitMetrics = computeModelFitMetrics(
    parsedPoints,
    simData?.timeSeries || [],
    selectedVarKey
  );

  // Parse pasted CSV or tabular text
  const handleParseText = (text) => {
    setRawText(text);
    setParseError(null);
    try {
      const lines = text.trim().split(/\r?\n/);
      const points = [];

      for (let line of lines) {
        const clean = line.trim();
        if (!clean || clean.startsWith('#')) continue;

        // Split by comma, tab, or space
        const parts = clean.split(/[,\t\s]+/).filter(Boolean);
        if (parts.length >= 2) {
          const t = parseFloat(parts[0]);
          const val = parseFloat(parts[1]);
          if (!isNaN(t) && !isNaN(val)) {
            points.push({ t, val });
          }
        }
      }

      if (points.length === 0 && text.trim().length > 0) {
        setParseError('Could not find numeric "Time, Value" pairs.');
      } else {
        setParsedPoints(points);
      }
    } catch (e) {
      setParseError('Parsing error: ' + e.message);
    }
  };

  // Handle File Upload (.csv, .txt)
  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setDatasetTitle(file.name.replace(/\.[^/.]+$/, ''));
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result;
      if (typeof content === 'string') {
        handleParseText(content);
        setInputMode('paste');
      }
    };
    reader.readAsText(file);
  };

  // Load benchmark dataset
  const handleLoadBenchmark = () => {
    if (!benchmark) return;
    setParsedPoints(benchmark.points);
    setSelectedVarKey(benchmark.varKey);
    setDatasetTitle(benchmark.title);
    setRawText(benchmark.points.map(p => `${p.t}, ${p.val}`).join('\n'));
    setParseError(null);
  };

  // Save / Apply to simulator
  const handleApply = () => {
    if (parsedPoints.length === 0) {
      alert('Please enter or load at least one data point.');
      return;
    }
    onSaveExternalData({
      title: datasetTitle || 'Observed Data',
      varKey: selectedVarKey,
      points: parsedPoints,
      fitMetrics
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-3xl max-h-[90vh] bg-slate-900 border border-slate-700/80 rounded-3xl p-6 shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">External Data Input & Model Verification</h3>
              <p className="text-xs text-slate-400">
                Calibrate theoretical simulation against real-world experimental & field observations
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Input Mode Selector & Variable Matcher */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          {/* Target Variable Dropdown */}
          <div className="bg-slate-950/50 p-3 rounded-2xl border border-slate-800">
            <label className="block text-xs font-semibold text-slate-400 mb-1.5">
              Target Model State Variable to Compare:
            </label>
            <select
              value={selectedVarKey}
              onChange={(e) => setSelectedVarKey(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-cyan-300 font-bold outline-none"
            >
              {model.variables.map(v => (
                <option key={v.key} value={v.key}>
                  {v.name} ({v.key}) [{v.unit || 'units'}]
                </option>
              ))}
            </select>
          </div>

          {/* Dataset Title Input */}
          <div className="bg-slate-950/50 p-3 rounded-2xl border border-slate-800">
            <label className="block text-xs font-semibold text-slate-400 mb-1.5">
              Empirical Dataset Title / Citation:
            </label>
            <input
              type="text"
              placeholder="e.g. Field Census 2024 or Lab Thermocouple Sensor"
              value={datasetTitle}
              onChange={(e) => setDatasetTitle(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white outline-none"
            />
          </div>
        </div>

        {/* Method Switcher Tabs */}
        <div className="flex items-center gap-2 mb-3 text-xs">
          {benchmark && (
            <button
              onClick={() => {
                setInputMode('benchmark');
                handleLoadBenchmark();
              }}
              className={`px-3 py-1.5 rounded-xl font-semibold border flex items-center gap-1.5 transition-all ${
                inputMode === 'benchmark'
                  ? 'bg-cyan-500 text-slate-950 border-cyan-400 shadow-md'
                  : 'bg-slate-950/40 text-slate-400 border-slate-800 hover:text-white'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              Pre-Loaded Real-World Benchmark
            </button>
          )}

          <button
            onClick={() => setInputMode('paste')}
            className={`px-3 py-1.5 rounded-xl font-semibold border flex items-center gap-1.5 transition-all ${
              inputMode === 'paste'
                ? 'bg-cyan-500 text-slate-950 border-cyan-400 shadow-md'
                : 'bg-slate-950/40 text-slate-400 border-slate-800 hover:text-white'
            }`}
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            Paste CSV / Text Data
          </button>

          <label
            className="px-3 py-1.5 rounded-xl font-semibold border bg-slate-950/40 text-slate-400 border-slate-800 hover:text-white cursor-pointer flex items-center gap-1.5 transition-all"
          >
            <Upload className="w-3.5 h-3.5" />
            Upload File (.csv / .txt)
            <input
              type="file"
              accept=".csv,.txt,.tsv"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>
        </div>

        {/* Benchmark Info Banner if in benchmark mode */}
        {inputMode === 'benchmark' && benchmark && (
          <div className="mb-3 p-3 bg-cyan-950/30 border border-cyan-500/40 rounded-2xl text-xs text-cyan-300">
            <div className="font-bold flex items-center gap-1.5 text-white">
              <CheckCircle2 className="w-4 h-4 text-cyan-400" />
              {benchmark.title}
            </div>
            <div className="text-slate-400 mt-1">{benchmark.description}</div>
            <div className="text-[11px] text-cyan-400/80 mt-1 italic">Source: {benchmark.source}</div>
          </div>
        )}

        {/* Text Area for Data Entry / Preview */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1 overflow-hidden min-h-[200px]">
          {/* Editor Column */}
          <div className="flex flex-col">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-400 mb-1.5">
              <span>Data Points Format: (Time, Observed Value)</span>
              <span>{parsedPoints.length} points</span>
            </div>
            <textarea
              value={rawText}
              onChange={(e) => handleParseText(e.target.value)}
              placeholder="0, 150&#10;2, 141&#10;4, 133&#10;6, 125..."
              className="flex-1 w-full bg-slate-950/70 border border-slate-800 rounded-xl p-3 font-mono text-xs text-cyan-300 outline-none focus:border-cyan-500 custom-scrollbar resize-none"
            />
            {parseError && (
              <div className="text-rose-400 text-xs mt-1.5 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" />
                {parseError}
              </div>
            )}
          </div>

          {/* Verification Statistics & Residuals Column */}
          <div className="flex flex-col bg-slate-950/40 border border-slate-800 rounded-2xl p-4 overflow-hidden">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-400" />
              Goodness-of-Fit Verification
            </div>

            {fitMetrics ? (
              <div className="space-y-3 flex-1 flex flex-col overflow-hidden">
                {/* 3 Metric Badges */}
                <div className="grid grid-cols-3 gap-2">
                  <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-center">
                    <div className="text-[10px] text-slate-500 font-bold uppercase">R² Fit</div>
                    <div className="text-base font-extrabold text-cyan-400 font-mono">
                      {fitMetrics.rSquared}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-center">
                    <div className="text-[10px] text-slate-500 font-bold uppercase">RMSE</div>
                    <div className="text-base font-extrabold text-purple-400 font-mono">
                      {fitMetrics.rmse}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-center">
                    <div className="text-[10px] text-slate-500 font-bold uppercase">MAE</div>
                    <div className="text-base font-extrabold text-emerald-400 font-mono">
                      {fitMetrics.mae}
                    </div>
                  </div>
                </div>

                <div className={`text-xs font-semibold ${fitMetrics.qualityColor} flex items-center gap-1.5`}>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {fitMetrics.quality}
                </div>

                {/* Residuals Table Preview */}
                <div className="flex-1 overflow-y-auto custom-scrollbar border border-slate-800/80 rounded-xl bg-slate-950/60">
                  <table className="w-full text-[11px] text-left">
                    <thead className="bg-slate-900/90 sticky top-0 text-slate-400 font-semibold border-b border-slate-800">
                      <tr>
                        <th className="p-1.5">Time</th>
                        <th className="p-1.5 text-cyan-400">Observed</th>
                        <th className="p-1.5 text-purple-400">Model</th>
                        <th className="p-1.5 text-slate-400">Residual</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 font-mono">
                      {fitMetrics.validPairs.map((pair, idx) => (
                        <tr key={idx} className="hover:bg-slate-900/40">
                          <td className="p-1.5 text-slate-300">{pair.t}</td>
                          <td className="p-1.5 text-cyan-300 font-bold">{pair.observed}</td>
                          <td className="p-1.5 text-purple-300">{pair.predicted.toFixed(2)}</td>
                          <td className="p-1.5 text-slate-400">{pair.error.toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <div className="flex-1 flex items-center justify-center text-slate-500 text-xs text-center p-4">
                Enter or load data points to see real-time statistical model verification.
              </div>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="pt-4 mt-4 border-t border-slate-800 flex items-center justify-between">
          <button
            onClick={() => {
              onClearExternalData();
              setParsedPoints([]);
              setRawText('');
              setDatasetTitle('');
            }}
            className="flex items-center gap-1.5 text-xs text-rose-400 hover:text-rose-300 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear External Data
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleApply}
              className="flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-bold bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-lg shadow-cyan-500/20 transition-all"
            >
              <span>Apply & Superimpose on Visualizer</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
