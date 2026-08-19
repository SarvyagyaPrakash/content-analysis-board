import React from 'react';
import { 
  FileText, 
  Sparkles,
  Info
} from 'lucide-react';
import type { ContentType, BrandVoice, GlossaryItem } from '../types';
import { GLOSSARY_METRICS } from '../data/glossaryData';

interface ContentInputFormProps {
  contentType: ContentType;
  setContentType: (type: ContentType) => void;
  brandVoice: BrandVoice;
  setBrandVoice: (voice: BrandVoice) => void;
  copy: string;
  setCopy: (val: string) => void;
  onAnalyze: () => void;
  isAnalyzing: boolean;
  onOpenMetricDetail: (item: GlossaryItem) => void;
}

export const ContentInputForm: React.FC<ContentInputFormProps> = ({
  contentType,
  setContentType,
  brandVoice,
  setBrandVoice,
  copy,
  setCopy,
  onAnalyze,
  isAnalyzing,
  onOpenMetricDetail
}) => {
  const wordCount = copy.trim() ? copy.trim().split(/\s+/).length : 0;
  const charCount = copy.length;

  const getGlossaryItem = (id: string) => {
    return GLOSSARY_METRICS.find(m => m.id === id) || GLOSSARY_METRICS[0];
  };

  return (
    <div id="content-input-section" className="rounded-xl bg-white border border-slate-300 p-5 sm:p-6 shadow-sm space-y-5">
      {/* Top Header */}
      <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-3">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-slate-100 text-slate-800 border border-slate-200">
            <FileText className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Draft Content Evaluator
            </h2>
            <p className="text-[11px] text-slate-500">
              Evaluate marketing copy, push notifications, and captions before publishing.
            </p>
          </div>
        </div>
      </div>

      {/* Selectors Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
              Content Format
            </label>
          </div>
          <select
            value={contentType}
            onChange={(e) => setContentType(e.target.value as ContentType)}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-slate-500"
          >
            <option value="social_post">Social Post (Instagram, X, LinkedIn)</option>
            <option value="push_notification">Mobile Push Notification</option>
            <option value="reel_short_caption">Reel / Short Video Caption</option>
            <option value="ad_copy">Performance Ad Copy</option>
            <option value="comment_reply">Community / Comment Reply</option>
          </select>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-1">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Target Brand Voice
              </label>
              <button
                type="button"
                onClick={() => onOpenMetricDetail(getGlossaryItem('brand_voice_fit'))}
                className="p-0.5 text-slate-400 hover:text-slate-800"
                title="What it measures & how it is evaluated"
              >
                <Info className="w-3 h-3" />
              </button>
            </div>
          </div>
          <select
            value={brandVoice}
            onChange={(e) => setBrandVoice(e.target.value as BrandVoice)}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-slate-500"
          >
            <option value="High-Energy/Competitive">High-Energy / Competitive</option>
            <option value="Witty/Meme-driven">Witty / Meme-driven</option>
            <option value="Playful/Gen-Z">Playful / Gen-Z</option>
            <option value="Deadpan/Sarcastic">Deadpan / Sarcastic</option>
            <option value="Formal/Corporate">Formal / Corporate</option>
          </select>
        </div>
      </div>

      {/* Copy Textarea */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
              Content Copy
            </label>
            <button
              type="button"
              onClick={() => onOpenMetricDetail(getGlossaryItem('hook_strength'))}
              className="p-0.5 text-slate-400 hover:text-slate-800"
              title="What it measures & how it is evaluated"
            >
              <Info className="w-3 h-3" />
            </button>
          </div>
          <div className="text-xs font-mono text-slate-400 space-x-1.5">
            <span>{wordCount} words</span>
            <span>•</span>
            <span>{charCount} characters</span>
          </div>
        </div>

        <textarea
          rows={4}
          value={copy}
          onChange={(e) => setCopy(e.target.value)}
          placeholder="Paste caption, notification copy, or ad text..."
          className="w-full p-3 bg-slate-50 border border-slate-300 rounded-lg text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-slate-500 leading-relaxed font-sans"
        />
      </div>

      {/* Submit Button */}
      <div className="flex justify-end pt-1">
        <button
          type="button"
          onClick={onAnalyze}
          disabled={!copy.trim() || isAnalyzing}
          className={`px-6 py-2.5 rounded-lg font-bold text-xs transition-colors shadow-sm flex items-center gap-1.5 ${
            !copy.trim() || isAnalyzing
              ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
              : 'bg-slate-900 text-white hover:bg-slate-800'
          }`}
        >
          {isAnalyzing ? (
            <>
              <Sparkles className="w-3.5 h-3.5 animate-spin" />
              Evaluating...
            </>
          ) : (
            'Generate Content Scorecard'
          )}
        </button>
      </div>
    </div>
  );
};
