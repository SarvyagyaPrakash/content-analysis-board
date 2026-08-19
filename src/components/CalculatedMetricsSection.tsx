import React from 'react';
import { Calculator, Info, Lock, ArrowUpRight, TrendingUp, AlertTriangle } from 'lucide-react';
import type { CalculatedResults, GlossaryItem } from '../types';
import { GLOSSARY_METRICS } from '../data/glossaryData';

interface CalculatedMetricsSectionProps {
  calculated: CalculatedResults;
  onOpenMetricDetail: (item: GlossaryItem) => void;
}

export const CalculatedMetricsSection: React.FC<CalculatedMetricsSectionProps> = ({
  calculated,
  onOpenMetricDetail
}) => {
  const getGlossaryItem = (id: string) => {
    return GLOSSARY_METRICS.find((m) => m.id === id) || GLOSSARY_METRICS[0];
  };

  const metricCards = [
    {
      id: 'engagement_rate',
      title: 'Engagement Rate',
      data: calculated.engagementRate,
      icon: TrendingUp,
      tooltipId: 'engagement_rate'
    },
    {
      id: 'ctr',
      title: 'Click-Through Rate (CTR)',
      data: calculated.ctr,
      icon: ArrowUpRight,
      tooltipId: 'ctr'
    },
    {
      id: 'conversion_rate',
      title: 'Conversion Rate (CVR)',
      data: calculated.conversionRate,
      icon: TrendingUp,
      tooltipId: 'conversion_rate'
    },
    {
      id: 'cpi',
      title: 'Cost Per Install (CPI)',
      data: calculated.cpi,
      icon: Calculator,
      tooltipId: 'cpi'
    },
    {
      id: 'cpa',
      title: 'Cost Per Acquisition (CPA)',
      data: calculated.cpa,
      icon: Calculator,
      tooltipId: 'cpa'
    }
  ];

  return (
    <section className="space-y-4">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-200">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-slate-200 text-slate-700">
            <Calculator className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-slate-900">
                Section A: Calculated Quantitative Metrics
              </h3>
              <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-300">
                Deterministic Math
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Calculated from post performance metrics. Click the info button on any card to see what it measures and how it is calculated.
            </p>
          </div>
        </div>
      </div>

      {/* Grid of Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {metricCards.map((card) => {
          const item = getGlossaryItem(card.tooltipId);
          const isCalculable = card.data.isCalculable;

          return (
            <div
              key={card.id}
              className={`rounded-xl p-5 border transition-all flex flex-col justify-between ${
                isCalculable
                  ? 'bg-white border-slate-300 shadow-sm'
                  : 'bg-slate-50/70 border-slate-200'
              }`}
            >
              <div>
                {/* Top card row: Title + (?) info trigger + Status badge */}
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-slate-800">{card.title}</span>
                    <button
                      onClick={() => onOpenMetricDetail(item)}
                      className="p-1 text-slate-400 hover:text-slate-800 rounded hover:bg-slate-100 transition-colors"
                      title="What it measures & how it is calculated"
                    >
                      <Info className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {isCalculable ? (
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${
                        card.data.benchmarkStatus === 'strong'
                          ? 'bg-slate-100 text-slate-800 border-slate-300'
                          : card.data.benchmarkStatus === 'needs_work'
                          ? 'bg-slate-100 text-slate-800 border-slate-300'
                          : 'bg-slate-100 text-slate-700 border-slate-200'
                      }`}
                    >
                      {card.data.benchmarkLabel}
                    </span>
                  ) : (
                    <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-500 border border-slate-200 flex items-center gap-1">
                      <Lock className="w-2.5 h-2.5" /> No Data
                    </span>
                  )}
                </div>

                {/* Display Value or Lock Notice */}
                {isCalculable ? (
                  <div className="mb-3">
                    <div className="text-3xl font-extrabold text-slate-900 tracking-tight flex items-baseline gap-2">
                      {card.data.formatted}
                      <span className="text-[10px] font-mono font-medium text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">
                        CALCULATED
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="mb-3 p-3 rounded-lg bg-slate-100/70 border border-dashed border-slate-300 text-slate-600">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-1">
                      <AlertTriangle className="w-3.5 h-3.5 text-slate-500" />
                      Not enough data to calculate
                    </div>
                    <p className="text-[11px] text-slate-500 leading-snug">
                      {card.data.missingDataReason || 'Load a demo preset or provide performance numbers to unlock this metric.'}
                    </p>
                  </div>
                )}
              </div>

              {/* One line plain-English explanation */}
              <div className="pt-3 border-t border-slate-100 text-xs text-slate-600 leading-relaxed">
                {card.data.oneLineExplanation}
              </div>
            </div>
          );
        })}

        {/* Total Interactions Summary Card */}
        <div className="rounded-xl p-5 border bg-white border-slate-300 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold text-slate-800">Total Engagement Actions</span>
                <button
                  onClick={() => onOpenMetricDetail(getGlossaryItem('engagement_rate'))}
                  className="p-1 text-slate-400 hover:text-slate-800 rounded hover:bg-slate-100"
                  title="What it measures & how it is calculated"
                >
                  <Info className="w-3.5 h-3.5" />
                </button>
              </div>
              <span className="text-[10px] font-mono text-slate-500 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                Sum
              </span>
            </div>
            <div className="text-3xl font-extrabold text-slate-900 tracking-tight mb-2">
              {calculated.totalInteractions.formatted}
            </div>
          </div>
          <div className="pt-3 border-t border-slate-100 text-xs text-slate-500">
            {calculated.totalInteractions.oneLineExplanation}
          </div>
        </div>
      </div>
    </section>
  );
};
