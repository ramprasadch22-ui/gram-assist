// =============================================================================
// GramAssist Telugu TTS — Strict English Word Exclusion Verification Suite
// Verifies:
// 1. Telugu mode excludes ALL English words, translations, abbreviations,
//    URLs/domains, and parenthetical English phrases (including symbols/numbers
//    inside English parentheticals like "(2% of Sum Insured)").
// 2. Does NOT translate English abbreviations/words into Telugu script.
// 3. Preserves all Telugu words, sentences, numbers, and Telugu currency (₹, రూ.).
// 4. Preserves displayed answerResult & accurate blue highlight wordIndex mapping.
// 5. English mode continues to read complete English answers normally.
// 6. Optional live server check (TEST_LIVE_PIPER=1) verifies backend enforcement.
// =============================================================================

import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {
  cleanTextForSpeech,
  cleanTeluguSpeechText,
  buildSpeechSegments
} from '../src/services/ttsService.js';
import { getAnswer } from '../src/services/answerRetrievalService.js';

const voiceButtonSrc = fs.readFileSync('src/components/VoiceButton.jsx', 'utf8');
const startIdx = voiceButtonSrc.indexOf('function buildPersonalizedRecommendationSpeech(');
const endIdx = voiceButtonSrc.indexOf('export function TappableAnswerText(');
assert(startIdx !== -1 && endIdx !== -1, 'Expected speech helpers in VoiceButton.jsx');

const vmContext = { getAnswer, cleanTeluguSpeechText, cleanTextForSpeech };
vm.createContext(vmContext);
vm.runInContext(
  voiceButtonSrc.slice(startIdx, endIdx).replaceAll('export function ', 'function '),
  vmContext
);

const { buildSpeechPlan, prepareSpeechPlanForPlayback } = vmContext;

let passed = 0;
let total = 0;

async function runCase(name, fn) {
  total++;
  try {
    await fn();
    passed++;
    console.log(`[PASS] Case ${total}: ${name}`);
  } catch (err) {
    console.error(`[FAIL] Case ${total}: ${name}\n       -> ${err.stack || err.message}`);
  }
}

console.log('================================================================');
console.log('GramAssist Telugu TTS — Strict English Exclusion Test Suite');
console.log('================================================================\n');

await runCase('Real bilingual Telugu answers across all 4 categories exclude all English while keeping Telugu, numbers, and display intact', () => {
  const queries = [
    ['certificates', 'income_certificate', 'documents'],
    ['banking', 'kyc', 'documents'],
    ['insurance', 'crop_insurance', 'procedure'],
    ['banking', 'fraud_problems', 'general_info'],
    ['schemes', 'pm_kisan', 'general_info']
  ];

  for (const [cat, svc, intent] of queries) {
    const answer = getAnswer({ status: 'matched', category: { id: cat }, service: { id: svc }, intent: { id: intent } }, 'te');
    const snapshot = JSON.stringify(answer);
    const rawPlan = buildSpeechPlan({ answerResult: answer, language: 'te' });
    const playback = prepareSpeechPlanForPlayback(rawPlan, 'te', cleanTextForSpeech);
    const segments = buildSpeechSegments(playback.words, 'te');

    assert.strictEqual(JSON.stringify(answer), snapshot, 'Displayed answer object must never be mutated');
    assert(playback.spokenText.length > 0, `Expected non-empty Telugu speech for ${svc}`);
    assert(!/[A-Za-z]/.test(playback.spokenText), `English leaked into Telugu playback for ${svc}: "${playback.spokenText}"`);
    for (const seg of segments) {
      assert(!/[A-Za-z]/.test(seg.text), `English leaked into Telugu segment for ${svc}: "${seg.text}"`);
    }
  }
});

await runCase('Abbreviations and English terms are skipped without translating into Telugu script', () => {
  const input = 'RBI నిబంధనల ప్రకారం KYC మరియు PM-KISAN లేదా e-Crop (RSK) పోర్టల్ cybercrime.gov.in లో చూడండి.';
  const cleaned = cleanTeluguSpeechText(input);

  assert(!/[A-Za-z]/.test(cleaned), `Must contain zero Latin characters: "${cleaned}"`);
  assert(!cleaned.includes('ఆర్ బీ ఐ'), 'Must NOT translate RBI into Telugu');
  assert(!cleaned.includes('కేవైసీ'), 'Must NOT translate KYC into Telugu');
  assert(!cleaned.includes('పీఎం కిసాన్'), 'Must NOT translate PM-KISAN into Telugu');
  assert(!cleaned.includes('ఈ-క్రాప్'), 'Must NOT translate e-Crop into Telugu');
  assert(!cleaned.includes('రైతు సేవ కేంద్రం'), 'Must NOT translate (RSK) into Telugu');
  assert(!cleaned.includes('డాట్'), 'Must NOT pronounce domain dots in Telugu');
  assert(cleaned.includes('నిబంధనల ప్రకారం'), 'Must preserve Telugu words');
  assert(cleaned.includes('పోర్టల్ లో చూడండి.'), 'Must preserve Telugu words around skipped domain');
});

await runCase('Parenthetical English with symbols/numbers (2% of Sum Insured, Kharif Foodgrains & Oilseeds, AP Seva / Online Portal) leaves zero orphan connectors or duplicates', () => {
  const input = 'ఖరీఫ్ ఆహార & నూనెగింజల పంటలు (Kharif Foodgrains & Oilseeds): గరిష్టంగా 2% మాత్రమే వాటా (2% of Sum Insured). దరఖాస్తు: గ్రామ / వార్డు సచివాలయం (AP Seva / Online Portal).';
  const cleaned = cleanTeluguSpeechText(input);

  assert(!/[A-Za-z]/.test(cleaned), `No English allowed: "${cleaned}"`);
  assert(cleaned.includes('ఆహార మరియు నూనెగింజల'), 'Valid Telugu & stays మరియు');
  assert(cleaned.includes('గ్రామ లేదా వార్డు'), 'Valid Telugu / stays లేదా');
  assert.strictEqual(cleaned.match(/2 శాతం/g)?.length, 1, `Duplicate 2% inside "(2% of Sum Insured)" must be skipped: "${cleaned}"`);
  assert(!cleaned.endsWith('లేదా.') && !cleaned.endsWith('మరియు.'), `No dangling connector: "${cleaned}"`);
});

await runCase('Mixed sentence with attached suffixes (OVDలలో), currency, numbers, and word highlighting maps to exact untouched Telugu UI indices', () => {
  const answer = {
    status: 'found',
    title: 'బ్యాంక్ నియమాలు (Bank Rules)',
    summary: 'పైన పేర్కొన్న OVDలలో ₹6,000/- & PAN Card వివరాలను (Identity Proof) 1930 లో నివేదించండి.',
    keyPoints: ['గ్రామ / వార్డు సచివాలయం (Grama / Ward Sachivalayam), మీసేవ కేంద్రం'],
    whereToApply: 'Bank → 1930 → cybercrime.gov.in'
  };
  // summary word indices:
  // 0:పైన 1:పేర్కొన్న 2:OVDలలో 3:₹6,000/- 4:& 5:PAN 6:Card 7:వివరాలను 8:(Identity 9:Proof) 10:1930 11:లో 12:నివేదించండి.
  const rawPlan = buildSpeechPlan({ answerResult: answer, language: 'te' });
  const playback = prepareSpeechPlanForPlayback(rawPlan, 'te', cleanTextForSpeech);

  assert(!/[A-Za-z]/.test(playback.spokenText), `English leaked in playback: "${playback.spokenText}"`);
  assert(!playback.spokenText.includes('లలో'), 'Must not leave orphaned Telugu suffix from OVDలలో');
  assert(playback.spokenText.includes('6,000 రూపాయలు'), 'Must preserve numeric currency');
  assert(playback.spokenText.includes('1930'), 'Must preserve helpline number');
  assert(!playback.spokenText.includes('మరియు'), 'Must drop orphan & when right side is skipped English (PAN Card)');

  // Highlight mapping check: 'వివరాలను' stays mapped cleanly to UI wordIndex 7
  const vivaralanuToken = playback.words.find((w) => w.sectionKey === 'summary' && w.text.startsWith('వివరాలను'));
  assert(vivaralanuToken, 'Expected Telugu word "వివరాలను" in playback words');
  assert.strictEqual(vivaralanuToken.wordIndex, 7, 'Must preserve exact UI wordIndex for blue highlight');

  // Comma after skipped parenthetical in keyPoint 1 preserves separation before మీసేవ కేంద్రం
  const kpSegs = buildSpeechSegments(playback.words, 'te').filter((s) => s.kind === 'keyPoints');
  assert(kpSegs[0].text.includes('గ్రామ లేదా వార్డు సచివాలయం, మీసేవ కేంద్రం'), `Expected clean comma separation: "${kpSegs[0].text}"`);
});

await runCase('English mode continues reading complete English answers with English words, abbreviations, and numbers intact', () => {
  const enAnswer = getAnswer({ status: 'matched', category: { id: 'banking' }, service: { id: 'kyc' }, intent: { id: 'documents' } }, 'en');
  const rawPlan = buildSpeechPlan({ answerResult: enAnswer, language: 'en' });
  const playback = prepareSpeechPlanForPlayback(rawPlan, 'en', cleanTextForSpeech);
  const segs = buildSpeechSegments(playback.words, 'en');

  assert(playback.spokenText.includes('Bank KYC Guidelines'), 'English title must remain intact');
  assert(playback.spokenText.includes('OVD') || playback.spokenText.includes('RBI'), 'English abbreviations must remain intact in English mode');
  assert(segs.length >= 2 && segs[segs.length - 1].pauseAfterMs === 0);
});

await runCase('Pure English input in Telugu mode produces empty clean output instead of speaking English', () => {
  assert.strictEqual(cleanTeluguSpeechText('Savings Account & Identity Proof (OVD)'), '');
  const emptyPlan = prepareSpeechPlanForPlayback(
    vmContext.buildSimpleSpeechPlan('Savings Account (Identity Proof)', 'unknown'),
    'te',
    cleanTextForSpeech
  );
  assert.strictEqual(emptyPlan.spokenText, '');
  assert.strictEqual(emptyPlan.words.length, 0);
});

if (process.env.TEST_LIVE_PIPER === '1') {
  await runCase('Live Piper server synthesizes mixed Telugu+English cleanly (excluding English) and rejects pure English', async () => {
    const backendUrl = process.env.TEST_BASE_URL || 'http://127.0.0.1:5001';
    const mixedRes = await fetch(`${backendUrl}/api/tts/piper`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: 'ఆదాయ ధ్రువీకరణ పత్రం (Income Certificate) కావాల్సిన పత్రాలు.',
        language: 'te'
      })
    });
    assert.strictEqual(mixedRes.status, 200, `Expected 200 for mixed Telugu+English text, got ${mixedRes.status}`);
    const wav = await mixedRes.arrayBuffer();
    assert(wav.byteLength > 44, 'Expected valid non-empty WAV audio');

    const pureEnRes = await fetch(`${backendUrl}/api/tts/piper`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: 'Income Certificate Required Documents (OVD)',
        language: 'te'
      })
    });
    assert.strictEqual(pureEnRes.status, 400, `Pure English text must be rejected after Telugu sanitization, got ${pureEnRes.status}`);
  });
}

console.log('\n----------------------------------------------------------------');
console.log(`Results: ${passed} / ${total} tests passed.`);
console.log('================================================================');

if (passed !== total) {
  process.exitCode = 1;
}
