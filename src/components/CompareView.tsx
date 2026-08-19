import React, { useState } from 'react';
import { 
  Sparkles, 
  Trophy, 
  Plus, 
  Trash2, 
  Layers, 
  CheckCircle2,
  Info
} from 'lucide-react';
import type { CompareVariant, AiProviderConfig, GlossaryItem } from '../types';
import { analyzeContentWithAi } from '../utils/aiEngine';
import { calculateMetrics } from '../utils/calculator';
import { analyzeReadability } from '../utils/readability';
import { PRESET_COMPARE_VARIANTS } from '../data/presetsData';
import { GLOSSARY_METRICS } from '../data/glossaryData';

interface CompareViewProps {
  config: AiProviderConfig;
  onOpenMetricDetail: (item: GlossaryItem) => void;
}

export const CompareView: React.FC<CompareViewProps> = ({ config, onOpenMetricDetail }) => {
  const [variants, setVariants] = useState<CompareVariant[]>(PRESET_COMPARE_VARIANTS);
  const [isAnalyzingAll, setIsAnalyzingAll] = useState(false);

  const getGlossaryItem = (id: string) => {
    return GLOSSARY_METRICS.find((m) => m.id === id) || GLOSSARY_METRICS[0];
  };

  const handleUpdateCopy = (id: string, text: string) => {
    setVariants(prev => prev.map(v => v.id === id ? { ...v, copy: text, scorecard: undefined } : v));
  };

  const handleUpdateVoice = (id: string, voice: CompareVariant['brandVoice']) => {
    setVariants(prev => prev.map(v => v.id === id ? { ...v, brandVoice: voice, scorecard: undefined } : v));
  };

  const handleAddVariant = () => {
    if (variants.length >= 4) return;
    const nextLetter = String.fromCharCode(65 + variants.length);
    const newVariant: CompareVariant = {
      id: `var_${Date.now()}`,
      name: `Variant ${nextLetter}`,
      contentType: 'social_post',
      brandVoice: 'High-Energy/Competitive',
      copy: `Can your squad handle the Super Over pressure? Test your cricket tactics in Hitwicket now.`,
      rawMetrics: {
        reach: 40000,
        clicks: 800,
        installs: 180,
        spend: 50
      }
    };
    setVariants([...variants, newVariant]);
  };

  const handleRemoveVariant = (id: string) => {
    if (variants.length <= 2) return;
    setVariants(variants.filter(v => v.id !== id));
  };

  const handleAnalyzeAll = async () => {
    setIsAnalyzingAll(true);

    const updatedVariants = await Promise.all(
      variants.map(async (variant) => {
        const { qualitative, providerUsed } = await analyzeContentWithAi(
          variant.copy,
          variant.contentType,
          variant.brandVoice,
          config
        );
        const calculated = calculateMetrics(variant.rawMetrics);
        const readability = analyzeReadability(variant.copy);

        return {
          ...variant,
          scorecard: {
            id: variant.id,
            title: variant.name,
            contentType: variant.contentType,
            brandVoice: variant.brandVoice,
            copy: variant.copy,
            rawMetrics: variant.rawMetrics,
            calculated,
            qualitative,
            readability,
            createdAt: new Date().toISOString(),
            providerUsed
          }
        };
      })
    );

    setVariants(updatedVariants);
    setIsAnalyzingAll(false);
  };

  // Find the winning variant based on overallScore
  const scoredVariants = variants.filter(v => v.scorecard);
  let winner: CompareVariant | null = null;
  if (scoredVariants.length > 0) {
    winner = scoredVariants.reduce((best, cur) => {
      const bestScore = best.scorecard?.qualitative.overallScore || 0;
      const curScore = cur.scorecard?.qualitative.overallScore || 0;
      return curScore > bestScore ? cur : best;
    }, scoredVariants[0]);
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-xl bg-white border border-slate-300 shadow-sm">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-300">
              Multi-Variant Comparison
            </span>
          </div>
          <h2 className="text-lg font-bold text-slate-900">
            Compare Copy Variants Side-by-Side
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Test multiple angles to select the highest-performing version before publishing.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {variants.length < 4 && (
            <button
              onClick={handleAddVariant}
              className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg border border-slate-300 transition-colors flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> Add Variant
            </button>
          )}

          <button
            onClick={handleAnalyzeAll}
            disabled={isAnalyzingAll}
            className="px-4 py-2 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors flex items-center gap-1.5 shadow-sm"
          >
            {isAnalyzingAll ? (
              <>
                <Sparkles className="w-3.5 h-3.5 animate-spin" />
                Scoring All Variants...
              </>
            ) : (
              'Score All Variants'
            )}
          </button>
        </div>
      </div>

      {/* Variant Input Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {variants.map((v) => (
          <div
            key={v.id}
            className={`p-4 rounded-xl border transition-all flex flex-col justify-between ${
              winner?.id === v.id
                ? 'bg-white border-slate-400 shadow-sm ring-1 ring-slate-400'
                : 'bg-white border-slate-300'
            }`}
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900">
                  {v.name}
                </span>

                <div className="flex items-center gap-1.5">
                  {winner?.id === v.id && (
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-slate-900 text-white flex items-center gap-1">
                      <Trophy className="w-3 h-3" /> Winner
                    </span>
                  )}
                  {variants.length > 2 && (
                    <button
                      onClick={() => handleRemoveVariant(v.id)}
                      className="p-1 text-slate-400 hover:text-slate-700 rounded transition-colors"
                      title="Remove variant"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Brand Voice
                </label>
                <select
                  value={v.brandVoice}
                  onChange={(e) => handleUpdateVoice(v.id, e.target.value as CompareVariant['brandVoice'])}
                  className="w-full px-2.5 py-1 text-xs bg-slate-50 border border-slate-300 rounded text-slate-900"
                >
                  <option value="High-Energy/Competitive">High-Energy / Competitive</option>
                  <option value="Witty/Meme-driven">Witty / Meme-driven</option>
                  <option value="Playful/Gen-Z">Playful / Gen-Z</option>
                  <option value="Deadpan/Sarcastic">Deadpan / Sarcastic</option>
                  <option value="Formal/Corporate">Formal / Corporate</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Copy Text
                </label>
                <textarea
                  rows={4}
                  value={v.copy}
                  onChange={(e) => handleUpdateCopy(v.id, e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900 placeholder-slate-400 focus:border-slate-500 leading-relaxed font-sans"
                />
              </div>
            </div>

            <div className="pt-2.5 mt-3 border-t border-slate-100 flex items-center justify-between text-xs">
              {v.scorecard ? (
                <div className="flex items-center justify-between w-full">
                  <span className="text-slate-500">Overall Score:</span>
                  <span className="text-base font-bold text-slate-900 font-mono">
                    {v.scorecard.qualitative.overallScore}
                    <span className="text-xs font-normal text-slate-500">/100</span>
                  </span>
                </div>
              ) : (
                <span className="text-[11px] text-slate-400 italic">Ready to evaluate</span>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Winner Recommendation */}
      {winner && winner.scorecard && (
        <div className="p-4 rounded-xl bg-white border border-slate-300 shadow-sm space-y-2">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-lg bg-slate-100 text-slate-700 border border-slate-200">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Recommended Choice: {winner.name}
              </h3>
              <p className="text-xs text-slate-500">
                Achieved the highest overall index ({winner.scorecard.qualitative.overallScore}/100) with strongest hook retention.
              </p>
            </div>
          </div>

          <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700 flex items-start gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-slate-600 shrink-0 mt-0.5" />
            <div>
              <strong className="text-slate-900">Reason: </strong>
              {winner.scorecard.qualitative.hookStrength.justification}
            </div>
          </div>
        </div>
      )}

      {/* Comparison Matrix Table */}
      {scoredVariants.length > 0 && (
        <div className="rounded-xl bg-white border border-slate-300 overflow-hidden shadow-sm">
          <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-slate-600" />
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Head-to-Head Comparison Matrix
              </h3>
            </div>
            <span className="text-xs font-mono text-slate-500">
              {scoredVariants.length} Variants Evaluated
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 uppercase tracking-wider text-[10px]">
                  <th className="p-3 font-bold">Metric / Dimension</th>
                  <th className="p-3 font-bold">Type</th>
                  {variants.map(v => (
                    <th key={v.id} className="p-3 font-bold text-slate-900">
                      {v.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                <tr className="hover:bg-slate-50">
                  <td className="p-3 font-bold text-slate-900 flex items-center gap-1">
                    Overall Creative Index
                    <button
                      onClick={() => onOpenMetricDetail(getGlossaryItem('hook_strength'))}
                      className="p-0.5 text-slate-400 hover:text-slate-700"
                    >
                      <Info className="w-3 h-3" />
                    </button>
                  </td>
                  <td className="p-3">
                    <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                      AI-ESTIMATED
                    </span>
                  </td>
                  {variants.map(v => (
                    <td key={v.id} className="p-3 font-mono font-bold">
                      {v.scorecard ? `${v.scorecard.qualitative.overallScore}/100` : '—'}
                    </td>
                  ))}
                </tr>

                <tr className="hover:bg-slate-50">
                  <td className="p-3 font-medium">
                    <span className="flex items-center gap-1">
                      Hook Strength
                      <button
                        onClick={() => onOpenMetricDetail(getGlossaryItem('hook_strength'))}
                        className="p-0.5 text-slate-400 hover:text-slate-700"
                      >
                        <Info className="w-3 h-3" />
                      </button>
                    </span>
                  </td>
                  <td className="p-3">
                    <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                      AI-ESTIMATED
                    </span>
                  </td>
                  {variants.map(v => (
                    <td key={v.id} className="p-3 font-mono font-medium">
                      {v.scorecard ? `${v.scorecard.qualitative.hookStrength.score}/100` : '—'}
                    </td>
                  ))}
                </tr>

                <tr className="hover:bg-slate-50">
                  <td className="p-3 font-medium">
                    <span className="flex items-center gap-1">
                      Brand Voice Fit
                      <button
                        onClick={() => onOpenMetricDetail(getGlossaryItem('brand_voice_fit'))}
                        className="p-0.5 text-slate-400 hover:text-slate-700"
                      >
                        <Info className="w-3 h-3" />
                      </button>
                    </span>
                  </td>
                  <td className="p-3">
                    <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                      AI-ESTIMATED
                    </span>
                  </td>
                  {variants.map(v => (
                    <td key={v.id} className="p-3 font-mono font-medium">
                      {v.scorecard ? `${v.scorecard.qualitative.brandVoiceFit.score}/100` : '—'}
                    </td>
                  ))}
                </tr>

                <tr className="hover:bg-slate-50">
                  <td className="p-3 font-medium">
                    <span className="flex items-center gap-1">
                      Shareability Score
                      <button
                        onClick={() => onOpenMetricDetail(getGlossaryItem('shareability_score'))}
                        className="p-0.5 text-slate-400 hover:text-slate-700"
                      >
                        <Info className="w-3 h-3" />
                      </button>
                    </span>
                  </td>
                  <td className="p-3">
                    <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                      AI-ESTIMATED
                    </span>
                  </td>
                  {variants.map(v => (
                    <td key={v.id} className="p-3 font-mono font-medium">
                      {v.scorecard ? `${v.scorecard.qualitative.shareabilityScore.score}/100` : '—'}
                    </td>
                  ))}
                </tr>

                <tr className="hover:bg-slate-50">
                  <td className="p-3 font-medium">
                    <span className="flex items-center gap-1">
                      Clarity of CTA
                      <button
                        onClick={() => onOpenMetricDetail(getGlossaryItem('clarity_of_cta'))}
                        className="p-0.5 text-slate-400 hover:text-slate-700"
                      >
                        <Info className="w-3 h-3" />
                      </button>
                    </span>
                  </td>
                  <td className="p-3">
                    <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                      AI-ESTIMATED
                    </span>
                  </td>
                  {variants.map(v => (
                    <td key={v.id} className="p-3 font-mono font-medium">
                      {v.scorecard ? `${v.scorecard.qualitative.clarityOfCta.score}/100` : '—'}
                    </td>
                  ))}
                </tr>

                <tr className="hover:bg-slate-50">
                  <td className="p-3 font-medium">
                    <span className="flex items-center gap-1">
                      Flesch Reading Ease
                      <button
                        onClick={() => onOpenMetricDetail(getGlossaryItem('readability_grade'))}
                        className="p-0.5 text-slate-400 hover:text-slate-700"
                      >
                        <Info className="w-3 h-3" />
                      </button>
                    </span>
                  </td>
                  <td className="p-3">
                    <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-300">
                      CALCULATED
                    </span>
                  </td>
                  {variants.map(v => (
                    <td key={v.id} className="p-3 font-mono font-medium text-slate-900">
                      {v.scorecard ? `${v.scorecard.readability.fleschReadingEase}/100` : '—'}
                    </td>
                  ))}
                </tr>

                <tr className="hover:bg-slate-50">
                  <td className="p-3 font-medium">
                    <span className="flex items-center gap-1">
                      Engagement Rate (ER)
                      <button
                        onClick={() => onOpenMetricDetail(getGlossaryItem('engagement_rate'))}
                        className="p-0.5 text-slate-400 hover:text-slate-700"
                      >
                        <Info className="w-3 h-3" />
                      </button>
                    </span>
                  </td>
                  <td className="p-3">
                    <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-300">
                      CALCULATED
                    </span>
                  </td>
                  {variants.map(v => (
                    <td key={v.id} className="p-3 font-mono font-medium text-slate-900">
                      {v.scorecard?.calculated.engagementRate.formatted ?? '—'}
                    </td>
                  ))}
                </tr>

                <tr className="hover:bg-slate-50">
                  <td className="p-3 font-medium">
                    <span className="flex items-center gap-1">
                      Click-Through Rate (CTR)
                      <button
                        onClick={() => onOpenMetricDetail(getGlossaryItem('ctr'))}
                        className="p-0.5 text-slate-400 hover:text-slate-700"
                      >
                        <Info className="w-3 h-3" />
                      </button>
                    </span>
                  </td>
                  <td className="p-3">
                    <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-300">
                      CALCULATED
                    </span>
                  </td>
                  {variants.map(v => (
                    <td key={v.id} className="p-3 font-mono font-medium text-slate-900">
                      {v.scorecard?.calculated.ctr.formatted ?? '—'}
                    </td>
                  ))}
                </tr>

                <tr className="hover:bg-slate-50">
                  <td className="p-3 font-medium">
                    <span className="flex items-center gap-1">
                      Cost Per Install (CPI)
                      <button
                        onClick={() => onOpenMetricDetail(getGlossaryItem('cpi'))}
                        className="p-0.5 text-slate-400 hover:text-slate-700"
                      >
                        <Info className="w-3 h-3" />
                      </button>
                    </span>
                  </td>
                  <td className="p-3">
                    <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-300">
                      CALCULATED
                    </span>
                  </td>
                  {variants.map(v => (
                    <td key={v.id} className="p-3 font-mono font-medium text-slate-900">
                      {v.scorecard?.calculated.cpi.formatted ?? '—'}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
