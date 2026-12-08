// =============================================================================
// Comprehensive Acceptance Suite for Intent Recognition & Category Taxonomy
// Tests the full pipeline:
// - Exact user issue: "నేను ఒక బీమా గురించి తెలుసుకుందాం అనుకుంటున్నాను"
// - Follow-up clarification turn resolution
// - Broad category clarifications across all 4 categories (Insurance, Certificates, Banking, Schemes)
// - Real-world problem descriptions without scheme names
// - Phonetic & STT variations (భీమా, సర్టిఫికేట్, ఎటిఎం, zero-width chars)
// - Out-of-scope recognized category guidance (vehicle insurance, driving license)
// - Negative boundary tests (సినిమా vs బీమా)
// =============================================================================

import {
  detectIntent,
  normalizeText,
  containsPhrase,
  CATEGORY_TAXONOMY,
  SERVICES_CATALOG
} from '../src/services/intentDetectionService.js';
import { simulateAiQueryUnderstanding } from '../server/aiService.js';
import { mapAiResultToDetectedResult } from '../src/services/aiQueryService.js';
import { getAnswer } from '../src/services/answerRetrievalService.js';

let total = 0;
let passed = 0;

function assert(condition, name, details = '') {
  total++;
  if (condition) {
    passed++;
    console.log(`[PASS] Case ${total}: ${name}`);
    if (details) console.log(`       -> ${details}`);
  } else {
    console.error(`[FAIL] Case ${total}: ${name}`);
    if (details) console.error(`       -> ${details}`);
  }
}

console.log('================================================================');
console.log('GramAssist Keyword Detection & Intent Recognition Acceptance Suite');
console.log('================================================================\n');

async function runTests() {
  // ---------------------------------------------------------------------------
  // 1. Reported User Regression Case
  // "నేను ఒక బీమా గురించి తెలుసుకుందాం అనుకుంటున్నాను"
  // Must NOT output "సేవ గుర్తించబడలేదు". Must trigger insurance clarification!
  // ---------------------------------------------------------------------------
  {
    const transcript = 'నేను ఒక బీమా గురించి తెలుసుకుందాం అనుకుంటున్నాను';
    const localRes = detectIntent(transcript, 'te');
    const aiRes = simulateAiQueryUnderstanding(transcript, 'te');
    const detected = mapAiResultToDetectedResult(aiRes, 'te');

    assert(
      localRes.status === 'category_clarification' &&
      localRes.needsClarification === true &&
      localRes.category?.id === 'insurance' &&
      localRes.clarificationQuestion.includes('పంట బీమా') &&
      aiRes.needs_clarification === true &&
      aiRes.category === 'insurance' &&
      detected.status === 'unclear_intent' &&
      detected.needsClarification === true,
      'Reported Case: "నేను ఒక బీమా గురించి తెలుసుకుందాం అనుకుంటున్నాను" triggers Insurance Clarification',
      `Question: "${aiRes.clarification_question}"`
    );
  }

  // ---------------------------------------------------------------------------
  // 2. Follow-Up Clarification Turn
  // User answers "పంట బీమా" (or "పంట") with context from Case 1
  // ---------------------------------------------------------------------------
  {
    const context = {
      previousQuery: 'నేను ఒక బీమా గురించి తెలుసుకుందాం అనుకుంటున్నాను',
      clarificationQuestion: 'మీకు ఏ రకమైన బీమా వివరాలు కావాలి?',
      category: 'insurance'
    };

    const followUpRes = detectIntent('పంట బీమా', 'te', context);
    const followUpAi = simulateAiQueryUnderstanding('పంట బీమా', 'te', context);
    const detected = mapAiResultToDetectedResult(followUpAi, 'te');
    const answer = getAnswer(detected, 'te');

    assert(
      followUpRes.status === 'matched' &&
      followUpRes.service.id === 'crop_insurance' &&
      followUpAi.service_id === 'crop_insurance' &&
      followUpAi.needs_clarification === false &&
      answer.status === 'found' &&
      answer.spokenText.length > 0,
      'Follow-Up Turn: "పంట బీమా" resolves to crop_insurance with verified DB answer',
      `Answer Title: "${answer.title}", Spoken text sample: "${answer.spokenText.slice(0, 45)}..."`
    );
  }

  // ---------------------------------------------------------------------------
  // 3. Broad Category Clarification Across All 4 Categories
  // ---------------------------------------------------------------------------
  // 3A. Certificates: "నాకు ఒక సర్టిఫికెట్ కావాలి"
  {
    const res = detectIntent('నాకు ఒక సర్టిఫికెట్ కావాలి', 'te');
    assert(
      res.status === 'category_clarification' &&
      res.needsClarification === true &&
      res.category?.id === 'certificates' &&
      res.clarificationQuestion.includes('ఆదాయ, కుల, నివాస'),
      'Broad Category: "నాకు ఒక సర్టిఫికెట్ కావాలి" triggers Certificates Clarification',
      `Question: "${res.clarificationQuestion}"`
    );
  }

  // 3B. Banking: "బ్యాంకింగ్ వివరాలు చెప్పండి"
  {
    const res = detectIntent('బ్యాంకింగ్ వివరాలు చెప్పండి', 'te');
    assert(
      res.status === 'category_clarification' &&
      res.needsClarification === true &&
      res.category?.id === 'banking' &&
      res.clarificationQuestion.includes('ఖాతా తెరవడం'),
      'Broad Category: "బ్యాంకింగ్ వివరాలు చెప్పండి" triggers Banking Clarification',
      `Question: "${res.clarificationQuestion}"`
    );
  }

  // 3C. Schemes: "ప్రభుత్వ పథకాలు ఏమున్నాయి?"
  {
    const res = detectIntent('ప్రభుత్వ పథకాలు ఏమున్నాయి?', 'te');
    assert(
      res.status === 'category_clarification' &&
      res.needsClarification === true &&
      res.category?.id === 'schemes' &&
      res.clarificationQuestion.includes('పీఎం కిసాన్'),
      'Broad Category: "ప్రభుత్వ పథకాలు ఏమున్నాయి?" triggers Schemes Clarification',
      `Question: "${res.clarificationQuestion}"`
    );
  }

  // 3D. English Insurance Query: "I want to know about insurance policy"
  {
    const res = detectIntent('I want to know about insurance policy', 'en');
    assert(
      res.status === 'category_clarification' &&
      res.needsClarification === true &&
      res.category?.id === 'insurance' &&
      res.clarificationQuestion.includes('Crop Insurance'),
      'Broad Category (English): "I want to know about insurance policy" triggers English Clarification',
      `Question: "${res.clarificationQuestion}"`
    );
  }

  // ---------------------------------------------------------------------------
  // 4. Natural Problem Descriptions (Without Official Scheme Names)
  // ---------------------------------------------------------------------------
  // 4A. "పంట ఎండిపోయింది నష్టం వచ్చింది" -> crop_insurance
  {
    const res = detectIntent('పంట ఎండిపోయింది నష్టం వచ్చింది', 'te');
    const aiSim = simulateAiQueryUnderstanding('పంట ఎండిపోయింది నష్టం వచ్చింది', 'te');
    assert(
      res.service?.id === 'crop_insurance' &&
      aiSim.service_id === 'crop_insurance' &&
      aiSim.needs_clarification === false,
      'Problem Expression: "పంట ఎండిపోయింది నష్టం వచ్చింది" matches crop_insurance',
      `Service: "${res.service?.name_te}", Field: "${aiSim.requested_field}"`
    );
  }

  // 4B. "వ్యక్తి చనిపోయినప్పుడు బీమా పరిహారం" -> life_insurance
  {
    const res = detectIntent('వ్యక్తి చనిపోయినప్పుడు బీమా పరిహారం', 'te');
    const aiSim = simulateAiQueryUnderstanding('వ్యక్తి చనిపోయినప్పుడు బీమా పరిహారం', 'te');
    assert(
      res.service?.id === 'life_insurance' &&
      aiSim.service_id === 'life_insurance' &&
      aiSim.needs_clarification === false,
      'Problem Expression: "వ్యక్తి చనిపోయినప్పుడు బీమా పరిహారం" matches life_insurance',
      `Service: "${res.service?.name_te}", Field: "${aiSim.requested_field}"`
    );
  }

  // 4C. "ఆసుపత్రి ఖర్చులు వైద్య చికిత్స సహాయం" -> health_insurance
  {
    const res = detectIntent('ఆసుపత్రి ఖర్చులు వైద్య చికిత్స సహాయం', 'te');
    const aiSim = simulateAiQueryUnderstanding('ఆసుపత్రి ఖర్చులు వైద్య చికిత్స సహాయం', 'te');
    assert(
      res.service?.id === 'health_insurance' &&
      aiSim.service_id === 'health_insurance' &&
      aiSim.needs_clarification === false,
      'Problem Expression: "ఆసుపత్రి ఖర్చులు వైద్య చికిత్స" matches health_insurance',
      `Service: "${res.service?.name_te}", Field: "${aiSim.requested_field}"`
    );
  }

  // 4D. "ఖాతాలో డబ్బులు కట్ అయ్యాయి మోసం జరిగింది" -> fraud_problems
  {
    const res = detectIntent('ఖాతాలో డబ్బులు కట్ అయ్యాయి మోసం జరిగింది', 'te');
    const aiSim = simulateAiQueryUnderstanding('ఖాతాలో డబ్బులు కట్ అయ్యాయి మోసం జరిగింది', 'te');
    assert(
      res.service?.id === 'fraud_problems' &&
      aiSim.service_id === 'fraud_problems' &&
      aiSim.needs_clarification === false,
      'Problem Expression: "ఖాతాలో డబ్బులు కట్ అయ్యాయి మోసం జరిగింది" matches fraud_problems',
      `Service: "${res.service?.name_te}", Field: "${aiSim.requested_field}"`
    );
  }

  // 4E. "ముసలివాళ్ల పెన్షన్ ఎలా వస్తుంది" -> ntr_bharosa
  {
    const res = detectIntent('ముసలివాళ్ల పెన్షన్ ఎలా వస్తుంది', 'te');
    const aiSim = simulateAiQueryUnderstanding('ముసలివాళ్ల పెన్షన్ ఎలా వస్తుంది', 'te');
    assert(
      res.service?.id === 'ntr_bharosa' &&
      aiSim.service_id === 'ntr_bharosa' &&
      aiSim.needs_clarification === false,
      'Problem Expression: "ముసలివాళ్ల పెన్షన్ ఎలా వస్తుంది" matches ntr_bharosa',
      `Service: "${res.service?.name_te}", Field: "${aiSim.requested_field}"`
    );
  }

  // 4F. "ఉచిత గ్యాస్ సిలిండర్ పథకం" -> deepam_2
  {
    const res = detectIntent('ఉచిత గ్యాస్ సిలిండర్ పథకం', 'te');
    const aiSim = simulateAiQueryUnderstanding('ఉచిత గ్యాస్ సిలిండర్ పథకం', 'te');
    assert(
      res.service?.id === 'deepam_2' &&
      aiSim.service_id === 'deepam_2' &&
      aiSim.needs_clarification === false,
      'Problem Expression: "ఉచిత గ్యాస్ సిలిండర్ పథకం" matches deepam_2',
      `Service: "${res.service?.name_te}", Field: "${aiSim.requested_field}"`
    );
  }

  // 4G. "బడికి వెళ్లే పిల్లల పథకం అమ్మ ఒడి" -> thalliki_vandanam
  {
    const res = detectIntent('బడికి వెళ్లే పిల్లల పథకం అమ్మ ఒడి', 'te');
    const aiSim = simulateAiQueryUnderstanding('బడికి వెళ్లే పిల్లల పథకం అమ్మ ఒడి', 'te');
    assert(
      res.service?.id === 'thalliki_vandanam' &&
      aiSim.service_id === 'thalliki_vandanam' &&
      aiSim.needs_clarification === false,
      'Problem Expression: "బడికి వెళ్లే పిల్లల పథకం అమ్మ ఒడి" matches thalliki_vandanam',
      `Service: "${res.service?.name_te}", Field: "${aiSim.requested_field}"`
    );
  }

  // 4H. "రైతులకు పెట్టుబడి సాయం ఎప్పుడు వస్తుంది" -> pm_kisan
  {
    const res = detectIntent('రైతులకు పెట్టుబడి సాయం ఎప్పుడు వస్తుంది', 'te');
    const aiSim = simulateAiQueryUnderstanding('రైతులకు పెట్టుబడి సాయం ఎప్పుడు వస్తుంది', 'te');
    assert(
      res.service?.id === 'pm_kisan' &&
      aiSim.service_id === 'pm_kisan' &&
      aiSim.needs_clarification === false,
      'Problem Expression: "రైతులకు పెట్టుబడి సాయం ఎప్పుడు వస్తుంది" matches pm_kisan',
      `Service: "${res.service?.name_te}", Field: "${aiSim.requested_field}"`
    );
  }

  // 4I. "ఇల్లు కట్టుకోవడానికి ప్రభుత్వ పథకం" -> pmay
  {
    const res = detectIntent('ఇల్లు కట్టుకోవడానికి ప్రభుత్వ పథకం', 'te');
    const aiSim = simulateAiQueryUnderstanding('ఇల్లు కట్టుకోవడానికి ప్రభుత్వ పథకం', 'te');
    assert(
      res.service?.id === 'pmay' &&
      aiSim.service_id === 'pmay' &&
      aiSim.needs_clarification === false,
      'Problem Expression: "ఇల్లు కట్టుకోవడానికి ప్రభుత్వ పథకం" matches pmay',
      `Service: "${res.service?.name_te}", Field: "${aiSim.requested_field}"`
    );
  }

  // ---------------------------------------------------------------------------
  // 5. Phonetic and Speech Recognition Variations
  // ---------------------------------------------------------------------------
  // 5A. Aspirated "భీమా": "భీమా గురించి తెలుసుకోవాలి"
  {
    const res = detectIntent('భీమా గురించి తెలుసుకోవాలి', 'te');
    assert(
      res.status === 'category_clarification' && res.category?.id === 'insurance',
      'Phonetic: "భీమా" normalized correctly and triggers insurance category clarification',
      `Normalized text: "${normalizeText('భీమా గురించి తెలుసుకోవాలి')}"`
    );
  }

  // 5B. Alternate spelling "సర్టిఫికేట్": "ఆదాయ సర్టిఫికేట్ కావాలి"
  {
    const res = detectIntent('ఆదాయ సర్టిఫికేట్ కావాలి', 'te');
    const aiSim = simulateAiQueryUnderstanding('ఆదాయ సర్టిఫికేట్ కావాలి', 'te');
    assert(
      res.service?.id === 'income_certificate' &&
      aiSim.service_id === 'income_certificate',
      'Phonetic: "ఆదాయ సర్టిఫికేట్" maps to income_certificate',
      `Service ID: "${res.service?.id}"`
    );
  }

  // 5C. Alternate STT "ఎటిఎం": "ఎటిఎం కార్డు పోయింది"
  {
    const res = detectIntent('ఎటిఎం కార్డు పోయింది', 'te');
    const aiSim = simulateAiQueryUnderstanding('ఎటిఎం కార్డు పోయింది', 'te');
    assert(
      res.service?.id === 'atm_card' &&
      aiSim.service_id === 'atm_card',
      'Phonetic: "ఎటిఎం కార్డు" maps to atm_card',
      `Service ID: "${res.service?.id}"`
    );
  }

  // 5D. Zero-width character handling
  {
    const dirty = 'పంట\u200Bబీమా\uFEFF వివరాలు';
    const res = detectIntent(dirty, 'te');
    const aiSim = simulateAiQueryUnderstanding(dirty, 'te');
    assert(
      res.service?.id === 'crop_insurance' &&
      aiSim.service_id === 'crop_insurance',
      'Zero-Width Chars: "పంట\\u200Bబీమా\\uFEFF" cleaned and matches crop_insurance',
      `Service ID: "${res.service?.id}"`
    );
  }

  // ---------------------------------------------------------------------------
  // 6. Out-of-Scope Services with Helpful Guidance
  // ---------------------------------------------------------------------------
  // 6A. Vehicle Insurance: "నాకు వాహన బీమా కావాలి"
  {
    const res = detectIntent('నాకు వాహన బీమా కావాలి', 'te');
    const aiSim = simulateAiQueryUnderstanding('నాకు వాహన బీమా కావాలి', 'te');
    assert(
      res.status === 'category_unsupported' &&
      res.message.te.includes('వాహన బీమా') &&
      res.message.te.includes('గ్రామ సచివాలయం పరిధిలోకి రాదు') &&
      aiSim.service_id === 'unknown' &&
      aiSim.guidance_message.includes('వాహన బీమా'),
      'Out-of-Scope: "వాహన బీమా" returns informative guidance rather than plain not-found',
      `Guidance: "${res.message.te}"`
    );
  }

  // 6B. Driving License: "డ్రైవింగ్ లైసెన్స్ ఎలా తీసుకోవాలి"
  {
    const res = detectIntent('డ్రైవింగ్ లైసెన్స్ ఎలా తీసుకోవాలి', 'te');
    assert(
      res.status === 'category_unsupported' &&
      res.message.te.includes('రవాణా శాఖ (RTO)'),
      'Out-of-Scope: "డ్రైవింగ్ లైసెన్స్" returns RTO guidance',
      `Guidance: "${res.message.te}"`
    );
  }

  // ---------------------------------------------------------------------------
  // 7. Negative Boundary Tests (Prevent False Substring Matches)
  // ---------------------------------------------------------------------------
  // 7A. "సినిమా టికెట్లు ఎలా బుక్ చేయాలి" -> MUST NOT match "బీమా"!
  {
    const containsBima = containsPhrase(normalizeText('సినిమా టికెట్లు ఎలా బుక్ చేయాలి'), 'బీమా');
    const res = detectIntent('సినిమా టికెట్లు ఎలా బుక్ చేయాలి', 'te');
    assert(
      containsBima === false && res.status === 'unknown' && res.service === null,
      'Negative Test: "సినిమా టికెట్లు" does NOT match "బీమా" and returns unknown',
      `Contains bima: ${containsBima}, Status: "${res.status}"`
    );
  }

  // 7B. "వాతావరణం ఎలా ఉంది" -> returns unknown
  {
    const res = detectIntent('వాతావరణం ఎలా ఉంది', 'te');
    assert(
      res.status === 'unknown' && res.service === null,
      'Negative Test: "వాతావరణం ఎలా ఉంది" returns honest unknown',
      `Status: "${res.status}"`
    );
  }

  // ---------------------------------------------------------------------------
  // 8. Catalog Integrity & Schema Consistency
  // ---------------------------------------------------------------------------
  {
    const serviceCount = SERVICES_CATALOG.length;
    const taxonomyCount = Object.keys(CATEGORY_TAXONOMY).length;
    assert(
      serviceCount === 31 && taxonomyCount === 4,
      'Integrity: Verified catalog maintains 31 services (including all 16 schemes) across 4 official categories',
      `Services: ${serviceCount}, Categories: ${taxonomyCount}`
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
  console.error('Test runner failure:', err);
  process.exit(1);
});
