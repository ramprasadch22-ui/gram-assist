// =============================================================================
// GramAssist TTS Service — Text-to-Speech
// Browser Web Speech API SpeechSynthesis wrapper for English.
// Local Piper Neural TTS HTTP Client for Telugu (/api/tts/piper).
// Zero external cloud APIs. Prevents incorrect phonetics and ensures graceful fallbacks.
// =============================================================================

/**
 * Parses the audio duration in seconds directly from a RIFF/WAVE header and data chunk.
 * Handles standard PCM WAV formats produced by Python's wave module or Piper TTS.
 *
 * @param {ArrayBuffer} arrayBuffer - Header bytes (e.g. first 100-200 bytes)
 * @param {number} [totalByteSize] - Total size of the blob in bytes
 * @returns {number|null} Duration in seconds, or null if cannot be parsed
 */
export function parseWavDuration(arrayBuffer, totalByteSize) {
  try {
    if (!arrayBuffer || arrayBuffer.byteLength < 44) return null;
    const view = new DataView(arrayBuffer);
    const riff = String.fromCharCode(view.getUint8(0), view.getUint8(1), view.getUint8(2), view.getUint8(3));
    const wave = String.fromCharCode(view.getUint8(8), view.getUint8(9), view.getUint8(10), view.getUint8(11));
    if (riff !== 'RIFF' || wave !== 'WAVE') return null;

    const byteRate = view.getUint32(28, true);
    if (!byteRate || byteRate <= 0) return null;

    let pos = 12;
    while (pos <= view.byteLength - 8) {
      const chunkId = String.fromCharCode(view.getUint8(pos), view.getUint8(pos + 1), view.getUint8(pos + 2), view.getUint8(pos + 3));
      const chunkSize = view.getUint32(pos + 4, true);
      if (chunkId === 'data') {
        return chunkSize / byteRate;
      }
      pos += 8 + chunkSize;
    }

    if (totalByteSize && totalByteSize > 44) {
      return (totalByteSize - 44) / byteRate;
    }
  } catch {
    return null;
  }
  return null;
}

/**
 * Strips Markdown formatting, HTML tags, decorative symbols, and repeated punctuation
 * while preserving alphanumeric text, Telugu Unicode characters, numbers, and single meaningful punctuation.
 *
 * @param {string} text
 * @returns {string}
 */
function stripMarkdownAndNoise(text) {
  return text
    // Inline code blocks & code fences
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/`/g, ' ')
    // Markdown links & images: [label](url) -> label
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, ' $1 ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    // Headers, blockquotes, list bullets
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^[\s]*[-*+•●▪◦▸►➜➔→←]+\s+/gm, '')
    .replace(/^>\s+/gm, '')
    // Emphasis & strikethrough
    .replace(/[*]{1,3}([^*]+)[*]{1,3}/g, '$1')
    .replace(/(^|[^\w\u0C00-\u0C7F])[_]{1,3}([^_]+)[_]{1,3}(?=[^\w\u0C00-\u0C7F]|$)/g, '$1$2')
    .replace(/~~([^~]+)~~/g, '$1');
}

/**
 * Collapses repeated punctuation while preserving decimals (e.g. 1.20),
 * grouped numbers (e.g. 6,000), and single meaningful punctuation marks.
 *
 * @param {string} text
 * @returns {string}
 */
function normalizeSpokenPunctuation(text) {
  return text
    // Decorative unicode bullets, arrows, stars, symbols
    .replace(/[*#~^@=|\\<>•●▪▫◦▸►▹▻➤➢➜➔→←↑↓↔✓✔✗✘✕✖★☆✦✧♦◆▲▼◀▶※§¶†‡°™®©÷±]/g, ' ')
    // Remaining unmatched brackets
    .replace(/[()[\]{}]/g, ' ')
    // Em/en dashes and spaced hyphens -> comma pause
    .replace(/\s*[—–]+\s*/g, ', ')
    .replace(/(^|\s)-+(\s|$)/g, '$1, $2')
    // Collapse repeated punctuation sequences
    .replace(/[?!]*\?[?!]*/g, '?')
    .replace(/!{2,}/g, '!')
    .replace(/\.{2,}/g, '.')
    .replace(/,{2,}/g, ',')
    .replace(/;{2,}/g, ';')
    .replace(/:{2,}/g, ':')
    .replace(/,\s*,+/g, ',')
    .replace(/\.\s*\.+/g, '.')
    .replace(/!\s*!+/g, '!')
    .replace(/\?\s*\?+/g, '?')
    .replace(/,\s*([.?!])/g, '$1')
    .replace(/([.?!])\s*,/g, '$1')
    .replace(/^\s*[,;]+\s*/g, '')
    .replace(/\s+([.,!?;:])/g, '$1')
    .replace(/\s+/g, ' ')
    // Ensure a space after punctuation before letters (preserving numbers like 1.20 / 6,000)
    .replace(/([.,!?।])([A-Za-z\u0C00-\u0C7F])/g, '$1 $2')
    .trim();
}

/**
 * Removes all English/Latin words, abbreviations, URLs, domains, and parenthetical
 * English phrases while preserving Telugu text, digits/numbers, currency symbols (₹, రూ.),
 * and meaningful punctuation for strictly Telugu audio playback.
 *
 * @param {string} text
 * @returns {string}
 */
function excludeEnglishForTeluguSpeech(text) {
  let result = text;

  // 1. Remove parenthetical/bracketed/braced English translations containing ASCII letters
  //    and zero Telugu characters (e.g. "(Identity Proof)", "(2% of Sum Insured)", "(AP Seva / Online Portal)")
  const stripEnglishEnclosed = (openRe, closeCh) => {
    let prev;
    do {
      prev = result;
      result = result.replace(openRe, (match, inner) => {
        if (/[A-Za-z]/.test(inner) && !/[\u0C00-\u0C7F]/.test(inner)) {
          return ' ';
        }
        return match;
      });
    } while (result !== prev);
  };
  stripEnglishEnclosed(/\(([^()]*)\)/g, ')');
  stripEnglishEnclosed(/\[([^\[\]]*)\]/g, ']');
  stripEnglishEnclosed(/\{([^{}]*)\}/g, '}');

  // 2. Remove URLs, emails, and domain names cleanly (preserving trailing sentence terminator)
  result = result.replace(/(?:https?:\/\/|www\.)\S+?(?=[.!?।]?(?:\s|$))/gi, ' ');
  result = result.replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, ' ');
  result = result.replace(/\b[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}(?:\/[^\s.!?।]*)?/g, ' ');

  // 3. Remove common dotted English abbreviations including their trailing period
  result = result.replace(/(?:^|(?<=[\s,.;:!?।()[\]{}"'—–/&-]))(?:Rs|INR|Dr|Mr|Mrs|Ms|Prof|No|St|Sr|Jr|etc|vs|approx|e\.g|i\.e)\./gi, ' ');

  // 4. Remove English words, acronyms, alphanumeric codes (e.g. "PM-KISAN", "T+5", "e-Crop",
  //    "Bank's"), and short Telugu case particles attached directly to English stems ("OVDలలో", "ATMలో")
  result = result.replace(
    /(?:^|(?<=[\s,.;:!?।()[\]{}"'—–/&₹-]))[A-Za-z0-9'’_+]+(?:[-.+][A-Za-z0-9'’_+]+)*(?:లలో|లలోని|లోపు|లో|కు|కి|ని|ను|తో|పై)?(?=$|[\s,.;:!?।()[\]{}"'—–/&₹-])/g,
    (token) => (/[A-Za-z]/.test(token) ? ' ' : token)
  );

  // 5. Final safety sweep: remove any residual ASCII letter sequences
  result = result.replace(/[A-Za-z]+/g, ' ');

  return result;
}

/**
 * Normalizes and sanitizes Telugu text for natural speech pronunciation in Piper TTS.
 * - Strictly excludes English words, translations, abbreviations, URLs, and English parentheticals
 * - Strips all Markdown formatting (*, #, _, `, ~, etc.)
 * - Converts Telugu/numeric symbols (&, %, /, ₹) into natural spoken Telugu when flanked by Telugu/numbers
 * - Preserves all Telugu words, numbers, and meaningful punctuation
 *
 * @param {string} text - Raw text containing Telugu/English markup
 * @returns {string} Sanitized pure-Telugu text tailored for natural Piper synthesis
 */
export function cleanTeluguSpeechText(text) {
  if (!text || typeof text !== 'string') return '';

  let cleaned = text;

  // 1. Remove HTML tags and decode/replace HTML entities (&amp; deferred until after English exclusion)
  cleaned = cleaned
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, ' & ')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&lt;/gi, ' ')
    .replace(/&gt;/gi, ' ')
    .replace(/&[a-z0-9#]+;/gi, ' ');

  // 2. Remove Markdown formatting cleanly
  cleaned = stripMarkdownAndNoise(cleaned);

  // 3. Strictly exclude English words, abbreviations, URLs, and English parentheticals
  cleaned = excludeEnglishForTeluguSpeech(cleaned);

  // 4. Currency conversions (రూ., ₹) to natural spoken Telugu
  const CURR_PREFIX = '(?<![\\u0C00-\\u0C7F\\w])(?:రూ\\.|రూ(?=\\s*[0-9])|₹)';
  const OBLIQUE_POST = '(?:నుండి|నుంచీ|వరకు|దాకా|లోపు|కంటే|కోసం|కొరకు|తో|లో|మధ్య|పైగా)';

  // 4a. Amounts with Lakhs / Crores
  cleaned = cleaned.replace(
    new RegExp(`${CURR_PREFIX}\\s*([0-9]+(?:\\.[0-9]+)?)\\s*(లక్షల?|కోట్ల?|లక్ష|కోటి)(?:\\s*(${OBLIQUE_POST}))?`, 'gi'),
    (match, num, unit, post) => {
      const normUnit = unit.startsWith('కో') ? 'కోట్ల' : 'లక్షల';
      return post ? `${num} ${normUnit} రూపాయల ${post}` : `${num} ${normUnit} రూపాయలు`;
    }
  );

  // 4b. Singular ₹1 / రూ. 1 -> 1 రూపాయి
  cleaned = cleaned.replace(new RegExp(`${CURR_PREFIX}\\s*1(?!\\d)`, 'gi'), '1 రూపాయి');

  // 4c. Currency range with hyphen
  cleaned = cleaned.replace(
    new RegExp(`${CURR_PREFIX}\\s*([0-9]+(?:,[0-9]+)*(?:\\.[0-9]+)?)\\s*-\\s*(?:${CURR_PREFIX}\\s*)?([0-9]+(?:,[0-9]+)*(?:\\.[0-9]+)?)(?:\\s*(${OBLIQUE_POST}))?`, 'gi'),
    (match, num1, num2, post) => {
      return post ? `${num1} రూపాయల నుండి ${num2} రూపాయల ${post}` : `${num1} రూపాయల నుండి ${num2} రూపాయలు`;
    }
  );

  // 4d. Amount followed by oblique postposition
  cleaned = cleaned.replace(
    new RegExp(`${CURR_PREFIX}\\s*([0-9]+(?:,[0-9]+)*(?:\\.[0-9]+)?)\\s*(?:రూపాయల?|/-)?\\s*(${OBLIQUE_POST})`, 'gi'),
    '$1 రూపాయల $2'
  );

  // 4e. General amount
  cleaned = cleaned.replace(
    new RegExp(`${CURR_PREFIX}\\s*([0-9]+(?:,[0-9]+)*(?:\\.[0-9]+)?)\\s*(?:రూపాయల?|/-)?`, 'gi'),
    '$1 రూపాయలు'
  );

  // 4f. Standalone number with /- (e.g. "4,000/-")
  cleaned = cleaned.replace(/\b([0-9]+(?:,[0-9]+)*(?:\.[0-9]+)?)\s*\/-/g, '$1 రూపాయలు');

  // 4g. Standalone currency markers (రూ., ₹) without adjacent numbers
  cleaned = cleaned.replace(/(?<![\u0C00-\u0C7F\w])రూ\.(?![\u0C00-\u0C7F\w])/g, 'రూపాయలు');
  cleaned = cleaned.replace(/₹/g, ' రూపాయలు ');

  // 5. Percentages: "50%" -> "50 శాతం", standalone "%" -> " శాతం "
  cleaned = cleaned.replace(/([0-9]+(?:\.[0-9]+)?)\s*%/g, '$1 శాతం');
  cleaned = cleaned.replace(/%/g, ' శాతం ');

  // 6. Age and number ranges with hyphens + multiplication schedules (e.g. 24×7)
  cleaned = cleaned.replace(/\b([0-9]+)\s*-\s*([0-9]+)\s*సంవత్సరాల/g, '$1 నుండి $2 సంవత్సరాల');
  cleaned = cleaned.replace(/\b([0-9]+)\s*-\s*([0-9]+)\s*ఏళ్ల/g, '$1 నుండి $2 ఏళ్ల');
  cleaned = cleaned.replace(/\b([0-9]+)\+\s*సంవత్సరాల/g, '$1 ఏళ్లు పైబడిన');
  cleaned = cleaned.replace(/\b([0-9]+)\+/g, '$1 పైబడిన');
  cleaned = cleaned.replace(/(\d+)\s*[×]\s*(\d+)/g, '$1 బై $2');
  cleaned = cleaned.replace(/\b24\s*\/\s*7\b/g, '24 గంటలూ');

  // 7. Ampersands ('&') & Slashes ('/') — speak only when flanked on BOTH sides by Telugu/numbers
  cleaned = cleaned.replace(/([\u0C00-\u0C7F0-9]+)\s*&\s*([\u0C00-\u0C7F0-9]+)/g, '$1 మరియు $2');
  cleaned = cleaned.replace(/&/g, ' ');
  cleaned = cleaned.replace(/([\u0C00-\u0C7F0-9]+)\s*\/\s*([\u0C00-\u0C7F0-9]+)/g, '$1 లేదా $2');
  cleaned = cleaned.replace(/\//g, ' ');

  // 8. Pipes ('|')
  cleaned = cleaned.replace(/\|/g, ', ');

  // 9. Remaining Telugu/numeric Parentheses and Brackets: (text) -> , text,
  cleaned = cleaned.replace(/\(([^)]+)\)/g, ', $1, ');
  cleaned = cleaned.replace(/\[([^\]]+)\]/g, ', $1, ');
  cleaned = cleaned.replace(/\{([^}]+)\}/g, ', $1, ');

  // 10. Colons to natural comma pause + strip dangling '+'
  cleaned = cleaned.replace(/:/g, ', ');
  cleaned = cleaned.replace(/\+/g, ' ');

  // 11. Decorative symbols, repeated punctuation, and spacing cleanup
  return normalizeSpokenPunctuation(cleaned);
}

/**
 * Reusable TTS sanitizer that converts raw UI text (Telugu, English, or mixed)
 * into clean, natural speech text:
 * - Converts `&` -> `and` (`మరియు` for `'te'`), `%` -> `percent` (`శాతం` for `'te'`),
 *   `/` -> natural spoken separator (`or` / `, ` or `లేదా` / `, ` for `'te'`)
 * - Removes Markdown characters (`*`, `#`, backticks, `_`, `~~`), decorative symbols, and repeated punctuation
 * - Preserves Telugu text, English words, numbers, and meaningful single punctuation
 *
 * @param {string} text - Raw text to speak
 * @param {string} [language='en'] - 'en' (or generic default) vs 'te' (Telugu Piper)
 * @returns {string}
 */
export function cleanTextForSpeech(text, language = 'en') {
  if (!text || typeof text !== 'string') return '';

  const lang = typeof language === 'string' && language.toLowerCase().startsWith('te') ? 'te' : 'en';
  if (lang === 'te') {
    return cleanTeluguSpeechText(text);
  }

  let cleaned = text;

  // 1. HTML tags & entities
  cleaned = cleaned
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, ' and ')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&lt;|&gt;/gi, ' ')
    .replace(/&[a-z0-9#]+;/gi, ' ');

  // 2. Markdown removal
  cleaned = stripMarkdownAndNoise(cleaned);

  // 3. URLs -> spoken domain ("dot")
  cleaned = cleaned.replace(/https?:\/\/(?:www\.)?([a-zA-Z0-9.-]+)(?:\/[^\s]*)?/gi, (match, domain) => {
    return domain.split('.').join(' dot ');
  });
  cleaned = cleaned.replace(/\b([a-zA-Z0-9-]+\.(?:gov|nic|in|org|com|edu)(?:\.in)?)\b/gi, (match) => {
    return match.split('.').join(' dot ');
  });

  // 4. Currency formatting in English/mixed speech (preserve numbers cleanly)
  cleaned = cleaned.replace(/(?:₹|Rs\.?|INR)\s*([0-9]+(?:\.[0-9]+)?)\s*(lakh|lakhs|crore|crores)\b/gi, '$1 $2 rupees');
  cleaned = cleaned.replace(/(?:₹|Rs\.?|INR)\s*1(?!\d)(?!\s*(?:lakh|crore))/gi, '1 rupee');
  cleaned = cleaned.replace(/(?:₹|Rs\.?|INR)\s*([0-9]+(?:,[0-9]+)*(?:\.[0-9]+)?)\s*(?:\/-)?/gi, '$1 rupees');
  cleaned = cleaned.replace(/\b([0-9]+(?:,[0-9]+)*(?:\.[0-9]+)?)\s*\/-/g, '$1 rupees');
  cleaned = cleaned.replace(/₹/g, ' rupees ');

  // 5. Symbols -> natural spoken English words
  cleaned = cleaned.replace(/&/g, ' and ');
  cleaned = cleaned.replace(/([0-9]+(?:\.[0-9]+)?)\s*%/g, '$1 percent');
  cleaned = cleaned.replace(/%/g, ' percent ');
  cleaned = cleaned.replace(/(\d+)\s*[×]\s*(\d+)/g, '$1 by $2');
  cleaned = cleaned.replace(/\b24\s*\/\s*7\b/g, '24 by 7');
  cleaned = cleaned.replace(/([0-9]+)\+/g, '$1 plus');
  cleaned = cleaned.replace(/\+/g, ' and ');
  cleaned = cleaned.replace(/^\s*\/+\s*$/g, 'or');
  cleaned = cleaned.replace(/(\S)\s*\/\s*(\S)/g, '$1 or $2');
  cleaned = cleaned.replace(/\//g, ', ');

  // 6. Separators & brackets
  cleaned = cleaned.replace(/\|/g, ', ');
  cleaned = cleaned.replace(/\(([^)]+)\)/g, ', $1, ');
  cleaned = cleaned.replace(/\[([^\]]+)\]/g, ', $1, ');
  cleaned = cleaned.replace(/\{([^}]+)\}/g, ', $1, ');

  // 7. Decorative symbols, repeated punctuation & whitespace cleanup
  return normalizeSpokenPunctuation(cleaned);
}

export const PIPER_MAX_TEXT_LENGTH = 2000;
export const PIPER_SAFE_CHUNK_LENGTH = 1850;

/**
 * Tuned natural pause durations (in milliseconds) per language & engine.
 * Note: Piper te_IN-maya-medium already embeds ~550-630ms lead/trail silence across
 * separate synthesize chunks, so Telugu extra silence is calibrated carefully to avoid sluggishness.
 */
export const SPEECH_PAUSE_MS = {
  te: {
    heading: 360,
    section: 280,
    paragraph: 280,
    point: 220,
    sentence: 40,
    label: 0,
    listClause: 60
  },
  en: {
    heading: 650,
    section: 520,
    paragraph: 520,
    point: 460,
    sentence: 260,
    label: 220,
    listClause: 220
  }
};

const ENGLISH_ABBREV_REGEX = /^(?:dr|mr|mrs|ms|prof|st|sr|jr|no|rs|etc|vs|approx|eg|ie|e\.g|i\.e)\.?$/i;

function isSentenceEndingToken(tokenText, language = 'en') {
  if (!tokenText || typeof tokenText !== 'string') return false;
  if (!/[.!?।]$/.test(tokenText)) return false;
  if (/^\d+\.$/.test(tokenText)) return false; // List item number handled separately
  if (language === 'te' && /^రూ\.$/.test(tokenText)) return false;
  if (language === 'en') {
    const cleanWord = tokenText.replace(/[()[\]"']/g, '');
    if (ENGLISH_ABBREV_REGEX.test(cleanWord)) return false;
  }
  return true;
}

function finalizeSegmentText(tokens, { isPointSegment = false } = {}) {
  if (!tokens || tokens.length === 0) return '';
  const texts = tokens.map((t) => t.text);

  // Use comma phrasing on leading list item numbers ("1." -> "1,") when point text follows
  // so Piper/WebSpeech flows smoothly ("one, Aadhaar card") instead of dropping pitch on "1."
  if (isPointSegment && texts.length > 1 && /^\d+\.$/.test(texts[0])) {
    texts[0] = texts[0].replace(/\.$/, ',');
  }

  let joined = texts.join(' ').replace(/\s+/g, ' ').trim();
  if (!joined) return '';

  // Ensure headings, points, labels, and sections close with terminal cadence
  if (/[,;:]$/.test(joined)) {
    joined = `${joined.slice(0, -1)}.`;
  } else if (!/[.!?।]$/.test(joined)) {
    joined = `${joined}.`;
  }
  return joined;
}

/**
 * Converts a prepared speech plan's words array into natural spoken segments with
 * calibrated pause durations (headings, sections/paragraphs, numbered/bulleted points,
 * section labels, sentences, and list clauses) while preserving segCharStart/segCharEnd
 * offsets relative to each segment's spoken text.
 *
 * @param {Array<Object>} words - Prepared words from prepareSpeechPlanForPlayback()
 * @param {string} [language='te'] - 'te' or 'en'
 * @returns {Array<{ text: string, words: Array<Object>, pauseAfterMs: number, kind: string }>}
 */
export function buildSpeechSegments(words, language = 'te') {
  if (!Array.isArray(words) || words.length === 0) return [];
  const lang = typeof language === 'string' && language.toLowerCase().startsWith('te') ? 'te' : 'en';
  const pauses = SPEECH_PAUSE_MS[lang];

  const segments = [];
  let currentWords = [];
  let currentKind = 'sentence';
  let currentIsPoint = false;

  const computeOffsetsForSegment = (segText, segWords, isPointSeg) => {
    // Recompute exact segCharStart/segCharEnd per token inside segText
    let cursor = 0;
    return segWords.map((w, idx) => {
      let tokenText = w.text;
      if (idx === 0 && isPointSeg && segWords.length > 1 && /^\d+\.$/.test(tokenText)) {
        tokenText = tokenText.replace(/\.$/, ',');
      } else if (idx === segWords.length - 1 && /[,;:]$/.test(tokenText)) {
        tokenText = `${tokenText.slice(0, -1)}.`;
      }
      const pos = segText.indexOf(tokenText, cursor);
      const start = pos !== -1 ? pos : cursor;
      const end = start + tokenText.length;
      cursor = end;
      return {
        ...w,
        segCharStart: start,
        segCharEnd: end
      };
    });
  };

  const flushSegment = (pauseAfterMs, kindOverride = null) => {
    if (currentWords.length === 0) return;
    const isPointSeg = currentIsPoint;
    const text = finalizeSegmentText(currentWords, { isPointSegment: isPointSeg });
    if (text) {
      const wordsWithOffsets = computeOffsetsForSegment(text, currentWords, isPointSeg);
      segments.push({
        text,
        words: wordsWithOffsets,
        pauseAfterMs,
        kind: kindOverride || currentKind
      });
    }
    currentWords = [];
    currentIsPoint = false;
  };

  let activeSectionKey = null;
  let activeSectionIndex = null;

  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const nextW = i + 1 < words.length ? words[i + 1] : null;

    // Detect entry into a new prefix or new section/item
    if (w.sectionKey === null) {
      if (currentWords.length > 0 && currentWords[currentWords.length - 1].sectionKey !== null) {
        let pauseMs = pauses.section;
        if (activeSectionKey === 'title') pauseMs = pauses.heading;
        else if (activeSectionKey === 'keyPoints') pauseMs = pauses.point;
        else if (activeSectionKey === 'summary') pauseMs = pauses.section;
        flushSegment(pauseMs, activeSectionKey || 'section');
      }
    } else if (
      currentWords.length > 0 &&
      currentWords.some((cw) => cw.sectionKey !== null) &&
      activeSectionKey !== null &&
      (w.sectionKey !== activeSectionKey || w.sectionIndex !== activeSectionIndex)
    ) {
      let pauseMs = pauses.section;
      if (activeSectionKey === 'title') pauseMs = pauses.heading;
      else if (activeSectionKey === 'keyPoints') pauseMs = pauses.point;
      flushSegment(pauseMs, activeSectionKey);
    }

    if (currentWords.length === 0 && /^\d+\.$/.test(w.text)) {
      currentIsPoint = true;
      if (w.sectionKey === null) {
        currentKind = 'keyPoints';
      }
    }

    if (w.sectionKey !== null) {
      activeSectionKey = w.sectionKey;
      activeSectionIndex = w.sectionIndex;
      if (w.sectionKey === 'keyPoints' && currentWords.some((cw) => cw.sectionKey === null && /^\d+\.$/.test(cw.text))) {
        currentIsPoint = true;
      }
    } else if (currentWords.length === 0 && !/^\d+\.$/.test(w.text)) {
      currentKind = 'label';
    }

    if (w.sectionKey !== null && currentWords.length === 0) {
      currentKind = w.sectionKey;
    }

    currentWords.push(w);

    // 1. Finish section-label prefix (e.g. "Where to apply:" / "దరఖాస్తు కేంద్రం:") cleanly before its value
    if (w.sectionKey === null && !/^\d+\.$/.test(w.text) && nextW && nextW.sectionKey !== null) {
      flushSegment(pauses.label, 'label');
      continue;
    }

    // 2. Standalone text paragraph/list break hints (e.g. multi-line clarification or notes)
    if (w.breakHint === 'paragraph' && nextW) {
      flushSegment(pauses.paragraph, 'paragraph');
      continue;
    }
    if (w.breakHint === 'list' && nextW) {
      flushSegment(pauses.point, 'listItem');
      continue;
    }
    if (w.breakHint === 'heading' && nextW) {
      flushSegment(pauses.heading, 'heading');
      continue;
    }

    // 3. Explicit clause boundary on semicolon when followed by substantial text in the same block
    if (w.text.endsWith(';') && nextW && nextW.sectionKey === w.sectionKey && nextW.sectionIndex === w.sectionIndex) {
      flushSegment(pauses.listClause, 'listClause');
      continue;
    }

    // 4. Sentence ending inside the same section/point
    if (
      isSentenceEndingToken(w.text, lang) &&
      nextW &&
      nextW.sectionKey === w.sectionKey &&
      nextW.sectionIndex === w.sectionIndex
    ) {
      flushSegment(pauses.sentence, 'sentence');
    }
  }

  flushSegment(0, activeSectionKey || currentKind);

  // Ensure the final non-empty segment never appends trailing silence
  if (segments.length > 0) {
    segments[segments.length - 1].pauseAfterMs = 0;
  }

  return segments;
}

/**
 * Distributes audio playback timeline accurately across speech segments using measured
 * [speechMs, pauseMs] timings returned by Piper so blue word highlighting stays synced
 * with actual audio and holds steadily during inter-segment pauses.
 *
 * @param {Array<{ words: Array<Object>, pauseAfterMs: number }>} segments
 * @param {Array<[number, number]>|null} segmentTimings - Array of [speechMs, pauseMs]
 * @param {number} totalDuration - Actual WAV duration in seconds
 * @param {Function} weightTimingsFn - Weight-distribution helper (words, duration) => timedWords
 * @returns {Array<Object>}
 */
export function calculateSegmentedWordTimings(segments, segmentTimings, totalDuration, weightTimingsFn) {
  if (!Array.isArray(segments) || segments.length === 0 || !totalDuration || totalDuration <= 0) {
    return [];
  }

  const hasExactTimings =
    Array.isArray(segmentTimings) &&
    segmentTimings.length === segments.length &&
    segmentTimings.every((pair) => Array.isArray(pair) && pair.length >= 2 && Number(pair[0]) >= 0);

  if (!hasExactTimings) {
    const allWords = segments.flatMap((s) => s.words);
    return typeof weightTimingsFn === 'function' ? weightTimingsFn(allWords, totalDuration) : [];
  }

  const rawTotalSec = segmentTimings.reduce((acc, [spMs, paMs]) => acc + (Number(spMs) + Number(paMs)) / 1000, 0);
  const scale = rawTotalSec > 0 ? totalDuration / rawTotalSec : 1;

  const timed = [];
  let cursorSec = 0;

  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i];
    const speechSec = (Number(segmentTimings[i][0]) / 1000) * scale;
    const pauseSec = (Number(segmentTimings[i][1]) / 1000) * scale;
    const segWords = seg.words || [];

    if (segWords.length > 0 && speechSec > 0 && typeof weightTimingsFn === 'function') {
      const localTimed = weightTimingsFn(segWords, speechSec);
      for (const lw of localTimed) {
        timed.push({
          ...lw,
          startTime: cursorSec + lw.startTime,
          endTime: cursorSec + lw.endTime
        });
      }
    }

    cursorSec += speechSec + pauseSec;
  }

  return timed;
}

/**
 * Splits Telugu speech text into chunks whose cleanTeluguSpeechText() output
 * respects Piper's 2,000-character limit without dropping content.
 *
 * @param {string} text - Raw or pre-cleaned Telugu text
 * @param {number} [maxCleanedChars=PIPER_SAFE_CHUNK_LENGTH] - Soft target (clamped <= 2000)
 * @returns {string[]}
 */
export function splitTextForPiper(text, maxCleanedChars = PIPER_SAFE_CHUNK_LENGTH) {
  if (!text || typeof text !== 'string' || !text.trim()) return [];
  const limit = Math.min(Math.max(Number(maxCleanedChars) || PIPER_SAFE_CHUNK_LENGTH, 100), PIPER_MAX_TEXT_LENGTH);
  const trimmed = text.trim();
  if (cleanTeluguSpeechText(trimmed).length <= limit) {
    return [trimmed];
  }

  const segments = trimmed.split(/(?<=[.!?।])\s+/).filter(Boolean);
  const chunks = [];
  let current = '';

  const pushWordSlice = (token) => {
    // Fallback for extremely long unspaced tokens
    let piece = '';
    for (const ch of token) {
      const candidate = piece + ch;
      if (piece && cleanTeluguSpeechText(candidate).length > limit) {
        chunks.push(piece);
        piece = ch;
      } else {
        piece = candidate;
      }
    }
    if (piece) chunks.push(piece);
  };

  for (const seg of segments) {
    const candidate = current ? `${current} ${seg}` : seg;
    if (cleanTeluguSpeechText(candidate).length <= limit) {
      current = candidate;
      continue;
    }

    if (current) {
      chunks.push(current);
      current = '';
    }

    if (cleanTeluguSpeechText(seg).length <= limit) {
      current = seg;
      continue;
    }

    // Segment alone exceeds limit: split on whitespace
    const words = seg.split(/\s+/).filter(Boolean);
    for (const w of words) {
      const next = current ? `${current} ${w}` : w;
      if (cleanTeluguSpeechText(next).length <= limit) {
        current = next;
      } else {
        if (current) {
          chunks.push(current);
          current = '';
        }
        if (cleanTeluguSpeechText(w).length <= limit) {
          current = w;
        } else {
          pushWordSlice(w);
        }
      }
    }
  }

  if (current) chunks.push(current);
  return chunks;
}

/**
 * Requests synthesized Telugu WAV audio from the local Piper backend endpoint.
 *
 * @param {string} text - Clean Telugu text to synthesize
 * @param {Object} [options]
 * @param {number} [options.timeoutMs=15000] - Timeout in milliseconds
 * @param {AbortSignal} [options.signal] - Optional external abort signal
 * @returns {Promise<{ audioUrl: string, blob: Blob, revoke: () => void }>}
 */
export async function fetchTeluguAudioFromPiper(text, options = {}) {
  if (!text || typeof text !== 'string' || !text.trim()) {
    const error = new Error('Text is required for audio synthesis');
    error.code = 'EMPTY_TEXT';
    throw error;
  }

  // Preprocess text to ensure natural Telugu pronunciation and strip problematic symbols
  const speechReadyText = cleanTeluguSpeechText(text);
  if (!speechReadyText) {
    const error = new Error('Text is empty after sanitization');
    error.code = 'EMPTY_TEXT';
    throw error;
  }

  const timeoutMs = typeof options.timeoutMs === 'number' && options.timeoutMs > 0
    ? options.timeoutMs
    : 30000;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => {
    controller.abort(new Error('Audio synthesis timed out'));
  }, timeoutMs);

  let onAbortListener = null;
  if (options.signal) {
    if (options.signal.aborted) {
      clearTimeout(timeoutId);
      const error = new Error('Audio synthesis was cancelled');
      error.code = 'ABORTED';
      throw error;
    }
    onAbortListener = () => {
      controller.abort(options.signal.reason || new Error('Audio synthesis was cancelled'));
    };
    options.signal.addEventListener('abort', onAbortListener, { once: true });
  }

  const baseUrl = typeof window !== 'undefined' ? '' : (process.env.TEST_BASE_URL || 'http://localhost:5173');

  let cleanedSegments = null;
  let payloadText = speechReadyText;
  if (Array.isArray(options.segments) && options.segments.length > 0) {
    const normalized = options.segments
      .map((seg) => ({
        text: cleanTeluguSpeechText(seg?.text || ''),
        pauseAfterMs: Math.min(Math.max(Math.round(Number(seg?.pauseAfterMs) || 0), 0), 1200)
      }))
      .filter((seg) => seg.text.length > 0);
    if (normalized.length > 0) {
      normalized[normalized.length - 1].pauseAfterMs = 0;
      const joined = normalized.map((s) => s.text).join(' ');
      if (joined.length <= PIPER_MAX_TEXT_LENGTH) {
        cleanedSegments = normalized;
        payloadText = joined;
      }
    }
  }

  try {
    const requestPayload = {
      text: payloadText,
      language: 'te'
    };
    if (cleanedSegments) {
      requestPayload.segments = cleanedSegments;
    }

    const response = await fetch(`${baseUrl}/api/tts/piper`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestPayload),
      signal: controller.signal
    });

    if (!response.ok) {
      let message = 'Failed to generate audio';
      let code = response.status === 429 ? 'PIPER_BUSY' : `HTTP_${response.status}`;
      try {
        const errorData = await response.json();
        if (errorData.error) message = errorData.error;
        if (errorData.code) code = errorData.code;
      } catch {
        // Ignore JSON parse error
      }
      const error = new Error(message);
      error.code = code;
      error.status = response.status;
      throw error;
    }

    const contentType = response.headers.get('content-type') || '';
    if (!contentType.includes('audio/wav') && !contentType.includes('audio/x-wav')) {
      const error = new Error(`Invalid audio format received: ${contentType}`);
      error.code = 'INVALID_CONTENT_TYPE';
      throw error;
    }

    let segmentTimings = null;
    try {
      const rawTimings = response.headers.get('x-piper-segment-timings');
      if (rawTimings) {
        const parsed = JSON.parse(rawTimings);
        if (Array.isArray(parsed)) {
          segmentTimings = parsed;
        }
      }
    } catch {
      // Ignore header parse failure and fallback to standard duration estimation
    }

    const blob = await response.blob();
    if (blob.size < 44) {
      const error = new Error('Received empty or corrupt audio file');
      error.code = 'CORRUPT_AUDIO';
      throw error;
    }

    let duration = null;
    try {
      if (typeof blob.slice === 'function') {
        const slice = await blob.slice(0, 200).arrayBuffer();
        duration = parseWavDuration(slice, blob.size);
      } else if (typeof blob.arrayBuffer === 'function') {
        const buf = await blob.arrayBuffer();
        duration = parseWavDuration(buf, blob.size);
      }
    } catch {
      // Ignore duration parse failure and fallback to player timing
    }

    const audioUrl = typeof URL.createObjectURL === 'function' ? URL.createObjectURL(blob) : 'mock-blob-url';
    return {
      audioUrl,
      blob,
      duration,
      segmentTimings,
      revoke: () => {
        try {
          if (typeof URL.revokeObjectURL === 'function') {
            URL.revokeObjectURL(audioUrl);
          }
        } catch {
          // Ignore
        }
      }
    };
  } catch (err) {
    if (controller.signal.aborted && options.signal?.aborted) {
      const error = new Error('Audio synthesis was cancelled');
      error.code = 'ABORTED';
      throw error;
    }
    if (controller.signal.aborted) {
      const error = new Error('Audio synthesis timed out');
      error.code = 'TIMEOUT';
      error.status = 504;
      throw error;
    }
    if (err.name === 'AbortError') {
      const error = new Error('Audio synthesis was cancelled');
      error.code = 'ABORTED';
      throw error;
    }
    if (!err.code) {
      err.code = 'BACKEND_UNAVAILABLE';
      err.status = 503;
    }
    throw err;
  } finally {
    clearTimeout(timeoutId);
    if (options.signal && onAbortListener) {
      options.signal.removeEventListener('abort', onAbortListener);
    }
  }
}


let activeUtterance = null;
let cachedVoices = [];

/**
 * Checks if browser supports SpeechSynthesis
 * @returns {boolean}
 */
export function isSpeechSynthesisSupported() {
  return typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    'SpeechSynthesisUtterance' in window;
}

/**
 * Gets cached voices or requests from speechSynthesis
 * @returns {SpeechSynthesisVoice[]}
 */
export function getAvailableVoices() {
  if (!isSpeechSynthesisSupported()) return [];
  if (cachedVoices.length > 0) return cachedVoices;
  try {
    cachedVoices = window.speechSynthesis.getVoices() || [];
  } catch {
    cachedVoices = [];
  }
  return cachedVoices;
}

// Pre-load voices if event is supported
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  try {
    cachedVoices = window.speechSynthesis.getVoices() || [];
    window.speechSynthesis.onvoiceschanged = () => {
      try {
        cachedVoices = window.speechSynthesis.getVoices() || [];
      } catch {
        // Ignore
      }
    };
  } catch {
    // Ignore
  }
}

/**
 * Finds the best voice for the target language ('te' or 'en')
 * @param {string} language - 'te' or 'en'
 * @returns {{ voice: SpeechSynthesisVoice|null, hasVoice: boolean, notice: string }}
 */
export function findVoiceForLanguage(language = 'te') {
  if (!isSpeechSynthesisSupported()) {
    return {
      voice: null,
      hasVoice: false,
      notice: language === 'te'
        ? 'ఈ బ్రౌజర్‌లో వాయిస్ ప్లేబ్యాక్ అందుబాటులో లేదు.'
        : 'Voice playback is not supported in this browser.'
    };
  }

  const voices = getAvailableVoices();
  const langKey = language.toLowerCase();

  if (langKey.startsWith('te')) {
    // Match Telugu voice (e.g. te-IN, or name contains 'telugu')
    const teluguVoice = voices.find(
      (v) => (v.lang && v.lang.toLowerCase().replace('_', '-').startsWith('te')) ||
             (v.name && v.name.toLowerCase().includes('telugu'))
    );

    if (teluguVoice) {
      return { voice: teluguVoice, hasVoice: true, notice: '' };
    }

    // Crucial: Do NOT speak Telugu using English voices (produces gibberish phonetics)
    return {
      voice: null,
      hasVoice: false,
      notice: 'ఈ పరికరంలో తెలుగు వాయిస్ అందుబాటులో లేదు. సమాధానం క్రింద చదవండి.'
    };
  }

  // English: prefer en-IN, then any en-*
  const enInVoice = voices.find(
    (v) => v.lang && v.lang.toLowerCase().replace('_', '-') === 'en-in'
  );
  if (enInVoice) {
    return { voice: enInVoice, hasVoice: true, notice: '' };
  }

  const anyEnVoice = voices.find(
    (v) => v.lang && v.lang.toLowerCase().startsWith('en')
  );
  if (anyEnVoice) {
    return { voice: anyEnVoice, hasVoice: true, notice: '' };
  }

  // Any default voice
  const defaultVoice = voices.find((v) => v.default) || voices[0] || null;
  return {
    voice: defaultVoice,
    hasVoice: Boolean(defaultVoice),
    notice: ''
  };
}

/**
 * Cancels any currently playing or pending speech synthesis
 */
export function cancelSpeech() {
  if (!isSpeechSynthesisSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore
  }
  activeUtterance = null;
}

/**
 * Pauses active browser speech synthesis
 */
export function pauseSpeech() {
  if (!isSpeechSynthesisSupported()) return;
  try {
    window.speechSynthesis.pause();
  } catch {
    // Ignore
  }
}

/**
 * Resumes paused browser speech synthesis
 */
export function resumeSpeech() {
  if (!isSpeechSynthesisSupported()) return;
  try {
    window.speechSynthesis.resume();
  } catch {
    // Ignore
  }
}

/**
 * Speaks the given text in Telugu or English
 *
 * @param {Object} options
 * @param {string} options.text - Text to speak
 * @param {string} [options.language='te'] - 'te' or 'en'
 * @param {number} [options.rate=0.95] - Playback rate
 * @param {number} [options.pitch=1.0] - Voice pitch
 * @param {Function} [options.onStart] - Callback when speech begins
 * @param {Function} [options.onBoundary] - Callback for word boundaries: (event) => void
 * @param {Function} [options.onEnd] - Callback when speech finishes
 * @param {Function} [options.onError] - Callback when speech fails
 * @returns {boolean} Whether speech was initiated
 */
export function speakText({
  text,
  language = 'te',
  rate = 0.95,
  pitch = 1.0,
  onStart,
  onBoundary,
  onEnd,
  onError
} = {}) {
  if (!isSpeechSynthesisSupported()) {
    if (onError) onError({ code: 'not-supported', message: 'SpeechSynthesis not supported' });
    return false;
  }

  if (!text || !text.trim()) {
    if (onError) onError({ code: 'empty-text', message: 'No text provided to speak' });
    return false;
  }

  const speechReadyText = cleanTextForSpeech(text, language);
  if (!speechReadyText) {
    if (onError) onError({ code: 'empty-text', message: 'No speakable text provided' });
    return false;
  }

  // Cancel prior playback
  cancelSpeech();

  const { voice, hasVoice, notice } = findVoiceForLanguage(language);

  // If Telugu voice is missing, do not attempt to speak with English phonetics
  if (language === 'te' && !hasVoice) {
    if (onError) {
      onError({
        code: 'no-telugu-voice',
        message: notice || 'ఈ పరికరంలో తెలుగు వాయిస్ అందుబాటులో లేదు.'
      });
    }
    return false;
  }

  try {
    const utterance = new SpeechSynthesisUtterance(speechReadyText);
    utterance.lang = language === 'en' ? 'en-IN' : 'te-IN';
    utterance.rate = rate;
    utterance.pitch = pitch;

    if (voice) {
      utterance.voice = voice;
    }

    utterance.onstart = () => {
      if (onStart) onStart();
    };

    if (onBoundary) {
      utterance.onboundary = (evt) => {
        onBoundary(evt);
      };
    }

    utterance.onend = () => {
      activeUtterance = null;
      if (onEnd) onEnd();
    };

    utterance.onerror = (evt) => {
      activeUtterance = null;
      // 'canceled' / 'interrupted' is normal when user cancels or starts new speech
      if (evt.error === 'canceled' || evt.error === 'interrupted') {
        if (onEnd) onEnd();
        return;
      }
      if (onError) {
        onError({
          code: evt.error || 'playback-failed',
          message: 'Error during audio playback.'
        });
      }
    };

    activeUtterance = utterance;
    window.speechSynthesis.speak(utterance);
    return true;
  } catch (err) {
    activeUtterance = null;
    if (onError) {
      onError({
        code: 'speak-exception',
        message: err?.message || 'Failed to initiate speech synthesis.'
      });
    }
    return false;
  }
}

/**
 * Speaks a sequence of segments using browser SpeechSynthesis with natural inter-segment
 * pauses, per-segment boundary callbacks, pause/resume across silence gaps, and clean cancellation.
 *
 * @param {Object} options
 * @param {Array<{ text: string, pauseAfterMs?: number, words?: Array }>} options.segments
 * @param {string} [options.language='en']
 * @param {number} [options.rate=0.96]
 * @param {number} [options.pitch=1.0]
 * @param {Function} [options.onSegmentStart] - (segment, segmentIndex) => void
 * @param {Function} [options.onBoundary] - (event, segment, segmentIndex) => void
 * @param {Function} [options.onPauseStart] - (segment, segmentIndex, pauseMs) => void
 * @param {Function} [options.onEnd] - () => void
 * @param {Function} [options.onError] - (err) => void
 * @returns {{ cancel: () => void, pause: () => void, resume: () => void }|null}
 */
export function speakSegmentedText({
  segments = [],
  language = 'en',
  rate = 0.96,
  pitch = 1.0,
  onSegmentStart,
  onBoundary,
  onPauseStart,
  onEnd,
  onError
} = {}) {
  if (!isSpeechSynthesisSupported()) {
    if (onError) onError({ code: 'not-supported', message: 'SpeechSynthesis not supported' });
    return null;
  }

  const validSegments = (segments || [])
    .map((seg) => ({
      ...seg,
      text: cleanTextForSpeech(seg?.text || '', language),
      pauseAfterMs: Math.min(Math.max(Math.round(Number(seg?.pauseAfterMs) || 0), 0), 1500)
    }))
    .filter((seg) => seg.text && seg.text.trim().length > 0);

  if (validSegments.length === 0) {
    if (onError) onError({ code: 'empty-text', message: 'No speakable text provided' });
    return null;
  }

  // Cancel any prior speech cleanly
  cancelSpeech();

  const { voice, hasVoice, notice } = findVoiceForLanguage(language);
  if (language === 'te' && !hasVoice) {
    if (onError) {
      onError({
        code: 'no-telugu-voice',
        message: notice || 'ఈ పరికరంలో తెలుగు వాయిస్ అందుబాటులో లేదు.'
      });
    }
    return null;
  }

  let cancelled = false;
  let paused = false;
  let inGap = false;
  let nextIdxAfterGap = 0;
  let pauseTimerId = null;

  const clearGapTimer = () => {
    if (pauseTimerId !== null) {
      clearTimeout(pauseTimerId);
      pauseTimerId = null;
    }
  };

  const controller = {
    cancel: () => {
      cancelled = true;
      inGap = false;
      clearGapTimer();
      cancelSpeech();
    },
    pause: () => {
      if (cancelled || paused) return;
      paused = true;
      if (inGap) {
        clearGapTimer();
      } else {
        pauseSpeech();
      }
    },
    resume: () => {
      if (cancelled || !paused) return;
      paused = false;
      if (inGap) {
        inGap = false;
        speakIndex(nextIdxAfterGap);
      } else {
        resumeSpeech();
      }
    }
  };

  const speakIndex = (idx) => {
    if (cancelled) return;
    if (idx >= validSegments.length) {
      activeUtterance = null;
      if (onEnd) onEnd();
      return;
    }

    const seg = validSegments[idx];
    try {
      const utterance = new SpeechSynthesisUtterance(seg.text);
      utterance.lang = language === 'en' ? 'en-IN' : 'te-IN';
      utterance.rate = rate;
      utterance.pitch = pitch;

      if (voice) {
        utterance.voice = voice;
      }

      utterance.onstart = () => {
        if (cancelled) return;
        if (onSegmentStart) onSegmentStart(seg, idx);
      };

      if (onBoundary) {
        utterance.onboundary = (evt) => {
          if (cancelled) return;
          onBoundary(evt, seg, idx);
        };
      }

      utterance.onend = () => {
        if (cancelled) return;
        activeUtterance = null;

        const nextIdx = idx + 1;
        if (nextIdx >= validSegments.length) {
          if (onEnd) onEnd();
          return;
        }

        const pauseMs = seg.pauseAfterMs || 0;
        if (pauseMs <= 0) {
          speakIndex(nextIdx);
          return;
        }

        inGap = true;
        nextIdxAfterGap = nextIdx;
        if (onPauseStart) onPauseStart(seg, idx, pauseMs);

        if (paused) return;

        pauseTimerId = setTimeout(() => {
          pauseTimerId = null;
          if (cancelled || paused) return;
          inGap = false;
          speakIndex(nextIdx);
        }, pauseMs);
      };

      utterance.onerror = (evt) => {
        activeUtterance = null;
        if (cancelled) return;
        if (evt.error === 'canceled' || evt.error === 'interrupted') {
          if (onEnd) onEnd();
          return;
        }
        cancelled = true;
        clearGapTimer();
        if (onError) {
          onError({
            code: evt.error || 'playback-failed',
            message: 'Error during audio playback.'
          });
        }
      };

      activeUtterance = utterance;
      window.speechSynthesis.speak(utterance);
    } catch (err) {
      activeUtterance = null;
      if (cancelled) return;
      cancelled = true;
      clearGapTimer();
      if (onError) {
        onError({
          code: 'speak-exception',
          message: err?.message || 'Failed to initiate speech synthesis.'
        });
      }
    }
  };

  speakIndex(0);
  return controller;
}

/**
 * Returns the currently active SpeechSynthesisUtterance, if any
 * @returns {SpeechSynthesisUtterance|null}
 */
export function getActiveUtterance() {
  return activeUtterance;
}

/**
 * Checks if speech is currently playing
 * @returns {boolean}
 */
export function isSpeaking() {
  if (!isSpeechSynthesisSupported()) return false;
  return Boolean(window.speechSynthesis.speaking);
}
