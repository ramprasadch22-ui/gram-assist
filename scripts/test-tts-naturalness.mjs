// =============================================================================
// GramAssist TTS Naturalness, Segmentation, Pauses & Sync Verification Suite
// Tests:
// 1. Bilingual segmentation for Telugu & English (headings, sections, paragraphs,
//    numbered/bulleted points, document lists, and multi-sentence answers)
// 2. Language-appropriate pause hierarchy & abbreviation guards (e.g. Dr., రూ., 1.20)
// 3. Displayed answerResult preservation (unchanged text/order/structure)
// 4. Synchronized blue word-by-word highlighting across pauses (segmented Piper
//    timings & English per-segment boundary/fallback sync)
// 5. Tap-to-speak, Replay, Pause/Resume across pause gaps, and clean Cancel
// 6. Optional live Piper server verification when TEST_LIVE_PIPER=1 is set
// =============================================================================

import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {
  cleanTextForSpeech,
  cleanTeluguSpeechText,
  buildSpeechSegments,
  calculateSegmentedWordTimings,
  speakSegmentedText,
  parseWavDuration,
  SPEECH_PAUSE_MS,
  PIPER_SAFE_CHUNK_LENGTH
} from '../src/services/ttsService.js';
import { getAnswer } from '../src/services/answerRetrievalService.js';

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
  buildSimpleSpeechPlan,
  prepareSpeechPlanForPlayback,
  calculateWordTimings,
  splitSpeechPlanIntoPiperChunks
} = vmContext;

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
console.log('GramAssist TTS Naturalness, Pauses & Highlight Sync Test Suite');
console.log('================================================================\n');

const sampleTeAnswer = {
  status: 'found',
  title: 'ఆదాయ ధ్రువీకరణ పత్రం — కావాల్సిన పత్రాలు',
  summary: 'ఈ సర్టిఫికెట్ కోసం పత్రాలు సమర్పించాలి. దరఖాస్తు చేసే ముందు అసలు పత్రాలు సిద్ధంగా ఉంచండి.',
  keyPoints: [
    'వ్యక్తిగత గుర్తింపు రుజువు — ఆధార్ కార్డ్, ఓటర్ ఐడీ, లేదా పాన్ కార్డ్; అసలు పత్రం చూపించాలి.',
    'నివాస ధ్రువీకరణ — రేషన్ కార్డ్, కరెంట్ బిల్లు, లేదా ఇంటి పన్ను రశీదు.',
    'కుటుంబ ఆదాయ వివరాలు. వార్షిక ఆదాయం రూ. 1.20 లక్షల లోపు ఉండాలి.'
  ],
  whereToApply: 'గ్రామ సచివాలయం, లేదా మీసేవ కేంద్రం',
  note: 'అధికారుల పరిశీలన తర్వాతే సర్టిఫికెట్ జారీ అవుతుంది.'
};

const sampleEnAnswer = {
  status: 'found',
  title: 'Income Certificate — Required Documents',
  summary: 'Submit verified supporting documents at the center. Carry original copies for inspection.',
  keyPoints: [
    'Identity Proof — Aadhaar card, Voter ID, or PAN card; carry the original.',
    'Address Proof — Ration card, electricity bill, or Dr. signed residential letter.',
    'Family Income Details. Total annual income must be under Rs. 1.20 lakh.'
  ],
  whereToApply: 'Gram Sachivalayam, or MeeSeva Center',
  note: 'Final certificate issuance depends on Tahsildar verification.'
};

await runCase('Telugu answer creates heading, sentence, numbered-point, label, and section segments with calibrated pauses', () => {
  const snapshot = JSON.stringify(sampleTeAnswer);
  const rawPlan = buildSpeechPlan({ answerResult: sampleTeAnswer, language: 'te' });
  const playbackPlan = prepareSpeechPlanForPlayback(rawPlan, 'te', cleanTextForSpeech);
  const segments = buildSpeechSegments(playbackPlan.words, 'te');

  assert.strictEqual(JSON.stringify(sampleTeAnswer), snapshot, 'Displayed answer object must remain untouched');
  assert(segments.length >= 9, `Expected multi-segment natural phrasing for Telugu answer, got ${segments.length}`);

  // Heading pause is longest and closes with terminal cadence
  assert.strictEqual(segments[0].kind, 'title');
  assert(segments[0].text.endsWith('.'), `Heading should close with period: "${segments[0].text}"`);
  assert.strictEqual(segments[0].pauseAfterMs, SPEECH_PAUSE_MS.te.heading);

  // Summary multi-sentence split: first sentence has sentence pause, final summary sentence has section pause
  const summarySegs = segments.filter((s) => s.kind === 'sentence' || s.kind === 'summary');
  assert(summarySegs.length >= 2, 'Two-sentence summary must split into 2 segments');
  assert.strictEqual(summarySegs[0].pauseAfterMs, SPEECH_PAUSE_MS.te.sentence);
  assert.strictEqual(summarySegs[1].pauseAfterMs, SPEECH_PAUSE_MS.te.section);

  // Numbered key points use smooth comma intro ("1, ...") instead of falling sentence ("1.")
  const kp1Seg = segments.find((s) => s.text.startsWith('1,'));
  assert(kp1Seg, 'First numbered point should start cleanly with "1, " for natural flow');

  // Semicolon inside document list produces clause break without losing content
  assert(segments.some((s) => s.pauseAfterMs === SPEECH_PAUSE_MS.te.listClause), 'Expected listClause pause at semicolon');

  // Section label ("దరఖాస్తు కేంద్రం.") sits cleanly ahead of value with section pause afterward
  const whereLabel = segments.find((s) => s.text === 'దరఖాస్తు కేంద్రం.');
  assert(whereLabel, `Expected standalone spoken label "దరఖాస్తు కేంద్రం.", got ${segments.map((s) => s.text).join(' | ')}`);
  const whereValIdx = segments.indexOf(whereLabel) + 1;
  assert.strictEqual(segments[whereValIdx].pauseAfterMs, SPEECH_PAUSE_MS.te.section);

  // Final segment must have 0 trailing silence and preserve 1.20 decimal without false break
  assert.strictEqual(segments[segments.length - 1].pauseAfterMs, 0);
  assert(segments.some((s) => s.text.includes('1.20 లక్షల')), 'Decimal 1.20 must stay intact inside same sentence');
});

await runCase('English answer respects pause hierarchy (heading > section > point > sentence) and abbreviation guards', () => {
  const rawPlan = buildSpeechPlan({ answerResult: sampleEnAnswer, language: 'en' });
  const playbackPlan = prepareSpeechPlanForPlayback(rawPlan, 'en', cleanTextForSpeech);
  const segments = buildSpeechSegments(playbackPlan.words, 'en');

  assert.strictEqual(segments[0].pauseAfterMs, SPEECH_PAUSE_MS.en.heading);
  assert(SPEECH_PAUSE_MS.en.heading > SPEECH_PAUSE_MS.en.section);
  assert(SPEECH_PAUSE_MS.en.section > SPEECH_PAUSE_MS.en.point);
  assert(SPEECH_PAUSE_MS.en.point > SPEECH_PAUSE_MS.en.sentence);

  // "Dr." must NOT split sentence prematurely
  const drSeg = segments.find((s) => s.text.includes('Dr. signed residential letter'));
  assert(drSeg, `Expected "Dr. signed residential letter" kept together, segments: ${segments.map((s) => s.text).join(' | ')}`);

  // Notice "1.20" stayed intact cleanly inside keyPoint 3
  assert(segments.some((s) => s.text.includes('1.20 lakh')), 'Decimal 1.20 must not cause false sentence split');

  // Every word's segCharStart/segCharEnd slices back the expected spoken token in its segment
  for (const seg of segments) {
    assert(seg.words.length > 0);
    for (let i = 0; i < seg.words.length; i++) {
      const w = seg.words[i];
      const sliced = seg.text.slice(w.segCharStart, w.segCharEnd);
      assert(sliced.length > 0, `Invalid segCharStart/End slice in "${seg.text}" for "${w.text}"`);
    }
  }
  assert.strictEqual(segments[segments.length - 1].pauseAfterMs, 0);
});

await runCase('Standalone multi-paragraph and bulleted simple speech plans preserve paragraph/list breaks', () => {
  const multiLineTe = 'ఇవి ముఖ్యమైన దశలు:\n1. ఆధార్ కార్డ్\n2. పాన్ కార్డ్\n\nదరఖాస్తు పూర్తి చేయండి.';
  const rawSimple = buildSimpleSpeechPlan(multiLineTe, 'clarification');
  const prepared = prepareSpeechPlanForPlayback(rawSimple, 'te', cleanTextForSpeech);
  const segments = buildSpeechSegments(prepared.words, 'te');

  assert(segments.length >= 4, `Expected 4 natural segments for multi-line list, got ${segments.length}`);
  assert(segments.some((s) => s.text.startsWith('1, ఆధార్')), `Expected "1, ఆధార్...", got "${segments.map((s) => s.text).join(' | ')}"`);
  assert(segments.some((s) => s.text.startsWith('2, పాన్') && s.pauseAfterMs === SPEECH_PAUSE_MS.te.paragraph), 'Expected paragraph pause before final paragraph');
  assert.strictEqual(segments[segments.length - 1].pauseAfterMs, 0);
});

await runCase('Tap-to-speak from mid-answer & Replay start cleanly from tapped word without repeating or clipping', () => {
  const tappedPlan = buildSpeechPlan({
    answerResult: sampleTeAnswer,
    sectionKey: 'keyPoints',
    sectionIndex: 1,
    startWordIndex: 3, // 'రేషన్' (after 'నివాస ధ్రువీకరణ —')
    language: 'te'
  });
  const preparedTap = prepareSpeechPlanForPlayback(tappedPlan, 'te', cleanTextForSpeech);
  const tapSegs = buildSpeechSegments(preparedTap.words, 'te');

  assert(!tapSegs.some((s) => s.text.includes('ఆధార్ కార్డ్')), 'Must not repeat keyPoint 1 when tapping middle of keyPoint 2');
  assert(tapSegs[0].words[0].sectionKey === 'keyPoints' && tapSegs[0].words[0].sectionIndex === 1 && tapSegs[0].words[0].wordIndex === 3);

  // Full replay from start preserves every visible section
  const replayPlan = prepareSpeechPlanForPlayback(buildSpeechPlan({ answerResult: sampleTeAnswer, language: 'te' }), 'te', cleanTextForSpeech);
  const replaySegs = buildSpeechSegments(replayPlan.words, 'te');
  const reassembledMeta = replaySegs.flatMap((s) => s.words).map((w) => `${w.sectionKey}:${w.sectionIndex}:${w.wordIndex}`);
  const expectedMeta = Array.from(replayPlan.words, (w) => `${w.sectionKey}:${w.sectionIndex}:${w.wordIndex}`);
  assert.deepStrictEqual(reassembledMeta, expectedMeta, 'Replay segmentation must cover every word in exact order without drops or repeats');
});

await runCase('calculateSegmentedWordTimings aligns highlights strictly outside silence gaps', () => {
  const plan = prepareSpeechPlanForPlayback(buildSpeechPlan({ answerResult: sampleTeAnswer, language: 'te' }), 'te', cleanTextForSpeech);
  const chunks = splitSpeechPlanIntoPiperChunks(plan.words, PIPER_SAFE_CHUNK_LENGTH, cleanTeluguSpeechText);
  const segs = buildSpeechSegments(chunks[0].words, 'te');

  // Synthesize realistic [speechMs, pauseMs] timings matching segs.length
  const mockTimings = segs.map((s) => [Math.max(s.words.length * 420, 600), s.pauseAfterMs]);
  const totalSec = mockTimings.reduce((acc, [sp, pa]) => acc + (sp + pa) / 1000, 0);

  const timedWords = calculateSegmentedWordTimings(segs, mockTimings, totalSec, calculateWordTimings);
  assert.strictEqual(timedWords.length, segs.flatMap((s) => s.words).length);

  // Verify segment 0 ends cleanly BEFORE segment 1 starts (leaving the full heading silence gap untouched)
  const seg0LastWord = timedWords[segs[0].words.length - 1];
  const seg1FirstWord = timedWords[segs[0].words.length];
  const actualGapMs = Math.round((seg1FirstWord.startTime - seg0LastWord.endTime) * 1000);
  assert(Math.abs(actualGapMs - SPEECH_PAUSE_MS.te.heading) <= 2, `Expected ~${SPEECH_PAUSE_MS.te.heading}ms silence gap after heading, got ${actualGapMs}ms`);
});

await runCase('English speakSegmentedText plays sequentially, supports Pause/Resume in gaps, and cancels cleanly', async () => {
  const spokenUtterances = [];
  let cancelCalls = 0;
  let resumeCalls = 0;

  // Mock browser speechSynthesis cleanly on globalThis.window
  const prevWindow = globalThis.window;
  const prevUtterance = globalThis.SpeechSynthesisUtterance;

  class MockUtterance {
    constructor(text) {
      this.text = text;
      this.lang = '';
      this.rate = 1;
      this.pitch = 1;
      this.voice = null;
      this.onstart = null;
      this.onboundary = null;
      this.onend = null;
      this.onerror = null;
    }
  }

  globalThis.SpeechSynthesisUtterance = MockUtterance;
  globalThis.window = {
    SpeechSynthesisUtterance: MockUtterance,
    speechSynthesis: {
      getVoices: () => [{ lang: 'en-IN', name: 'Mock EN', default: true }],
      speak: (u) => {
        spokenUtterances.push(u);
      },
      cancel: () => {
        cancelCalls++;
      },
      pause: () => {},
      resume: () => {
        resumeCalls++;
      }
    }
  };

  try {
    const plan = prepareSpeechPlanForPlayback(buildSpeechPlan({ answerResult: sampleEnAnswer, language: 'en' }), 'en', cleanTextForSpeech);
    const segments = buildSpeechSegments(plan.words, 'en').slice(0, 3);
    segments[segments.length - 1].pauseAfterMs = 0;
    segments[0].pauseAfterMs = 30; // Short test timer
    segments[1].pauseAfterMs = 40;

    let started = [];
    let ended = false;
    const ctrl = speakSegmentedText({
      segments,
      language: 'en',
      onSegmentStart: (seg, idx) => started.push(idx),
      onEnd: () => {
        ended = true;
      },
      onError: (e) => {
        throw new Error(`Unexpected speak error: ${e.message}`);
      }
    });

    assert.strictEqual(spokenUtterances.length, 1, 'First utterance starts immediately');
    spokenUtterances[0].onstart?.();
    spokenUtterances[0].onend?.();
    assert.strictEqual(spokenUtterances.length, 1, 'Must wait during inter-segment pause before launching next utterance');

    await new Promise((r) => setTimeout(r, 60));
    assert.strictEqual(spokenUtterances.length, 2, 'Second utterance starts after inter-segment pause');

    // Pause while inside gap between segment 1 and segment 2
    spokenUtterances[1].onstart?.();
    spokenUtterances[1].onend?.();
    ctrl.pause();
    await new Promise((r) => setTimeout(r, 70));
    assert.strictEqual(spokenUtterances.length, 2, 'Must stay paused during silence gap until resumed');

    ctrl.resume();
    assert.strictEqual(spokenUtterances.length, 3, 'Resuming inside silence gap immediately speaks next segment');
    spokenUtterances[2].onstart?.();
    spokenUtterances[2].onend?.();
    assert.strictEqual(ended, true, 'onEnd fires after final segment completes');
    assert.deepStrictEqual(started, [0, 1, 2]);
    assert.strictEqual(cancelCalls, 1); // Initial cancel before starting playback

    // Verify cancel stops playback and ignores delayed 'canceled' error from Chromium
    let cancelEnded = false;
    const ctrl2 = speakSegmentedText({
      segments,
      language: 'en',
      onEnd: () => {
        cancelEnded = true;
      }
    });
    const activeU = spokenUtterances[3];
    ctrl2.cancel();
    activeU.onerror?.({ error: 'canceled' });
    assert.strictEqual(cancelEnded, false, 'Cancelled controller must ignore stale Chrome canceled events');
    assert.strictEqual(resumeCalls, 0);
  } finally {
    globalThis.window = prevWindow;
    globalThis.SpeechSynthesisUtterance = prevUtterance;
  }
});

if (process.env.TEST_LIVE_PIPER === '1') {
  await runCase('Live Piper server synthesizes segmented Telugu WAV with PCM silence gaps and X-Piper-Segment-Timings', async () => {
    const plan = prepareSpeechPlanForPlayback(buildSpeechPlan({ answerResult: sampleTeAnswer, language: 'te' }), 'te', cleanTextForSpeech);
    const segments = buildSpeechSegments(plan.words, 'te');
    const backendUrl = process.env.TEST_BASE_URL || 'http://127.0.0.1:5001';

    const res = await fetch(`${backendUrl}/api/tts/piper`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: segments.map((s) => s.text).join(' '),
        segments: segments.map((s) => ({ text: s.text, pauseAfterMs: s.pauseAfterMs })),
        language: 'te'
      })
    });

    assert.strictEqual(res.status, 200, `Expected 200 from live Piper endpoint, got ${res.status}`);
    const timingsHeader = res.headers.get('x-piper-segment-timings');
    assert(timingsHeader, 'Missing X-Piper-Segment-Timings header from live server');
    const timings = JSON.parse(timingsHeader);
    assert.strictEqual(timings.length, segments.length, 'Timings count must match segments count');

    const wavBuffer = await res.arrayBuffer();
    const totalWavSec = parseWavDuration(wavBuffer, wavBuffer.byteLength);
    assert(totalWavSec > 3, `Expected realistic WAV duration > 3s, got ${totalWavSec}`);

    const sumTimingsSec = timings.reduce((acc, [sp, pa]) => acc + (sp + pa) / 1000, 0);
    assert(Math.abs(totalWavSec - sumTimingsSec) < 0.02, `WAV duration (${totalWavSec}s) must match sum of X-Piper-Segment-Timings (${sumTimingsSec}s)`);

    // Verify heading pause frames match configured heading pause
    assert(Math.abs(timings[0][1] - SPEECH_PAUSE_MS.te.heading) < 2, `Expected heading pause ~${SPEECH_PAUSE_MS.te.heading}ms, got ${timings[0][1]}ms`);
    assert.strictEqual(timings[timings.length - 1][1], 0, 'Final segment must have 0 pause');
  });
}

console.log('\n----------------------------------------------------------------');
console.log(`Results: ${passed} / ${total} tests passed.`);
console.log('================================================================');

if (passed !== total) {
  process.exitCode = 1;
}
