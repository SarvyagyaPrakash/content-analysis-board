import type { ContentType, BrandVoice, PerformanceMetrics, CompareVariant } from '../types';

export interface PresetItem {
  id: string;
  title: string;
  badge: string;
  description: string;
  contentType: ContentType;
  brandVoice: BrandVoice;
  copy: string;
  metrics: PerformanceMetrics;
}

export const PRESET_ITEMS: PresetItem[] = [
  {
    id: 'push_super_over',
    title: 'Matchday Super Over Push Alert',
    badge: 'Push Notification',
    description: 'High-urgency real-time matchday push trigger sent during live playoff matches.',
    contentType: 'push_notification',
    brandVoice: 'High-Energy/Competitive',
    copy: 'Rohit just scored 26 runs in the 19th over. Can your squad defend 14 in the Super Over? Jump into Hitwicket now and take the captaincy.',
    metrics: {
      reach: 125000,
      impressions: 125000,
      likes: '',
      comments: '',
      shares: '',
      saves: '',
      clicks: 8450,
      installs: 3120,
      activatedInstalls: 2240,
      spend: 0,
      currency: '₹'
    }
  },
  {
    id: 'meme_insta_caption',
    title: 'Late Night Strategy Meme Caption',
    badge: 'Social Post',
    description: 'Relatable cricket tactics humor targeting strategy fans on social media.',
    contentType: 'social_post',
    brandVoice: 'Witty/Meme-driven',
    copy: `Explaining to my family at 2:00 AM why losing a Super Over in Hitwicket is a serious tactical breakdown.\n\nWho else had their death bowler concede 20 runs in the final over today? Share your lineup pain below.\n\nBuild a squad that actually executes your auction strategy: Link in bio.`,
    metrics: {
      reach: 48500,
      impressions: 62000,
      likes: 2840,
      comments: 312,
      shares: 645,
      saves: 185,
      clicks: 1420,
      installs: 410,
      activatedInstalls: 295,
      spend: 0,
      currency: '₹'
    }
  },
  {
    id: 'championship_ad_copy',
    title: 'Championship Acquisition Ad Copy',
    badge: 'Performance Ad Copy',
    description: 'Paid install campaign message copy with attribution and spend in Rupees.',
    contentType: 'ad_copy',
    brandVoice: 'High-Energy/Competitive',
    copy: `Think you know cricket tactics better than professional coaches?\n\nDraft real auction talent, master powerplays, and out-think captains across 100+ countries in Hitwicket Cricket Strategy.\n\nClaim 500 Auction Gold on download today. Tap below to start.`,
    metrics: {
      reach: 240000,
      impressions: 310000,
      likes: 4200,
      comments: 580,
      shares: 890,
      saves: 340,
      clicks: 6820,
      installs: 1850,
      activatedInstalls: 1310,
      spend: 35000, // ₹35,000 / 1850 installs = ₹18.92 CPI
      currency: '₹'
    }
  },
  {
    id: 'empty_post_no_metrics',
    title: 'Pre-Publish Draft (Zero Stats)',
    badge: 'Draft Message',
    description: 'Evaluates copy before posting when no performance numbers exist yet.',
    contentType: 'social_post',
    brandVoice: 'Playful/Gen-Z',
    copy: `Who is the most reliable captain under pressure? Dhoni's analytical calm or Kohli's relentless aggression?\n\nTag your debate partner and share your verdict in the comments below.`,
    metrics: {
      reach: '',
      impressions: '',
      likes: '',
      comments: '',
      shares: '',
      saves: '',
      clicks: '',
      installs: '',
      activatedInstalls: '',
      spend: '',
      currency: '₹'
    }
  }
];

export const PRESET_COMPARE_VARIANTS: CompareVariant[] = [
  {
    id: 'var_a',
    name: 'Variant A: High-Stakes Question',
    contentType: 'social_post',
    brandVoice: 'High-Energy/Competitive',
    copy: `Can your bowling lineup defend 12 runs in the 20th Over against the top batsman? Test your cricket strategy in Hitwicket today. Tap the link in bio to play free.`,
    rawMetrics: {
      reach: 50000,
      impressions: 65000,
      likes: 1950,
      comments: 240,
      shares: 410,
      saves: 130,
      clicks: 1100,
      installs: 280,
      spend: 5500, // ₹19.64 CPI
      currency: '₹'
    }
  },
  {
    id: 'var_b',
    name: 'Variant B: Relatable Tactics Meme',
    contentType: 'social_post',
    brandVoice: 'Witty/Meme-driven',
    copy: `When you set a 7-2 off-side field and the bowler still bowls full tosses on the leg stump. Fix your bowling lineup and execute your masterplan in Hitwicket: Link in bio.`,
    rawMetrics: {
      reach: 75000,
      impressions: 98000,
      likes: 4200,
      comments: 610,
      shares: 1150,
      saves: 380,
      clicks: 1950,
      installs: 520,
      spend: 9000, // ₹17.31 CPI
      currency: '₹'
    }
  },
  {
    id: 'var_c',
    name: 'Variant C: Generic Update Notice',
    contentType: 'social_post',
    brandVoice: 'Formal/Corporate',
    copy: `We are pleased to announce that Hitwicket Season 5 is now available. Experience realistic cricket management with advanced simulation systems and global leagues on iOS and Android.`,
    rawMetrics: {
      reach: 35000,
      impressions: 40000,
      likes: 420,
      comments: 32,
      shares: 45,
      saves: 18,
      clicks: 380,
      installs: 65,
      spend: 3000, // ₹46.15 CPI
      currency: '₹'
    }
  }
];
