// Model Explainer Component with KaTeX Math Formulation and Textbook Analysis

import React, { useMemo } from 'react';
import katex from 'katex';
import { BookOpen, CheckCircle, Info, Sparkles, Layers, Sliders } from 'lucide-react';

export default function ModelExplainer({ model, params }) {
  // Render LaTeX Equations safely with KaTeX
  const renderedEquations = useMemo(() => {
    if (!model.equationsLatex) return [];
    return model.equationsLatex.map(eq => {
      try {
        return {
          latex: eq,
          html: katex.renderToString(eq, {
            displayMode: true,
            throwOnError: false
          })
        };
      } catch (e) {
        return { latex: eq, html: `<span class="text-rose-400 font-mono">${eq}</span>` };
      }
    });
  }, [model.equationsLatex]);

  // Convert markdown-style notes into structured rich HTML with KaTeX math rendering
  const formattedExplainerHTML = useMemo(() => {
    if (!model.explainer) return '';
    let text = model.explainer;

    // Replace display math $$...$$
    text = text.replace(/\$\$(.*?)\$\$/gs, (_, eq) => {
      try {
        const rendered = katex.renderToString(eq.trim(), { displayMode: true, throwOnError: false });
        return `<div class="my-3 p-3 bg-slate-900/90 border border-cyan-500/30 rounded-xl overflow-x-auto shadow-inner text-cyan-300 font-mono text-sm">${rendered}</div>`;
      } catch {
        return `<pre class="my-2 p-2 bg-slate-900 text-cyan-300">${eq}</pre>`;
      }
    });

    // Replace inline math $...$
    text = text.replace(/\$(.*?)\$/g, (_, eq) => {
      try {
        return katex.renderToString(eq.trim(), { displayMode: false, throwOnError: false });
      } catch {
        return `<code class="text-cyan-300">${eq}</code>`;
      }
    });

    // Headings
    text = text.replace(/^### (.*$)/gim, '<h3 class="text-base font-bold text-cyan-400 mt-5 mb-2 flex items-center gap-2 border-b border-slate-700/50 pb-1">$1</h3>');
    text = text.replace(/^## (.*$)/gim, '<h2 class="text-lg font-bold text-white mt-6 mb-3">$1</h2>');

    // Bold & Italic
    text = text.replace(/\*\*(.*?)\*\*/g, '<strong class="text-white font-semibold">$1</strong>');
    text = text.replace(/\*(.*?)\*/g, '<em class="text-slate-300">$1</em>');

    // Paragraphs
    text = text.replace(/\n\n/g, '</p><p class="text-slate-300 leading-relaxed mb-3 text-sm">');
    text = text.replace(/\n/g, '<br/>');

    return `<p class="text-slate-300 leading-relaxed mb-3 text-sm">${text}</p>`;
  }, [model.explainer]);

  return (
    <div className="bg-slate-900/70 backdrop-blur-xl border border-slate-800 rounded-2xl p-6 shadow-2xl">
      {/* Title & Citation Header */}
      <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-5 mb-6">
        <div>
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span className="px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
              {model.chapterId.toUpperCase()}
            </span>
            <span className="px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider rounded-full bg-purple-500/10 text-purple-400 border border-purple-500/30">
              {model.category.toUpperCase()}
            </span>
            <span className="flex items-center gap-1 text-xs text-slate-400 font-medium">
              <BookOpen className="w-3.5 h-3.5 text-emerald-400" />
              {model.bookRef}
            </span>
          </div>
          <h2 className="text-2xl font-extrabold text-white tracking-tight">{model.name}</h2>
          <p className="text-slate-400 text-sm mt-1">{model.tagline}</p>
        </div>
      </div>

      {/* Governing Equations Block */}
      <div className="mb-6">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-cyan-400" />
          Governing Mathematical Equations
        </h3>
        <div className="space-y-3">
          {renderedEquations.map((eq, idx) => (
            <div
              key={idx}
              className="p-4 bg-slate-950/70 border border-slate-800 rounded-xl overflow-x-auto shadow-inner hover:border-cyan-500/40 transition-colors"
              dangerouslySetInnerHTML={{ __html: eq.html }}
            />
          ))}
        </div>
      </div>

      {/* Parameters & Variables Grid */}
      <div className="mb-6">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-2">
          <Sliders className="w-4 h-4 text-purple-400" />
          State Variables & Model Parameters
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {/* Variables */}
          <div className="p-3.5 bg-slate-950/50 border border-slate-800/80 rounded-xl">
            <div className="text-xs font-semibold text-slate-400 mb-2">State Variables</div>
            <div className="space-y-1.5">
              {model.variables.map(v => (
                <div key={v.key} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: v.color }} />
                    <span className="font-semibold text-white">{v.name}</span>
                  </div>
                  <span className="text-slate-500 font-mono">{v.unit || 'dimensionless'}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Active Parameters List */}
          <div className="p-3.5 bg-slate-950/50 border border-slate-800/80 rounded-xl">
            <div className="text-xs font-semibold text-slate-400 mb-2">Key Parameter Bounds</div>
            <div className="space-y-1.5">
              {model.parameters.slice(0, 4).map(p => (
                <div key={p.key} className="flex items-center justify-between text-xs">
                  <span className="text-slate-300 font-mono">{p.key}</span>
                  <span className="text-cyan-400 font-mono font-bold">
                    {params[p.key] !== undefined ? params[p.key] : p.default}
                  </span>
                  <span className="text-slate-500 text-[11px] truncate max-w-[140px]">{p.desc}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Deep Dive Analysis & Textbook Interpretation */}
      <div className="border-t border-slate-800 pt-5">
        <div
          className="explainer-content prose prose-invert max-w-none text-slate-300"
          dangerouslySetInnerHTML={{ __html: formattedExplainerHTML }}
        />
      </div>

      {/* Textbook Citation Footer */}
      <div className="mt-6 pt-4 border-t border-slate-800/60 flex items-center justify-between text-xs text-slate-500">
        <span>Textbook: <em>Mathematical Modeling: Models, Analysis and Applications</em></span>
        <span className="font-mono text-cyan-400/80">{model.bookRef}</span>
      </div>
    </div>
  );
}
