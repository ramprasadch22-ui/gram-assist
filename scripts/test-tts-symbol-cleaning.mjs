// =============================================================================
// GramAssist TTS Symbol Cleaning & Highlight Synchronization Test Suite
// Tests:
// 1. cleanTextForSpeech() converts &, %, /, Markdown (*, #, backticks),
//    decorative symbols, and repeated punctuation naturally.
// 2. Preserves Telugu Unicode, English words, numbers, decimals, and
//    meaningful single punctuation.
// 3. Mixed Telugu-English sentences with symbols for both 'en' and 'te' modes.
// 4. Idempotency: cleaning already-cleaned text yields identical string/offsets.
// 5. prepareSpeechPlanForPlayback() applies cleanTextForSpeech() BEFORE Piper
//    chunking and English/Telugu highlighting without altering UI answerResult.
// =============================================================================

import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {
  cleanTextForSpeech,
  cleanTeluguSpeechText,
  PIPER_MAX_TEXT_LENGTH,
  PIPER_SAFE_CHUNK_LENGTH
} from '../src/services/ttsService.js';
import { getAnswer } from '../src/services/answerRetrievalService.js';

// Load VoiceButton speech plan helpers via VM
const voiceButtonSrc = fs.readFileSync('src/components/VoiceButton.jsx', 'utf8');
const startIdx = voiceButtonSrc.indexOf('function buildPersonalizedRecommendationSpeech(');
const endIdx = voiceButtonSrc.indexOf('export function TappableAnswerText(');
assert(startIdx !== -1 && endIdx !== -1, 'Expected speech helpers in VoiceButton.jsx');

const vmCode = voiceButtonSrc
  .slice(startIdx, endIdx)
  .replaceAll('export function ', 'function ');

const vmContext = { getAnswer, cleanTeluguSpeechText, cleanTextForSpeech };
vm.createContext(vmContext);
vm.runInContext(vmCode, vmContext);

const {
  buildSpeechPlan,
  calculateWordTimings,
  splitSpeechPlanIntoPiperChunks,
  prepareSpeechPlanForPlayback
} = vmContext;

let passed = 0;
let total = 0;

function runCase(name, fn) {
  total++;
  try {
    fn();
    passed++;
    console.log(`[PASS] Case ${total}: ${name}`);
  } catch (err) {
    console.error(`[FAIL] Case ${total}: ${name}\n       -> ${err.message}`);
  }
}

console.log('================================================================');
console.log('GramAssist TTS Symbol Cleaning & Synchronization Test Suite');
console.log('================================================================\n');

runCase('cleanTextForSpeech converts &, %, /, Markdown, decorative symbols, and repeated punctuation cleanly', () => {
  const raw = '## **Banking** & _Insurance_ `PMFBY`: 50% cover / support!!?? ★ • Check -> here... 100% safe.';
  const cleaned = cleanTextForSpeech(raw);

  assert(cleaned.includes('Banking and Insurance PMFBY:'), `Unexpected cleaned output: "${cleaned}"`);
  assert(cleaned.includes('50 percent cover or support?'), `Unexpected percent/slash/punctuation cleanup: "${cleaned}"`);
  assert(cleaned.includes('100 percent safe.'), `Expected 100 percent preserved: "${cleaned}"`);
  assert(!/[*#`&%/★•>_~]/.test(cleaned), `Must not leave Markdown/decorative symbols in "${cleaned}"`);
  assert(!cleaned.includes('...'), 'Repeated dots must collapse to single period');
  assert(!cleaned.includes('!!'), 'Repeated exclamation marks must collapse');
});

runCase('cleanTextForSpeech handles mixed Telugu-English text containing symbols while preserving Telugu, English, and numbers', () => {
  const mixed = '**రైతు భరోసా** & PM-KISAN: 2% ప్రీమియం / 24×7 సాయం!! `e-Crop` (RSK) 1.20 లక్షలు... ✓';
  const cleanedDefault = cleanTextForSpeech(mixed);
  assert(cleanedDefault.includes('రైతు భరోసా and PM-KISAN:'), `Expected & -> and: "${cleanedDefault}"`);
  assert(cleanedDefault.includes('2 percent ప్రీమియం or 24 by 7 సాయం!'), `Expected % -> percent and 24x7: "${cleanedDefault}"`);
  assert(cleanedDefault.includes('1.20 లక్షలు.'), `Expected decimal 1.20 preserved: "${cleanedDefault}"`);
  assert(cleanedDefault.includes('e-Crop'), `Expected English compound e-Crop preserved: "${cleanedDefault}"`);
  assert(!/[*#`&%/✓]/.test(cleanedDefault), `Stray symbols found in "${cleanedDefault}"`);

  const cleanedTe = cleanTextForSpeech(mixed, 'te');
  assert(!/[A-Za-z]/.test(cleanedTe), `Telugu speech must exclude English words (PM-KISAN, e-Crop, RSK): "${cleanedTe}"`);
  assert(cleanedTe.includes('రైతు భరోసా'), `Expected Telugu text preserved: "${cleanedTe}"`);
  assert(cleanedTe.includes('2 శాతం'), `Expected Telugu % -> శాతం: "${cleanedTe}"`);
  assert(cleanedTe.includes('లేదా'), `Expected Telugu / -> లేదా: "${cleanedTe}"`);
  assert(cleanedTe.includes('1.20 లక్షలు.'), `Expected decimal 1.20 preserved in Telugu: "${cleanedTe}"`);
  assert(!/[*#`&%/✓]/.test(cleanedTe), `Stray symbols found in Telugu cleaned text: "${cleanedTe}"`);

  const pureTeMixedSymbols = '**రైతు భరోసా** & పంట సహాయం: 2% / 24×7 సాయం';
  const pureTeClean = cleanTextForSpeech(pureTeMixedSymbols, 'te');
  assert(pureTeClean.includes('రైతు భరోసా మరియు పంట సహాయం'), `Expected & -> మరియు between Telugu terms: "${pureTeClean}"`);
});

runCase('cleanTextForSpeech preserves valid single punctuation (?, !, ., ,) and grouped numbers (6,000)', () => {
  const raw = '₹6,000/- ఇస్తారా?? అవును, ఖచ్చితంగా! 2.5% మాత్రమే.';
  const enClean = cleanTextForSpeech(raw, 'en');
  assert(enClean.includes('6,000 rupees'), `Expected 6,000 rupees: "${enClean}"`);
  assert(enClean.includes('2.5 percent'), `Expected 2.5 percent: "${enClean}"`);
  assert(enClean.endsWith('మాత్రమే.'), 'Single trailing period preserved');
  assert(enClean.includes('?'), 'Question mark preserved');
  assert(enClean.includes(','), 'Comma preserved');
  assert(!enClean.includes('??'), 'Repeated question mark collapsed');

  const teClean = cleanTextForSpeech(raw, 'te');
  assert(teClean.includes('6,000 రూపాయలు'), `Expected 6,000 రూపాయలు: "${teClean}"`);
  assert(teClean.includes('2.5 శాతం'), `Expected 2.5 శాతం: "${teClean}"`);
});

runCase('cleanTextForSpeech is idempotent across both English and Telugu modes', () => {
  const samples = [
    '## *Title* & Subtitle — 25% / Option A!! `tag` ★',
    'నమోదు & ప్రీమియం: ₹1,500/- (RSK) **తప్పనిసరి**... ★ 100%',
    'Aadhaar & PAN required for PM-KISAN / PMFBY 24×7 support???'
  ];
  for (const sample of samples) {
    for (const lang of ['en', 'te']) {
      const once = cleanTextForSpeech(sample, lang);
      const twice = cleanTextForSpeech(once, lang);
      assert.strictEqual(twice, once, `Non-idempotent for [${lang}]: "${once}" -> "${twice}"`);
    }
  }
});

runCase('prepareSpeechPlanForPlayback cleans symbols BEFORE English highlighting and matches boundary charIndex accurately', () => {
  const displayAnswer = {
    title: 'Aadhaar & PAN *Requirements*',
    summary: 'Get `100%` cashless / online benefits!!',
    keyPoints: ['Submit docs at branch ★ (official) & collect receipt...']
  };
  const originalTitleSnapshot = displayAnswer.title;

  const rawPlan = buildSpeechPlan({ answerResult: displayAnswer, language: 'en' });
  const playbackPlan = prepareSpeechPlanForPlayback(rawPlan, 'en', cleanTextForSpeech);

  // Original displayed answer must remain completely unmodified
  assert.strictEqual(displayAnswer.title, originalTitleSnapshot, 'Displayed answer must remain unchanged');
  assert(rawPlan.spokenText.includes('&') && rawPlan.spokenText.includes('*Requirements*'), 'Original UI plan text unmutated');

  // Playback spokenText must contain clean spoken English without stray symbols
  assert(playbackPlan.spokenText.includes('Aadhaar and PAN Requirements'), `Cleaned spokenText: "${playbackPlan.spokenText}"`);
  assert(playbackPlan.spokenText.includes('100 percent cashless or online benefits!'), `Cleaned summary: "${playbackPlan.spokenText}"`);
  assert(!/[*#`&%/★]/.test(playbackPlan.spokenText), `Symbols remained in playbackText: "${playbackPlan.spokenText}"`);

  // Boundary charIndex alignment test on "percent" (mapped back to original UI word '100%')
  const percentWord = playbackPlan.words.find((w) => w.text === 'percent');
  assert(percentWord, 'Expected split word "percent" in playbackPlan.words');
  assert.strictEqual(percentWord.sectionKey, 'summary');
  assert.strictEqual(
    playbackPlan.spokenText.slice(percentWord.spokenCharStart, percentWord.spokenCharEnd),
    'percent',
    'spokenCharStart/spokenCharEnd must match exact cleaned word slice'
  );
  // Original UI token '`100%`' was wordIndex 1 in summary ('Get' = 0, '`100%`' = 1)
  assert.strictEqual(percentWord.wordIndex, 1, 'Expanded token "percent" must highlight original UI token `100%`');
});

runCase('prepareSpeechPlanForPlayback cleans symbols BEFORE Telugu Piper chunking and timing calculation', () => {
  const mixedTeAnswer = {
    title: 'నమోదు & ప్రీమియం *విధానం*',
    summary: '## పంట బీమా `PMFBY` 2% / ₹6,000/- సహాయం!! ★',
    keyPoints: [
      'ఆధార్ & బ్యాంక్ పాస్‌బుక్ తీసుకెళ్లండి...',
      'వివరాలు 100% సరిగ్గా ఉండాలి ★'
    ]
  };

  const rawPlan = buildSpeechPlan({ answerResult: mixedTeAnswer, language: 'te' });
  const playbackPlan = prepareSpeechPlanForPlayback(rawPlan, 'te', cleanTextForSpeech);

  assert(playbackPlan.spokenText.includes('నమోదు మరియు ప్రీమియం విధానం'), `Unexpected TE title: "${playbackPlan.spokenText}"`);
  assert(!/[*#`&%/★!]/.test(playbackPlan.spokenText.replace('!', '')), `Unexpected symbols in TE spokenText: "${playbackPlan.spokenText}"`);
  assert(!playbackPlan.spokenText.includes('&') && !playbackPlan.spokenText.includes('*') && !playbackPlan.spokenText.includes('#'), 'No stray & * #');

  // Chunking runs AFTER cleaning and stays strictly within 2000 chars
  const chunks = splitSpeechPlanIntoPiperChunks(playbackPlan.words, PIPER_SAFE_CHUNK_LENGTH, cleanTeluguSpeechText);
  assert(chunks.length >= 1);
  for (const ch of chunks) {
    assert(!/[*#`&%/★]/.test(ch.text), `Chunk text still contained symbol: "${ch.text}"`);
    assert(cleanTeluguSpeechText(ch.text).length <= PIPER_MAX_TEXT_LENGTH, 'Chunk exceeded Piper 2000 limit');
    const timed = calculateWordTimings(ch.words, 6.0);
    assert.strictEqual(timed.length, ch.words.length);
    assert(timed.every((w) => w.sectionKey !== undefined));
  }
});

console.log('\n----------------------------------------------------------------');
console.log(`Results: ${passed} / ${total} tests passed.`);
console.log('================================================================');

if (passed !== total) {
  process.exit(1);
}
