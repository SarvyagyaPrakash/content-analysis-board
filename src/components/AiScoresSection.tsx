import React, { useState } from 'react';
import { 
  Sparkles, 
  Flame, 
  MessageSquareQuote, 
  Share2, 
  MousePointerClick, 
  BookText, 
  Copy, 
  Check, 
  Info, 
  Edit3
} from 'lucide-react';
import type { QualitativeScores, ReadabilityScores, GlossaryItem } from '../types';
import { GLOSSARY_METRICS } from '../data/glossaryData';

interface AiScoresSectionProps {
  qualitative: QualitativeScores;
  readability: ReadabilityScores;
  providerUsed: string;
  onOpenMetricDetail: (item: GlossaryItem) => void;
}

export const AiScoresSection: React.FC<AiScoresSectionProps> = ({
  qualitative,
  readability,
  providerUsed,
  onOpenMetricDetail
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopyEdit = () => {
    navigator.clipboard.writeText(qualitative.suggestedEdit);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getGlossaryItem = (id: string) => {
    return GLOSSARY_METRICS.find((m) => m.id === id) || GLOSSARY_METRICS[5];
  };

  const qualitativeCards = [
    {
      id: 'hook_strength',
      title: 'Hook Strength',
      score: qualitative.hookStrength.score,
      badge: qualitative.hookStrength.hookType || 'Pattern Interrupt',
      justification: qualitative.hookStrength.justification,
      icon: Flame,
      tooltipId: 'hook_strength'
    },
    {
      id: 'brand_voice_fit',
      title: 'Brand Voice Fit',
      score: qualitative.brandVoiceFit.score,
      badge: qualitative.brandVoiceFit.detectedVoice || 'Tone Aligned',
      justification: qualitative.brandVoiceFit.justification,
      icon: MessageSquareQuote,
      tooltipId: 'brand_voice_fit'
    },
    {
      id: 'shareability_score',
      title: 'Shareability Score',
      score: qualitative.shareabilityScore.score,
      badge: qualitative.shareabilityScore.shareTriggers?.[0] || 'Social Trigger',
      justification: qualitative.shareabilityScore.justification,
      icon: Share2,
      tooltipId: 'shareability_score'
    },
    {
      id: 'clarity_of_cta',
      title: 'Clarity of CTA',
      score: qualitative.clarityOfCta.score,
      badge: qualitative.clarityOfCta.score >= 80 ? 'High Urgency' : 'Standard Prompt',
      justification: qualitative.clarityOfCta.justification,
      icon: MousePointerClick,
      tooltipId: 'clarity_of_cta'
    }
  ];

  return (
    <section className="space-y-5 pt-2">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-200">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-slate-200 text-slate-700">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-slate-900">
                Section B: AI-Estimated Qualitative Scores
              </h3>
              <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-300">
                Pre-Publish Estimation
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Evaluated via {providerUsed}. Click the info button on each score to view what it measures and how it is evaluated.
            </p>
          </div>
        </div>

        {/* Overall Score Badge */}
        <div className="flex items-center gap-3 bg-white border border-slate-300 px-4 py-2 rounded-xl self-start sm:self-auto shadow-sm">
          <div className="text-right">
            <div className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Overall Creative Index</div>
            <div className="text-xs text-slate-600 font-medium">Weighted Qualitative Average</div>
          </div>
          <div className="text-2xl font-extrabold text-slate-900 font-mono px-3 py-0.5 bg-slate-100 rounded-lg border border-slate-200">
            {qualitative.overallScore}<span className="text-xs font-normal text-slate-500">/100</span>
          </div>
        </div>
      </div>

      {/* Overall Verdict Callout */}
      <div className="p-3.5 rounded-xl bg-white border border-slate-300 text-xs sm:text-sm text-slate-700 shadow-sm flex items-start gap-2.5">
        <span className="font-bold text-slate-900 shrink-0">Summary:</span>
        <span className="leading-relaxed">{qualitative.overallVerdict}</span>
      </div>

      {/* 4 Core Qualitative Dimensions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {qualitativeCards.map((card) => {
          const item = getGlossaryItem(card.tooltipId);

          return (
            <div
              key={card.id}
              className="p-5 rounded-xl bg-white border border-slate-300 shadow-sm hover:border-slate-400 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded-lg bg-slate-100 text-slate-700 border border-slate-200">
                      <card.icon className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-bold text-slate-900">{card.title}</span>
                        <button
                          onClick={() => onOpenMetricDetail(item)}
                          className="p-0.5 text-slate-400 hover:text-slate-800 rounded hover:bg-slate-100 transition-colors"
                          title="What it measures & how it is evaluated"
                        >
                          <Info className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <span className="text-[10px] text-slate-500 font-medium">{card.badge}</span>
                    </div>
                  </div>

                  <div className="text-xl font-extrabold font-mono text-slate-900 px-2.5 py-0.5 bg-slate-100 rounded-lg border border-slate-200">
                    {card.score}
                    <span className="text-[10px] font-normal text-slate-500">/100</span>
                  </div>
                </div>

                <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden my-3 border border-slate-200">
                  <div
                    className="h-full bg-slate-800 rounded-full transition-all duration-500"
                    style={{ width: `${card.score}%` }}
                  />
                </div>

                <p className="text-xs text-slate-600 leading-relaxed mt-2">
                  {card.justification}
                </p>
              </div>

              <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                <span>Target: 80+/100</span>
                <span className="font-medium text-slate-600">AI-Estimated</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Deterministic Readability Card */}
      <div className="p-5 rounded-xl bg-white border border-slate-300 space-y-3 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BookText className="w-4 h-4 text-slate-700" />
            <div className="flex items-center gap-1.5">
              <h4 className="text-sm font-bold text-slate-900">Readability & Sentence Complexity</h4>
              <button
                onClick={() => onOpenMetricDetail(getGlossaryItem('readability_grade'))}
                className="p-0.5 text-slate-400 hover:text-slate-800"
                title="What it measures & how it is calculated"
              >
                <Info className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
            Local JS Formula
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
          <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
            <span className="text-[10px] text-slate-500 block mb-0.5">Flesch Reading Ease</span>
            <span className="text-lg font-bold text-slate-900 font-mono">{readability.fleschReadingEase}</span>
            <span className="text-[10px] text-slate-500 block">/100</span>
          </div>

          <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
            <span className="text-[10px] text-slate-500 block mb-0.5">Reading Grade</span>
            <span className="text-xs font-bold text-slate-900 block mt-1">{readability.readingGradeLevel}</span>
          </div>

          <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
            <span className="text-[10px] text-slate-500 block mb-0.5">Avg Words / Sentence</span>
            <span className="text-lg font-bold text-slate-900 font-mono">{readability.avgSentenceLength}</span>
            <span className="text-[10px] text-slate-500 block">words</span>
          </div>

          <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
            <span className="text-[10px] text-slate-500 block mb-0.5">Mobile Scan Time</span>
            <span className="text-lg font-bold text-slate-900 font-mono">{readability.readingTimeSeconds}s</span>
            <span className="text-[10px] text-slate-500 block">estimated</span>
          </div>
        </div>

        <p className="text-xs text-slate-500 leading-relaxed">
          Pacing Index: <span className="font-semibold text-slate-800">{readability.complexityLabel}</span>. Keep sentences under 14 words for maximum push notification and mobile ad retention.
        </p>
      </div>

      {/* Suggested Edit Box */}
      <div className="p-5 rounded-xl bg-white border border-slate-300 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-slate-100 text-slate-700 border border-slate-200">
              <Edit3 className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-900">
                Suggested Copy Rewrite
              </h4>
              <p className="text-xs text-slate-500">
                Optimized to boost Hook Strength and clarify Call-to-Action.
              </p>
            </div>
          </div>

          <button
            onClick={handleCopyEdit}
            className="px-3.5 py-1.5 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors border border-slate-300 flex items-center gap-1.5"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-slate-900" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied' : 'Copy Rewrite'}
          </button>
        </div>

        <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-900 whitespace-pre-wrap leading-relaxed">
          {qualitative.suggestedEdit}
        </div>

        <div className="p-2.5 rounded-lg bg-slate-100/70 border border-slate-200 text-xs text-slate-700 flex items-start gap-1.5">
          <span className="font-semibold text-slate-900 shrink-0">Rationale:</span>
          <span>{qualitative.suggestedEditReason}</span>
        </div>
      </div>
    </section>
  );
};
