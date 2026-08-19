import { useState, useEffect, useRef } from 'react';
import { Navbar } from './components/Navbar';
import { OnboardingBanner } from './components/OnboardingBanner';
import { ContentInputForm } from './components/ContentInputForm';
import { CalculatedMetricsSection } from './components/CalculatedMetricsSection';
import { AiScoresSection } from './components/AiScoresSection';
import { CompareView } from './components/CompareView';
import { GlossaryModal } from './components/GlossaryModal';
import { MetricDetailModal } from './components/MetricDetailModal';
import { SettingsModal } from './components/SettingsModal';

import type { 
  ContentType, 
  BrandVoice, 
  PerformanceMetrics, 
  CompleteScorecard, 
  GlossaryItem, 
  AiProviderConfig 
} from './types';
import type { PresetItem } from './data/presetsData';
import { DEFAULT_AI_CONFIG, analyzeContentWithAi } from './utils/aiEngine';
import { calculateMetrics, deriveDynamicMetrics } from './utils/calculator';
import { analyzeReadability } from './utils/readability';
import { RefreshCw, Download } from 'lucide-react';

export function App() {
  const [activeMode, setActiveMode] = useState<'single' | 'compare'>('single');

  // Input states
  const [contentType, setContentType] = useState<ContentType>('push_notification');
  const [brandVoice, setBrandVoice] = useState<BrandVoice>('High-Energy/Competitive');
  const [copy, setCopy] = useState<string>(
    'Rohit just scored 26 runs in the 19th over. Can your squad defend 14 in the Super Over? Jump into Hitwicket now and take the captaincy.'
  );
  const [presetMetrics, setPresetMetrics] = useState<PerformanceMetrics | null>(null);

  // Scorecard state
  const [scorecard, setScorecard] = useState<CompleteScorecard | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Modals state
  const [isGlossaryOpen, setIsGlossaryOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [selectedMetricDetail, setSelectedMetricDetail] = useState<GlossaryItem | null>(null);

  // AI Provider config
  const [aiConfig, setAiConfig] = useState<AiProviderConfig>(() => {
    try {
      const saved = localStorage.getItem('hitwicket_content_scorecard_ai_config');
      return saved ? JSON.parse(saved) : DEFAULT_AI_CONFIG;
    } catch {
      return DEFAULT_AI_CONFIG;
    }
  });

  const handleSaveAiConfig = (cfg: AiProviderConfig) => {
    setAiConfig(cfg);
    try {
      localStorage.setItem('hitwicket_content_scorecard_ai_config', JSON.stringify(cfg));
    } catch (e) {
      console.warn('Failed to save ai config', e);
    }
  };

  const scorecardSectionRef = useRef<HTMLDivElement>(null);

  // Initial evaluation on mount
  useEffect(() => {
    handleRunAnalysis();
  }, []);

  const handleRunAnalysis = async () => {
    if (!copy.trim()) return;
    setIsAnalyzing(true);

    try {
      const readability = analyzeReadability(copy);
      const { qualitative, providerUsed } = await analyzeContentWithAi(
        copy,
        contentType,
        brandVoice,
        aiConfig
      );

      // Dynamically derive metrics contextual to copy & qualitative evaluation
      const activeMetrics = presetMetrics || deriveDynamicMetrics(copy, contentType, qualitative);
      const calculated = calculateMetrics(activeMetrics);

      const newScorecard: CompleteScorecard = {
        id: `sc_${Date.now()}`,
        title: copy.slice(0, 40) + '...',
        contentType,
        brandVoice,
        copy,
        rawMetrics: activeMetrics,
        calculated,
        qualitative,
        readability,
        createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        providerUsed
      };

      setScorecard(newScorecard);
    } catch (err) {
      console.error('Analysis error:', err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSelectPreset = (preset: PresetItem) => {
    setContentType(preset.contentType);
    setBrandVoice(preset.brandVoice);
    setCopy(preset.copy);
    setPresetMetrics(preset.metrics);

    setTimeout(() => {
      handleRunAnalysis();
    }, 40);
  };

  const handleCopyChange = (newCopy: string) => {
    setCopy(newCopy);
    setPresetMetrics(null);
  };

  const handleContentTypeChange = (newType: ContentType) => {
    setContentType(newType);
    setPresetMetrics(null);
  };

  const handleExportScorecard = () => {
    if (!scorecard) return;
    const report = `=========================================
CONTENT SCORECARD REPORT
Generated: ${scorecard.createdAt}
Channel: ${scorecard.contentType}
Brand Voice: ${scorecard.brandVoice}
=========================================

[CONTENT COPY]
"${scorecard.copy}"

[SECTION A: CALCULATED METRICS (100% Math)]
Engagement Rate: ${scorecard.calculated.engagementRate.formatted} (${scorecard.calculated.engagementRate.benchmarkLabel})
CTR: ${scorecard.calculated.ctr.formatted} (${scorecard.calculated.ctr.benchmarkLabel})
Store Conversion Rate: ${scorecard.calculated.conversionRate.formatted} (${scorecard.calculated.conversionRate.benchmarkLabel})
CPI: ${scorecard.calculated.cpi.formatted} (${scorecard.calculated.cpi.benchmarkLabel})
CPA: ${scorecard.calculated.cpa.formatted} (${scorecard.calculated.cpa.benchmarkLabel})
Total Interactions: ${scorecard.calculated.totalInteractions.formatted}

[SECTION B: AI-ESTIMATED SCORES (Model Judgment)]
Overall Creative Index: ${scorecard.qualitative.overallScore}/100
Hook Strength: ${scorecard.qualitative.hookStrength.score}/100 (${scorecard.qualitative.hookStrength.hookType})
- Justification: ${scorecard.qualitative.hookStrength.justification}
Brand Voice Fit: ${scorecard.qualitative.brandVoiceFit.score}/100
- Justification: ${scorecard.qualitative.brandVoiceFit.justification}
Shareability Score: ${scorecard.qualitative.shareabilityScore.score}/100
- Justification: ${scorecard.qualitative.shareabilityScore.justification}
Clarity of CTA: ${scorecard.qualitative.clarityOfCta.score}/100
- Justification: ${scorecard.qualitative.clarityOfCta.justification}

Readability Ease: ${scorecard.readability.fleschReadingEase}/100 (${scorecard.readability.readingGradeLevel})
Complexity: ${scorecard.readability.complexityLabel}

[SUGGESTED COPY REWRITE]
${scorecard.qualitative.suggestedEdit}
Why: ${scorecard.qualitative.suggestedEditReason}
=========================================`;

    const blob = new Blob([report], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `content-scorecard-${Date.now()}.txt`;
    a.click();
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col antialiased">
      {/* Navbar */}
      <Navbar
        activeMode={activeMode}
        setActiveMode={setActiveMode}
        onSelectPreset={handleSelectPreset}
        onOpenGlossary={() => setIsGlossaryOpen(true)}
        onOpenSettings={() => setIsSettingsOpen(true)}
        config={aiConfig}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Onboarding Guide */}
        <OnboardingBanner onOpenGlossary={() => setIsGlossaryOpen(true)} />

        {activeMode === 'compare' ? (
          /* Compare Mode (A/B/C) */
          <CompareView
            config={aiConfig}
            onOpenMetricDetail={(item) => setSelectedMetricDetail(item)}
          />
        ) : (
          /* Single Post Mode */
          <div className="space-y-6">
            {/* Input Form */}
            <ContentInputForm
              contentType={contentType}
              setContentType={handleContentTypeChange}
              brandVoice={brandVoice}
              setBrandVoice={setBrandVoice}
              copy={copy}
              setCopy={handleCopyChange}
              onAnalyze={handleRunAnalysis}
              isAnalyzing={isAnalyzing}
              onOpenMetricDetail={(item) => setSelectedMetricDetail(item)}
            />

            {/* Scorecard Output */}
            {scorecard && (
              <div ref={scorecardSectionRef} className="space-y-6 animate-fadeIn">
                {/* Action Bar */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-white border border-slate-300 shadow-xs">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-slate-800" />
                    <div>
                      <span className="text-xs font-bold text-slate-900">
                        Scorecard Output
                      </span>
                      <span className="text-xs text-slate-500 ml-2">
                        {scorecard.contentType.replace(/_/g, ' ')} • Generated at {scorecard.createdAt}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-stretch sm:self-auto justify-end">
                    <button
                      onClick={handleExportScorecard}
                      className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 rounded-lg border border-slate-300 transition-colors flex items-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5" /> Export Report
                    </button>

                    <button
                      onClick={handleRunAnalysis}
                      disabled={isAnalyzing}
                      className="px-3.5 py-1.5 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors flex items-center gap-1.5"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isAnalyzing ? 'animate-spin' : ''}`} />
                      Re-Evaluate
                    </button>
                  </div>
                </div>

                {/* SECTION A: Deterministic Calculated Math */}
                <CalculatedMetricsSection
                  calculated={scorecard.calculated}
                  onOpenMetricDetail={(item) => setSelectedMetricDetail(item)}
                />

                {/* SECTION B: AI Qualitative Scores */}
                <AiScoresSection
                  qualitative={scorecard.qualitative}
                  readability={scorecard.readability}
                  providerUsed={scorecard.providerUsed}
                  onOpenMetricDetail={(item) => setSelectedMetricDetail(item)}
                />
              </div>
            )}
          </div>
        )}
      </main>

      {/* Modals */}
      <GlossaryModal
        isOpen={isGlossaryOpen}
        onClose={() => setIsGlossaryOpen(false)}
        onSelectMetric={(item) => setSelectedMetricDetail(item)}
      />

      <MetricDetailModal
        item={selectedMetricDetail}
        onClose={() => setSelectedMetricDetail(null)}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        config={aiConfig}
        onSaveConfig={handleSaveAiConfig}
      />

      {/* Footer */}
      <footer className="mt-12 border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500 space-y-1">
        <p className="font-semibold text-slate-700">Content Scorecard — Marketing & Creative Pre-Publish Analytics</p>
        <p className="text-[11px] text-slate-400">
          Calculated metrics are determined using arithmetic formulas. Qualitative scores are estimated using NLP evaluation.
        </p>
      </footer>
    </div>
  );
}

export default App;
