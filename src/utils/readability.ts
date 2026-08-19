import type { ReadabilityScores } from '../types';

function countSyllables(word: string): number {
  word = word.toLowerCase().replace(/[^a-z]/g, '');
  if (word.length <= 3) return 1;
  word = word.replace(/(?:[^laeiouy]|ed|es|e)$/, '');
  word = word.replace(/^y/, '');
  const syl = word.match(/[aeiouy]{1,2}/g);
  return syl ? Math.max(syl.length, 1) : 1;
}

export function analyzeReadability(text: string): ReadabilityScores {
  const cleanText = text.trim();
  if (!cleanText) {
    return {
      fleschReadingEase: 100,
      readingGradeLevel: 'Grade 1',
      avgSentenceLength: 0,
      wordCount: 0,
      characterCount: 0,
      jargonDensity: 0,
      readingTimeSeconds: 0,
      complexityLabel: 'High Simplicity (Mobile Optimized)'
    };
  }

  const words = cleanText.split(/\s+/).filter(w => w.length > 0);
  const wordCount = words.length;
  const characterCount = cleanText.length;

  const sentences = cleanText
    .split(/[.!?]+|\n+/)
    .map(s => s.trim())
    .filter(s => s.length > 0);
  
  const sentenceCount = Math.max(sentences.length, 1);
  const avgSentenceLength = Number((wordCount / sentenceCount).toFixed(1));

  let totalSyllables = 0;
  let complexWordsCount = 0;

  for (const word of words) {
    const syllables = countSyllables(word);
    totalSyllables += syllables;
    if (syllables >= 3) {
      complexWordsCount++;
    }
  }

  const avgSyllablesPerWord = wordCount > 0 ? totalSyllables / wordCount : 1;
  const jargonDensity = wordCount > 0 ? Number(((complexWordsCount / wordCount) * 100).toFixed(1)) : 0;

  let flesch = 206.835 - (1.015 * avgSentenceLength) - (84.6 * avgSyllablesPerWord);
  flesch = Math.min(100, Math.max(0, Number(flesch.toFixed(1))));

  const gradeCalc = (0.39 * avgSentenceLength) + (11.8 * avgSyllablesPerWord) - 15.59;
  const roundedGrade = Math.max(1, Math.round(gradeCalc));
  const readingGradeLevel = `Grade ${roundedGrade} (${roundedGrade <= 6 ? 'Easy' : roundedGrade <= 10 ? 'Standard' : 'Advanced'})`;

  const readingTimeSeconds = Math.max(1, Math.round((wordCount / 200) * 60));

  let complexityLabel: 'High Simplicity (Mobile Optimized)' | 'Standard Social' | 'Complex / Dense';
  if (flesch >= 75 && avgSentenceLength <= 12) {
    complexityLabel = 'High Simplicity (Mobile Optimized)';
  } else if (flesch >= 55 && avgSentenceLength <= 20) {
    complexityLabel = 'Standard Social';
  } else {
    complexityLabel = 'Complex / Dense';
  }

  return {
    fleschReadingEase: flesch,
    readingGradeLevel,
    avgSentenceLength,
    wordCount,
    characterCount,
    jargonDensity,
    readingTimeSeconds,
    complexityLabel
  };
}
