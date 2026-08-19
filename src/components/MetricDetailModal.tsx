import React from 'react';
import { X, Calculator, Sparkles, Target, HelpCircle, CheckCircle2, Lightbulb } from 'lucide-react';
import type { GlossaryItem } from '../types';

interface MetricDetailModalProps {
  item: GlossaryItem | null;
  onClose: () => void;
}

export const MetricDetailModal: React.FC<MetricDetailModalProps> = ({ item, onClose }) => {
  if (!item) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
      <div 
        className="relative w-full max-w-xl bg-white border border-slate-300 rounded-xl p-6 shadow-2xl overflow-hidden text-slate-800"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-slate-100 text-slate-700 border border-slate-200">
              {item.badge === 'CALCULATED' ? <Calculator className="w-5 h-5" /> : <Sparkles className="w-5 h-5" />}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-slate-900">{item.name}</h3>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-300 uppercase tracking-wider">
                  {item.badge}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">{item.category}</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="space-y-3.5 text-xs sm:text-sm text-slate-700 pt-4 max-h-[75vh] overflow-y-auto">
          {/* What It Measures */}
          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1 flex items-center gap-1.5">
              <HelpCircle className="w-3.5 h-3.5 text-slate-500" /> What It Measures
            </h4>
            <p className="text-slate-800 leading-relaxed">{item.whatItMeasures || item.shortDef}</p>
          </div>

          {/* How It Is Calculated / Works */}
          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1 flex items-center gap-1.5">
              <Calculator className="w-3.5 h-3.5 text-slate-500" /> How It Works / How It Is Calculated
            </h4>
            <p className="text-slate-800 leading-relaxed mb-2">{item.howItWorks}</p>
            {item.formula && (
              <div className="font-mono text-xs text-slate-900 bg-slate-200/80 p-2 rounded border border-slate-300">
                {item.formula}
              </div>
            )}
          </div>

          {/* Why It Matters */}
          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1 flex items-center gap-1.5">
              <Target className="w-3.5 h-3.5 text-slate-500" /> Why It Matters
            </h4>
            <p className="text-slate-800 leading-relaxed">{item.whyItMatters}</p>
          </div>

          {/* Benchmark Range */}
          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-slate-500" /> Benchmark Range
            </h4>
            <p className="text-slate-800 leading-relaxed">{item.gamingBenchmark}</p>
          </div>

          {/* Pro Tip if available */}
          {item.proTip && (
            <div className="p-3 rounded-lg bg-slate-100 border border-slate-200 flex items-start gap-2 text-xs text-slate-700">
              <Lightbulb className="w-4 h-4 text-slate-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-slate-900">Optimization Note: </span>
                {item.proTip}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="mt-5 pt-3 border-t border-slate-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors border border-slate-300"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
