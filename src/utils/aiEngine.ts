import type { BrandVoice, ContentType, QualitativeScores, AiProviderConfig } from '../types';

export const DEFAULT_AI_CONFIG: AiProviderConfig = {
  provider: 'local-smart-engine',
  ollamaEndpoint: 'http://localhost:11434',
  ollamaModel: 'llama3.2',
  hfToken: '',
  hfModel: 'meta-llama/Llama-3.2-3B-Instruct'
};

const PROMPT_SYSTEM = `You are a growth marketing copywriter and creative strategist for Hitwicket (a cricket strategy mobile game).
Evaluate the provided marketing text copy or notification message.
You must return ONLY valid JSON matching this exact structure:
{
  "hook_strength": <number 0-100>,
  "hook_justification": "<1-2 sentence explanation of why this hook works or fails>",
  "hook_type": "<e.g. Question, Bold Claim, Pattern Interrupt, Generic, Urgency>",
  "brand_voice_fit": <number 0-100>,
  "brand_voice_justification": "<1-2 sentence critique comparing the copy against the requested brand voice>",
  "shareability_score": <number 0-100>,
  "shareability_justification": "<1-2 sentence analysis of why players will or will not share this>",
  "clarity_of_cta": <number 0-100>,
  "cta_justification": "<1-2 sentence review of the call to action clarity and friction>",
  "suggested_edit": "<A rewritten, high-converting version of the copy without emojis>",
  "suggested_edit_reason": "<Why this suggested edit will lift engagement or CTR>"
}`;

// --- Smart Built-In NLP Local Engine (Free, Offline, Instant Text Analysis) ---
export function runLocalSmartEngine(
  copy: string,
  contentType: ContentType,
  brandVoice: BrandVoice
): QualitativeScores {
  const text = copy.trim();
  const lower = text.toLowerCase();
  const firstLine = (text.split('\n')[0] || '').trim();
  const firstLower = firstLine.toLowerCase();

  // 1. Hook Analysis
  let hookScore = 65;
  let hookType = 'Standard Narrative';
  let hookJustification = '';

  const isQuestion = firstLine.endsWith('?') || /^(who|can|why|what|is|how|did|will|ready to|ever wonder)/i.test(firstLine);
  const hasNumbers = /\d+%|\d+x|\b\d{1,4}\b/.test(firstLine);
  const hasControversyOrClutch = /(goat|unpopular opinion|defend|choke|super over|six sixes|no way|exposed|fraud|masterclass|epic|insane|impossible)/i.test(firstLower);
  const isGenericGreeting = /^(hey|hello|check out our|new update|we are happy to announce|announcing|exciting news|we are pleased)/i.test(firstLower);

  if (isGenericGreeting) {
    hookScore = 40;
    hookType = 'Generic Announcement';
    hookJustification = 'Opening with a generic greeting or update announcement triggers ad blindness and causes users to scroll past immediately.';
  } else if (hasControversyOrClutch && (isQuestion || hasNumbers)) {
    hookScore = 92;
    hookType = 'High-Stakes Pattern Interrupt';
    hookJustification = `Strong opening: Combining ${isQuestion ? 'a direct high-stakes question' : 'a bold strategic tension point'} with concrete figures creates immediate curiosity.`;
  } else if (isQuestion) {
    hookScore = 84;
    hookType = 'Curiosity Question';
    hookJustification = 'Asking a direct question forces the viewer to mentally pause and evaluate their answer before scrolling.';
  } else if (hasNumbers) {
    hookScore = 78;
    hookType = 'Specific Numerical Anchor';
    hookJustification = 'Using concrete numbers provides tangible specificity and improves first-glance readability.';
  } else {
    hookScore = 68;
    hookType = 'Direct Narrative';
    hookJustification = 'The opener is clear but lacks a dramatic tension point or curiosity gap to maximize 3-second dwell time.';
  }

  // 2. Brand Voice Fit
  let voiceScore = 75;
  let voiceJustification = '';
  const detectedVoice = brandVoice;

  const cricketSlang = /(strike rate|super over|yorker|helicopter|dream xi|captain|auction|trophy|sixer|boundary|clean bowled|wicket|ipl|pitch|clutch)/i.test(lower);
  const memeSlang = /(literally|bruh|pov|reaction|fr|cooked|family|mom|sleep|2 am|delulu|tactical breakdown)/i.test(lower);
  const corporateKeywords = /(pleased to present|revolutionizing|streamlining|strategic gameplay|immersive experience|industry-leading|pleased to announce|available now)/i.test(lower);

  switch (brandVoice) {
    case 'Witty/Meme-driven':
      if (memeSlang && cricketSlang) {
        voiceScore = 94;
        voiceJustification = 'Strong fit: combines relatable gaming frustration with authentic cricket situational humor.';
      } else if (cricketSlang) {
        voiceScore = 76;
        voiceJustification = 'Good cricket context, but could push the relatable humor and conversational pacing further.';
      } else {
        voiceScore = 55;
        voiceJustification = 'Tone is too neutral for a meme-driven voice. Requires punchier humor or relatable player pain points.';
      }
      break;

    case 'High-Energy/Competitive':
      if (cricketSlang && (lower.includes('!') || hasControversyOrClutch)) {
        voiceScore = 95;
        voiceJustification = 'Direct match: conveys tactical urgency, competitive stakes, and authentic cricket management focus.';
      } else if (cricketSlang) {
        voiceScore = 80;
        voiceJustification = 'Solid sports vocabulary; increase the competitive urgency to fully match the High-Energy persona.';
      } else {
        voiceScore = 50;
        voiceJustification = 'Lacks the tactical intensity and competitive terminology required for this voice.';
      }
      break;

    case 'Playful/Gen-Z':
      if (memeSlang || isQuestion) {
        voiceScore = 88;
        voiceJustification = 'Fast-paced, conversational structure with high accessibility.';
      } else {
        voiceScore = 65;
        voiceJustification = 'Sentence structure is slightly formal. Shorten clauses for faster mobile pacing.';
      }
      break;

    case 'Deadpan/Sarcastic':
      if (lower.includes('clearly') || lower.includes('obviously') || lower.includes('masterclass') || memeSlang) {
        voiceScore = 88;
        voiceJustification = 'Dry understatement and ironic framing work effectively to deliver the punchline.';
      } else {
        voiceScore = 60;
        voiceJustification = 'Tone is too earnest. Deadpan requires dry, understated restraint.';
      }
      break;

    case 'Formal/Corporate':
      if (corporateKeywords) {
        voiceScore = 92;
        voiceJustification = 'Structured, polished, and professional tone suited for formal announcements.';
      } else if (memeSlang) {
        voiceScore = 45;
        voiceJustification = 'Informal phrasing and meme references conflict with a corporate communication style.';
      } else {
        voiceScore = 75;
        voiceJustification = 'Acceptable formal structure with clear clarity.';
      }
      break;
  }

  // 3. Shareability Score
  let shareScore = 70;
  const shareTriggers: string[] = [];

  if (memeSlang || lower.includes('family') || lower.includes('friends') || lower.includes('lineup pain')) {
    shareScore += 16;
    shareTriggers.push('Relatability and Banter');
  }
  if (hasControversyOrClutch || lower.includes('goat') || lower.includes('dhoni') || lower.includes('kohli')) {
    shareScore += 14;
    shareTriggers.push('Debate and Tribal Identity');
  }
  if (cricketSlang) {
    shareScore += 8;
    shareTriggers.push('Cricket Niche Relevance');
  }
  if (lower.length > 280) {
    shareScore -= 12;
  }
  shareScore = Math.min(96, Math.max(35, shareScore));

  const shareabilityJustification = shareTriggers.length > 0
    ? `Active share triggers identified: ${shareTriggers.join(', ')}. Motivates players to tag peers or forward to cricket group chats.`
    : 'Moderate shareability: The copy informs the reader but provides limited social incentive (debate, humor, or identity validation) to forward.';

  // 4. CTA Clarity
  let ctaScore = 60;
  let ctaJustification = '';
  const hasExplicitCta = /(download|tap here|click the link|play now|jump in|install|build your|claim your|vote below|share your|link in bio|register now|start playing)/i.test(lower);
  const hasUrgency = /(now|today|before midnight|limited|tonight|super over|fast|hurry|live)/i.test(lower);

  if (contentType === 'push_notification') {
    if (hasExplicitCta && hasUrgency) {
      ctaScore = 95;
      ctaJustification = 'Time-sensitive directive providing immediate reason to open the app.';
    } else if (hasExplicitCta) {
      ctaScore = 80;
      ctaJustification = 'Action is clear; adding a specific event or countdown would increase click urgency.';
    } else {
      ctaScore = 48;
      ctaJustification = 'Missing an actionable verb instructing the player what to do upon opening the notification.';
    }
  } else if (contentType === 'ad_copy') {
    if (hasExplicitCta && lower.includes('free')) {
      ctaScore = 93;
      ctaJustification = 'Clear, low-friction conversion directive with specific incentive.';
    } else if (hasExplicitCta) {
      ctaScore = 85;
      ctaJustification = 'Clear call to action present. Reinforce with a specific starter reward to maximize conversion rate.';
    } else {
      ctaScore = 40;
      ctaJustification = 'No clear CTA found. Ad copy must provide a concrete directive to install or play.';
    }
  } else {
    if (hasExplicitCta) {
      ctaScore = 88;
      ctaJustification = 'Actionable closing directive that guides follower participation.';
    } else if (lower.includes('?') || lower.includes('below')) {
      ctaScore = 76;
      ctaJustification = 'Conversational prompt that drives comments and community discussion.';
    } else {
      ctaScore = 55;
      ctaJustification = 'No clear closing prompt. Consider ending with a direct question or action directive.';
    }
  }

  // 5. Suggested Edit & Reason (No emojis)
  let suggestedEdit = '';
  let suggestedEditReason = '';

  if (contentType === 'push_notification') {
    suggestedEdit = `Super Over Alert: 210 runs on the board. Can your Hitwicket lineup defend 14 off the final 6 balls? Tap to take the captaincy now.`;
    suggestedEditReason = 'Creates immediate matchday urgency with a specific scenario and a frictionless directive.';
  } else if (brandVoice === 'Witty/Meme-driven') {
    suggestedEdit = `When you instruct your bowler to bowl tight lines and he leaks 26 runs in the 19th over.\n\nBuild a squad that actually follows your auction tactics in Hitwicket. Link in bio.`;
    suggestedEditReason = 'Replaces generic copy with high-relatability cricket tactics storytelling and a clear CTA.';
  } else if (brandVoice === 'High-Energy/Competitive') {
    suggestedEdit = `19th Over. 1 wicket in hand. Championship on the line.\nOnly real tacticians survive the Hitwicket World League. Test your strategy: Download free below.`;
    suggestedEditReason = 'Focuses on competitive stakes and tactical mastery to increase conversion intent.';
  } else {
    suggestedEdit = `${firstLine}\n\nDraft your Dream XI and compete with top cricket strategists worldwide. Tap the link to play free.`;
    suggestedEditReason = 'Clarifies value proposition and adds a distinct action-oriented call to action.';
  }

  const overallScore = Math.round(
    hookScore * 0.35 + voiceScore * 0.25 + shareScore * 0.20 + ctaScore * 0.20
  );

  let overallVerdict = 'Solid draft with good potential once the hook and CTA are sharpened.';
  if (overallScore >= 85) overallVerdict = 'High-Performing Creative: Strong hook, distinct voice, and clear CTA ready for publishing.';
  else if (overallScore < 65) overallVerdict = 'Needs Iteration: Strengthen opening line to stop the scroll and clarify next step before publishing.';

  return {
    hookStrength: {
      score: hookScore,
      justification: hookJustification,
      hookType
    },
    brandVoiceFit: {
      score: voiceScore,
      justification: voiceJustification,
      detectedVoice
    },
    shareabilityScore: {
      score: shareScore,
      justification: shareabilityJustification,
      shareTriggers
    },
    clarityOfCta: {
      score: ctaScore,
      justification: ctaJustification
    },
    suggestedEdit,
    suggestedEditReason,
    overallScore,
    overallVerdict
  };
}

// --- Live Inference Callers (Local Ollama & Hugging Face) ---
export async function analyzeContentWithAi(
  copy: string,
  contentType: ContentType,
  brandVoice: BrandVoice,
  config: AiProviderConfig = DEFAULT_AI_CONFIG
): Promise<{ qualitative: QualitativeScores; providerUsed: string }> {
  if (config.provider === 'local-smart-engine') {
    const result = runLocalSmartEngine(copy, contentType, brandVoice);
    return { qualitative: result, providerUsed: 'Local NLP Heuristic Engine (Free & Client-side)' };
  }

  if (config.provider === 'local-ollama') {
    try {
      const endpoint = `${config.ollamaEndpoint.replace(/\/$/, '')}/api/generate`;
      const prompt = `${PROMPT_SYSTEM}\n\nCONTENT TYPE: ${contentType}\nTARGET BRAND VOICE: ${brandVoice}\n\nCOPY TO EVALUATE:\n"""\n${copy}\n"""`;

      const body: Record<string, unknown> = {
        model: config.ollamaModel || 'llama3.2',
        prompt,
        stream: false,
        format: 'json'
      };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      if (!res.ok) {
        throw new Error(`Ollama returned status ${res.status}: ${res.statusText}`);
      }

      const data = await res.json();
      const rawText = data.response;
      const parsed = JSON.parse(rawText);

      return {
        qualitative: mapJsonToQualitative(parsed, copy, brandVoice),
        providerUsed: `Local Ollama (${config.ollamaModel})`
      };
    } catch (err: unknown) {
      console.warn('Ollama call failed, falling back to Local Smart NLP Engine:', err);
      const fallback = runLocalSmartEngine(copy, contentType, brandVoice);
      return {
        qualitative: fallback,
        providerUsed: `Local NLP Engine (Ollama fallback: ${err instanceof Error ? err.message : 'connection error'})`
      };
    }
  }

  if (config.provider === 'huggingface') {
    try {
      const model = config.hfModel || 'meta-llama/Llama-3.2-3B-Instruct';
      const endpoint = `https://api-inference.huggingface.co/models/${model}`;
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (config.hfToken) {
        headers['Authorization'] = `Bearer ${config.hfToken.trim()}`;
      }

      const userMessage = `${PROMPT_SYSTEM}\n\nCONTENT TYPE: ${contentType}\nBRAND VOICE: ${brandVoice}\nCOPY:\n${copy}\n\nOutput only JSON.`;

      const res = await fetch(endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          inputs: userMessage,
          parameters: { max_new_tokens: 700, temperature: 0.2, return_full_text: false }
        })
      });

      if (!res.ok) {
        throw new Error(`Hugging Face API returned status ${res.status}`);
      }

      const data = await res.json();
      const generatedText = Array.isArray(data) ? (data[0]?.generated_text || '') : (data.generated_text || JSON.stringify(data));
      
      const jsonMatch = generatedText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return {
          qualitative: mapJsonToQualitative(parsed, copy, brandVoice),
          providerUsed: `Hugging Face (${model})`
        };
      }
      throw new Error('Could not parse valid JSON from HF output');
    } catch (err: unknown) {
      console.warn('Hugging Face call failed, falling back to Local Smart NLP Engine:', err);
      const fallback = runLocalSmartEngine(copy, contentType, brandVoice);
      return {
        qualitative: fallback,
        providerUsed: `Local NLP Engine (HF fallback: ${err instanceof Error ? err.message : 'API error'})`
      };
    }
  }

  const result = runLocalSmartEngine(copy, contentType, brandVoice);
  return { qualitative: result, providerUsed: 'Local NLP Heuristic Engine' };
}

function mapJsonToQualitative(
  parsed: Record<string, unknown>,
  originalCopy: string,
  brandVoice: string
): QualitativeScores {
  const hookScore = clampScore(parsed.hook_strength, 70);
  const voiceScore = clampScore(parsed.brand_voice_fit, 75);
  const shareScore = clampScore(parsed.shareability_score, 68);
  const ctaScore = clampScore(parsed.clarity_of_cta, 72);

  const overallScore = Math.round(
    hookScore * 0.35 + voiceScore * 0.25 + shareScore * 0.20 + ctaScore * 0.20
  );

  return {
    hookStrength: {
      score: hookScore,
      justification: String(parsed.hook_justification || 'Evaluates scroll-stopping friction and curiosity gap in the first line.'),
      hookType: String(parsed.hook_type || 'Custom Hook')
    },
    brandVoiceFit: {
      score: voiceScore,
      justification: String(parsed.brand_voice_justification || `Analysis against target brand voice: ${brandVoice}.`),
      detectedVoice: brandVoice
    },
    shareabilityScore: {
      score: shareScore,
      justification: String(parsed.shareability_justification || 'Probability of peer-to-peer distribution and chat shares.')
    },
    clarityOfCta: {
      score: ctaScore,
      justification: String(parsed.cta_justification || 'Assessment of action clarity and friction.')
    },
    suggestedEdit: String(parsed.suggested_edit || originalCopy).replace(/[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F1E0}-\u{1F1FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu, ''),
    suggestedEditReason: String(parsed.suggested_edit_reason || 'Optimized for mobile player retention and click intent.'),
    overallScore,
    overallVerdict: overallScore >= 80 ? 'High-Performing Creative: Ready for publication.' : 'Needs minor optimization on hook and CTA.'
  };
}

function clampScore(val: unknown, fallback: number): number {
  const num = typeof val === 'number' ? val : parseInt(String(val), 10);
  if (isNaN(num)) return fallback;
  return Math.min(100, Math.max(0, num));
}
