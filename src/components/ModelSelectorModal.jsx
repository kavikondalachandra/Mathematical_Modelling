// Model Selector Modal: Search, Chapter Filtering, and Model Selection Catalog

import React, { useState, useMemo } from 'react';
import { X, Search, BookOpen, ChevronRight, Sparkles, Filter } from 'lucide-react';
import { MODEL_DATABASE, CHAPTERS } from '../models/modelDatabase';

export default function ModelSelectorModal({
  isOpen,
  onClose,
  activeModelId,
  onSelectModel
}) {
  const [selectedChapter, setSelectedChapter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Filtered models
  const filteredModels = useMemo(() => {
    return MODEL_DATABASE.filter(m => {
      const matchChapter = selectedChapter === 'all' || m.chapterId === selectedChapter;
      const q = searchQuery.toLowerCase().trim();
      if (!q) return matchChapter;

      const matchName = m.name.toLowerCase().includes(q);
      const matchTagline = (m.tagline || '').toLowerCase().includes(q);
      const matchRef = (m.bookRef || '').toLowerCase().includes(q);
      const matchCat = (m.category || '').toLowerCase().includes(q);

      return matchChapter && (matchName || matchTagline || matchRef || matchCat);
    });
  }, [selectedChapter, searchQuery]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-4xl max-h-[85vh] bg-slate-900 border border-slate-700/80 rounded-3xl p-6 shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">Mathematical Model Catalog</h3>
              <p className="text-xs text-slate-400">
                Explore 30+ canonical models from <em>Mathematical Modeling: Models, Analysis and Applications</em>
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

        {/* Search & Chapter Filter Tabs */}
        <div className="space-y-3 mb-4">
          {/* Search Bar */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by model name, phenomenon, or equation..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-950/60 border border-slate-800 focus:border-cyan-500 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 outline-none transition-all"
            />
          </div>

          {/* Chapter Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 custom-scrollbar text-xs">
            {CHAPTERS.map(ch => (
              <button
                key={ch.id}
                onClick={() => setSelectedChapter(ch.id)}
                className={`px-3 py-1.5 rounded-xl font-semibold whitespace-nowrap transition-all border ${
                  selectedChapter === ch.id
                    ? 'bg-cyan-500 text-slate-950 border-cyan-400 shadow-md shadow-cyan-500/20'
                    : 'bg-slate-950/40 text-slate-400 border-slate-800 hover:border-slate-700 hover:text-white'
                }`}
              >
                {ch.label}
              </button>
            ))}
          </div>
        </div>

        {/* Models List Grid */}
        <div className="flex-1 overflow-y-auto pr-1 space-y-2.5 custom-scrollbar">
          {filteredModels.length === 0 ? (
            <div className="text-center py-12 text-slate-500 text-sm">
              No models found matching your search.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredModels.map(m => {
                const isSelected = m.id === activeModelId;
                return (
                  <div
                    key={m.id}
                    onClick={() => {
                      onSelectModel(m.id);
                      onClose();
                    }}
                    className={`cursor-pointer p-4 rounded-2xl border transition-all text-left flex flex-col justify-between group ${
                      isSelected
                        ? 'bg-cyan-950/30 border-cyan-500/80 shadow-lg shadow-cyan-950/50'
                        : 'bg-slate-950/50 border-slate-800/80 hover:border-slate-700 hover:bg-slate-950/80'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                          {m.chapterId.toUpperCase()} • {m.category.toUpperCase()}
                        </span>
                        {isSelected && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-cyan-500 text-slate-950">
                            Active
                          </span>
                        )}
                      </div>

                      <h4 className="text-sm font-bold text-white group-hover:text-cyan-400 transition-colors">
                        {m.name}
                      </h4>
                      <p className="text-xs text-slate-400 line-clamp-2 mt-1">
                        {m.tagline}
                      </p>
                    </div>

                    <div className="mt-3 pt-2.5 border-t border-slate-800/60 flex items-center justify-between text-[11px] text-slate-500">
                      <span className="truncate max-w-[200px]">{m.bookRef}</span>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-cyan-400 group-hover:translate-x-0.5 transition-all" />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-500 mt-2">
          <span>Showing {filteredModels.length} models across 5 textbook chapters</span>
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
