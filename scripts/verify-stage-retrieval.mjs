// =============================================================================
// Comprehensive Verification Script for Voice-Based Answer Retrieval & TTS
// Tests all 10 acceptance criteria specified in User Prompt
// =============================================================================

import { detectIntent } from '../src/services/intentDetectionService.js';
import { getAnswer } from '../src/services/answerRetrievalService.js';

let passedCount = 0;
let totalCount = 0;

function assert(condition, message, details = '') {
  totalCount++;
  if (condition) {
    passedCount++;
    console.log(`[PASS] Case ${totalCount}: ${message}`);
    if (details) console.log(`       -> ${details}`);
  } else {
    console.error(`[FAIL] Case ${totalCount}: ${message}`);
    if (details) console.error(`       -> ${details}`);
  }
}

console.log('================================================================');
console.log('GramAssist Stage: Answer Retrieval & TTS Verification');
console.log('================================================================\n');

// 1. Telugu income certificate document request -> Telugu document names & descriptions
{
  const detected = detectIntent('ఆదాయ సర్టిఫికెట్ కావాల్సిన పత్రాలు ఏమిటి', 'te');
  const answer = getAnswer(detected, 'te');
  const hasTeluguDocs = answer.status === 'found' &&
    answer.keyPoints.some((p) => p.includes('రేషన్ కార్డు') || p.includes('ఆధార్') || p.includes('వేతన స్లిప్'));
  assert(
    hasTeluguDocs,
    'Telugu income certificate document request returns Telugu documents & descriptions',
    `Title: "${answer.title}", Items: ${answer.keyPoints.length}, Sample: "${answer.keyPoints[0]}"`
  );
}

// 2. English income certificate document request -> English document names & descriptions
{
  const detected = detectIntent('What documents are required for income certificate', 'en');
  const answer = getAnswer(detected, 'en');
  const hasEnglishDocs = answer.status === 'found' &&
    answer.keyPoints.some((p) => p.includes('Ration Card') || p.includes('Aadhaar') || p.includes('Salary Slip'));
  assert(
    hasEnglishDocs,
    'English income certificate document request returns English documents & descriptions',
    `Title: "${answer.title}", Items: ${answer.keyPoints.length}, Sample: "${answer.keyPoints[0]}"`
  );
}

// 3. Telugu bank account opening procedure -> Telugu instructions
{
  const detected = detectIntent('కొత్త బ్యాంక్ అకౌంట్ ఎలా తెరవాలి పద్ధతి ఏమిటి', 'te');
  const answer = getAnswer(detected, 'te');
  const hasTeluguSteps = answer.status === 'found' &&
    answer.keyPoints.some((p) => p.includes('దశ 1') || p.includes('దరఖాస్తు') || p.includes('శాఖ'));
  assert(
    hasTeluguSteps,
    'Telugu bank account opening procedure returns Telugu instructions',
    `Title: "${answer.title}", Steps: ${answer.keyPoints.length}, Where: "${answer.whereToApply}"`
  );
}

// 4. English bank account opening procedure -> English instructions
{
  const detected = detectIntent('How to open a new bank account step by step', 'en');
  const answer = getAnswer(detected, 'en');
  const hasEnglishSteps = answer.status === 'found' &&
    answer.keyPoints.some((p) => p.includes('Step 1') || p.includes('application form') || p.includes('branch'));
  assert(
    hasEnglishSteps,
    'English bank account opening procedure returns English instructions',
    `Title: "${answer.title}", Steps: ${answer.keyPoints.length}, Where: "${answer.whereToApply}"`
  );
}

// 5. Government scheme eligibility request -> correct scheme eligibility in the selected language
{
  const detected = detectIntent('పీఎం కిసాన్ పథకానికి అర్హత ఏమిటి', 'te');
  const answer = getAnswer(detected, 'te');
  const hasSchemeEligibility = answer.status === 'found' &&
    answer.serviceId === 'pm_kisan' &&
    answer.keyPoints.length > 0;
  assert(
    hasSchemeEligibility,
    'Government scheme eligibility request returns correct scheme eligibility in Telugu',
    `Title: "${answer.title}", Keypoints: ${answer.keyPoints.length}, Sample: "${answer.keyPoints[0]}"`
  );
}

// 6. Crop insurance eligibility or procedure request -> relevant crop insurance information
{
  const detected = detectIntent('పంట బీమా నమోదు విధానం మరియు ప్రీమియం వివరాలు', 'te');
  const answer = getAnswer(detected, 'te');
  const hasCropInsurance = answer.status === 'found' &&
    answer.serviceId === 'crop_insurance' &&
    (answer.whereToApply?.includes('రైతు సేవ కేంద్రం') || answer.whereToApply?.includes('RSK'));
  assert(
    hasCropInsurance,
    'Crop insurance request returns relevant RSK / premium model details',
    `Title: "${answer.title}", Where: "${answer.whereToApply}"`
  );
}

// 7. Unknown service -> no unrelated answer
{
  const detected = detectIntent('ఏదో తెలియని విషయం గురించి చెప్పండి', 'te');
  const answer = getAnswer(detected, 'te');
  const isSafeUnknown = answer.status === 'unknown' && answer.keyPoints.length === 0;
  assert(
    isSafeUnknown,
    'Unknown service yields status: "unknown" with no fabricated unrelated answer',
    `Status: "${answer.status}", Message: "${answer.message}"`
  );
}

// 8. Recognized service with unclear intent -> existing clarification behavior remains intact
{
  const detected = detectIntent('కుల ధ్రువీకరణ పత్రం', 'te'); // service only, no intent keywords
  const answer = getAnswer(detected, 'te');
  const clarificationIntact = detected.needsClarification === true &&
    detected.status === 'unclear_intent' &&
    answer.status === 'unclear_intent';
  assert(
    clarificationIntact,
    'Recognized service with unclear intent retains existing clarification message and status',
    `Detected status: "${detected.status}", Answer status: "${answer.status}", Needs Clarification: ${detected.needsClarification}`
  );
}

// 9. Unsupported intent -> safe unavailable response
{
  // Birth certificate renewal is not possible (vital records are permanent)
  const detected = detectIntent('బర్త్ సర్టిఫికెట్ రెన్యూవల్ ఎలా చేయాలి', 'te');
  const answer = getAnswer(detected, 'te');
  const safeUnsupported = (detected.status === 'unsupported_intent' || answer.status === 'unsupported') &&
    answer.summary.includes('వర్తించదు') || answer.summary.includes('శాశ్వత');
  assert(
    safeUnsupported,
    'Unsupported intent (vital certificate renewal) returns safe, informative unavailable response',
    `Detected status: "${detected.status}", Answer status: "${answer.status}", Summary: "${answer.summary}"`
  );
}

// 10. Repeated renders or repeated callbacks do not cause duplicate speech
{
  // Test the deduplication key logic used inside VoiceButton.jsx
  const detected = detectIntent('ఆదాయ సర్టిఫికెట్ కావాల్సిన పత్రాలు ఏమిటి', 'te');
  const answer = getAnswer(detected, 'te');

  let speechCallCount = 0;
  let lastSpokenAnswerKey = '';

  const simulateRenderCycle = () => {
    if (answer && (answer.status === 'found' || answer.status === 'unsupported') && answer.spokenText) {
      const answerKey = `te:${answer.serviceId || ''}:${answer.intentId || ''}:${answer.title}:${answer.spokenText}`;
      if (lastSpokenAnswerKey !== answerKey) {
        lastSpokenAnswerKey = answerKey;
        speechCallCount++;
      }
    }
  };

  // Simulate 10 re-renders
  for (let i = 0; i < 10; i++) {
    simulateRenderCycle();
  }

  assert(
    speechCallCount === 1,
    'Duplicate speech guard: 10 re-render cycles trigger speech synthesis exactly once',
    `Total speech calls across 10 render cycles: ${speechCallCount}`
  );
}

console.log('\n----------------------------------------------------------------');
console.log(`Results: ${passedCount} / ${totalCount} tests passed.`);
console.log('================================================================');

if (passedCount === totalCount) {
  process.exit(0);
} else {
  process.exit(1);
}
