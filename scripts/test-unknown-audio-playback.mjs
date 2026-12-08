// =============================================================================
// Comprehensive Acceptance Suite for Unknown/Fallback Telugu Audio Playback
// Verifies:
// 1. Exact service-not-found fallback automatic audio playback and UI controls
// 2. Out-of-scope recognized service guidance playback
// 3. Error fallback playback
// 4. Successful service response preservation
// 5. Clarification question preservation
// 6. English language fallback preservation
// 7. Duplicate speech guard and manual replay/stop controls
// 8. Piper TTS synthesis of all fallback responses
// =============================================================================

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { simulateAiQueryUnderstanding } from '../server/aiService.js';
import { mapAiResultToDetectedResult } from '../src/services/aiQueryService.js';
import { getAnswer } from '../src/services/answerRetrievalService.js';
import { synthesizeTeluguAudio, checkPiperHealth } from '../server/piperClient.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

let total = 0;
let passed = 0;

function assert(condition, testName, details = '') {
  total++;
  if (condition) {
    passed++;
    console.log(`[PASS] Case ${total}: ${testName}`);
    if (details) console.log(`       -> ${details}`);
  } else {
    console.error(`[FAIL] Case ${total}: ${testName}`);
    if (details) console.error(`       -> ${details}`);
  }
}

console.log('================================================================');
console.log('GramAssist Unknown-Status Audio Playback Acceptance Suite');
console.log('================================================================\n');

async function runTests() {
  const voiceButtonCode = fs.readFileSync(path.join(rootDir, 'src/components/VoiceButton.jsx'), 'utf8');
  const cssCode = fs.readFileSync(path.join(rootDir, 'src/styles/VoiceButton.css'), 'utf8');

  // ---------------------------------------------------------------------------
  // Section 1: Source Code Structure & Contract Checks
  // ---------------------------------------------------------------------------
  console.log('--- Section 1: Source Code & Contract Checks ---');

  // Check 1: runAiWorkflow has handler for detected.status === 'unknown'
  const hasUnknownHandler = voiceButtonCode.includes("else if (detected.status === 'unknown')") &&
    voiceButtonCode.includes("handlePlayAudio(fallbackText)");
  assert(
    hasUnknownHandler,
    'VoiceButton.jsx includes dedicated handlePlayAudio dispatch for detected.status === "unknown"'
  );

  // Check 2: runAiWorkflow catch block dispatches handlePlayAudio for error fallback
  const hasErrorSpeechHandler = voiceButtonCode.includes("handlePlayAudio(errFallbackText)");
  assert(
    hasErrorSpeechHandler,
    'VoiceButton.jsx includes handlePlayAudio dispatch for catch block error fallback'
  );

  // Check 3: voice-detection-card renders renderAudioControls for unknown status
  const rendersControlsInDetectionCard = voiceButtonCode.includes("detectedResult.status === 'unknown'") &&
    voiceButtonCode.includes("voice-answer-audio-controls") &&
    voiceButtonCode.includes("renderAudioControls(");
  assert(
    rendersControlsInDetectionCard,
    'voice-detection-card renders renderAudioControls when detectedResult.status === "unknown"'
  );

  // Check 4: Answer key guard prevents duplicate speech for unknown responses
  const hasAnswerKeyGuard = voiceButtonCode.includes("const answerKey = `${language}:unknown:${fallbackText}`") &&
    voiceButtonCode.includes("lastSpokenAnswerKeyRef.current !== answerKey");
  assert(
    hasAnswerKeyGuard,
    'VoiceButton.jsx guards against duplicate playback using lastSpokenAnswerKeyRef for unknown responses'
  );

  // Check 5: CSS declares voice-detection-title-group with space-between layout
  const hasCssTitleGroup = cssCode.includes(".voice-detection-title-group") &&
    cssCode.includes("justify-content: space-between");
  assert(
    hasCssTitleGroup,
    'VoiceButton.css styles voice-detection-header with justify-content: space-between and voice-detection-title-group'
  );

  // ---------------------------------------------------------------------------
  // Section 2: End-to-End Fallback Response & Playback Simulation
  // ---------------------------------------------------------------------------
  console.log('\n--- Section 2: End-to-End Fallback Response Simulation ---');

  // Check 6: Exact service-not-found query produces exact message and spokenText
  {
    const transcript = 'వాతావరణం ఎలా ఉంది';
    const aiRes = simulateAiQueryUnderstanding(transcript, 'te');
    const detected = mapAiResultToDetectedResult(aiRes, 'te');

    const expectedMsg = 'మీరు అడిగిన సేవ లేదా పథకం మా అధికారిక వ్యవస్థలో అందుబాటులో లేదు. దయచేసి నిర్దిష్ట సేవ పేరుతో మళ్ళీ ప్రయత్నించండి.';
    const actualMsg = detected.message?.te || detected.message;

    assert(
      detected.status === 'unknown' && actualMsg === expectedMsg,
      'Exact service-not-found query produces verified fallback message',
      `Message: "${actualMsg}"`
    );
  }

  // Check 7: Out-of-scope service (e.g. vehicle insurance) produces specific guidance
  {
    const transcript = 'నాకు వాహన బీమా కావాలి';
    const aiRes = simulateAiQueryUnderstanding(transcript, 'te');
    const detected = mapAiResultToDetectedResult(aiRes, 'te');

    const actualMsg = detected.message?.te || detected.message;
    assert(
      detected.status === 'unknown' &&
      actualMsg.includes('వాహన బీమా') &&
      actualMsg.includes('గ్రామ సచివాలయం పరిధిలోకి రాదు'),
      'Out-of-scope query (vehicle insurance) produces specific secretariat guidance',
      `Message: "${actualMsg}"`
    );
  }

  // Check 8: Generic error fallback produces polite message
  {
    const detected = mapAiResultToDetectedResult(null, 'te');
    const actualMsg = detected.message?.te || detected.message;
    assert(
      detected.status === 'unknown' && actualMsg.includes('మీ అభ్యర్థనను గుర్తించలేకపోయాము'),
      'Error fallback produces polite unknown status message',
      `Message: "${actualMsg}"`
    );
  }

  // Check 9: Successful service query remains intact and retrieves answer
  {
    const transcript = 'పంట బీమా కావాల్సిన పత్రాలు ఏమిటి';
    const aiRes = simulateAiQueryUnderstanding(transcript, 'te');
    const detected = mapAiResultToDetectedResult(aiRes, 'te');
    const answer = getAnswer(detected, 'te');

    assert(
      detected.status === 'matched' &&
      detected.service.id === 'crop_insurance' &&
      answer.status === 'found' &&
      answer.spokenText.length > 0,
      'Successful Telugu service response remains unaffected and retrieves answer',
      `Service: "${detected.service.name_te}", SpokenText: "${answer.spokenText.slice(0, 45)}..."`
    );
  }

  // Check 10: Clarification query remains intact
  {
    const transcript = 'నాకు సర్టిఫికెట్ కావాలి';
    const aiRes = simulateAiQueryUnderstanding(transcript, 'te');
    const detected = mapAiResultToDetectedResult(aiRes, 'te');

    assert(
      detected.status === 'unclear_intent' &&
      detected.needsClarification === true &&
      detected.clarificationQuestion.includes('సర్టిఫికెట్లలో ఒకదాన్ని చెప్పండి'),
      'Clarification query remains unaffected and provides clarification question',
      `Question: "${detected.clarificationQuestion}"`
    );
  }

  // Check 11: English language unrecognized query produces English fallback message
  {
    const transcript = 'what is the stock market price';
    const aiRes = simulateAiQueryUnderstanding(transcript, 'en');
    const detected = mapAiResultToDetectedResult(aiRes, 'en');
    const actualMsg = detected.message?.en || detected.message;

    assert(
      detected.status === 'unknown' &&
      actualMsg.includes('The requested service or scheme is not recognized in our database'),
      'English unrecognized query correctly produces English fallback text',
      `Message: "${actualMsg}"`
    );
  }

  // ---------------------------------------------------------------------------
  // Section 3: Piper Neural Audio Synthesis Verification
  // ---------------------------------------------------------------------------
  console.log('\n--- Section 3: Piper Neural Audio Synthesis Verification ---');

  const health = await checkPiperHealth();
  assert(
    health.available && health.ready,
    'Piper TTS service is running and ready on 127.0.0.1:5002',
    `Model: "${health.model}", Language: "${health.language}"`
  );

  // Check 13: Synthesizing service-not-found fallback text produces valid WAV audio
  {
    const fallbackText = 'మీరు అడిగిన సేవ లేదా పథకం మా అధికారిక వ్యవస్థలో అందుబాటులో లేదు. దయచేసి నిర్దిష్ట సేవ పేరుతో మళ్ళీ ప్రయత్నించండి.';
    const res = await synthesizeTeluguAudio(fallbackText);

    assert(
      res.buffer &&
      res.buffer.length > 10000 &&
      res.buffer.slice(0, 4).toString() === 'RIFF' &&
      res.contentType === 'audio/wav',
      'Piper successfully synthesizes service-not-found fallback text to valid WAV audio',
      `Bytes: ${res.buffer.length}, Header: "${res.buffer.slice(0, 4).toString()}", Type: "${res.contentType}"`
    );
  }

  // Check 14: Synthesizing out-of-scope guidance text produces valid WAV audio
  {
    const guidanceText = 'వాహన బీమా (వెహికల్ ఇన్సూరెన్స్) గ్రామ సచివాలయం పరిధిలోకి రాదు. దీని కొరకు గుర్తింపు పొందిన బీమా కంపెనీలు లేదా ఆర్టీవో ప్రతినిధులను సంప్రదించాలి.';
    const res = await synthesizeTeluguAudio(guidanceText);

    assert(
      res.buffer &&
      res.buffer.length > 10000 &&
      res.buffer.slice(0, 4).toString() === 'RIFF',
      'Piper successfully synthesizes out-of-scope vehicle insurance guidance to WAV audio',
      `Bytes: ${res.buffer.length}, Header: "${res.buffer.slice(0, 4).toString()}"`
    );
  }

  // Check 15: Synthesizing error fallback text produces valid WAV audio
  {
    const errText = 'మీ అభ్యర్థనను గుర్తించలేకపోయాము. దయచేసి నిర్దిష్ట సేవ, పథకం లేదా సర్టిఫికెట్ పేరుతో మళ్ళీ మాట్లాడండి.';
    const res = await synthesizeTeluguAudio(errText);

    assert(
      res.buffer &&
      res.buffer.length > 10000 &&
      res.buffer.slice(0, 4).toString() === 'RIFF',
      'Piper successfully synthesizes error fallback text to WAV audio',
      `Bytes: ${res.buffer.length}, Header: "${res.buffer.slice(0, 4).toString()}"`
    );
  }

  console.log('\n----------------------------------------------------------------');
  console.log(`Results: ${passed} / ${total} tests passed.`);
  console.log('================================================================');

  if (passed !== total) {
    process.exit(1);
  }
}

runTests().catch((err) => {
  console.error('Test execution failed:', err);
  process.exit(1);
});
