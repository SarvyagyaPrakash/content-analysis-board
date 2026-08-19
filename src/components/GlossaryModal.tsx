import React, { useState, useMemo } from 'react';
import { X, Search, Calculator, Sparkles, BookOpen, Layers, ExternalLink } from 'lucide-react';
import { GLOSSARY_METRICS } from '../data/glossaryData';
import type { GlossaryItem } from '../types';

interface GlossaryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectMetric?: (item: GlossaryItem) => void;
}

export const GlossaryModal: React.FC<GlossaryModalProps> = ({ isOpen, onClose, onSelectMetric }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<'All' | 'Calculated Metric' | 'AI Qualitative Dimension' | 'Growth & Retention'>('All');

  const filteredMetrics = useMemo(() => {
    return GLOSSARY_METRICS.filter((item) => {
      const matchesSearch = 
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.shortDef.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.whatItMeasures.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.howItWorks.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesCategory = activeCategory === 'All' || item.category === activeCategory;

      return matchesSearch && matchesCategory;
    });
  }, [searchQuery, activeCategory]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
      <div 
        className="relative w-full max-w-4xl max-h-[90vh] bg-white border border-slate-300 rounded-xl shadow-2xl flex flex-col overflow-hidden text-slate-800"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="p-5 border-b border-slate-200 flex items-center justify-between gap-4 bg-slate-50">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-slate-200 text-slate-700">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Marketing Metrics & Dimensions Glossary
              </h2>
              <p className="text-xs text-slate-500">
                Definitions, arithmetic formulas, and evaluation benchmarks.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search & Filter Toolbar */}
        <div className="p-4 border-b border-slate-200 bg-white flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search metrics (CTR, CPI, Hook...)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:border-slate-500"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
            {(['All', 'Calculated Metric', 'AI Qualitative Dimension', 'Growth & Retention'] as const).map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                  activeCategory === cat
                    ? 'bg-slate-900 text-white font-semibold'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cat === 'All' ? 'All Metrics' : cat}
              </button>
            ))}
          </div>
        </div>

        {/* List of Metric Cards */}
        <div className="p-4 sm:p-5 overflow-y-auto flex-1 space-y-3.5 bg-slate-50/50">
          {filteredMetrics.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              <Layers className="w-8 h-8 mx-auto mb-2 opacity-40" />
              <p className="text-xs">No metrics found matching &quot;{searchQuery}&quot;</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {filteredMetrics.map((item) => (
                <div
                  key={item.id}
                  className="p-4 rounded-xl bg-white border border-slate-200 hover:border-slate-300 transition-all flex flex-col justify-between shadow-sm"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200 uppercase tracking-wider">
                          {item.badge}
                        </span>
                        <h3 className="text-base font-bold text-slate-900 mt-1">
                          {item.name}
                        </h3>
                      </div>
                      <div className="p-1.5 rounded bg-slate-100 text-slate-600">
                        {item.badge === 'CALCULATED' ? <Calculator className="w-3.5 h-3.5" /> : <Sparkles className="w-3.5 h-3.5" />}
                      </div>
                    </div>

                    {/* What It Measures */}
                    <div>
                      <span className="text-[10px] font-bold uppercase text-slate-500 block mb-0.5">What it measures</span>
                      <p className="text-xs text-slate-700 leading-relaxed">
                        {item.whatItMeasures}
                      </p>
                    </div>

                    {/* How It Works */}
                    <div>
                      <span className="text-[10px] font-bold uppercase text-slate-500 block mb-0.5">How it works</span>
                      <p className="text-xs text-slate-700 leading-relaxed">
                        {item.howItWorks}
                      </p>
                    </div>

                    {item.formula && (
                      <div className="p-2 rounded bg-slate-100 font-mono text-[11px] text-slate-900 border border-slate-200">
                        {item.formula}
                      </div>
                    )}

                    <div className="p-2 rounded bg-slate-50 border border-slate-200 text-xs text-slate-700">
                      <span className="font-semibold text-slate-900 block text-[10px] uppercase mb-0.5">
                        Benchmark:
                      </span>
                      {item.gamingBenchmark}
                    </div>
                  </div>

                  <div className="pt-2.5 mt-2.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                    <span className="text-[10px]">{item.category}</span>
                    {onSelectMetric && (
                      <button
                        onClick={() => {
                          onSelectMetric(item);
                          onClose();
                        }}
                        className="text-slate-900 hover:text-slate-700 flex items-center gap-1 font-semibold text-xs"
                      >
                        Details <ExternalLink className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-3.5 border-t border-slate-200 bg-white flex items-center justify-between text-xs text-slate-500">
          <span>{GLOSSARY_METRICS.length} Essential Marketing Metrics</span>
          <button
            onClick={onClose}
            className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg font-medium transition-colors border border-slate-300"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
