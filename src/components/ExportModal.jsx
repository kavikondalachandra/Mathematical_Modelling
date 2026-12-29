// Export Modal: Allows user to download outputs in Word (.doc), PDF (.pdf), Infographic (.png), and Interactive HTML (.html)

import React, { useState } from 'react';
import { X, FileText, Download, Sparkles, Code, Image as ImageIcon, CheckCircle, Loader2 } from 'lucide-react';
import { exportToWord, exportToPDF, exportToInfographic, exportToInteractiveHTML } from '../utils/exportEngine';

export default function ExportModal({
  isOpen,
  onClose,
  model,
  params,
  simData,
  canvasRef,
  externalData = null
}) {
  const [downloadingFormat, setDownloadingFormat] = useState(null);
  const [completedFormat, setCompletedFormat] = useState(null);

  if (!isOpen) return null;

  const handleExport = async (format) => {
    setDownloadingFormat(format);
    setCompletedFormat(null);

    try {
      const canvasEl = canvasRef?.current?.getCanvas ? canvasRef.current.getCanvas() : null;

      if (format === 'word') {
        exportToWord(model, params, simData, externalData);
      } else if (format === 'pdf') {
        await exportToPDF(model, params, canvasEl, externalData);
      } else if (format === 'infographic') {
        await exportToInfographic(model, params, simData, canvasEl, externalData);
      } else if (format === 'html') {
        exportToInteractiveHTML(model, params, externalData);
      }

      setCompletedFormat(format);
      setTimeout(() => setCompletedFormat(null), 3000);
    } catch (err) {
      console.error('Export error:', err);
      alert('Error during export: ' + err.message);
    } finally {
      setDownloadingFormat(null);
    }
  };

  const formats = [
    {
      id: 'html',
      name: 'Interactive HTML',
      ext: '.html',
      desc: 'Self-contained zero-dependency webpage with real-time interactive parameter sliders, 2D/3D visualizer & KaTeX math. Runs offline without any server!',
      badge: 'Interactive',
      badgeColor: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
      icon: Code,
      iconColor: 'text-emerald-400'
    },
    {
      id: 'infographic',
      name: 'High-Res Infographic',
      ext: '.png',
      desc: '1200×1600 retina poster summarizing model equations, 2D/3D visual snapshot, active parameter badges, metric cards, and textbook takeaways.',
      badge: 'Visual Poster',
      badgeColor: 'bg-purple-500/10 text-purple-400 border-purple-500/30',
      icon: ImageIcon,
      iconColor: 'text-purple-400'
    },
    {
      id: 'pdf',
      name: 'Publication PDF',
      ext: '.pdf',
      desc: 'Formal academic technical report formatted with headers, mathematical formulations, parameter tables, embedded visualizer snapshot & stability diagnosis.',
      badge: 'Document',
      badgeColor: 'bg-rose-500/10 text-rose-400 border-rose-500/30',
      icon: FileText,
      iconColor: 'text-rose-400'
    },
    {
      id: 'word',
      name: 'Microsoft Word',
      ext: '.doc',
      desc: 'Word-compatible technical report featuring full governing equations, parameters matrix, trajectory time-series sample data table, and analytical notes.',
      badge: 'Editable',
      badgeColor: 'bg-blue-500/10 text-blue-400 border-blue-500/30',
      icon: FileText,
      iconColor: 'text-blue-400'
    }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-700/80 rounded-3xl p-6 shadow-2xl overflow-hidden">
        {/* Glow ambient background accent */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-5">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
              <Download className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Export & Download Simulation</h3>
              <p className="text-xs text-slate-400">
                Choose your desired format for <span className="text-cyan-400 font-semibold">{model.name}</span>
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

        {/* Format Selection Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 mb-6">
          {formats.map((fmt) => {
            const Icon = fmt.icon;
            const isDownloading = downloadingFormat === fmt.id;
            const isDone = completedFormat === fmt.id;

            return (
              <div
                key={fmt.id}
                className="relative flex flex-col justify-between p-4 rounded-2xl bg-slate-950/60 border border-slate-800 hover:border-cyan-500/50 hover:bg-slate-950/90 transition-all group"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Icon className={`w-5 h-5 ${fmt.iconColor}`} />
                      <span className="font-bold text-sm text-white group-hover:text-cyan-400 transition-colors">
                        {fmt.name}
                      </span>
                    </div>
                    <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full border ${fmt.badgeColor}`}>
                      {fmt.badge}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed mb-4">
                    {fmt.desc}
                  </p>
                </div>

                <button
                  onClick={() => handleExport(fmt.id)}
                  disabled={isDownloading}
                  className={`w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-bold transition-all shadow-md ${
                    isDone
                      ? 'bg-emerald-500 text-slate-950'
                      : isDownloading
                      ? 'bg-slate-800 text-slate-400 cursor-wait'
                      : 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-cyan-500/20'
                  }`}
                >
                  {isDownloading ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      Generating...
                    </>
                  ) : isDone ? (
                    <>
                      <CheckCircle className="w-3.5 h-3.5" />
                      Downloaded!
                    </>
                  ) : (
                    <>
                      <Download className="w-3.5 h-3.5" />
                      Download {fmt.ext}
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>

        {/* Modal Footer Note */}
        <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-500">
          <span>All 4 formats generated locally in your browser.</span>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white font-semibold transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
