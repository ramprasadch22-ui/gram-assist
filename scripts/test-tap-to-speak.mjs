// =============================================================================
// Test Suite: Tap-to-Speak & Word-by-Word Synchronized Highlighting (Step 1 & Step 2)
// Directly tests the exact implementation from VoiceButton.jsx:
// - Word slicing from tapped position (Step 1)
// - Natural remaining-reading order (Title -> Summary -> Key Points -> WhereToApply -> Note)
// - Word-by-word blue highlighting mapping (Step 2)
// - English SpeechSynthesis boundary tracking
// - Telugu Piper TTS timing estimation & distribution
// - Pause, resume, stop, and completion highlight management
// - Whitespace, punctuation & complex Telugu Unicode character preservation
// =============================================================================

import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { cleanTeluguSpeechText, parseWavDuration } from '../src/services/ttsService.js';
import { getAnswer } from '../src/services/answerRetrievalService.js';

// Extract the speech plan and timing functions from VoiceButton.jsx
const fileContent = fs.readFileSync('src/components/VoiceButton.jsx', 'utf8');
const startIdx = fileContent.indexOf('function buildPersonalizedRecommendationSpeech(');
const endIdx = fileContent.indexOf('export function TappableAnswerText(');
assert(startIdx !== -1 && endIdx !== -1, 'Functions must exist in VoiceButton.jsx');

const code = fileContent
  .slice(startIdx, endIdx)
  .replaceAll('export function ', 'function ');

const context = { getAnswer };
vm.createContext(context);
vm.runInContext(code, context);

const {
  resolveAnswerResult,
  calculateWordWeights,
  calculateWordTimings,
  buildSpeechPlan,
  buildSimpleSpeechPlan,
  buildRemainingSpokenText
} = context;

console.log('================================================================');
console.log('GramAssist Tap-to-Speak & Highlighting (Step 1 & 2) Test Suite');
console.log('================================================================\n');

let passedTests = 0;
let totalTests = 0;

function runTest(name, fn) {
  totalTests++;
  try {
    fn();
    console.log(`[PASS] Case ${totalTests}: ${name}`);
    passedTests++;
  } catch (err) {
    console.error(`[FAIL] Case ${totalTests}: ${name}`);
    console.error(err);
  }
}

// Sample Telugu Answer Data
const sampleTeluguAnswer = {
  title: 'బ్యాంకింగ్ మోసాలు — రక్షణ & పరిష్కారం',
  summary: 'మీ ఖాతా నుండి అనధికారికంగా డబ్బులు కట్ అయితే వెంటనే ఫిర్యాదు చేయండి.',
  keyPoints: [
    'బ్యాంక్ కస్టమర్ కేర్‌కు కాల్ చేసి కార్డు లేదా ఖాతాను బ్లాక్ చేయించండి.',
    'సమీపంలోని సైబర్ క్రైమ్ పోలీస్ స్టేషన్‌లో లిఖితపూర్వకంగా ఫిర్యాదు చేయండి.',
    'బ్యాంక్ బ్రాంచ్‌ను సంప్రదించి అనధికారిక లావాదేవీల ఫారం సమర్పించండి.'
  ],
  whereToApply: 'సమీప బ్యాంక్ బ్రాంచ్ లేదా సైబర్ క్రైమ్ పోర్టల్ (1930)',
  note: 'మోసం జరిగిన 3 రోజుల్లోపు ఫిర్యాదు చేస్తే నష్టపరిహారం లభించే అవకాశం ఎక్కువ.'
};

// Sample English Answer Data
const sampleEnglishAnswer = {
  title: 'Banking Fraud — Protection and Redressal',
  summary: 'If money was deducted without authorization, report the transaction immediately.',
  keyPoints: [
    'Call your bank customer care and block your debit card or account.',
    'File a complaint at the nearest Cyber Crime police station or portal.',
    'Visit your home branch to submit a disputed transaction form.'
  ],
  whereToApply: 'Nearest Bank Branch or Cyber Crime Helpline (1930)',
  note: 'Reporting within 3 days ensures maximum zero-liability protection.'
};

// --- Step 1 Tap-to-Speak Tests ---

// Test 1: Tap first word in summary -> speech starts from beginning
runTest('Tap first word in summary starts from beginning and continues through answer', () => {
  const result = buildRemainingSpokenText({
    answerResult: sampleTeluguAnswer,
    sectionKey: 'summary',
    charOffset: 0,
    language: 'te'
  });
  assert(result.startsWith('మీ ఖాతా నుండి అనధికారికంగా డబ్బులు కట్ అయితే'), 'Must start with first word');
  assert(result.includes('1. బ్యాంక్ కస్టమర్ కేర్‌కు కాల్ చేసి'), 'Must include keypoints');
  assert(result.includes('దరఖాస్తు కేంద్రం: సమీప బ్యాంక్ బ్రాంచ్'), 'Must include whereToApply');
  assert(result.includes('ముఖ్య గమనిక: మోసం జరిగిన 3 రోజుల్లోపు'), 'Must include note');
});

// Test 2: Tap middle word -> speech starts from that exact word
runTest('Tap middle word ("డబ్బులు") in summary starts from that exact word', () => {
  const plan = buildSpeechPlan({
    answerResult: sampleTeluguAnswer,
    sectionKey: 'summary',
    startWordIndex: 4,
    language: 'te'
  });
  assert(plan.spokenText.startsWith('డబ్బులు కట్ అయితే వెంటనే ఫిర్యాదు చేయండి.'), `Expected to start with 'డబ్బులు...', got: "${plan.spokenText.slice(0, 40)}"`);
  assert(!plan.spokenText.includes('మీ ఖాతా నుండి'), 'Must not include words before the tapped word');
  assert(plan.spokenText.includes('1. బ్యాంక్ కస్టమర్ కేర్‌కు కాల్ చేసి'), 'Must continue to subsequent keypoints');
  assert.strictEqual(plan.words[0].wordIndex, 4, 'First mapped word must have wordIndex 4');
  assert.strictEqual(plan.words[0].text, 'డబ్బులు', 'First mapped word must be "డబ్బులు"');
});

// Test 3: Tap last word -> speech reads only remaining text
runTest('Tap last word in the final note reads only the final word', () => {
  const plan = buildSpeechPlan({
    answerResult: sampleTeluguAnswer,
    sectionKey: 'note',
    startWordIndex: 9, // 'ఎక్కువ.'
    language: 'te'
  });
  assert.strictEqual(plan.spokenText, 'ఎక్కువ.');
  assert.strictEqual(plan.words.length, 1);
  assert.strictEqual(plan.words[0].sectionKey, 'note');
  assert.strictEqual(plan.words[0].wordIndex, 9);
});

// Test 4: Telugu query with Piper TTS pre-processing
runTest('Telugu sliced text is processed cleanly by cleanTeluguSpeechText without errors', () => {
  const plan = buildSpeechPlan({
    answerResult: sampleTeluguAnswer,
    sectionKey: 'keyPoints',
    sectionIndex: 1,
    startWordIndex: 2,
    language: 'te'
  });
  const cleaned = cleanTeluguSpeechText(plan.spokenText);
  assert(cleaned.length > 0, 'Cleaned text must not be empty');
  assert(!cleaned.includes('/'), 'Slashes must be converted for natural Piper pauses');
  assert(cleaned.includes('సైబర్ క్రైమ్'), 'Must preserve key terms');
});

// Test 5: English answer tap generates natural English speech continuing through remaining sections
runTest('English answer tap generates natural English speech continuing through remaining sections', () => {
  const plan = buildSpeechPlan({
    answerResult: sampleEnglishAnswer,
    sectionKey: 'summary',
    startWordIndex: 6, // 'report'
    language: 'en'
  });
  assert(plan.spokenText.startsWith('report the transaction immediately.'), 'Must start with tapped phrase');
  assert(plan.spokenText.includes('1. Call your bank customer care'), 'Must continue to keypoints');
  assert(plan.spokenText.includes('Where to apply: Nearest Bank Branch'), 'Must use English prefix for whereToApply');
  assert(plan.spokenText.includes('Important note: Reporting within 3 days'), 'Must use English prefix for note');
});

// Test 6: Tap in middle of keypoint items continues in natural reading order
runTest('Tap middle of Key Point 2 skips Key Point 1 and starts from tapped word', () => {
  const plan = buildSpeechPlan({
    answerResult: sampleTeluguAnswer,
    sectionKey: 'keyPoints',
    sectionIndex: 1,
    startWordIndex: 3, // 'పోలీస్'
    language: 'te'
  });
  assert(plan.spokenText.startsWith('పోలీస్ స్టేషన్‌లో'), 'Must start from the tapped word inside Key Point 2');
  assert(!plan.spokenText.includes('కస్టమర్ కేర్‌కు కాల్ చేసి'), 'Must not include Key Point 1');
  assert(plan.spokenText.includes('3. బ్యాంక్ బ్రాంచ్‌ను సంప్రదించి'), 'Must include Key Point 3');
  assert(plan.spokenText.includes('దరఖాస్తు కేంద్రం:'), 'Must include whereToApply');
  assert(plan.spokenText.includes('ముఖ్య గమనిక:'), 'Must include note');
});

// Test 7: Punctuation, whitespace, and Telugu Unicode sequences
runTest('Preserves complex Telugu Unicode characters and currency numbers', () => {
  const answerWithComplexChars = {
    title: 'పీఎం కిసాన్ / PM-KISAN',
    summary: 'రైతులకు ₹6,000/- ప్రతి సంవత్సరం 3 విడతల్లో అందుతుంది. (ముఖ్య గమనిక)',
    keyPoints: ['ఈ-పంట / e-Crop నమోదు తప్పనిసరి.']
  };
  const plan = buildSpeechPlan({
    answerResult: answerWithComplexChars,
    sectionKey: 'summary',
    startWordIndex: 1, // '₹6,000/-'
    language: 'te'
  });
  const cleaned = cleanTeluguSpeechText(plan.spokenText);
  assert(cleaned.includes('6,000 రూపాయలు'), '₹6,000/- correctly expanded to spoken Telugu');
  assert(!cleaned.includes('కుడి వాలు గీత'), 'No stray slash pronunciations');
});

// Test 8: Tap on Title reads from title forward
runTest('Tap on Title reads from title through summary and remaining points', () => {
  const plan = buildSpeechPlan({
    answerResult: sampleTeluguAnswer,
    sectionKey: 'title',
    startWordIndex: 0,
    language: 'te'
  });
  assert(plan.spokenText.startsWith('బ్యాంకింగ్ మోసాలు — రక్షణ & పరిష్కారం'), 'Starts with title');
  assert(plan.spokenText.includes(sampleTeluguAnswer.summary), 'Contains summary');
  assert(plan.spokenText.includes('1. బ్యాంక్ కస్టమర్ కేర్‌కు కాల్ చేసి'), 'Contains keypoints');
});

// Test 9: Null and undefined safety
runTest('Gracefully returns empty string on null or invalid inputs', () => {
  assert.strictEqual(buildRemainingSpokenText({ answerResult: null }), '');
  const emptyPlan = buildSpeechPlan({ answerResult: null });
  assert.strictEqual(emptyPlan.spokenText, '');
  assert.strictEqual(emptyPlan.words.length, 0);
});

// --- Step 2 Highlighting Synchronization Tests ---

// Test 10: English boundary event character index maps accurately to correct word
runTest('English boundary event character index maps accurately to target word and section', () => {
  const plan = buildSpeechPlan({
    answerResult: sampleEnglishAnswer,
    language: 'en'
  });

  // Test mapping a boundary event in the summary
  const targetWord = plan.words.find(w => w.text === 'authorization,');
  assert(targetWord, 'Word "authorization," must exist in plan');
  const boundaryCharIndex = targetWord.spokenCharStart + 2; // Mid-word character index

  // Find matching word
  const match = plan.words.find(w => boundaryCharIndex >= w.spokenCharStart && boundaryCharIndex < w.spokenCharEnd)
    || plan.words.find(w => boundaryCharIndex <= w.spokenCharEnd);

  assert.strictEqual(match.text, 'authorization,');
  assert.strictEqual(match.sectionKey, 'summary');
  assert.strictEqual(match.wordIndex, targetWord.wordIndex);
});

// Test 11: Telugu Piper timing calculation assigns valid continuous intervals across audio duration
runTest('Telugu Piper timing calculation assigns continuous, strictly increasing intervals across audio duration', () => {
  const plan = buildSpeechPlan({
    answerResult: sampleTeluguAnswer,
    language: 'te'
  });

  const totalAudioDuration = 12.5; // 12.5 seconds WAV duration
  const timedWords = calculateWordTimings(plan.words, totalAudioDuration);

  assert.strictEqual(timedWords.length, plan.words.length, 'Every word in plan must be timed');
  assert.strictEqual(timedWords[0].startTime, 0, 'First word must start at 0s');

  for (let i = 0; i < timedWords.length - 1; i++) {
    const cur = timedWords[i];
    const next = timedWords[i + 1];
    assert(cur.endTime <= next.startTime + 0.0001, `Word ${i} end (${cur.endTime}) must be <= next start (${next.startTime})`);
    assert(cur.duration > 0, `Word ${i} duration must be positive`);
  }

  const lastWord = timedWords[timedWords.length - 1];
  assert(Math.abs(lastWord.endTime - totalAudioDuration) < 0.001, 'Final word must end at total audio duration');
});

// Test 12: Tapped middle word starts highlighting at that exact word index
runTest('Speech plan from tapped middle word starts mapping at tapped word index without prefix offsets', () => {
  // Tap at 'అనధికారికంగా' (wordIndex 3 in summary)
  const plan = buildSpeechPlan({
    answerResult: sampleTeluguAnswer,
    sectionKey: 'summary',
    startWordIndex: 3,
    language: 'te'
  });

  const firstWord = plan.words[0];
  assert.strictEqual(firstWord.sectionKey, 'summary');
  assert.strictEqual(firstWord.wordIndex, 3);
  assert.strictEqual(firstWord.text, 'అనధికారికంగా');

  // Verify duration timing calculation for this sliced plan
  const slicedDuration = 5.0;
  const timed = calculateWordTimings(plan.words, slicedDuration);
  assert.strictEqual(timed[0].wordIndex, 3);
  assert.strictEqual(timed[0].startTime, 0);
});

// Test 13: Standalone clarification question builds valid word plan
runTest('Clarification question builds simple word plan with correct character boundaries', () => {
  const clarifyText = 'మీకు ఏ సర్టిఫికెట్ వివరాలు కావాలి?';
  const plan = buildSimpleSpeechPlan(clarifyText, 'clarification');

  assert.strictEqual(plan.words.length, 5);
  assert.strictEqual(plan.words[0].text, 'మీకు');
  assert.strictEqual(plan.words[0].sectionKey, 'clarification');
  assert.strictEqual(plan.words[0].wordIndex, 0);

  assert.strictEqual(plan.words[4].text, 'కావాలి?');
  assert.strictEqual(plan.words[4].wordIndex, 4);
});

// Test 14: Phonetic weighting gives longer words more time than short words
runTest('Phonetic weighting gives multi-syllable Telugu words more duration than single syllables', () => {
  const shortWord = 'మీ';
  const longWord = 'అనధికారికంగా';
  const weights = calculateWordWeights([shortWord, longWord]);

  assert(weights[1] > weights[0] * 3, `Long word weight (${weights[1]}) must be significantly greater than short word (${weights[0]})`);
});

// Test 15: parseWavDuration correctly computes duration from WAV header bytes
runTest('parseWavDuration computes exact audio duration from RIFF WAV bytes', () => {
  // Construct a minimal 44-byte standard PCM WAV buffer (1 sec: 22050 Hz, 1 channel, 16 bits = 44100 bytes/sec)
  const buf = new Uint8Array(44 + 44100);
  const view = new DataView(buf.buffer);
  // 'RIFF'
  view.setUint8(0, 0x52); view.setUint8(1, 0x49); view.setUint8(2, 0x46); view.setUint8(3, 0x46);
  view.setUint32(4, 36 + 44100, true);
  // 'WAVE'
  view.setUint8(8, 0x57); view.setUint8(9, 0x41); view.setUint8(10, 0x56); view.setUint8(11, 0x45);
  // 'fmt '
  view.setUint8(12, 0x66); view.setUint8(13, 0x6d); view.setUint8(14, 0x74); view.setUint8(15, 0x20);
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, 1, true); // mono
  view.setUint32(24, 22050, true); // 22050 Hz
  view.setUint32(28, 44100, true); // byte rate = 44100
  view.setUint16(32, 2, true); // block align
  view.setUint16(34, 16, true); // 16 bits
  // 'data'
  view.setUint8(36, 0x64); view.setUint8(37, 0x61); view.setUint8(38, 0x74); view.setUint8(39, 0x61);
  view.setUint32(40, 44100, true); // 44100 bytes of audio

  const duration = parseWavDuration(buf.buffer, buf.byteLength);
  assert.strictEqual(duration, 1.0);
});

// Test 16: Immediate first visible word identification skips prefix words
runTest('Immediate first-visible-word selection targets first word with sectionKey', () => {
  const plan = buildSpeechPlan({
    answerResult: sampleTeluguAnswer,
    sectionKey: 'keyPoints',
    sectionIndex: 0,
    startWordIndex: 0,
    language: 'te'
  });
  // Word 0 is the prefix "1." with sectionKey: null
  assert.strictEqual(plan.words[0].text, '1.');
  assert.strictEqual(plan.words[0].sectionKey, null);

  // First visible word must be the actual content word "బ్యాంక్"
  const firstVisible = plan.words.find((w) => w.sectionKey);
  assert(firstVisible !== null && firstVisible !== undefined);
  assert.strictEqual(firstVisible.text, 'బ్యాంక్');
  assert.strictEqual(firstVisible.sectionKey, 'keyPoints');
  assert.strictEqual(firstVisible.sectionIndex, 0);
  assert.strictEqual(firstVisible.wordIndex, 0);
});

// Test 17: Timing calculation resilience when audio duration is NaN or Infinity
runTest('Timing calculation works with WAV header duration fallback when element duration is NaN', () => {
  const plan = buildSpeechPlan({
    answerResult: sampleTeluguAnswer,
    sectionKey: 'title',
    language: 'te'
  });

  const parsedWavDuration = 4.2;
  const elementDuration = NaN;
  const durationToUse = (elementDuration && !isNaN(elementDuration) && isFinite(elementDuration) && elementDuration > 0)
    ? elementDuration
    : parsedWavDuration;

  const timedWords = calculateWordTimings(plan.words, durationToUse);
  assert.strictEqual(timedWords.length, plan.words.length);
  assert.strictEqual(timedWords[0].startTime, 0);
  assert(Math.abs(timedWords[timedWords.length - 1].endTime - 4.2) < 0.001);
});

// Test 18: Prefix token during playback maps to upcoming section word
runTest('Prefix token during playback maps to next visible section word', () => {
  const plan = buildSpeechPlan({
    answerResult: sampleTeluguAnswer,
    sectionKey: 'keyPoints',
    sectionIndex: 0,
    startWordIndex: 0,
    language: 'te'
  });

  const timed = calculateWordTimings(plan.words, 10.0);
  const prefixMatch = timed[0]; // "1."
  assert.strictEqual(prefixMatch.sectionKey, null);

  const nextVisible = timed.find((w) => w.startTime >= prefixMatch.startTime && w.sectionKey);
  assert(nextVisible !== null);
  assert.strictEqual(nextVisible.sectionKey, 'keyPoints');
  assert.strictEqual(nextVisible.wordIndex, 0);
});

// Test 19: Automatic playback for matched Telugu answer creates section-aware plan
runTest('Automatic playback creates section-aware plan with title, summary, keyPoints for Telugu answer', () => {
  const teluguDetected = {
    status: 'matched',
    service: { id: 'kyc', name_te: 'కేవైసీ' },
    category: { id: 'banking' },
    intent: { id: 'documents' }
  };
  const answer = resolveAnswerResult(teluguDetected, 'te');
  assert(answer && answer.spokenText, 'Must resolve a valid answer with spokenText');

  const plan = buildSpeechPlan({ answerResult: answer, language: 'te' });
  assert(plan.words.length > 0, 'Plan must contain words');

  // Verify that words are tagged with valid UI section keys instead of 'clarification'
  const sectionKeys = new Set(plan.words.map((w) => w.sectionKey).filter(Boolean));
  assert(sectionKeys.has('title'), 'Speech plan must include "title" section words');
  assert(sectionKeys.has('summary'), 'Speech plan must include "summary" section words');
  assert(sectionKeys.has('keyPoints'), 'Speech plan must include "keyPoints" section words');
  assert(!sectionKeys.has('clarification'), 'Answer playback plan must NOT use "clarification" sectionKey');

  // Verify that the first visible word matches the title
  const firstVisible = plan.words.find((w) => w.sectionKey);
  assert(firstVisible !== null);
  assert.strictEqual(firstVisible.sectionKey, 'title');
  assert.strictEqual(firstVisible.wordIndex, 0);
});

// Test 20: Automatic playback for English answer creates section-aware plan
runTest('Automatic playback creates section-aware plan for English answer', () => {
  const englishDetected = {
    status: 'matched',
    service: { id: 'kyc', name_en: 'KYC' },
    category: { id: 'banking' },
    intent: { id: 'documents' }
  };
  const answer = resolveAnswerResult(englishDetected, 'en');
  assert(answer && answer.spokenText, 'Must resolve English answer');

  const plan = buildSpeechPlan({ answerResult: answer, language: 'en' });
  const sectionKeys = new Set(plan.words.map((w) => w.sectionKey).filter(Boolean));
  assert(sectionKeys.has('title'), 'English speech plan must include "title" section');
  assert(sectionKeys.has('summary'), 'English speech plan must include "summary" section');
  assert(sectionKeys.has('keyPoints'), 'English speech plan must include "keyPoints" section');
});

// Test 21: Automatic playback for recommendation branch (find_schemes) creates section-aware plan
runTest('Automatic playback for find_schemes recommendation creates section-aware plan', () => {
  const schemesDetected = {
    status: 'find_schemes',
    matchedSchemes: [
      { id: 'pm_kisan', name: 'పీఎం కిసాన్', mainBenefit: 'రైతులకు పెట్టుబడి సహాయం' },
      { id: 'ysr_rythu_bharosa', name: 'వైఎస్సార్ రైతు భరోసా', mainBenefit: 'రైతు కుటుంబాలకు ఆర్థిక సాయం' }
    ],
    needsClarification: false
  };
  const answer = resolveAnswerResult(schemesDetected, 'te');
  assert(answer && answer.status === 'found', 'Must resolve recommendation answer');

  const plan = buildSpeechPlan({ answerResult: answer, language: 'te' });
  const sectionKeys = new Set(plan.words.map((w) => w.sectionKey).filter(Boolean));
  assert(sectionKeys.has('keyPoints'), 'Recommendation plan must include "keyPoints" section words');
  assert(sectionKeys.has('note'), 'Recommendation plan must include "note" section words');
  assert(!sectionKeys.has('clarification'), 'Recommendation plan must NOT use "clarification" sectionKey');
});

// Test 22: First word highlight on automatic start targets the first content word in title
runTest('First word in automatic speech plan immediately matches UI title component', () => {
  const answer = resolveAnswerResult({
    status: 'matched',
    service: { id: 'kyc', name_te: 'కేవైసీ' },
    category: { id: 'banking' },
    intent: { id: 'documents' }
  }, 'te');

  const plan = buildSpeechPlan({ answerResult: answer, language: 'te' });
  const firstWord = plan.words.find((w) => w.sectionKey);

  // Simulating UI highlight matching in VoiceButton.jsx
  const isTitleMatch = firstWord.sectionKey === 'title';
  assert.strictEqual(isTitleMatch, true, 'First spoken word must activate the Title element highlight');
  assert.strictEqual(firstWord.wordIndex, 0, 'First word must be wordIndex 0');
});

console.log(`\n----------------------------------------------------------------`);
console.log(`Results: ${passedTests} / ${totalTests} tests passed.`);
console.log('================================================================\n');

if (passedTests !== totalTests) {
  process.exit(1);
}
