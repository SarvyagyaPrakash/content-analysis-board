export type ContentType = 
  | 'social_post' 
  | 'push_notification' 
  | 'reel_short_caption' 
  | 'comment_reply' 
  | 'ad_copy';

export type BrandVoice = 
  | 'Witty/Meme-driven' 
  | 'Playful/Gen-Z' 
  | 'High-Energy/Competitive' 
  | 'Formal/Corporate' 
  | 'Deadpan/Sarcastic';

export interface PerformanceMetrics {
  reach?: number | string;
  impressions?: number | string;
  likes?: number | string;
  comments?: number | string;
  shares?: number | string;
  saves?: number | string;
  clicks?: number | string;
  installs?: number | string;
  activatedInstalls?: number | string;
  spend?: number | string;
  currency?: string;
}

export interface MetricCardValue {
  value: number | null;
  formatted: string;
  isCalculable: boolean;
  benchmarkStatus: 'strong' | 'average' | 'needs_work' | 'insufficient_data';
  benchmarkLabel: string;
  oneLineExplanation: string;
  missingDataReason?: string;
}

export interface CalculatedResults {
  hasAnyData: boolean;
  engagementRate: MetricCardValue;
  ctr: MetricCardValue;
  conversionRate: MetricCardValue;
  cpi: MetricCardValue;
  cpa: MetricCardValue;
  totalInteractions: MetricCardValue;
}

export interface QualitativeScores {
  hookStrength: {
    score: number;
    justification: string;
    hookType?: string;
  };
  brandVoiceFit: {
    score: number;
    justification: string;
    detectedVoice?: string;
  };
  shareabilityScore: {
    score: number;
    justification: string;
    shareTriggers?: string[];
  };
  clarityOfCta: {
    score: number;
    justification: string;
    detectedCta?: string;
  };
  suggestedEdit: string;
  suggestedEditReason: string;
  overallScore: number;
  overallVerdict: string;
}

export interface ReadabilityScores {
  fleschReadingEase: number;
  readingGradeLevel: string;
  avgSentenceLength: number;
  wordCount: number;
  characterCount: number;
  jargonDensity: number;
  readingTimeSeconds: number;
  complexityLabel: 'High Simplicity (Mobile Optimized)' | 'Standard Social' | 'Complex / Dense';
}

export interface CompleteScorecard {
  id: string;
  title: string;
  contentType: ContentType;
  brandVoice: BrandVoice;
  copy: string;
  rawMetrics: PerformanceMetrics;
  calculated: CalculatedResults;
  qualitative: QualitativeScores;
  readability: ReadabilityScores;
  createdAt: string;
  providerUsed: string;
}

export interface GlossaryItem {
  id: string;
  name: string;
  badge: 'CALCULATED' | 'AI-ESTIMATED' | 'INDUSTRY KPI';
  category: 'Calculated Metric' | 'AI Qualitative Dimension' | 'Growth & Retention';
  shortDef: string;
  whatItMeasures: string;
  howItWorks: string;
  formula?: string;
  whyItMatters: string;
  gamingBenchmark: string;
  proTip?: string;
}

export type AiProvider = 'local-smart-engine' | 'local-ollama' | 'huggingface';

export interface AiProviderConfig {
  provider: AiProvider;
  ollamaEndpoint: string;
  ollamaModel: string;
  hfToken: string;
  hfModel: string;
}

export interface CompareVariant {
  id: string;
  name: string;
  copy: string;
  contentType: ContentType;
  brandVoice: BrandVoice;
  rawMetrics: PerformanceMetrics;
  scorecard?: CompleteScorecard;
  isAnalyzing?: boolean;
}
