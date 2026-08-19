# Content Scorecard

A pre-publish marketing analytics tool that evaluates copy quality before you spend budget. Think of it as a "quality check" for your headlines, push notifications, and ads — before they go live.

## The Problem It Solves

Marketing teams face three common dilemmas before publishing:

1. **Guessing based on gut** — "Is this hook strong enough?" becomes a subjective debate
2. **Mistaking predictions for data** — AI scores presented as hard numbers, confusing junior marketers
3. **Publishing blind** — testing live audiences waste ad spend on avoidable poor copy

## What You Get

### Section A: Calculated Metrics (100% deterministic)
- Engagement Rate, CTR, Store Conversion Rate, CPI, CPA
- Honest "Data Needed" state if metrics aren't provided
- Indian gaming benchmarks (CPI: ₹15-₃5, CPA: ₹25-₅5, ER: 2.0-3.5%)

### Section B: AI-Estimated Qualitative Scores (0-100)
- **Hook Strength** — scroll-stopping power of your opening line
- **Brand Voice Fit** — alignment with your chosen tone (Witty, Playful, High-Energy, Deadpan, Formal)
- **Shareability** — likelihood of peer-to-peer sharing
- **CTA Clarity** — specificity and urgency of your closing directive
- **Readability** — Flesch score, grade level, mobile scan time
- **Suggested Copy Rewrite** — 1-click optimization with justification

### A/B/C Compare Mode
- Side-by-side comparison of 2-3 copy variants
- Matrix table showing key scores
- Automatic winner recommendation

## How to Use It (5 steps)

1. **Choose content format & brand voice** — Select type (social post, push notification, ad copy, etc.) and target tone
2. **Paste your copy** — Real-time word/counter updates as you type
3. **Enter performance stats (optional)** — Reach, impressions, likes, installs, ad spend — or skip; the UI will show "Data Needed" if you omit them
4. **Generate scorecard** — Click "Generate Content Scorecard" — scores appear in seconds
5. **Compare variants** — Switch to "Compare Variants" mode to test 2-3 versions side-by-side before publishing

## Key Features

- **(?) Info buttons** on every metric/score — open modals explaining what it measures, how it's calculated, why it matters, and benchmark ranges
- **Copy rewrite** — 1-click to copy optimized version with justification
- **Preset scenarios** — Load realistic Indian gaming scenarios (matchday alerts, meme captions, championship copy, empty drafts) in one click
- **Export report** — 1-click `.txt` report for Slack or campaign documentation
- **AI provider config** — Switch between local NLP (no API keys needed), Local Ollama, or Hugging Face
- **Brand voice selection** — 5 preset tones with alignment evaluation
- **Content format selection** — 5 content types with appropriate scoring

## Quick Benefits

- Removes subjective "gut feeling" debates with structured heuristics
- Distinguishes calculated metrics (Section A) from AI-estimated scores (Section B) — transparent epistemology
- Pre-publish evaluation means no wasted ad spend on avoidably weak copy
- Zero-cost, zero-setup default local engine runs entirely in the browser
- Indian gaming benchmarks make it immediately relevant for mobile customer acquisition teams

## Tech Stack (for reference)

- React 19 + TypeScript + Vite
- Tailwind CSS v4
- Multi-tier AI engine: local heuristics → Local Ollama → Hugging Face
- Oxlint for type-aware linting
- 15+ reusable React components with full TypeScript typings