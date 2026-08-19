import React, { useState } from 'react';
import { Calculator, Sparkles, HelpCircle, ChevronRight, X, Info } from 'lucide-react';

interface OnboardingBannerProps {
  onOpenGlossary: () => void;
}

export const OnboardingBanner: React.FC<OnboardingBannerProps> = ({ onOpenGlossary }) => {
  const [isOpen, setIsOpen] = useState(false);

  if (!isOpen) {
    return (
      <div className="mb-4 flex justify-end">
        <button
          onClick={() => setIsOpen(true)}
          className="text-xs text-slate-700 hover:text-slate-900 flex items-center gap-1.5 bg-white border border-slate-300 px-3 py-1.5 rounded-lg transition-colors shadow-xs font-medium"
        >
          <HelpCircle className="w-3.5 h-3.5 text-slate-600" />
          How This Tool Works
        </button>
      </div>
    );
  }

  return (
    <div className="relative mb-6 rounded-xl bg-white border border-slate-300 p-5 shadow-xs animate-fadeIn">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-2 max-w-3xl">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-300">
              Core Framework
            </span>
            <span className="text-xs text-slate-500">Objective Math vs. Subjective AI Estimation</span>
          </div>

          <h2 className="text-base font-bold text-slate-900">
            How Content Scorecard Evaluates Your Content
          </h2>

          <p className="text-xs text-slate-600 leading-relaxed">
            This tool maintains a strict separation between two categories of insight:
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs">
              <div className="flex items-center gap-1.5 font-bold text-slate-900 mb-1">
                <Calculator className="w-3.5 h-3.5 text-slate-600" />
                Section A: Calculated Metrics (100% Math)
              </div>
              <p className="text-slate-600 leading-normal">
                Engagement Rate, CTR, CVR, CPI, and CPA are calculated using arithmetic formulas from post performance numbers. If data is not provided, metrics are marked as uncalculated rather than guessed.
              </p>
            </div>

            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs">
              <div className="flex items-center gap-1.5 font-bold text-slate-900 mb-1">
                <Sparkles className="w-3.5 h-3.5 text-slate-600" />
                Section B: AI Qualitative Scores (Model Judgment)
              </div>
              <p className="text-slate-600 leading-normal">
                Hook Strength, Brand Voice Fit, Shareability, and CTA Clarity are estimated using an NLP model reviewing your text copy before publishing.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row md:flex-col items-start md:items-end gap-2 shrink-0">
          <button
            onClick={onOpenGlossary}
            className="px-3.5 py-1.5 text-xs font-semibold text-slate-900 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-lg transition-colors flex items-center gap-1"
          >
            <Info className="w-3.5 h-3.5 text-slate-600" />
            View Metrics Glossary
            <ChevronRight className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => setIsOpen(false)}
            className="px-2 py-1 text-xs text-slate-400 hover:text-slate-700 transition-colors flex items-center gap-1"
          >
            <X className="w-3.5 h-3.5" /> Minimize
          </button>
        </div>
      </div>
    </div>
  );
};
