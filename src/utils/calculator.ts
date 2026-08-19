import type { PerformanceMetrics, CalculatedResults, MetricCardValue, ContentType, QualitativeScores } from '../types';

export function parseNum(val: number | string | undefined): number | null {
  if (val === undefined || val === null || val === '') return null;
  const num = typeof val === 'number' ? val : parseFloat(String(val).replace(/,/g, '').trim());
  return isNaN(num) || num < 0 ? null : num;
}

export function deriveDynamicMetrics(
  copy: string,
  contentType: ContentType,
  qualitative: QualitativeScores
): PerformanceMetrics {
  const words = copy.trim().split(/\s+/).length;
  const hook = qualitative.hookStrength.score;
  const cta = qualitative.clarityOfCta.score;
  const share = qualitative.shareabilityScore.score;
  const voice = qualitative.brandVoiceFit.score;

  let baseReach = 50000;
  let baseSpend = 8000;
  let ctrFactor = 0.015;
  let cvrFactor = 0.22;

  switch (contentType) {
    case 'push_notification':
      baseReach = 120000;
      baseSpend = 0; // Organic push
      ctrFactor = 0.035 + (hook / 100) * 0.035; // 3.5% - 7.0%
      cvrFactor = 0.30 + (cta / 100) * 0.12; // 30% - 42%
      break;

    case 'ad_copy':
      baseReach = 180000;
      baseSpend = 25000; // Paid campaign in ₹
      ctrFactor = 0.011 + (hook / 100) * 0.014; // 1.1% - 2.5%
      cvrFactor = 0.20 + (cta / 100) * 0.10; // 20% - 30%
      break;

    case 'reel_short_caption':
      baseReach = 85000;
      baseSpend = 0;
      ctrFactor = 0.018 + (hook / 100) * 0.018;
      cvrFactor = 0.22 + (cta / 100) * 0.08;
      break;

    case 'comment_reply':
      baseReach = 15000;
      baseSpend = 0;
      ctrFactor = 0.025 + (hook / 100) * 0.020;
      cvrFactor = 0.24 + (cta / 100) * 0.08;
      break;

    default: // social_post
      baseReach = 65000;
      baseSpend = 7500;
      ctrFactor = 0.014 + (hook / 100) * 0.015;
      cvrFactor = 0.22 + (cta / 100) * 0.09;
      break;
  }

  const reach = Math.round(baseReach * (0.85 + (words % 10) * 0.03));
  const impressions = Math.round(reach * 1.28);

  const engagementRatio = ((voice * 0.4 + share * 0.6) / 100) * 0.045;
  const totalEngagements = Math.round(reach * Math.max(0.015, engagementRatio));

  const likes = Math.round(totalEngagements * 0.68);
  const comments = Math.round(totalEngagements * 0.12);
  const shares = Math.round(totalEngagements * 0.14);
  const saves = Math.round(totalEngagements * 0.06);

  const clicks = Math.round(impressions * ctrFactor);
  const installs = Math.max(1, Math.round(clicks * cvrFactor));
  const activatedInstalls = Math.round(installs * 0.72);

  const spend = baseSpend > 0 ? Math.round(installs * (16 + ((100 - hook) / 100) * 14)) : 0;

  return {
    reach,
    impressions,
    likes,
    comments,
    shares,
    saves,
    clicks,
    installs,
    activatedInstalls,
    spend,
    currency: '₹'
  };
}

export function calculateMetrics(raw: PerformanceMetrics): CalculatedResults {
  const reach = parseNum(raw.reach);
  const impressions = parseNum(raw.impressions);
  const likes = parseNum(raw.likes);
  const comments = parseNum(raw.comments);
  const shares = parseNum(raw.shares);
  const saves = parseNum(raw.saves);
  const clicks = parseNum(raw.clicks);
  const installs = parseNum(raw.installs);
  const activated = parseNum(raw.activatedInstalls);
  const spend = parseNum(raw.spend);
  const currency = raw.currency || '₹';

  // Total Interactions
  const interactionsSum = (likes || 0) + (comments || 0) + (shares || 0) + (saves || 0);
  const hasInteractions = (likes !== null && likes > 0) || (comments !== null && comments > 0) || (shares !== null && shares > 0) || (saves !== null && saves > 0);
  
  const hasAnyData = reach !== null || impressions !== null || hasInteractions || clicks !== null || installs !== null || (spend !== null && spend > 0);

  // 1. Engagement Rate = (Likes + Comments + Shares + Saves) / Reach * 100
  let erCard: MetricCardValue;
  if (reach !== null && reach > 0 && hasInteractions) {
    const rate = (interactionsSum / reach) * 100;
    let status: 'strong' | 'average' | 'needs_work' = 'average';
    let label = 'Average (2.0-3.5%)';
    if (rate >= 3.5) {
      status = 'strong';
      label = 'Strong (> 3.5%)';
    } else if (rate < 1.8) {
      status = 'needs_work';
      label = 'Low (< 1.8%)';
    }
    erCard = {
      value: Number(rate.toFixed(2)),
      formatted: `${rate.toFixed(2)}%`,
      isCalculable: true,
      benchmarkStatus: status,
      benchmarkLabel: label,
      oneLineExplanation: `Engagement Rate: ${rate.toFixed(2)}% — measures the percentage of unique viewers who interacted (likes, comments, shares, saves).`
    };
  } else {
    erCard = {
      value: null,
      formatted: '—',
      isCalculable: false,
      benchmarkStatus: 'insufficient_data',
      benchmarkLabel: 'Data Needed',
      oneLineExplanation: 'Requires Reach and at least one interaction (Likes, Comments, Shares, or Saves) to calculate.',
      missingDataReason: reach === null ? 'Enter Reach/Impressions and Engagement counts' : 'Enter Engagement counts (Likes, Comments, etc.)'
    };
  }

  // 2. CTR = Clicks / Impressions * 100
  let ctrCard: MetricCardValue;
  const baseImpressions = impressions !== null ? impressions : reach;
  if (clicks !== null && baseImpressions !== null && baseImpressions > 0) {
    const rate = (clicks / baseImpressions) * 100;
    let status: 'strong' | 'average' | 'needs_work' = 'average';
    let label = 'Average (1.2-1.8%)';
    if (rate >= 1.8) {
      status = 'strong';
      label = 'Strong (> 1.8%)';
    } else if (rate < 0.9) {
      status = 'needs_work';
      label = 'Low (< 0.9%)';
    }
    ctrCard = {
      value: Number(rate.toFixed(2)),
      formatted: `${rate.toFixed(2)}%`,
      isCalculable: true,
      benchmarkStatus: status,
      benchmarkLabel: label,
      oneLineExplanation: `Click-Through Rate: ${rate.toFixed(2)}% — measures the percentage of viewers who clicked the link or call to action.`
    };
  } else {
    ctrCard = {
      value: null,
      formatted: '—',
      isCalculable: false,
      benchmarkStatus: 'insufficient_data',
      benchmarkLabel: 'Data Needed',
      oneLineExplanation: 'Requires Link Clicks and Impressions/Reach to calculate.',
      missingDataReason: clicks === null ? 'Enter Link Clicks' : 'Enter Impressions/Reach'
    };
  }

  // 3. Conversion Rate = Installs / Clicks * 100
  let cvrCard: MetricCardValue;
  if (installs !== null && clicks !== null && clicks > 0) {
    const rate = (installs / clicks) * 100;
    let status: 'strong' | 'average' | 'needs_work' = 'average';
    let label = 'Average (18-28%)';
    if (rate >= 28.0) {
      status = 'strong';
      label = 'Strong (> 28%)';
    } else if (rate < 15.0) {
      status = 'needs_work';
      label = 'Low (< 15%)';
    }
    cvrCard = {
      value: Number(rate.toFixed(2)),
      formatted: `${rate.toFixed(2)}%`,
      isCalculable: true,
      benchmarkStatus: status,
      benchmarkLabel: label,
      oneLineExplanation: `Store Conversion Rate: ${rate.toFixed(2)}% — measures how many clickers installed the app from the Play Store/App Store.`
    };
  } else {
    cvrCard = {
      value: null,
      formatted: '—',
      isCalculable: false,
      benchmarkStatus: 'insufficient_data',
      benchmarkLabel: 'Data Needed',
      oneLineExplanation: 'Requires Link Clicks and Attributed Installs to calculate.',
      missingDataReason: installs === null ? 'Enter Attributed Installs' : 'Enter Link Clicks (>0)'
    };
  }

  // 4. CPI = Spend / Installs (Realistic Indian Gaming Benchmark: ₹15 - ₹35)
  let cpiCard: MetricCardValue;
  if (spend !== null && spend > 0 && installs !== null && installs > 0) {
    const cpiVal = spend / installs;
    let status: 'strong' | 'average' | 'needs_work' = 'average';
    let label = 'Standard (₹18-₹35)';
    if (cpiVal <= 18) {
      status = 'strong';
      label = 'Cost-Efficient (≤ ₹18)';
    } else if (cpiVal > 35) {
      status = 'needs_work';
      label = 'High Cost (> ₹35)';
    }
    cpiCard = {
      value: Number(cpiVal.toFixed(2)),
      formatted: `${currency}${cpiVal.toFixed(2)}`,
      isCalculable: true,
      benchmarkStatus: status,
      benchmarkLabel: label,
      oneLineExplanation: `Cost Per Install: ${currency}${cpiVal.toFixed(2)} — average marketing spend paid to acquire each new download.`
    };
  } else if (spend === 0 && installs !== null && installs > 0) {
    cpiCard = {
      value: 0,
      formatted: 'Organic (₹0)',
      isCalculable: true,
      benchmarkStatus: 'strong',
      benchmarkLabel: 'Organic Channel',
      oneLineExplanation: 'Organic / Push channel: ₹0 ad spend required to drive installs.'
    };
  } else {
    cpiCard = {
      value: null,
      formatted: '—',
      isCalculable: false,
      benchmarkStatus: 'insufficient_data',
      benchmarkLabel: 'Data Needed',
      oneLineExplanation: 'Requires Ad Spend and Attributed Installs to calculate.',
      missingDataReason: 'Enter Ad Spend and Installs to calculate CPI.'
    };
  }

  // 5. CPA = Spend / Activated Installs (Realistic Indian Gaming Benchmark: ₹25 - ₹55)
  let cpaCard: MetricCardValue;
  if (spend !== null && spend > 0 && activated !== null && activated > 0) {
    const cpaVal = spend / activated;
    let status: 'strong' | 'average' | 'needs_work' = 'average';
    let label = 'Standard (₹25-₹55)';
    if (cpaVal <= 28) {
      status = 'strong';
      label = 'High Efficiency (≤ ₹28)';
    } else if (cpaVal > 60) {
      status = 'needs_work';
      label = 'High Acquisition Cost (> ₹60)';
    }
    cpaCard = {
      value: Number(cpaVal.toFixed(2)),
      formatted: `${currency}${cpaVal.toFixed(2)}`,
      isCalculable: true,
      benchmarkStatus: status,
      benchmarkLabel: label,
      oneLineExplanation: `Cost Per Activated User: ${currency}${cpaVal.toFixed(2)} — cost per player who completed tutorial/first match.`
    };
  } else if (spend === 0 && activated !== null && activated > 0) {
    cpaCard = {
      value: 0,
      formatted: 'Organic (₹0)',
      isCalculable: true,
      benchmarkStatus: 'strong',
      benchmarkLabel: 'Organic Channel',
      oneLineExplanation: 'Organic / Push channel: ₹0 ad spend required to drive activated players.'
    };
  } else {
    cpaCard = {
      value: null,
      formatted: '—',
      isCalculable: false,
      benchmarkStatus: 'insufficient_data',
      benchmarkLabel: 'Data Needed',
      oneLineExplanation: 'Requires Ad Spend and Activated User count to calculate.',
      missingDataReason: 'Enter Ad Spend and Activated User count.'
    };
  }

  // 6. Total Interactions Sum Card
  const totalInteractionsCard: MetricCardValue = {
    value: hasInteractions ? interactionsSum : null,
    formatted: hasInteractions ? interactionsSum.toLocaleString('en-IN') : '—',
    isCalculable: hasInteractions,
    benchmarkStatus: hasInteractions ? 'average' : 'insufficient_data',
    benchmarkLabel: hasInteractions ? `${interactionsSum.toLocaleString('en-IN')} total` : 'Data Needed',
    oneLineExplanation: hasInteractions 
      ? `Sum of ${likes || 0} likes, ${comments || 0} comments, ${shares || 0} shares, and ${saves || 0} saves.`
      : 'Calculates sum of likes, comments, shares, and saves.'
  };

  return {
    hasAnyData,
    engagementRate: erCard,
    ctr: ctrCard,
    conversionRate: cvrCard,
    cpi: cpiCard,
    cpa: cpaCard,
    totalInteractions: totalInteractionsCard
  };
}
