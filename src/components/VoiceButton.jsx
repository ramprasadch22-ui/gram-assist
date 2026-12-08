import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Mic,
  Square,
  Trash2,
  AlertCircle,
  CheckCircle2,
  HelpCircle,
  Search,
  Volume2,
  VolumeX,
  Pause,
  Play,
  MapPin,
  Info,
  FileText,
  Sparkles,
  MessageSquareQuote
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import {
  startListening,
  stopListening,
  isSpeechRecognitionSupported
} from '../services/speechService';
import {
  queryAiIntent,
  mapAiResultToDetectedResult
} from '../services/aiQueryService';
import { detectIntent as localRuleDetectIntent } from '../services/intentDetectionService';
import { getAnswer } from '../services/answerRetrievalService';
import {
  cancelSpeech,
  pauseSpeech,
  resumeSpeech,
  findVoiceForLanguage,
  fetchTeluguAudioFromPiper,
  cleanTeluguSpeechText,
  cleanTextForSpeech,
  PIPER_SAFE_CHUNK_LENGTH,
  splitTextForPiper,
  buildSpeechSegments,
  calculateSegmentedWordTimings,
  speakSegmentedText
} from '../services/ttsService';
import '../styles/VoiceButton.css';

const TEXTS = {
  te: {
    speak: 'మాట్లాడండి',
    stop: 'ఆపండి',
    defaultSupporting: 'మీ సమస్యను చెప్పండి',
    listeningSupporting: 'వింటున్నాము... ఆపడానికి నొక్కండి',
    recognizedTitle: 'మీరు చెప్పిన మాటలు:',
    listeningTitle: 'వింటున్నాము...',
    listeningPlaceholder: 'మీరు మాట్లాడే మాటలు ఇక్కడ కనిపిస్తాయి...',
    wordsCount: 'పదాలు',
    clear: 'తుడిచివేయండి',
    tryAgain: 'మళ్ళీ ప్రయత్నించండి',
    dismiss: 'తీసివేయండి',
    micPermissionDenied: 'మైక్రోఫోన్ అనుమతి నిరాకరించబడింది. దయచేసి బ్రౌజర్ అడ్రస్ బార్‌లో మైక్రోఫోన్‌ను అనుమతించండి.',
    notSupported: 'ఈ బ్రౌజర్‌లో వాయిస్ గుర్తింపు పనిచేయదు. దయచేసి Chrome లేదా Edge బ్రౌజర్ ఉపయోగించండి.',
    noSpeech: 'మాటలేవీ వినబడలేదు. దయచేసి మైక్రోఫోన్ దగ్గరగా వచ్చి మళ్ళీ మాట్లాడండి.',
    networkError: 'ఇంటర్నెట్ కనెక్షన్ సమస్య. దయచేసి నెట్‌వర్క్ తనిఖీ చేసి మళ్ళీ ప్రయత్నించండి.',
    audioCaptureError: 'మైక్రోఫోన్ కనుగొనబడలేదు. దయచేసి మైక్రోఫోన్ పరికరాన్ని తనిఖీ చేయండి.',
    genericError: 'వాయిస్ గుర్తింపులో సమస్య వచ్చింది. దయచేసి మళ్ళీ ప్రయత్నించండి.',
    listenAudio: 'వినండి',
    replayAudio: 'మళ్ళీ వినండి',
    stopAudio: 'ఆడియో ఆపండి',
    pauseAudio: 'విరామం',
    resumeAudio: 'కొనసాగించండి',
    officialGuidance: 'అధికారిక సమాచారం',
    whereToApply: 'దరఖాస్తు కేంద్రం',
    importantNote: 'ముఖ్య గమనిక',
    aiThinking: 'మేము మీ అభ్యర్థనను అర్థం చేసుకుంటున్నాము...',
    clarificationTitle: 'మరింత స్పష్టత అవసరం',
    clarificationCue: 'సమాధానం చెప్పడానికి మైక్రోఫోన్ నొక్కండి',
    aiPowered: 'డిజిటల్ సహాయం',
    preparingAudio: 'ఆడియో సిద్ధమవుతోంది...'
  },
  en: {
    speak: 'Speak',
    stop: 'Stop',
    defaultSupporting: 'Tell us what you need',
    listeningSupporting: 'Listening... Tap to stop',
    recognizedTitle: 'What you said:',
    listeningTitle: 'Listening...',
    listeningPlaceholder: 'Your words will appear here as you speak...',
    wordsCount: 'words',
    clear: 'Clear',
    tryAgain: 'Try Again',
    dismiss: 'Dismiss',
    micPermissionDenied: 'Microphone permission was denied. Please allow microphone access in your browser address bar.',
    notSupported: 'Voice recognition is not supported in this browser. Please use Chrome or Edge.',
    noSpeech: 'No speech was detected. Please speak closer to the microphone and try again.',
    networkError: 'Network connection error. Please check your internet connection and try again.',
    audioCaptureError: 'No microphone was found. Please check your audio input device.',
    genericError: 'Speech recognition error. Please try again.',
    listenAudio: 'Listen',
    replayAudio: 'Replay Audio',
    stopAudio: 'Stop Audio',
    pauseAudio: 'Pause',
    resumeAudio: 'Resume',
    officialGuidance: 'Official Guidance',
    whereToApply: 'Where to Apply',
    importantNote: 'Important Note',
    aiThinking: 'We are understanding your request...',
    clarificationTitle: 'Clarification Needed',
    clarificationCue: 'Tap microphone to answer',
    aiPowered: 'Digital Assistant',
    preparingAudio: 'Preparing audio...'
  }
};

/**
 * Constructs the exact spoken text for personalized scheme recommendations.
 * Directly reads the complete recommendation response in one continuous sequence:
 * - Each scheme name
 * - Its full description as displayed on the screen
 * - The final eligibility disclaimer
 * Reads each recommendation only once, with natural pauses between schemes.
 */
function buildPersonalizedRecommendationSpeech(schemes = [], language = 'te') {
  const isTe = !language || language === 'te' || language.startsWith('te');
  const keyPoints = (schemes || []).slice(0, 4).map((s) => `${s.name}: ${s.description || s.mainBenefit}`);
  const note = isTe
    ? 'అంతిమ అర్హతను సంబంధిత అధికారులు ధృవీకరిస్తారు. దరఖాస్తు కొరకు సచివాలయాన్ని సంప్రదించండి.'
    : 'Final eligibility is verified by the concerned authority. Please consult your local secretariat to apply.';

  const formattedPoints = keyPoints.map((point) => {
    const trimmed = point.trim();
    return /[.!?।]$/.test(trimmed) ? trimmed : `${trimmed}.`;
  });

  const spokenParts = [...formattedPoints];
  if (note && note.trim()) {
    const trimmedNote = note.trim();
    spokenParts.push(/[.!?।]$/.test(trimmedNote) ? trimmedNote : `${trimmedNote}.`);
  }

  const explorationPrompt = isTe
    ? 'వీటిలో ఏ పథకం వివరాలు తెలుసుకోవాలనుకుంటున్నారు?'
    : 'Which of these schemes would you like to explore?';

  if (spokenParts.length > 0) {
    spokenParts.push(explorationPrompt);
  }

  return {
    keyPoints,
    note,
    spokenText: spokenParts.join(' ')
  };
}

/**
 * Resolves the structured answer for a detected intent and language.
 * Unifies personalized scheme recommendations and standard catalog answers.
 */
export function resolveAnswerResult(detectedResult, language = 'te', transcript = '') {
  if (!detectedResult) {
    return null;
  }

  const normalizedDetected = transcript && !detectedResult.transcript
    ? { ...detectedResult, transcript }
    : detectedResult;

  if (normalizedDetected.status === 'find_schemes' && !normalizedDetected.needsClarification) {
    const schemes = normalizedDetected.matchedSchemes || [];
    const isTe = !language || language === 'te' || language.startsWith('te');
    const { keyPoints, note, spokenText } = buildPersonalizedRecommendationSpeech(schemes, language);

    return {
      status: 'found',
      serviceId: 'find_schemes',
      categoryId: 'schemes',
      intentId: 'find_schemes',
      title: isTe
        ? (normalizedDetected.extractedProfile?.targetCategory === 'scholarships'
            ? 'మీకు సరిపోయే స్కాలర్‌షిప్‌లు / విద్యా పథకాలు'
            : 'మీకు సరిపోయే ప్రభుత్వ పథకాలు')
        : (normalizedDetected.extractedProfile?.targetCategory === 'scholarships'
            ? 'Scholarships & Education Schemes Recommended For You'
            : 'Government Schemes Recommended For You'),
      summary: isTe
        ? (normalizedDetected.extractedProfile?.targetCategory === 'scholarships'
            ? 'మీ విద్యా వివరాల ఆధారంగా క్రింది స్కాలర్‌షిప్‌లు / పథకాలు మీకు సంబంధించినవి కావచ్చు:'
            : 'మీ ప్రొఫైల్ వివరాల ఆధారంగా క్రింది పథకాలు మీకు సంబంధించినవి కావచ్చు:')
        : (normalizedDetected.extractedProfile?.targetCategory === 'scholarships'
            ? 'Based on your education details, the following scholarships / schemes may be relevant to you:'
            : 'Based on your profile details, the following schemes may be relevant to you:'),
      keyPoints,
      note,
      language,
      spokenText
    };
  }

  if (normalizedDetected.status !== 'matched' && normalizedDetected.status !== 'unsupported_intent') {
    return null;
  }
  return getAnswer(normalizedDetected, language);
}

/**
 * Calculates phonetic and pause weights for words.
 * In Telugu, counts vowel/consonant syllables. In English, estimates syllables from length.
 * Adds additional pause weights for commas, periods, exclamation and question marks.
 */
export function calculateWordWeights(words) {
  return words.map((w) => {
    const text = typeof w === 'string' ? w : w.text;
    const teluguSyllables = text.match(/[\u0C05-\u0C39\u0C58-\u0C61]/g);
    let weight;
    if (teluguSyllables && teluguSyllables.length > 0) {
      weight = teluguSyllables.length * 1.5;
    } else {
      weight = Math.max(text.length / 2.5, 1);
    }
    if (/[,;]$/.test(text)) weight += 1.8;
    if (/[.!?।]$/.test(text)) weight += 2.8;
    return Math.max(weight, 1);
  });
}

/**
 * Distributes a known total audio duration across words based on their phonetic weights.
 * Assigns non-overlapping startTime and endTime to every word.
 */
export function calculateWordTimings(words, totalDuration) {
  if (!words || words.length === 0 || !totalDuration || totalDuration <= 0) return [];
  const weights = calculateWordWeights(words);
  const sumWeight = weights.reduce((a, b) => a + b, 0) || 1;
  let cur = 0;
  return words.map((w, i) => {
    const dur = (weights[i] / sumWeight) * totalDuration;
    const start = cur;
    cur += dur;
    return { ...w, startTime: start, endTime: cur, duration: dur };
  });
}

/**
 * Constructs a structured speech plan that pairs every spoken token with its
 * visual UI section key, section sub-index, and local wordIndex.
 */
export function buildSpeechPlan({
  answerResult,
  sectionKey = null,
  sectionIndex = 0,
  startWordIndex = 0,
  language = 'te'
}) {
  if (!answerResult) return { spokenText: '', words: [] };
  const isTe = !language || language === 'te' || language.startsWith('te');

  function detectSeparatorBreakHint(sep, nextWord) {
    if (!sep || !sep.includes('\n')) return null;
    if (/\n\s*\n/.test(sep)) return 'paragraph';
    if (nextWord && /^(?:\d+[.)]|[-*+•●▪◦▸►➜➔→])$/.test(nextWord.trim())) return 'list';
    return 'paragraph';
  }

  function getSectionWords(text, sKey, sIdx = 0, startWIdx = 0) {
    if (!text) return [];
    const parts = text.split(/(\s+)/);
    let offset = 0;
    let wordCount = 0;
    const res = [];
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      offset += p.length;
      if (p.trim().length > 0) {
        if (wordCount >= startWIdx) {
          const entry = {
            text: p,
            sectionKey: sKey,
            sectionIndex: sIdx,
            wordIndex: wordCount
          };
          const hint = detectSeparatorBreakHint(parts[i + 1], parts[i + 2]);
          if (hint) entry.breakHint = hint;
          res.push(entry);
        }
        wordCount++;
      }
    }
    return res;
  }

  function getPrefixWords(prefix) {
    if (!prefix) return [];
    return prefix.split(/\s+/).filter(Boolean).map((p) => ({
      text: p,
      sectionKey: null,
      sectionIndex: 0,
      wordIndex: -1
    }));
  }

  const sectionsToInclude = [];

  if (!sectionKey || sectionKey === 'title') {
    if (answerResult.title) {
      sectionsToInclude.push({
        type: 'title',
        words: getSectionWords(answerResult.title, 'title', 0, sectionKey === 'title' ? startWordIndex : 0)
      });
    }
    if (answerResult.summary) {
      sectionsToInclude.push({
        type: 'summary',
        words: getSectionWords(answerResult.summary, 'summary', 0, 0)
      });
    }
    if (answerResult.keyPoints && answerResult.keyPoints.length > 0) {
      answerResult.keyPoints.forEach((kp, idx) => {
        const clean = typeof kp === 'string' ? kp : (kp?.label ? `${kp.label}: ${kp.value}` : '');
        sectionsToInclude.push({
          type: 'keyPoints',
          prefix: `${idx + 1}.`,
          words: getSectionWords(clean, 'keyPoints', idx, 0)
        });
      });
    }
    if (answerResult.whereToApply) {
      sectionsToInclude.push({
        type: 'whereToApply',
        prefix: isTe ? 'దరఖాస్తు కేంద్రం:' : 'Where to apply:',
        words: getSectionWords(answerResult.whereToApply, 'whereToApply', 0, 0)
      });
    }
    if (answerResult.note) {
      sectionsToInclude.push({
        type: 'note',
        prefix: isTe ? 'ముఖ్య గమనిక:' : 'Important note:',
        words: getSectionWords(answerResult.note, 'note', 0, 0)
      });
    }
  } else if (sectionKey === 'summary') {
    if (answerResult.summary) {
      sectionsToInclude.push({
        type: 'summary',
        words: getSectionWords(answerResult.summary, 'summary', 0, startWordIndex)
      });
    }
    if (answerResult.keyPoints && answerResult.keyPoints.length > 0) {
      answerResult.keyPoints.forEach((kp, idx) => {
        const clean = typeof kp === 'string' ? kp : (kp?.label ? `${kp.label}: ${kp.value}` : '');
        sectionsToInclude.push({
          type: 'keyPoints',
          prefix: `${idx + 1}.`,
          words: getSectionWords(clean, 'keyPoints', idx, 0)
        });
      });
    }
    if (answerResult.whereToApply) {
      sectionsToInclude.push({
        type: 'whereToApply',
        prefix: isTe ? 'దరఖాస్తు కేంద్రం:' : 'Where to apply:',
        words: getSectionWords(answerResult.whereToApply, 'whereToApply', 0, 0)
      });
    }
    if (answerResult.note) {
      sectionsToInclude.push({
        type: 'note',
        prefix: isTe ? 'ముఖ్య గమనిక:' : 'Important note:',
        words: getSectionWords(answerResult.note, 'note', 0, 0)
      });
    }
  } else if (sectionKey === 'keyPoints') {
    if (answerResult.keyPoints && answerResult.keyPoints.length > sectionIndex) {
      const current = answerResult.keyPoints[sectionIndex];
      const cleanCurrent = typeof current === 'string' ? current : (current?.label ? `${current.label}: ${current.value}` : '');
      sectionsToInclude.push({
        type: 'keyPoints',
        prefix: startWordIndex === 0 ? `${sectionIndex + 1}.` : null,
        words: getSectionWords(cleanCurrent, 'keyPoints', sectionIndex, startWordIndex)
      });
      answerResult.keyPoints.slice(sectionIndex + 1).forEach((kp, idx) => {
        const actualIdx = sectionIndex + 1 + idx;
        const clean = typeof kp === 'string' ? kp : (kp?.label ? `${kp.label}: ${kp.value}` : '');
        sectionsToInclude.push({
          type: 'keyPoints',
          prefix: `${actualIdx + 1}.`,
          words: getSectionWords(clean, 'keyPoints', actualIdx, 0)
        });
      });
    }
    if (answerResult.whereToApply) {
      sectionsToInclude.push({
        type: 'whereToApply',
        prefix: isTe ? 'దరఖాస్తు కేంద్రం:' : 'Where to apply:',
        words: getSectionWords(answerResult.whereToApply, 'whereToApply', 0, 0)
      });
    }
    if (answerResult.note) {
      sectionsToInclude.push({
        type: 'note',
        prefix: isTe ? 'ముఖ్య గమనిక:' : 'Important note:',
        words: getSectionWords(answerResult.note, 'note', 0, 0)
      });
    }
  } else if (sectionKey === 'whereToApply') {
    if (answerResult.whereToApply) {
      sectionsToInclude.push({
        type: 'whereToApply',
        prefix: startWordIndex === 0 ? (isTe ? 'దరఖాస్తు కేంద్రం:' : 'Where to apply:') : null,
        words: getSectionWords(answerResult.whereToApply, 'whereToApply', 0, startWordIndex)
      });
    }
    if (answerResult.note) {
      sectionsToInclude.push({
        type: 'note',
        prefix: isTe ? 'ముఖ్య గమనిక:' : 'Important note:',
        words: getSectionWords(answerResult.note, 'note', 0, 0)
      });
    }
  } else if (sectionKey === 'note') {
    if (answerResult.note) {
      sectionsToInclude.push({
        type: 'note',
        prefix: startWordIndex === 0 ? (isTe ? 'ముఖ్య గమనిక:' : 'Important note:') : null,
        words: getSectionWords(answerResult.note, 'note', 0, startWordIndex)
      });
    }
  }

  const allWords = [];
  const spokenTokens = [];
  let currentOffset = 0;

  for (const sec of sectionsToInclude) {
    if (sec.prefix) {
      const pWords = getPrefixWords(sec.prefix);
      for (const pw of pWords) {
        pw.spokenCharStart = currentOffset;
        pw.spokenCharEnd = currentOffset + pw.text.length;
        currentOffset += pw.text.length + 1;
        allWords.push(pw);
        spokenTokens.push(pw.text);
      }
    }
    for (const w of sec.words) {
      w.spokenCharStart = currentOffset;
      w.spokenCharEnd = currentOffset + w.text.length;
      currentOffset += w.text.length + 1;
      allWords.push(w);
      spokenTokens.push(w.text);
    }
  }

  const spokenText = spokenTokens.join(' ').trim();
  return { spokenText, words: allWords };
}

/**
 * Builds a simple speech plan for standalone texts (e.g. clarification question).
 */
export function buildSimpleSpeechPlan(text, sectionKey = 'clarification', startWordIndex = 0) {
  if (!text) return { spokenText: '', words: [] };
  const parts = text.split(/(\s+)/);
  let offset = 0;
  let wordCount = 0;
  const words = [];
  const spokenTokens = [];

  for (let i = 0; i < parts.length; i++) {
    const p = parts[i];
    offset += p.length;
    if (p.trim().length > 0) {
      if (wordCount >= startWordIndex) {
        const spokenStart = spokenTokens.join(' ').length + (spokenTokens.length > 0 ? 1 : 0);
        const spokenEnd = spokenStart + p.length;
        const entry = {
          text: p,
          sectionKey,
          sectionIndex: 0,
          wordIndex: wordCount,
          spokenCharStart: spokenStart,
          spokenCharEnd: spokenEnd
        };
        const nextSep = parts[i + 1];
        const nextWord = parts[i + 2];
        if (nextSep && nextSep.includes('\n')) {
          if (/\n\s*\n/.test(nextSep)) entry.breakHint = 'paragraph';
          else if (nextWord && /^(?:\d+[.)]|[-*+•●▪◦▸►➜➔→])$/.test(nextWord.trim())) entry.breakHint = 'list';
          else entry.breakHint = 'paragraph';
        }
        words.push(entry);
        spokenTokens.push(p);
      }
      wordCount++;
    }
  }
  return { spokenText: spokenTokens.join(' ').trim(), words };
}

/**
 * Constructs the natural spoken text starting from a tapped word in a given section,
 * continuing through the remaining sections in natural reading order.
 * Maintained for backward compatibility with Step 1 tests and consumers.
 */
export function buildRemainingSpokenText(options) {
  const plan = buildSpeechPlan(options);
  return plan.spokenText;
}

/**
 * Splits a speech plan's word list into sequential Piper-compatible chunks whose
 * sanitized Telugu text stays within Piper's 2,000-character limit while preserving
 * each word's exact sectionKey, sectionIndex, and wordIndex.
 */
export function splitSpeechPlanIntoPiperChunks(words, maxCleanedChars = 1850, cleanFn = null) {
  if (!Array.isArray(words) || words.length === 0) return [];
  const sanitize = typeof cleanFn === 'function'
    ? cleanFn
    : (typeof cleanTeluguSpeechText === 'function' ? cleanTeluguSpeechText : (s) => s);
  const limit = Math.min(Math.max(Number(maxCleanedChars) || 1850, 100), 2000);

  const fullText = words.map((w) => w.text).join(' ').trim();
  if (!fullText) return [];
  if (sanitize(fullText).length <= limit) {
    return [{ text: fullText, words }];
  }

  // Group tokens at section changes or sentence endings first for smooth phrasing
  const phrases = [];
  let phrase = [];
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const prev = phrase[phrase.length - 1];
    const changedSection = prev && (prev.sectionKey !== w.sectionKey || prev.sectionIndex !== w.sectionIndex);
    if (changedSection && phrase.length > 0) {
      phrases.push(phrase);
      phrase = [];
    }
    phrase.push(w);
    if (/[.!?।]$/.test(w.text)) {
      phrases.push(phrase);
      phrase = [];
    }
  }
  if (phrase.length > 0) phrases.push(phrase);

  const chunks = [];
  let currentWords = [];

  const flushCurrent = () => {
    if (currentWords.length === 0) return;
    const chunkText = currentWords.map((w) => w.text).join(' ').trim();
    if (chunkText) {
      chunks.push({ text: chunkText, words: currentWords });
    }
    currentWords = [];
  };

  const fits = (wordList) => sanitize(wordList.map((w) => w.text).join(' ').trim()).length <= limit;

  for (const unit of phrases) {
    const combined = [...currentWords, ...unit];
    if (fits(combined)) {
      currentWords = combined;
      continue;
    }

    flushCurrent();
    if (fits(unit)) {
      currentWords = unit;
      continue;
    }

    // Single phrase exceeds limit: split cleanly on word boundaries
    for (const w of unit) {
      const next = [...currentWords, w];
      if (fits(next)) {
        currentWords = next;
      } else {
        flushCurrent();
        if (fits([w])) {
          currentWords = [w];
        } else {
          // Single token alone exceeds limit: split characters preserving UI word mapping
          let piece = '';
          for (const ch of w.text) {
            const candidate = piece + ch;
            if (piece && sanitize(candidate).length > limit) {
              chunks.push({ text: piece, words: [{ ...w, text: piece }] });
              piece = ch;
            } else {
              piece = candidate;
            }
          }
          if (piece) {
            chunks.push({ text: piece, words: [{ ...w, text: piece }] });
          }
        }
      }
    }
  }

  flushCurrent();
  return chunks;
}

/**
 * Cleans every spoken token in a speech plan using cleanTextForSpeech() while preserving
 * each token's original UI (sectionKey, sectionIndex, wordIndex) mapping and recomputing
 * exact spokenCharStart / spokenCharEnd offsets for boundary highlighting.
 */
export function prepareSpeechPlanForPlayback(plan, language = 'te', cleanFn = null) {
  const sanitize = typeof cleanFn === 'function'
    ? cleanFn
    : (typeof cleanTextForSpeech === 'function'
        ? cleanTextForSpeech
        : (typeof cleanTeluguSpeechText === 'function' ? cleanTeluguSpeechText : (s) => s));

  if (!plan || !Array.isArray(plan.words) || plan.words.length === 0) {
    return {
      spokenText: sanitize(plan?.spokenText || '', language),
      words: []
    };
  }

  const isTe = typeof language === 'string' && language.toLowerCase().startsWith('te');
  const skipSet = new Set();
  const trailingPunctAfterIdx = new Map();

  // In Telugu mode, exclude multi-word English parentheticals (e.g. "(Identity Proof)",
  // "(2% of Sum Insured)", "(AP Seva / Online Portal)") before token-level cleaning, and
  // prevent standalone "&" or "/" from speaking orphan "మరియు" / "లేదా" when adjacent to English.
  if (isTe) {
    const words = plan.words;
    let i = 0;
    while (i < words.length) {
      const startW = words[i];
      if (/[(\[{]/.test(startW.text) && !/[)\]}]/.test(startW.text)) {
        let j = i;
        while (
          j < words.length &&
          words[j].sectionKey === startW.sectionKey &&
          words[j].sectionIndex === startW.sectionIndex
        ) {
          if (j > i && /[)\]}]/.test(words[j].text)) break;
          j++;
        }
        if (
          j < words.length &&
          words[j].sectionKey === startW.sectionKey &&
          words[j].sectionIndex === startW.sectionIndex &&
          /[)\]}]/.test(words[j].text)
        ) {
          const spanText = words.slice(i, j + 1).map((x) => x.text).join(' ');
          if (/[A-Za-z]/.test(spanText) && !/[\u0C00-\u0C7F]/.test(spanText)) {
            for (let k = i; k <= j; k++) {
              skipSet.add(k);
            }
            const punctMatch = words[j].text.match(/[)\]}]+([.,!?।]+)$/);
            if (punctMatch) {
              trailingPunctAfterIdx.set(j, punctMatch[1]);
            }
            i = j + 1;
            continue;
          }
        }
      }
      i++;
    }

    const tokenHasSpeakableTeContent = (idx) => {
      if (idx < 0 || idx >= words.length || skipSet.has(idx)) return false;
      const raw = words[idx].text;
      if (/^[&/+]+$/.test(raw)) return false;
      return Boolean(sanitize(raw, language).replace(/[,.;:!?—–\s]/g, ''));
    };

    for (let k = 0; k < words.length; k++) {
      if (skipSet.has(k)) continue;
      if (/^[&/+]+$/.test(words[k].text)) {
        let prevIdx = k - 1;
        while (
          prevIdx >= 0 &&
          words[prevIdx].sectionKey === words[k].sectionKey &&
          words[prevIdx].sectionIndex === words[k].sectionIndex &&
          skipSet.has(prevIdx)
        ) {
          prevIdx--;
        }
        let nextIdx = k + 1;
        while (
          nextIdx < words.length &&
          words[nextIdx].sectionKey === words[k].sectionKey &&
          words[nextIdx].sectionIndex === words[k].sectionIndex &&
          skipSet.has(nextIdx)
        ) {
          nextIdx++;
        }
        const hasLeft =
          prevIdx >= 0 &&
          words[prevIdx].sectionKey === words[k].sectionKey &&
          words[prevIdx].sectionIndex === words[k].sectionIndex &&
          tokenHasSpeakableTeContent(prevIdx);
        const hasRight =
          nextIdx < words.length &&
          words[nextIdx].sectionKey === words[k].sectionKey &&
          words[nextIdx].sectionIndex === words[k].sectionIndex &&
          tokenHasSpeakableTeContent(nextIdx);
        if (!hasLeft || !hasRight) {
          skipSet.add(k);
        }
      }
    }
  }

  const cleanedWords = [];
  const spokenTokens = [];
  let currentOffset = 0;

  for (let idx = 0; idx < plan.words.length; idx++) {
    const w = plan.words[idx];
    if (skipSet.has(idx)) {
      const preservedPunct = trailingPunctAfterIdx.get(idx);
      if (preservedPunct && cleanedWords.length > 0 && !/[,.;:!?।]$/.test(cleanedWords[cleanedWords.length - 1].text)) {
        const prev = cleanedWords[cleanedWords.length - 1];
        const cleanP = preservedPunct[0];
        if (cleanP) {
          prev.text += cleanP;
          prev.spokenCharEnd += cleanP.length;
          spokenTokens[spokenTokens.length - 1] += cleanP;
          currentOffset += cleanP.length;
        }
      }
      if (w.breakHint && cleanedWords.length > 0) {
        cleanedWords[cleanedWords.length - 1].breakHint = w.breakHint;
      }
      continue;
    }

    const cleanedFragment = (isTe && /^[&]+$/.test(w.text))
      ? 'మరియు'
      : ((isTe && /^[/]+$/.test(w.text)) ? 'లేదా' : sanitize(w.text, language));
    if (!cleanedFragment) {
      if (isTe && /[)\]}]*([.!?।]+)$/.test(w.text) && !/\b(?:[A-Za-z]+\.){1,}$/.test(w.text) && cleanedWords.length > 0) {
        // Preserve trailing sentence boundary if a skipped standalone English word ended with punctuation
        const m = w.text.match(/([.!?।]+)$/);
        if (m && !/[.!?।]$/.test(cleanedWords[cleanedWords.length - 1].text)) {
          const prev = cleanedWords[cleanedWords.length - 1];
          prev.text += m[1];
          prev.spokenCharEnd += m[1].length;
          spokenTokens[spokenTokens.length - 1] += m[1];
          currentOffset += m[1].length;
        }
      }
      if (w.breakHint && cleanedWords.length > 0) {
        cleanedWords[cleanedWords.length - 1].breakHint = w.breakHint;
      }
      continue;
    }

    const subTokens = cleanedFragment.split(/\s+/).filter(Boolean);
    let lastAddedIdx = -1;
    for (const sub of subTokens) {
      // Skip orphan standalone punctuation left behind after stripping wrappers/symbols
      if (/^[,.;:!?—–-]+$/.test(sub)) {
        continue;
      }
      const wordMeta = { ...w };
      delete wordMeta.breakHint;
      cleanedWords.push({
        ...wordMeta,
        text: sub,
        spokenCharStart: currentOffset,
        spokenCharEnd: currentOffset + sub.length
      });
      lastAddedIdx = cleanedWords.length - 1;
      spokenTokens.push(sub);
      currentOffset += sub.length + 1;
    }
    if (w.breakHint && lastAddedIdx !== -1) {
      cleanedWords[lastAddedIdx].breakHint = w.breakHint;
    }
  }

  return {
    spokenText: spokenTokens.join(' ').trim(),
    words: cleanedWords
  };
}

/**
 * Renders selectable text with individual word spans.
 * Tapping any word triggers onWordTap(charOffset, word, wordIndex).
 * Highlights the currently active word in blue when highlightWordIndex matches.
 * Tapping near whitespace or punctuation automatically selects the nearest word.
 * Dragging to select text allows normal copying without triggering speech.
 */
export function TappableAnswerText({
  text,
  onWordTap,
  highlightWordIndex = null,
  className = ''
}) {
  const parts = useMemo(() => {
    if (!text || typeof text !== 'string') return [];
    return text.split(/(\s+)/);
  }, [text]);

  const tokens = useMemo(() => {
    let runningOffset = 0;
    let wordCount = 0;
    const list = [];
    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      const start = runningOffset;
      runningOffset += part.length;
      const isWord = part.trim().length > 0;
      const wordIndex = isWord ? wordCount++ : -1;
      list.push({ text: part, start, end: runningOffset, isWord, wordIndex });
    }
    return list;
  }, [parts]);

  if (!text || typeof text !== 'string') return null;

  const handleContainerClick = (e) => {
    // 1. If user was selecting text (e.g. mouse drag), do not trigger speech
    if (typeof window !== 'undefined' && window.getSelection) {
      const selection = window.getSelection().toString();
      if (selection && selection.trim().length > 0) {
        return;
      }
    }

    // 2. If click was on a word span, the span handler handled it
    if (e.target && e.target.classList && e.target.classList.contains('voice-tappable-word')) {
      return;
    }

    // 3. Tapped near whitespace or punctuation: select nearest appropriate word
    const container = e.currentTarget;
    if (!container) return;
    const wordElements = container.querySelectorAll('.voice-tappable-word');
    if (!wordElements || wordElements.length === 0) return;

    let nearestElement = null;
    let minDistance = Infinity;
    const clickX = e.clientX;
    const clickY = e.clientY;

    if (typeof clickX === 'number' && typeof clickY === 'number' && (clickX !== 0 || clickY !== 0)) {
      wordElements.forEach((el) => {
        const rect = el.getBoundingClientRect();
        const centerX = (rect.left + rect.right) / 2;
        const centerY = (rect.top + rect.bottom) / 2;
        const dist = Math.hypot(clickX - centerX, clickY - centerY);
        if (dist < minDistance) {
          minDistance = dist;
          nearestElement = el;
        }
      });
    }

    if (!nearestElement) {
      nearestElement = wordElements[0];
    }

    if (nearestElement) {
      const offset = parseInt(nearestElement.getAttribute('data-offset') || '0', 10);
      const wordIdx = parseInt(nearestElement.getAttribute('data-word-index') || '0', 10);
      const word = nearestElement.textContent || '';
      if (onWordTap) {
        onWordTap(offset, word, wordIdx);
      }
    }
  };

  const handleClickWord = (e, token) => {
    if (typeof window !== 'undefined' && window.getSelection) {
      const selection = window.getSelection().toString();
      if (selection && selection.trim().length > 0) {
        return;
      }
    }
    e.stopPropagation();
    if (onWordTap) {
      onWordTap(token.start, token.text, token.wordIndex);
    }
  };

  return (
    <span className={`voice-tappable-container ${className}`.trim()} onClick={handleContainerClick}>
      {tokens.map((token, idx) => {
        if (!token.isWord) {
          return <span key={idx}>{token.text}</span>;
        }
        const isActive = highlightWordIndex !== null && token.wordIndex === highlightWordIndex;
        return (
          <span
            key={idx}
            className={`voice-tappable-word ${isActive ? 'voice-tappable-word--active' : ''}`.trim()}
            data-offset={token.start}
            data-word-index={token.wordIndex}
            onClick={(e) => handleClickWord(e, token)}
          >
            {token.text}
          </span>
        );
      })}
    </span>
  );
}

export default function VoiceButton({
  label,
  supportingText,
  showTapCue = true,
  onTranscript
}) {
  const { language } = useLanguage();
  const t = TEXTS[language] || TEXTS.te;

  const [isListening, setIsListening] = useState(false);
  const [finalTranscript, setFinalTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [errorInfo, setErrorInfo] = useState(null);
  const [detectedResult, setDetectedResult] = useState(null);
  const [rawAiOutput, setRawAiOutput] = useState(null);
  const [conversationContext, setConversationContext] = useState(null);
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [hasSpokenOnce, setHasSpokenOnce] = useState(false);
  const [isPreparingAudio, setIsPreparingAudio] = useState(false);
  const [isSpeakingAudio, setIsSpeakingAudio] = useState(false);
  const [isPausedAudio, setIsPausedAudio] = useState(false);
  const [highlightState, setHighlightState] = useState(null);
  const [ttsNotice, setTtsNotice] = useState('');

  const controllerRef = useRef(null);
  const isListeningRef = useRef(false);
  const finalTranscriptRef = useRef('');
  const lastSpokenAnswerKeyRef = useRef('');
  const audioPlayerRef = useRef(null);
  const audioBlobUrlRef = useRef(null);
  const audioAbortControllerRef = useRef(null);
  const speechControllerRef = useRef(null);
  const currentPlayIdRef = useRef(0);
  const isPreparingAudioRef = useRef(false);
  const currentHighlightKeyRef = useRef(null);
  const animFrameIdRef = useRef(null);
  const fallbackTimerRef = useRef(null);
  const hasFiredBoundaryRef = useRef(false);

  // Sync ref with state for unmount cleanup and event handlers
  useEffect(() => {
    isListeningRef.current = isListening;
  }, [isListening]);

  // Derived answer based on current detectedResult and current language
  const answerResult = useMemo(
    () => resolveAnswerResult(detectedResult, language, finalTranscript),
    [detectedResult, language, finalTranscript]
  );

  // Cleanly stops all active and in-flight audio (Piper WAV and browser TTS)
  const stopAudioPlayback = () => {
    currentPlayIdRef.current += 1;
    isPreparingAudioRef.current = false;
    setIsPreparingAudio(false);
    setIsPausedAudio(false);

    if (animFrameIdRef.current) {
      cancelAnimationFrame(animFrameIdRef.current);
      animFrameIdRef.current = null;
    }
    if (fallbackTimerRef.current) {
      clearInterval(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }

    currentHighlightKeyRef.current = null;
    setHighlightState(null);

    if (audioAbortControllerRef.current) {
      try {
        audioAbortControllerRef.current.abort();
      } catch {
        // Ignore
      }
      audioAbortControllerRef.current = null;
    }

    if (speechControllerRef.current) {
      try {
        speechControllerRef.current.cancel();
      } catch {
        // Ignore
      }
      speechControllerRef.current = null;
    }

    cancelSpeech();

    if (audioPlayerRef.current) {
      try {
        audioPlayerRef.current.pause();
        audioPlayerRef.current.currentTime = 0;
        audioPlayerRef.current.onplay = null;
        audioPlayerRef.current.onpause = null;
        audioPlayerRef.current.onended = null;
        audioPlayerRef.current.onerror = null;
        audioPlayerRef.current.onloadedmetadata = null;
        audioPlayerRef.current.ondurationchange = null;
        audioPlayerRef.current.oncanplay = null;
        audioPlayerRef.current.ontimeupdate = null;
        audioPlayerRef.current.removeAttribute('src');
        audioPlayerRef.current.load();
      } catch {
        // Ignore
      }
      audioPlayerRef.current = null;
    }

    if (audioBlobUrlRef.current) {
      try {
        URL.revokeObjectURL(audioBlobUrlRef.current);
      } catch {
        // Ignore
      }
      audioBlobUrlRef.current = null;
    }

    setIsSpeakingAudio(false);
  };

  // Clean up active speech recognition and text-to-speech on component unmount
  useEffect(() => {
    return () => {
      stopAudioPlayback();
      if (isListeningRef.current) {
        stopListening();
      }
      if (controllerRef.current) {
        try {
          controllerRef.current.abort();
        } catch {
          // ignore
        }
        controllerRef.current = null;
      }
    };
  }, []);

  // Language switch handler: stop ongoing audio and reset highlight
  useEffect(() => {
    cancelSpeech();
    if (audioPlayerRef.current) {
      try {
        audioPlayerRef.current.pause();
      } catch {
        // Ignore
      }
    }
    const timer = setTimeout(() => {
      stopAudioPlayback();
      setTtsNotice('');
    }, 0);
    return () => clearTimeout(timer);
  }, [language]);

  // Unified audio playback handler: Piper Neural TTS for Telugu, browser TTS for English
  const handlePlayAudio = async (textToSpeak, speechPlan = null) => {
    if (!textToSpeak || !textToSpeak.trim()) return;

    // Always cleanly cancel and stop active playback and in-flight synthesis before starting new
    stopAudioPlayback();
    setTtsNotice('');

    const playId = ++currentPlayIdRef.current;
    setHasSpokenOnce(true);
    setIsPausedAudio(false);

    const rawPlan = speechPlan || buildSimpleSpeechPlan(textToSpeak);
    const activePlan = prepareSpeechPlanForPlayback(rawPlan, language, cleanTextForSpeech);
    const cleanedTextToSpeak = activePlan.spokenText || cleanTextForSpeech(textToSpeak, language);
    if (!cleanedTextToSpeak || !cleanedTextToSpeak.trim()) {
      stopAudioPlayback();
      return;
    }

    const highlightWordToken = (match, orderedWords = [], fallbackMatchFn = null) => {
      if (!match) return;
      let target = match;
      if (!target.sectionKey && orderedWords.length > 0) {
        target = (fallbackMatchFn ? orderedWords.find(fallbackMatchFn) : orderedWords.find((w) => w.sectionKey)) || null;
      }
      if (!target || !target.sectionKey) return;
      const key = `${target.sectionKey}:${target.sectionIndex}:${target.wordIndex}`;
      if (currentHighlightKeyRef.current !== key) {
        currentHighlightKeyRef.current = key;
        setHighlightState({
          sectionKey: target.sectionKey,
          sectionIndex: target.sectionIndex,
          wordIndex: target.wordIndex
        });
      }
    };

    // Case A: Telugu -> Use local Piper Neural TTS backend (/api/tts/piper)
    if (language === 'te') {
      isPreparingAudioRef.current = true;
      setIsPreparingAudio(true);

      const abortController = new AbortController();
      audioAbortControllerRef.current = abortController;

      try {
        const piperChunks = activePlan.words.length > 0
          ? splitSpeechPlanIntoPiperChunks(activePlan.words, PIPER_SAFE_CHUNK_LENGTH, cleanTeluguSpeechText)
          : splitTextForPiper(cleanedTextToSpeak, PIPER_SAFE_CHUNK_LENGTH).map((chunkText) => ({
              text: chunkText,
              words: []
            }));

        if (piperChunks.length === 0) {
          stopAudioPlayback();
          return;
        }

        for (let chunkIdx = 0; chunkIdx < piperChunks.length; chunkIdx++) {
          if (playId !== currentPlayIdRef.current || abortController.signal.aborted) {
            return;
          }

          const chunk = piperChunks[chunkIdx];
          if (chunkIdx > 0) {
            isPreparingAudioRef.current = true;
            setIsPreparingAudio(true);
          }

          const chunkWords = chunk.words.length > 0 ? chunk.words : activePlan.words;
          const chunkSegments = buildSpeechSegments(chunkWords, 'te');
          const {
            audioUrl,
            duration: wavDuration,
            segmentTimings
          } = await fetchTeluguAudioFromPiper(chunk.text, {
            signal: abortController.signal,
            ...(chunkSegments.length > 0
              ? {
                  segments: chunkSegments.map((s) => ({
                    text: s.text,
                    pauseAfterMs: s.pauseAfterMs
                  }))
                }
              : {})
          });

          // Guard: check if superseded while awaiting synthesis
          if (playId !== currentPlayIdRef.current || abortController.signal.aborted) {
            try {
              URL.revokeObjectURL(audioUrl);
            } catch {
              // Ignore
            }
            return;
          }

          audioBlobUrlRef.current = audioUrl;
          const audio = new Audio(audioUrl);
          audioPlayerRef.current = audio;

          const firstVisibleWord = chunkWords.find((w) => w.sectionKey);
          if (firstVisibleWord) {
            highlightWordToken(firstVisibleWord, chunkWords);
          }

          let timedWords = [];

          const setupTimings = () => {
            let dur = audio.duration;
            if (!dur || isNaN(dur) || !isFinite(dur) || dur <= 0) {
              if (wavDuration && isFinite(wavDuration) && wavDuration > 0) {
                dur = wavDuration;
              }
            }
            if (dur && isFinite(dur) && dur > 0) {
              if (chunkSegments.length > 0 && Array.isArray(segmentTimings) && segmentTimings.length === chunkSegments.length) {
                timedWords = calculateSegmentedWordTimings(chunkSegments, segmentTimings, dur, calculateWordTimings);
              } else {
                timedWords = calculateWordTimings(chunkWords, dur);
              }
            }
          };

          // Initialize timings immediately if duration was parsed from WAV header
          setupTimings();

          // Highlighting animation frame loop
          const updateHighlight = () => {
            if (playId !== currentPlayIdRef.current || audioPlayerRef.current !== audio) return;

            if (timedWords.length === 0) {
              setupTimings();
            }

            if (!audio.paused && timedWords.length > 0) {
              const curTime = audio.currentTime;
              const match = timedWords.find((w) => curTime >= w.startTime && curTime < w.endTime)
                || (curTime >= timedWords[timedWords.length - 1].startTime ? timedWords[timedWords.length - 1] : null);

              if (match) {
                highlightWordToken(match, timedWords, (w) => w.startTime >= match.startTime && w.sectionKey);
              }
            }

            if (playId === currentPlayIdRef.current && audioPlayerRef.current === audio && !audio.ended) {
              animFrameIdRef.current = requestAnimationFrame(updateHighlight);
            }
          };

          await new Promise((resolve, reject) => {
            let settled = false;
            const cleanupChunk = () => {
              if (animFrameIdRef.current) {
                cancelAnimationFrame(animFrameIdRef.current);
                animFrameIdRef.current = null;
              }
              abortController.signal.removeEventListener('abort', onAbort);
              audio.onloadedmetadata = null;
              audio.ondurationchange = null;
              audio.oncanplay = null;
              audio.ontimeupdate = null;
              audio.onplay = null;
              audio.onpause = null;
              audio.onended = null;
              audio.onerror = null;
              if (audioPlayerRef.current === audio) {
                try {
                  audio.pause();
                } catch {
                  // Ignore
                }
                audioPlayerRef.current = null;
              }
              if (audioBlobUrlRef.current === audioUrl) {
                try {
                  URL.revokeObjectURL(audioUrl);
                } catch {
                  // Ignore
                }
                audioBlobUrlRef.current = null;
              }
            };

            const onAbort = () => {
              if (settled) return;
              settled = true;
              cleanupChunk();
              const abortErr = new Error('Audio synthesis was cancelled');
              abortErr.code = 'ABORTED';
              reject(abortErr);
            };

            if (abortController.signal.aborted) {
              onAbort();
              return;
            }
            abortController.signal.addEventListener('abort', onAbort, { once: true });

            audio.onloadedmetadata = setupTimings;
            audio.ondurationchange = setupTimings;
            audio.oncanplay = setupTimings;
            audio.ontimeupdate = updateHighlight;

            audio.onplay = () => {
              if (playId === currentPlayIdRef.current) {
                isPreparingAudioRef.current = false;
                setIsPreparingAudio(false);
                setIsSpeakingAudio(true);
                setIsPausedAudio(false);

                if (timedWords.length === 0) {
                  setupTimings();
                }

                if (animFrameIdRef.current) {
                  cancelAnimationFrame(animFrameIdRef.current);
                }
                animFrameIdRef.current = requestAnimationFrame(updateHighlight);
              }
            };

            audio.onpause = () => {
              if (playId === currentPlayIdRef.current && !audio.ended) {
                setIsPausedAudio(true);
              }
            };

            audio.onended = () => {
              if (settled) return;
              settled = true;
              cleanupChunk();
              resolve();
            };

            audio.onerror = () => {
              if (settled) return;
              settled = true;
              cleanupChunk();
              const playErr = new Error('Audio playback failed');
              playErr.code = 'PLAYBACK_ERROR';
              reject(playErr);
            };

            audio.play().catch((playStartErr) => {
              if (settled) return;
              settled = true;
              cleanupChunk();
              reject(playStartErr);
            });
          });
        }

        if (playId === currentPlayIdRef.current) {
          stopAudioPlayback();
        }
      } catch (err) {
        if (playId !== currentPlayIdRef.current) return;
        stopAudioPlayback();

        // Aborted requests do not trigger error alerts
        if (err.name === 'AbortError' || err.code === 'ABORTED') {
          return;
        }

        // Differentiated, accurate user-friendly error notices
        if (err.status === 429 || err.code === 'PIPER_BUSY' || err.code === 'HTTP_429') {
          setTtsNotice(language === 'te'
            ? 'వాయిస్ సర్వర్ ప్రస్తుతం బిజీగా ఉంది. దయచేసి కొద్ది క్షణాలు ఆగి మళ్ళీ ప్రయత్నించండి.'
            : 'Voice server is currently busy. Please wait a moment and try again.');
        } else if (err.code === 'TIMEOUT' || err.status === 504 || err.code === 'HTTP_504' || err.code === 'PIPER_TIMEOUT') {
          setTtsNotice(language === 'te'
            ? 'ఆడియో తయారీకి ఎక్కువ సమయం పట్టింది. దయచేసి మళ్ళీ ప్రయత్నించండి.'
            : 'Audio preparation took too long. Please try again.');
        } else if (err.code === 'PLAYBACK_ERROR') {
          setTtsNotice(language === 'te'
            ? 'ఆడియో ప్లేబ్యాక్ విఫలమైంది. సమాధానం క్రింద చదవండి.'
            : 'Audio playback failed. Please read the answer below.');
        } else {
          setTtsNotice(language === 'te'
            ? 'ఆడియో సేవ ప్రస్తుతం అందుబాటులో లేదు. సమాధానం క్రింద చదవండి.'
            : 'Audio service is temporarily unavailable. Please read the answer below.');
        }
      }
      return;
    }

    // Case B: English -> Segmented Browser SpeechSynthesis with natural pauses & boundary sync
    isPreparingAudioRef.current = false;
    setIsPreparingAudio(false);

    const voiceCheck = findVoiceForLanguage(language);
    if (!voiceCheck.hasVoice) {
      setTtsNotice(voiceCheck.notice || 'Voice playback is not supported in this browser.');
      setIsSpeakingAudio(false);
      return;
    }

    setIsSpeakingAudio(true);
    hasFiredBoundaryRef.current = false;

    const rawSegments = buildSpeechSegments(activePlan.words, 'en');
    const englishSegments = rawSegments.length > 0
      ? rawSegments
      : [{
          text: cleanedTextToSpeak,
          words: activePlan.words,
          pauseAfterMs: 0,
          kind: 'sentence'
        }];

    // Immediately highlight the first spoken word if available
    const firstVisibleEnglish = activePlan.words.find((w) => w.sectionKey);
    if (firstVisibleEnglish) {
      highlightWordToken(firstVisibleEnglish, activePlan.words);
    }

    let segmentBoundaryFired = false;

    const clearFallbackTimer = () => {
      if (fallbackTimerRef.current) {
        clearInterval(fallbackTimerRef.current);
        fallbackTimerRef.current = null;
      }
    };

    const startSegmentFallbackTimer = (seg) => {
      clearFallbackTimer();
      const segWords = seg?.words || [];
      if (segWords.length === 0) return;

      let fallbackElapsed = 0;
      const fallbackWordDurations = calculateWordTimings(segWords, Math.max(segWords.length * 0.42, 0.6));
      fallbackTimerRef.current = setInterval(() => {
        if (playId !== currentPlayIdRef.current) {
          clearFallbackTimer();
          return;
        }
        if (segmentBoundaryFired) {
          clearFallbackTimer();
          return;
        }
        fallbackElapsed += 0.08;
        const match = fallbackWordDurations.find((w) => fallbackElapsed >= w.startTime && fallbackElapsed < w.endTime);
        if (match) {
          highlightWordToken(match, fallbackWordDurations, (w) => w.startTime >= fallbackElapsed && w.sectionKey);
        }
      }, 80);
    };

    speechControllerRef.current = speakSegmentedText({
      segments: englishSegments,
      language,
      onSegmentStart: (seg) => {
        if (playId !== currentPlayIdRef.current) return;
        segmentBoundaryFired = false;
        setIsSpeakingAudio(true);
        setIsPausedAudio(false);

        const segWords = seg?.words || [];
        const firstSegVisible = segWords.find((w) => w.sectionKey);
        if (firstSegVisible) {
          highlightWordToken(firstSegVisible, segWords);
        }
        startSegmentFallbackTimer(seg);
      },
      onBoundary: (evt, seg) => {
        if (playId !== currentPlayIdRef.current) return;
        segmentBoundaryFired = true;
        hasFiredBoundaryRef.current = true;
        clearFallbackTimer();

        const segWords = seg?.words || [];
        if (segWords.length === 0) return;

        const charIndex = typeof evt.charIndex === 'number' ? evt.charIndex : 0;
        const match = segWords.find((w) => charIndex >= w.segCharStart && charIndex < w.segCharEnd)
          || segWords.find((w) => charIndex <= w.segCharEnd)
          || segWords[segWords.length - 1];

        if (match) {
          highlightWordToken(match, segWords, (w) => w.segCharStart >= charIndex && w.sectionKey);
        }
      },
      onPauseStart: () => {
        clearFallbackTimer();
      },
      onEnd: () => {
        if (playId === currentPlayIdRef.current) {
          stopAudioPlayback();
        }
      },
      onError: (err) => {
        if (playId === currentPlayIdRef.current) {
          stopAudioPlayback();
          if (err?.code === 'not-supported') {
            setTtsNotice(t.notSupported);
          }
        }
      }
    });
  };

  const handlePauseAudio = () => {
    if (language === 'te') {
      if (audioPlayerRef.current && !audioPlayerRef.current.paused) {
        audioPlayerRef.current.pause();
        setIsPausedAudio(true);
      }
    } else {
      if (speechControllerRef.current) {
        speechControllerRef.current.pause();
      } else {
        pauseSpeech();
      }
      setIsPausedAudio(true);
    }
  };

  const handleResumeAudio = () => {
    if (language === 'te') {
      if (audioPlayerRef.current && audioPlayerRef.current.paused) {
        audioPlayerRef.current.play();
        setIsPausedAudio(false);
      }
    } else {
      if (speechControllerRef.current) {
        speechControllerRef.current.resume();
      } else {
        resumeSpeech();
      }
      setIsPausedAudio(false);
    }
  };

  const handleStopAudio = () => {
    stopAudioPlayback();
  };

  // Handler for tapping any word in the displayed answer to start reading from that position
  const handleWordTap = (sectionKey, sectionIndex, charOffset, wordIndex = 0) => {
    if (!answerResult) return;
    const plan = buildSpeechPlan({
      answerResult,
      sectionKey,
      sectionIndex,
      startWordIndex: wordIndex,
      charOffset,
      language
    });
    if (plan.spokenText) {
      handlePlayAudio(plan.spokenText, plan);
    }
  };

  const handleClarificationTap = (charOffset, wordIndex = 0) => {
    if (!detectedResult?.clarificationQuestion) return;
    const plan = buildSimpleSpeechPlan(detectedResult.clarificationQuestion, 'clarification', wordIndex);
    if (plan.spokenText) {
      handlePlayAudio(plan.spokenText, plan);
    }
  };

  // Renders the responsive audio controls (loading indicator, playing/paused controls, or idle replay)
  const renderAudioControls = (textToSpeak, iconSize = 15, customPlan = null) => {
    if (!textToSpeak) return null;

    if (isPreparingAudio) {
      return (
        <div className="voice-audio-loading-group" role="status" aria-live="polite">
          <div
            className="voice-audio-loading-indicator"
            title={t.preparingAudio}
            aria-label={t.preparingAudio}
          >
            <div className="voice-audio-speaker-wrap">
              <Volume2 size={iconSize} className="voice-audio-loading-speaker" />
              <span className="voice-audio-wave wave-1" aria-hidden="true" />
              <span className="voice-audio-wave wave-2" aria-hidden="true" />
            </div>
            <span className="voice-audio-loading-dots" aria-hidden="true">
              <span className="audio-dot dot-1" />
              <span className="audio-dot dot-2" />
              <span className="audio-dot dot-3" />
            </span>
          </div>
          <button
            type="button"
            className="voice-audio-btn voice-audio-btn--cancel"
            onClick={handleStopAudio}
            title={t.stopAudio}
            aria-label={t.stopAudio}
          >
            <Square size={12} fill="currentColor" />
            <span>{t.stop}</span>
          </button>
        </div>
      );
    }

    if (isSpeakingAudio) {
      return (
        <div className="voice-audio-playing-group">
          {isPausedAudio ? (
            <button
              type="button"
              className="voice-audio-btn voice-audio-btn--resume"
              onClick={handleResumeAudio}
              title={t.resumeAudio}
              aria-label={t.resumeAudio}
            >
              <Play size={iconSize} />
              <span>{t.resumeAudio}</span>
            </button>
          ) : (
            <button
              type="button"
              className="voice-audio-btn voice-audio-btn--pause"
              onClick={handlePauseAudio}
              title={t.pauseAudio}
              aria-label={t.pauseAudio}
            >
              <Pause size={iconSize} />
              <span>{t.pauseAudio}</span>
            </button>
          )}
          <button
            type="button"
            className="voice-audio-btn voice-audio-btn--playing"
            onClick={handleStopAudio}
            title={t.stopAudio}
            aria-label={t.stopAudio}
          >
            <VolumeX size={iconSize} />
            <span>{t.stopAudio}</span>
          </button>
        </div>
      );
    }

    return (
      <button
        type="button"
        className="voice-audio-btn"
        onClick={() => {
          const plan = customPlan || (answerResult ? buildSpeechPlan({ answerResult, language }) : buildSimpleSpeechPlan(textToSpeak));
          handlePlayAudio(plan.spokenText || textToSpeak, plan);
        }}
        title={hasSpokenOnce ? t.replayAudio : t.listenAudio}
        aria-label={hasSpokenOnce ? t.replayAudio : t.listenAudio}
      >
        <Volume2 size={iconSize} />
        <span>{hasSpokenOnce ? t.replayAudio : t.listenAudio}</span>
      </button>
    );
  };

  // AI-Powered Intent Detection & Workflow Execution
  const runAiWorkflow = async (transcriptText) => {
    stopAudioPlayback();
    if (!transcriptText || !transcriptText.trim()) {
      setDetectedResult(null);
      setRawAiOutput(null);
      return;
    }

    setIsAiThinking(true);
    setErrorInfo(null);

    try {
      // 1. Call AI API with transcript and conversation context
      const aiResult = await queryAiIntent({
        transcript: transcriptText.trim(),
        language,
        context: conversationContext
      });

      setIsAiThinking(false);
      setRawAiOutput(aiResult);

      // 2. Clarification Handling
      if (aiResult.needs_clarification) {
        setConversationContext({
          previousQuery: conversationContext?.previousQuery
            ? `${conversationContext.previousQuery} ${transcriptText.trim()}`
            : transcriptText.trim(),
          clarificationQuestion: aiResult.clarification_question,
          category: aiResult.category || conversationContext?.category || null,
          intent: aiResult.requested_field === 'find_schemes'
            ? 'find_schemes'
            : (conversationContext?.intent || null),
          profile: aiResult.extractedProfile || conversationContext?.profile || {},
          recommendedSchemes: conversationContext?.recommendedSchemes || [],
          selectedScheme: conversationContext?.selectedScheme || null
        });

        const detected = mapAiResultToDetectedResult(aiResult, language, transcriptText.trim());
        setDetectedResult(detected);

        // Speak clarification question
        if (aiResult.clarification_question) {
          const plan = buildSimpleSpeechPlan(aiResult.clarification_question, 'clarification');
          handlePlayAudio(plan.spokenText || aiResult.clarification_question, plan);
        }
        return;
      }

      const detected = mapAiResultToDetectedResult(aiResult, language, transcriptText.trim());
      setDetectedResult(detected);

      // 3. Database Retrieval & Context Retention
      if (detected.status === 'find_schemes') {
        const topSchemes = detected.matchedSchemes || [];
        setConversationContext({
          previousQuery: transcriptText.trim(),
          intent: 'scheme_selection',
          recommendedSchemes: topSchemes,
          profile: detected.extractedProfile || conversationContext?.profile || {}
        });

        const recAnswer = resolveAnswerResult(detected, language, transcriptText.trim());
        if (recAnswer && recAnswer.spokenText) {
          const plan = buildSpeechPlan({ answerResult: recAnswer, language });
          const answerKey = `${language}:find_schemes:${plan.spokenText || recAnswer.spokenText}`;
          if (lastSpokenAnswerKeyRef.current !== answerKey) {
            lastSpokenAnswerKeyRef.current = answerKey;
            handlePlayAudio(plan.spokenText || recAnswer.spokenText, plan);
          }
        }
      } else if (detected.status === 'matched' || detected.status === 'unsupported_intent') {
        if (detected.status === 'matched' && conversationContext?.intent === 'scheme_selection') {
          // Retain recommendation context and track chosen scheme
          setConversationContext({
            previousQuery: transcriptText.trim(),
            intent: 'scheme_selection',
            selectedScheme: detected.service,
            recommendedSchemes: conversationContext.recommendedSchemes || [],
            profile: conversationContext.profile || {}
          });
        } else {
          setConversationContext(null);
        }

        const answer = resolveAnswerResult(detected, language, transcriptText.trim());

        // Guard against duplicate speech on re-renders
        if (answer && (answer.status === 'found' || answer.status === 'unsupported') && answer.spokenText) {
          const plan = buildSpeechPlan({ answerResult: answer, language });
          const answerKey = `${language}:${answer.serviceId || ''}:${answer.intentId || ''}:${answer.title}:${plan.spokenText || answer.spokenText}`;
          if (lastSpokenAnswerKeyRef.current !== answerKey) {
            lastSpokenAnswerKeyRef.current = answerKey;
            handlePlayAudio(plan.spokenText || answer.spokenText, plan);
          }
        }
      } else if (detected.status === 'unknown' || detected.status === 'category_unsupported') {
        setConversationContext(null);
        const fallbackText = typeof detected.message === 'string'
          ? detected.message
          : (detected.message?.[language] || detected.message?.te || detected.message?.en || '');
        if (fallbackText) {
          const answerKey = `${language}:unknown:${fallbackText}`;
          if (lastSpokenAnswerKeyRef.current !== answerKey) {
            lastSpokenAnswerKeyRef.current = answerKey;
            const plan = buildSimpleSpeechPlan(fallbackText, 'unknown');
            handlePlayAudio(plan.spokenText || fallbackText, plan);
          }
        }
      }
    } catch (err) {
      setIsAiThinking(false);
      console.error('[VoiceButton AI Error]', err);
      try {
        const localDetected = localRuleDetectIntent(transcriptText.trim(), language, conversationContext);
        setDetectedResult(localDetected);
        if (localDetected.needsClarification && (localDetected.clarificationQuestion || localDetected.message)) {
          setConversationContext({
            previousQuery: conversationContext?.previousQuery
              ? `${conversationContext.previousQuery} ${transcriptText.trim()}`
              : transcriptText.trim(),
            clarificationQuestion: localDetected.clarificationQuestion || (
              typeof localDetected.message === 'string'
                ? localDetected.message
                : (localDetected.message?.[language] || localDetected.message?.te || '')
            ),
            category: localDetected.category?.id || conversationContext?.category || null,
            intent: localDetected.status === 'find_schemes'
              ? (conversationContext?.intent === 'scheme_selection' ? 'scheme_selection' : 'find_schemes')
              : (conversationContext?.intent || null),
            profile: localDetected.extractedProfile || conversationContext?.profile || {},
            recommendedSchemes: localDetected.matchedSchemes?.length > 0 ? localDetected.matchedSchemes : (conversationContext?.recommendedSchemes || []),
            selectedScheme: conversationContext?.selectedScheme || null
          });

          const clarifyText = localDetected.clarificationQuestion || (
            typeof localDetected.message === 'string'
              ? localDetected.message
              : (localDetected.message?.[language] || localDetected.message?.te || localDetected.message?.en || '')
          );
          if (clarifyText) {
            const plan = buildSimpleSpeechPlan(clarifyText, 'clarification');
            handlePlayAudio(plan.spokenText || clarifyText, plan);
          }
        } else if (localDetected.status === 'find_schemes' && localDetected.matchedSchemes?.length > 0) {
          const topSchemes = localDetected.matchedSchemes || [];
          setConversationContext({
            previousQuery: transcriptText.trim(),
            intent: 'scheme_selection',
            recommendedSchemes: topSchemes,
            profile: localDetected.extractedProfile || conversationContext?.profile || {}
          });
          const recAnswer = resolveAnswerResult(localDetected, language, transcriptText.trim());
          if (recAnswer && recAnswer.spokenText) {
            const plan = buildSpeechPlan({ answerResult: recAnswer, language });
            const answerKey = `${language}:find_schemes:${plan.spokenText || recAnswer.spokenText}`;
            if (lastSpokenAnswerKeyRef.current !== answerKey) {
              lastSpokenAnswerKeyRef.current = answerKey;
              handlePlayAudio(plan.spokenText || recAnswer.spokenText, plan);
            }
          }
        } else if (localDetected.status === 'matched') {
          if (conversationContext?.intent === 'scheme_selection') {
            setConversationContext({
              previousQuery: transcriptText.trim(),
              intent: 'scheme_selection',
              selectedScheme: localDetected.service,
              recommendedSchemes: conversationContext.recommendedSchemes || [],
              profile: conversationContext.profile || {}
            });
          } else {
            setConversationContext(null);
          }
          const answer = resolveAnswerResult(localDetected, language, transcriptText.trim());
          if (answer && answer.spokenText) {
            const plan = buildSpeechPlan({ answerResult: answer, language });
            const answerKey = `${language}:${answer.serviceId || ''}:${answer.intentId || ''}:${answer.title}:${plan.spokenText || answer.spokenText}`;
            if (lastSpokenAnswerKeyRef.current !== answerKey) {
              lastSpokenAnswerKeyRef.current = answerKey;
              handlePlayAudio(plan.spokenText || answer.spokenText, plan);
            }
          }
        } else {
          setConversationContext(null);
          const answer = resolveAnswerResult(localDetected, language, transcriptText.trim());
          if (answer && answer.spokenText) {
            const plan = buildSpeechPlan({ answerResult: answer, language });
            const answerKey = `${language}:${localDetected.status}:${plan.spokenText || answer.spokenText}`;
            if (lastSpokenAnswerKeyRef.current !== answerKey) {
              lastSpokenAnswerKeyRef.current = answerKey;
              handlePlayAudio(plan.spokenText || answer.spokenText, plan);
            }
          }
        }
      } catch (localErr) {
        console.error('[VoiceButton Local Fallback Error]', localErr);
        setConversationContext(null);
        const fallback = mapAiResultToDetectedResult(null, language);
        setDetectedResult(fallback);

        const errFallbackText = typeof fallback.message === 'string'
          ? fallback.message
          : (fallback.message?.[language] || fallback.message?.te || fallback.message?.en || '');
        if (errFallbackText) {
          const answerKey = `${language}:unknown:${errFallbackText}`;
          if (lastSpokenAnswerKeyRef.current !== answerKey) {
            lastSpokenAnswerKeyRef.current = answerKey;
            const plan = buildSimpleSpeechPlan(errFallbackText, 'unknown');
            handlePlayAudio(plan.spokenText || errFallbackText, plan);
          }
        }
      }
    }
  };

  const handleToggleListening = (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    // Always stop ongoing audio when mic is toggled
    stopAudioPlayback();
    setTtsNotice('');

    // Check browser compatibility
    if (!isSpeechRecognitionSupported()) {
      setErrorInfo({
        code: 'not-supported',
        message: t.notSupported
      });
      return;
    }

    if (isListening) {
      // Cleanly stop listening
      setIsListening(false);
      if (controllerRef.current) {
        controllerRef.current.stop();
        controllerRef.current = null;
      } else {
        stopListening();
      }
      runAiWorkflow(finalTranscriptRef.current);
      return;
    }

    // Start a new listening session
    setErrorInfo(null);
    if (!conversationContext) {
      setDetectedResult(null);
      setRawAiOutput(null);
    }
    setInterimTranscript('');
    setIsListening(true);
    lastSpokenAnswerKeyRef.current = '';

    try {
      const controller = startListening({
        language,
        interimResults: true,
        onStart: () => {
          setIsListening(true);
        },
        onResult: ({ transcript, isFinal }) => {
          if (isFinal) {
            setFinalTranscript((prev) => {
              const updated = prev ? `${prev} ${transcript}` : transcript;
              finalTranscriptRef.current = updated;
              if (onTranscript) {
                onTranscript(updated);
              }
              return updated;
            });
            setInterimTranscript('');
          } else {
            setInterimTranscript(transcript);
          }
        },
        onError: ({ code }) => {
          setIsListening(false);
          controllerRef.current = null;

          let msg = t.genericError;
          if (code === 'permission-denied') msg = t.micPermissionDenied;
          else if (code === 'no-speech') msg = t.noSpeech;
          else if (code === 'network') msg = t.networkError;
          else if (code === 'audio-capture') msg = t.audioCaptureError;
          else if (code === 'not-supported') msg = t.notSupported;

          setErrorInfo({ code, message: msg });
        },
        onEnd: () => {
          setIsListening(false);
          setInterimTranscript('');
          controllerRef.current = null;
          runAiWorkflow(finalTranscriptRef.current);
        }
      });

      controllerRef.current = controller;
    } catch {
      setIsListening(false);
      setErrorInfo({
        code: 'start-failed',
        message: t.genericError
      });
    }
  };

  const handleClear = (e) => {
    if (e) e.stopPropagation();
    stopAudioPlayback();
    setTtsNotice('');
    setFinalTranscript('');
    finalTranscriptRef.current = '';
    setInterimTranscript('');
    setErrorInfo(null);
    setDetectedResult(null);
    setRawAiOutput(null);
    setConversationContext(null);
    setIsAiThinking(false);
    setHasSpokenOnce(false);
    lastSpokenAnswerKeyRef.current = '';

    if (isListening) {
      handleToggleListening();
    }
  };

  const hasTranscript = Boolean(finalTranscript || interimTranscript);
  const wordsCount = finalTranscript.trim() ? finalTranscript.trim().split(/\s+/).length : 0;

  const displayLabel = isListening ? t.stop : label || t.speak;
  const displaySupporting = isListening ? t.listeningSupporting : supportingText || t.defaultSupporting;

  return (
    <div className="voice-action-container">
      <div className="voice-btn-wrapper">
        {showTapCue && !isListening && !hasTranscript && !detectedResult && !isAiThinking && (
          <div className="tap-cue" aria-hidden="true">
            <span className="tap-hand">👆</span>
          </div>
        )}
        <button
          type="button"
          className={`voice-btn ${isListening ? 'voice-btn--listening' : ''}`}
          onClick={handleToggleListening}
          aria-label={`${displayLabel} - ${displaySupporting}`}
          aria-pressed={isListening}
        >
          <div className="mic-icon-circle">
            {isListening ? (
              <Square className="mic-svg" size={26} fill="currentColor" strokeWidth={0} />
            ) : (
              <Mic className="mic-svg" size={36} strokeWidth={2.4} />
            )}
          </div>
          <span className="voice-btn-text">{displayLabel}</span>
        </button>
      </div>

      {displaySupporting && <p className="voice-supporting-text">{displaySupporting}</p>}

      {/* Live Transcript Card */}
      {(hasTranscript || isListening) && (
        <div
          className={`voice-transcript-card ${isListening ? 'voice-transcript-card--listening' : ''}`}
          role="region"
          aria-live="polite"
        >
          <div className="voice-transcript-header">
            <span className="voice-transcript-status">
              <span className={`voice-status-dot ${isListening ? 'active' : ''}`} />
              {isListening ? t.listeningTitle : t.recognizedTitle}
            </span>
            {hasTranscript && (
              <button
                type="button"
                className="voice-clear-btn"
                onClick={handleClear}
                title={t.clear}
              >
                <Trash2 size={14} />
                <span>{t.clear}</span>
              </button>
            )}
          </div>

          <div className="voice-transcript-body">
            {finalTranscript && <span className="voice-transcript-final">{finalTranscript}</span>}
            {interimTranscript && <span className="voice-transcript-interim">{interimTranscript}</span>}
            {!finalTranscript && !interimTranscript && isListening && (
              <span className="voice-transcript-placeholder">{t.listeningPlaceholder}</span>
            )}
          </div>

          <div className="voice-transcript-footer">
            <span>
              {wordsCount > 0 ? `${wordsCount} ${t.wordsCount}` : ''}
            </span>
            <span>
              {language === 'te' ? 'తెలుగు (te-IN)' : 'English (en-IN)'}
            </span>
          </div>
        </div>
      )}

      {/* AI Processing Indicator */}
      {isAiThinking && (
        <div className="voice-ai-thinking" role="status" aria-live="polite">
          <div className="voice-ai-spinner" />
          <span>{t.aiThinking}</span>
        </div>
      )}

      {/* Clarification Needed Card */}
      {conversationContext && (detectedResult?.status === 'unclear_intent' || (detectedResult?.status === 'find_schemes' && detectedResult?.needsClarification)) && !isListening && (
        <div className="voice-clarification-card" role="region" aria-live="polite">
          <div className="voice-clarification-header">
            <span className="voice-clarification-badge">
              <MessageSquareQuote size={18} />
              {t.clarificationTitle}
            </span>
            {detectedResult.clarificationQuestion && (
              <div className="voice-answer-audio-controls">
                {renderAudioControls(detectedResult.clarificationQuestion, 14)}
              </div>
            )}
          </div>

          <p className="voice-clarification-question">
            <TappableAnswerText
              text={detectedResult.clarificationQuestion}
              highlightWordIndex={
                highlightState?.sectionKey === 'clarification' ? highlightState.wordIndex : null
              }
              onWordTap={(offset, word, wordIndex) => {
                handleClarificationTap(offset, wordIndex);
              }}
            />
          </p>

          {ttsNotice && (
            <div className="voice-tts-notice" role="alert">
              <Info size={16} />
              <span>{ttsNotice}</span>
            </div>
          )}

          <div className="voice-clarification-cue">
            <Mic size={16} />
            <span>{t.clarificationCue}</span>
          </div>
        </div>
      )}

      {/* Detected Intent / Topic Card */}
      {detectedResult && !isListening && !isAiThinking && detectedResult.status !== 'unclear_intent' && !detectedResult.needsClarification && (
        <div
          className={`voice-detection-card ${
            detectedResult.status === 'matched' || detectedResult.status === 'find_schemes'
              ? 'voice-detection-card--matched'
              : detectedResult.status === 'unknown'
              ? 'voice-detection-card--unknown'
              : 'voice-detection-card--clarify'
          }`}
          role="status"
          aria-live="polite"
        >
          <div className="voice-detection-header">
            <div className="voice-detection-title-group">
              {detectedResult.status === 'matched' && <CheckCircle2 size={18} />}
              {detectedResult.status === 'find_schemes' && <Sparkles size={18} />}
              {detectedResult.status === 'unknown' && <Search size={18} />}
              {(detectedResult.status === 'ambiguous' || detectedResult.status === 'unsupported_intent') && <HelpCircle size={18} />}
              <span>
                {detectedResult.status === 'matched' &&
                  (language === 'te' ? 'లక్ష్యం గుర్తించబడింది' : 'Intent Identified')}
                {detectedResult.status === 'find_schemes' &&
                  (language === 'te' ? 'పథకాల సిఫార్సులు' : 'Scheme Recommendations')}
                {detectedResult.status === 'ambiguous' &&
                  (language === 'te' ? 'ఒకటి కంటే ఎక్కువ సేవలు' : 'Multiple Services')}
                {detectedResult.status === 'unsupported_intent' &&
                  (language === 'te' ? 'వర్తించని చర్య' : 'Action Not Applicable')}
                {detectedResult.status === 'unknown' &&
                  (language === 'te' ? 'సేవ గుర్తించబడలేదు' : 'Service Not Identified')}
              </span>

              {rawAiOutput && (
                <span className="voice-ai-badge" title={t.aiPowered}>
                  <Sparkles size={11} />
                  {t.aiPowered}
                </span>
              )}
            </div>

            {detectedResult.status === 'unknown' && (
              <div className="voice-answer-audio-controls">
                {renderAudioControls(
                  typeof detectedResult.message === 'string'
                    ? detectedResult.message
                    : (detectedResult.message?.[language] || detectedResult.message?.te || detectedResult.message?.en || ''),
                  14
                )}
              </div>
            )}
          </div>

          <div className="voice-detection-body">
            {(detectedResult.service || detectedResult.intent || detectedResult.category) && (
              <div className="voice-detection-badges">
                {detectedResult.service && (
                  <span className="voice-badge-service">
                    {language === 'te' ? detectedResult.service.name_te : detectedResult.service.name_en}
                  </span>
                )}
                {detectedResult.category && (
                  <span className="voice-badge-category">
                    {language === 'te' ? detectedResult.category.name_te : detectedResult.category.name_en}
                  </span>
                )}
                {detectedResult.intent && (
                  <span className="voice-badge-intent">
                    {language === 'te' ? detectedResult.intent.label_te : detectedResult.intent.label_en}
                  </span>
                )}
              </div>
            )}

            {ttsNotice && detectedResult.status === 'unknown' && (
              <div className="voice-tts-notice" role="alert">
                <Info size={16} />
                <span>{ttsNotice}</span>
              </div>
            )}

            <p className="voice-detection-message">
              {typeof detectedResult.message === 'string'
                ? detectedResult.message
                : (detectedResult.message?.[language] || detectedResult.message?.te || detectedResult.message?.en || '')}
            </p>
          </div>
        </div>
      )}

      {/* Answer Retrieval & Display Card with Audio Controls */}
      {answerResult && !isListening && !isAiThinking && (answerResult.status === 'found' || answerResult.status === 'unsupported') && (
        <div className="voice-answer-card" role="region" aria-live="polite">
          <div className="voice-answer-header">
            <div className="voice-answer-title-group">
              <span className="voice-answer-badge">
                <FileText size={12} />
                {t.officialGuidance}
              </span>
              <h3 className="voice-answer-title">
                <TappableAnswerText
                  text={answerResult.title}
                  highlightWordIndex={
                    highlightState?.sectionKey === 'title' ? highlightState.wordIndex : null
                  }
                  onWordTap={(offset, word, wordIndex) => handleWordTap('title', 0, offset, wordIndex)}
                />
              </h3>
            </div>

            {/* Audio Play / Stop Controls */}
            {answerResult.spokenText && (
              <div className="voice-answer-audio-controls">
                {renderAudioControls(answerResult.spokenText, 15)}
              </div>
            )}
          </div>

          {/* Telugu voice missing notice if applicable */}
          {ttsNotice && (
            <div className="voice-tts-notice" role="alert">
              <Info size={16} />
              <span>{ttsNotice}</span>
            </div>
          )}

          {/* Summary / Introduction */}
          {answerResult.summary && (
            <p className="voice-answer-summary">
              <TappableAnswerText
                text={answerResult.summary}
                highlightWordIndex={
                  highlightState?.sectionKey === 'summary' ? highlightState.wordIndex : null
                }
                onWordTap={(offset, word, wordIndex) => handleWordTap('summary', 0, offset, wordIndex)}
              />
            </p>
          )}

          {/* Key points / checklist / steps */}
          {answerResult.keyPoints && answerResult.keyPoints.length > 0 && (
            <ul className="voice-answer-keypoints">
              {answerResult.keyPoints.map((point, idx) => (
                <li key={idx} className="voice-keypoint-item">
                  <span className="voice-keypoint-bullet">{idx + 1}</span>
                  <TappableAnswerText
                    text={typeof point === 'string' ? point : `${point.label}: ${point.value}`}
                    highlightWordIndex={
                      highlightState?.sectionKey === 'keyPoints' && highlightState.sectionIndex === idx
                        ? highlightState.wordIndex
                        : null
                    }
                    onWordTap={(offset, word, wordIndex) => handleWordTap('keyPoints', idx, offset, wordIndex)}
                  />
                </li>
              ))}
            </ul>
          )}

          {/* Where to apply block */}
          {answerResult.whereToApply && (
            <div className="voice-answer-where">
              <MapPin size={16} />
              <span>
                <strong>{t.whereToApply}: </strong>
                <TappableAnswerText
                  text={answerResult.whereToApply}
                  highlightWordIndex={
                    highlightState?.sectionKey === 'whereToApply' ? highlightState.wordIndex : null
                  }
                  onWordTap={(offset, word, wordIndex) => handleWordTap('whereToApply', 0, offset, wordIndex)}
                />
              </span>
            </div>
          )}

          {/* Important note block */}
          {answerResult.note && (
            <div className="voice-answer-note">
              <Info size={16} />
              <span>
                <strong>{t.importantNote}: </strong>
                <TappableAnswerText
                  text={answerResult.note}
                  highlightWordIndex={
                    highlightState?.sectionKey === 'note' ? highlightState.wordIndex : null
                  }
                  onWordTap={(offset, word, wordIndex) => handleWordTap('note', 0, offset, wordIndex)}
                />
              </span>
            </div>
          )}
        </div>
      )}

      {/* Error Message Card */}
      {errorInfo && (
        <div className="voice-error-card" role="alert">
          <AlertCircle className="voice-error-icon" size={20} />
          <div className="voice-error-content">
            <p className="voice-error-msg">{errorInfo.message}</p>
            <div className="voice-error-actions">
              <button
                type="button"
                className="voice-error-btn"
                onClick={handleToggleListening}
              >
                {t.tryAgain}
              </button>
              <button
                type="button"
                className="voice-error-btn"
                onClick={() => setErrorInfo(null)}
              >
                {t.dismiss}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
