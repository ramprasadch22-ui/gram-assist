// =============================================================================
// GramAssist Priority 2 Verification Suite
// Targeted tests for:
// 1. Speech completeness (4-5+ key points included in buildSpokenText & buildSpeechPlan)
// 2. Highlighting and tap-to-speak continuity from 4th and 5th key points (TE & EN)
// 3. Piper 2,000-character input limit chunking without cutting off sections/words
// 4. Telugu hospital/medical expenses vs actual application fees
// 5. Natural problem statements vs bare service names (preserving unclear_intent)
// 6. Fraud, forgotten UPI PIN, failed/deducted payments & scheme benefit-not-received
// =============================================================================

import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { getAnswer } from '../src/services/answerRetrievalService.js';
import {
  cleanTeluguSpeechText,
  splitTextForPiper,
  PIPER_MAX_TEXT_LENGTH,
  PIPER_SAFE_CHUNK_LENGTH
} from '../src/services/ttsService.js';
import { detectIntent, SERVICES_CATALOG } from '../src/services/intentDetectionService.js';
import { simulateAiQueryUnderstanding } from '../server/aiService.js';
import { mapAiResultToDetectedResult } from '../src/services/aiQueryService.js';

// Load exact speech plan helpers from VoiceButton.jsx
const voiceButtonSrc = fs.readFileSync('src/components/VoiceButton.jsx', 'utf8');
const startIdx = voiceButtonSrc.indexOf('function buildPersonalizedRecommendationSpeech(');
const endIdx = voiceButtonSrc.indexOf('export function TappableAnswerText(');
assert(startIdx !== -1 && endIdx !== -1, 'Speech helper markers must exist in VoiceButton.jsx');

const vmCode = voiceButtonSrc
  .slice(startIdx, endIdx)
  .replaceAll('export function ', 'function ');

const vmContext = { getAnswer, cleanTeluguSpeechText };
vm.createContext(vmContext);
vm.runInContext(vmCode, vmContext);

const {
  buildSpeechPlan,
  calculateWordTimings,
  splitSpeechPlanIntoPiperChunks
} = vmContext;

let passed = 0;
let total = 0;

function testCase(name, fn) {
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
console.log('GramAssist Priority 2: Speech Completeness & Intent Test Suite');
console.log('================================================================\n');

// ---------------------------------------------------------------------------
// 1. Speech Completeness (4-5+ Key Points) in Telugu & English
// ---------------------------------------------------------------------------
const longFivePointTe = {
  status: 'found',
  title: 'బ్యాంక్ కేవైసీ — సమస్యలు & పరిష్కారం',
  summary: 'మీ ఖాతా కేవైసీ కారణంగా నిలిచిపోతే వెంటనే ఈ 5 దశలు అనుసరించండి.',
  keyPoints: [
    'మొదటి పాయింట్ ఆధార్ మరియు పాన్ కార్డ్ నకలు తీసుకెళ్లండి.',
    'రెండవ పాయింట్ సమీప బ్యాంకు శాఖలో రీ-కేవైసీ ఫారం సమర్పించండి.',
    'మూడవ పాయింట్ బయోమెట్రిక్ లేదా ఓటీపీ ద్వారా ధ్రువీకరణ పూర్తి చేయండి.',
    'నాల్గవ పాయింట్ సబ్మిట్ చేసిన తర్వాత రశీదు సంఖ్యను భద్రపరచండి.',
    'ఐదవ పాయింట్ 24 నుండి 48 గంటల్లో ఖాతా స్థితి మళ్ళీ తనిఖీ చేయండి.'
  ],
  whereToApply: 'మీ హోమ్ బ్యాంక్ బ్రాంచ్ లేదా బిజినెస్ కరస్పాండెంట్ కేంద్రం',
  note: 'అధికారిక కేవైసీ అప్‌డేట్ కోసం ఎవరికీ ఓటీపీ చెప్పకూడదు.'
};

const longFivePointEn = {
  status: 'found',
  title: 'Bank KYC — Step-by-Step Resolution',
  summary: 'Follow all five steps below to reactivate your account quickly.',
  keyPoints: [
    'First point carry original Aadhaar and PAN identity proof.',
    'Second point fill and sign the official Re-KYC update form.',
    'Third point complete biometric or OTP verification at the desk.',
    'Fourth point collect the stamped acknowledgement reference slip.',
    'Fifth point check active transaction status after twenty-four hours.'
  ],
  whereToApply: 'Your home bank branch or authorized Bank Mitra center',
  note: 'Never share OTPs or PINs over phone calls for KYC verification.'
};

testCase('Telugu answer with 5 key points includes all 5 key points, whereToApply, and note in buildSpeechPlan (auto & replay)', () => {
  const plan = buildSpeechPlan({ answerResult: longFivePointTe, language: 'te' });
  for (let i = 0; i < 5; i++) {
    assert(plan.spokenText.includes(`${i + 1}. `), `Missing prefix ${i + 1}.`);
    assert(plan.spokenText.includes(longFivePointTe.keyPoints[i]), `Missing keyPoint ${i + 1}`);
  }
  assert(plan.spokenText.includes(longFivePointTe.whereToApply), 'Missing whereToApply');
  assert(plan.spokenText.includes(longFivePointTe.note), 'Missing note');

  // Verify no duplication of keyPoint 5 or section skipping
  const kp5Tokens = plan.words.filter((w) => w.sectionKey === 'keyPoints' && w.sectionIndex === 4);
  assert(kp5Tokens.length > 0, 'Word mapping must cover sectionIndex 4 (5th key point)');
  const timings = calculateWordTimings(plan.words, 25);
  assert.strictEqual(timings.length, plan.words.length, 'Word timings must cover every spoken token');
  const noteIdx = plan.words.findIndex((w) => w.sectionKey === 'note');
  const kp5Idx = plan.words.findIndex((w) => w.sectionKey === 'keyPoints' && w.sectionIndex === 4);
  assert(kp5Idx > 0 && noteIdx > kp5Idx, 'Section reading order must place keyPoint 5 before note');
});

testCase('English answer with 5 key points includes all 5 key points and boundary offsets remain exact', () => {
  const plan = buildSpeechPlan({ answerResult: longFivePointEn, language: 'en' });
  for (let i = 0; i < 5; i++) {
    assert(plan.spokenText.includes(longFivePointEn.keyPoints[i]), `Missing EN keyPoint ${i + 1}`);
  }
  const kp4Words = plan.words.filter((w) => w.sectionKey === 'keyPoints' && w.sectionIndex === 3);
  const kp5Words = plan.words.filter((w) => w.sectionKey === 'keyPoints' && w.sectionIndex === 4);
  assert(kp4Words.length > 0 && kp5Words.length > 0, 'Must map both 4th and 5th English key points');

  // Verify charStart/charEnd slices back exact word in spokenText
  for (const w of [...kp4Words, ...kp5Words]) {
    assert.strictEqual(
      plan.spokenText.slice(w.spokenCharStart, w.spokenCharEnd),
      w.text,
      `Boundary slice mismatch for "${w.text}"`
    );
  }
});

testCase('Tap-to-speak from 4th key point reads 4th and 5th key points without repeating earlier ones', () => {
  const plan = buildSpeechPlan({
    answerResult: longFivePointTe,
    sectionKey: 'keyPoints',
    sectionIndex: 3,
    startWordIndex: 2,
    language: 'te'
  });
  assert(!plan.spokenText.includes('మూడవ పాయింట్'), 'Must not include keyPoint 3');
  assert(!plan.spokenText.includes('నాల్గవ పాయింట్'), 'Must not include words before startWordIndex 2 of keyPoint 4');
  assert(plan.spokenText.includes('రశీదు సంఖ్యను భద్రపరచండి.'), 'Must include rest of keyPoint 4');
  assert(plan.spokenText.includes('5. ఐదవ పాయింట్'), 'Must continue to keyPoint 5');
  assert(plan.spokenText.includes(longFivePointTe.note), 'Must continue to note');
  assert.strictEqual(plan.words[0].sectionKey, 'keyPoints');
  assert.strictEqual(plan.words[0].sectionIndex, 3);
  assert.strictEqual(plan.words[0].wordIndex, 2);
});

testCase('Tap-to-speak from 5th key point reads remaining 5th key point + whereToApply + note', () => {
  const plan = buildSpeechPlan({
    answerResult: longFivePointEn,
    sectionKey: 'keyPoints',
    sectionIndex: 4,
    startWordIndex: 1,
    language: 'en'
  });
  assert(!plan.spokenText.includes('Fourth point'), 'Must not repeat earlier key point');
  assert(plan.spokenText.startsWith('point check active transaction status'), 'Must start from tapped word of 5th keyPoint');
  assert(plan.spokenText.includes(longFivePointEn.whereToApply), 'Must continue to whereToApply');
  assert(plan.spokenText.includes(longFivePointEn.note), 'Must continue to note');
});

testCase('buildSpokenText in answerRetrievalService includes all key points for real retrieval answers (4+ points)', () => {
  const certDocs = getAnswer({
    status: 'matched',
    category: { id: 'certificates' },
    service: { id: 'income_certificate' },
    intent: { id: 'documents' }
  }, 'te');
  assert(certDocs.keyPoints.length >= 4, 'Expected at least 4 key points for income_certificate documents');
  assert(certDocs.spokenText.includes(`4. ${certDocs.keyPoints[3]}`), 'buildSpokenText must include 4th key point');

  const atmPin = getAnswer({
    status: 'matched',
    category: { id: 'banking' },
    service: { id: 'atm_card' },
    intent: { id: 'procedure' },
    transcript: 'నా ఏటీఎం పిన్ మర్చిపోయాను'
  }, 'te');
  assert(atmPin.keyPoints.length >= 4, 'Expected at least 4 key points for ATM PIN procedure');
  assert(
    atmPin.spokenText.includes(`4. ${atmPin.keyPoints[3]}`),
    'buildSpokenText must include 4th key point in banking retrieval'
  );
});

// ---------------------------------------------------------------------------
// 2. Piper 2,000-Character Limit Handling
// ---------------------------------------------------------------------------
testCase('Piper chunking preserves full answer across sequential chunks while staying strictly <= 2000 cleaned chars', () => {
  const giantPoints = Array.from({ length: 10 }, (_, idx) => (
    `దశ ${idx + 1}: మీ గ్రామ లేదా వార్డు సచివాలయంలోని సంబంధిత అధికారికి ₹1,500 నుండి ₹5,000 వరకు వివరాలతో కూడిన దరఖాస్తు పత్రాలను మరియు ఆధార్/రేషన్ కార్డు జిరాక్స్ నకళ్లను తప్పనిసరిగా అందజేయాలి.`
  ));
  const oversizedAnswer = {
    status: 'found',
    title: 'బృహత్ పౌర సేవా పూర్తి మార్గదర్శి',
    summary: 'అన్ని ముఖ్యమైన పత్రాలు మరియు దశలను ఎక్కడా కట్ చేయకుండా పూర్తిగా వినిపించే పరీక్ష సమాధానం.',
    keyPoints: giantPoints,
    whereToApply: 'గ్రామ లేదా వార్డు సచివాలయం మరియు సమీప బ్యాంకు శాఖ',
    note: 'ఈ సమాచారమంతా ఎక్కడా కోత లేకుండా పూర్తిగా చదవబడాలి.'
  };

  const plan = buildSpeechPlan({ answerResult: oversizedAnswer, language: 'te' });
  assert(cleanTeluguSpeechText(plan.spokenText).length > PIPER_MAX_TEXT_LENGTH, 'Test fixture must exceed 2000 cleaned chars');

  const chunks = splitSpeechPlanIntoPiperChunks(plan.words, PIPER_SAFE_CHUNK_LENGTH, cleanTeluguSpeechText);
  assert(chunks.length >= 2, `Expected >= 2 chunks for oversized answer, got ${chunks.length}`);

  for (let i = 0; i < chunks.length; i++) {
    const cleaned = cleanTeluguSpeechText(chunks[i].text);
    assert(cleaned.length > 0 && cleaned.length <= PIPER_MAX_TEXT_LENGTH, `Chunk ${i} exceeded 2000 limit: ${cleaned.length}`);
    assert(chunks[i].words.length > 0, `Chunk ${i} must preserve word metadata for highlighting`);
  }

  // Reassembled tokens across all chunks must match original plan words without losing or duplicating a single word
  const reassembled = chunks.flatMap((c) => c.words).map((w) => w.text);
  const original = plan.words.map((w) => w.text);
  assert.deepStrictEqual(reassembled, original, 'Chunking must preserve every token in exact order without drop or repeat');

  // Verify final key point & note appear in last chunk
  assert(chunks[chunks.length - 1].text.includes(oversizedAnswer.note), 'Final chunk must include full final note');
});

testCase('splitTextForPiper respects 2000 cleaned-char cap even with expanding currency/abbreviation text', () => {
  const repeated = Array.from({ length: 120 }, () => '₹500 / PM-KISAN & KYC వివరాలు.').join(' ');
  const chunks = splitTextForPiper(repeated, PIPER_SAFE_CHUNK_LENGTH);
  assert(chunks.length >= 2, 'Expected multiple Piper chunks for expanding Telugu string');
  for (const ch of chunks) {
    assert(cleanTeluguSpeechText(ch).length <= PIPER_MAX_TEXT_LENGTH, 'Cleaned Piper chunk must be <= 2000 chars');
  }
});

// ---------------------------------------------------------------------------
// 3. Telugu Hospital Expenses vs Actual Application Fees
// ---------------------------------------------------------------------------
testCase('Telugu medical/hospital expenses map to health_insurance without falsely triggering fees intent', () => {
  const queries = [
    'ఆసుపత్రి ఖర్చులు వైద్య చికిత్స సహాయం',
    'ఆసుపత్రి ఖర్చులు',
    'వైద్య ఖర్చులు చాలా ఎక్కువయ్యాయి',
    'ఆపరేషన్ ఖర్చులు భరించే బీమా'
  ];
  for (const q of queries) {
    const ai = simulateAiQueryUnderstanding(q, 'te');
    const det = detectIntent(q, 'te');
    assert.strictEqual(ai.service_id, 'health_insurance', `Expected health_insurance for "${q}", got ${ai.service_id}`);
    assert.notStrictEqual(ai.requested_field, 'fees', `Must NOT map "${q}" to fees`);
    assert.strictEqual(ai.needs_clarification, false, `Problem expression "${q}" must not return AMBIGUOUS`);
    assert.strictEqual(det.status, 'matched', `detectIntent must match "${q}"`);
  }
});

testCase('Actual application fee queries correctly map to fees field & matched procedure guidance', () => {
  const feeQueries = [
    { q: 'ఆదాయ సర్టిఫికెట్ ఫీజు ఎంత', svc: 'income_certificate' },
    { q: 'కుల ధ్రువీకరణ పత్రం రుసుము ఎంత', svc: 'caste_certificate' },
    { q: 'income certificate application fee details', svc: 'income_certificate', lang: 'en' }
  ];
  for (const { q, svc, lang = 'te' } of feeQueries) {
    const ai = simulateAiQueryUnderstanding(q, lang);
    assert.strictEqual(ai.service_id, svc, `Expected ${svc} for "${q}"`);
    assert.strictEqual(ai.requested_field, 'fees', `Expected requested_field "fees" for "${q}", got ${ai.requested_field}`);
    assert.strictEqual(ai.needs_clarification, false, `Explicit fee question "${q}" must not require clarification`);
  }
});

// ---------------------------------------------------------------------------
// 4. Natural Problem Statements vs Bare Service Names
// ---------------------------------------------------------------------------
testCase('Natural problem statements (fraud, UPI PIN, failed payments, benefit not received, free gas) resolve without unnecessary AMBIGUOUS', () => {
  const scenarios = [
    { q: 'నా ఖాతాలో అనుమతి లేకుండా డబ్బులు కట్ అయ్యాయి మోసం జరిగింది', lang: 'te', svc: 'fraud_problems', field: 'application_process' },
    { q: 'unauthorized debit fraud in my bank account', lang: 'en', svc: 'fraud_problems', field: 'application_process' },
    { q: 'నా యూపీఐ పిన్ మర్చిపోయాను', lang: 'te', svc: 'upi_phone', field: 'application_process' },
    { q: 'I forgot my UPI PIN', lang: 'en', svc: 'upi_phone', field: 'application_process' },
    { q: 'డబ్బులు పంపించాను కానీ రాలేదు', lang: 'te', svc: 'upi_phone', field: 'status' },
    { q: 'money deducted in UPI but not received by receiver', lang: 'en', svc: 'upi_phone', field: 'status' },
    { q: 'పింఛను డబ్బులు రాలేదు', lang: 'te', svc: 'ntr_bharosa', field: 'status' },
    { q: 'రైతు భరోసా డబ్బులు పడలేదు', lang: 'te', svc: 'pm_kisan', field: 'status' },
    { q: 'pension benefit not received', lang: 'en', svc: 'ntr_bharosa', field: 'status' },
    { q: 'ఉచిత గ్యాస్ సిలిండర్ పథకం', lang: 'te', svc: 'deepam_2', field: 'general_information' },
    { q: 'free gas scheme details', lang: 'en', svc: 'deepam_2', field: 'general_information' }
  ];

  for (const s of scenarios) {
    const ai = simulateAiQueryUnderstanding(s.q, s.lang);
    const mapped = mapAiResultToDetectedResult(ai, s.lang, s.q);
    const ans = getAnswer(mapped, s.lang);
    assert.strictEqual(ai.status, 'MATCHED', `Expected MATCHED for "${s.q}", got ${ai.status} (service=${ai.service_id})`);
    assert.strictEqual(ai.service_id, s.svc, `Wrong service for "${s.q}": expected ${s.svc}, got ${ai.service_id}`);
    assert.strictEqual(ai.requested_field, s.field, `Wrong field for "${s.q}": expected ${s.field}, got ${ai.requested_field}`);
    assert.strictEqual(ai.needs_clarification, false, `Must not need clarification for "${s.q}"`);
    assert.strictEqual(ans.status, 'found', `Answer retrieval failed for "${s.q}"`);
    assert(ans.keyPoints && ans.keyPoints.length > 0, `Empty keyPoints for "${s.q}"`);
  }
});

testCase('Bare service names strictly preserve unclear_intent clarification behavior (regression check)', () => {
  const bareQueries = [
    { q: 'కుల ధ్రువీకరణ పత్రం', lang: 'te', svc: 'caste_certificate' },
    { q: 'caste certificate', lang: 'en', svc: 'caste_certificate' },
    { q: 'ఆదాయ ధ్రువీకరణ పత్రం', lang: 'te', svc: 'income_certificate' },
    { q: 'బ్యాంక్ ఖాతా', lang: 'te', svc: 'new_account' },
    { q: 'ఏటీఎం కార్డు', lang: 'te', svc: 'atm_card' },
    { q: 'యూపీఐ', lang: 'te', svc: 'upi_phone' },
    { q: 'కేవైసీ', lang: 'te', svc: 'kyc' },
    { q: 'పంట బీమా', lang: 'te', svc: 'crop_insurance' },
    { q: 'ఎన్టీఆర్ భరోసా', lang: 'te', svc: 'ntr_bharosa' },
    { q: 'ఆదాయ ధ్రువీకరణ పత్రం సహాయం కావాలి', lang: 'te', svc: 'income_certificate' }
  ];

  for (const b of bareQueries) {
    const det = detectIntent(b.q, b.lang);
    const ai = simulateAiQueryUnderstanding(b.q, b.lang);
    assert.strictEqual(det.status, 'unclear_intent', `Bare query "${b.q}" MUST remain unclear_intent, got ${det.status}`);
    assert.strictEqual(det.service?.id, b.svc, `Expected service ${b.svc} for "${b.q}"`);
    assert.strictEqual(det.needsClarification, true, `Bare query "${b.q}" must set needsClarification: true`);
    assert.strictEqual(ai.status, 'AMBIGUOUS', `Bare query "${b.q}" must return AMBIGUOUS clarification in AI simulation`);
  }

  assert.strictEqual(SERVICES_CATALOG.length, 31, 'Verified catalog count must stay 31');
});

console.log('\n----------------------------------------------------------------');
console.log(`Results: ${passed} / ${total} tests passed.`);
console.log('================================================================');

if (passed !== total) {
  process.exit(1);
}
