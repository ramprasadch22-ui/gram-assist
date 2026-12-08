// =============================================================================
// Comprehensive Acceptance Suite for GramAssist AI Workflow
// Tests the full pipeline:
// Voice/Text -> AI Query -> Structured JSON -> DB Retrieval -> Response & Speech
// =============================================================================

import { processAiQuery, validateAiResponse } from '../server/aiService.js';
import { mapAiResultToDetectedResult } from '../src/services/aiQueryService.js';
import { getAnswer } from '../src/services/answerRetrievalService.js';
import { INCOME_CERTIFICATE_DATA } from '../src/data/certificatesPrototype.js';
import { SCHEMES_CATALOG } from '../src/data/prototypeSchemes.js';

let passed = 0;
let total = 0;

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
console.log('GramAssist AI Query Understanding & Voice Response Test Suite');
console.log('================================================================\n');

async function runTests() {
  // 1. "ఆదాయ సర్టిఫికెట్కు కావాల్సిన పత్రాలు చెప్పండి." -> identifies correct service and documents field
  {
    const res = await processAiQuery({
      transcript: 'ఆదాయ సర్టిఫికెట్కు కావాల్సిన పత్రాలు చెప్పండి.',
      language: 'te'
    });
    const detected = mapAiResultToDetectedResult(res, 'te');
    const answer = getAnswer(detected, 'te');

    assert(
      res.service_id === 'income_certificate' &&
      res.requested_field === 'required_documents' &&
      res.needs_clarification === false &&
      answer.status === 'found' &&
      answer.keyPoints.length > 0,
      'Identifies correct service (income_certificate) and documents field for Telugu query',
      `Service: "${res.service_id}", Field: "${res.requested_field}", Answer Title: "${answer.title}"`
    );
  }

  // 2. "ఆదాయ సర్టిఫికెట్కు అర్హత ఏమిటి?" -> identifies the eligibility field
  {
    const res = await processAiQuery({
      transcript: 'ఆదాయ సర్టిఫికెట్కు అర్హత ఏమిటి?',
      language: 'te'
    });
    const detected = mapAiResultToDetectedResult(res, 'te');
    const answer = getAnswer(detected, 'te');

    assert(
      res.service_id === 'income_certificate' &&
      res.requested_field === 'eligibility' &&
      res.needs_clarification === false &&
      answer.status === 'found',
      'Identifies eligibility field for Telugu income certificate query',
      `Service: "${res.service_id}", Field: "${res.requested_field}", Answer: "${answer.title}"`
    );
  }

  // 3. "నాకు సర్టిఫికెట్ కావాలి." -> asks which certificate is needed
  {
    const res = await processAiQuery({
      transcript: 'నాకు సర్టిఫికెట్ కావాలి.',
      language: 'te'
    });

    assert(
      res.needs_clarification === true &&
      Boolean(res.clarification_question) &&
      res.clarification_question.includes('సర్టిఫికెట్'),
      'Asks which certificate is needed when user request is ambiguous',
      `Needs Clarification: ${res.needs_clarification}, Question: "${res.clarification_question}"`
    );
  }

  // 4. Follow-up answer to clarification question -> correctly resolves the original request
  {
    const initial = await processAiQuery({
      transcript: 'నాకు సర్టిఫికెట్ కావాలి.',
      language: 'te'
    });

    const followUp = await processAiQuery({
      transcript: 'ఆదాయ సర్టిఫికెట్',
      language: 'te',
      context: {
        previousQuery: 'నాకు సర్టిఫికెట్ కావాలి.',
        clarificationQuestion: initial.clarification_question
      }
    });

    const detected = mapAiResultToDetectedResult(followUp, 'te');
    const answer = getAnswer(detected, 'te');

    assert(
      followUp.needs_clarification === false &&
      followUp.service_id === 'income_certificate' &&
      answer.status === 'found',
      'Follow-up answer with conversation context correctly resolves the original request',
      `Resolved Service: "${followUp.service_id}", Answer Title: "${answer.title}"`
    );
  }

  // 5. Request for a service that does not exist in the database -> returns honest, helpful message
  {
    const res = await processAiQuery({
      transcript: 'నాకు కొత్త డ్రైవింగ్ లైసెన్స్ లేదా పాస్‌పోర్ట్ కావాలి',
      language: 'te'
    });
    const detected = mapAiResultToDetectedResult(res, 'te');
    const answer = getAnswer(detected, 'te');

    assert(
      (res.service_id === 'unknown' || res.service_id === null) &&
      detected.status === 'unknown' &&
      answer.status === 'unknown',
      'Non-existent service returns honest unknown status without fabricating answers',
      `Service: "${res.service_id}", Status: "${answer.status}", Message: "${answer.message}"`
    );
  }

  // 6. A Telugu request -> retrieves database information and speaks response in Telugu
  {
    const res = await processAiQuery({
      transcript: 'పంట బీమా నమోదు విధానం మరియు ప్రీమియం వివరాలు',
      language: 'te'
    });
    const detected = mapAiResultToDetectedResult(res, 'te');
    const answer = getAnswer(detected, 'te');

    assert(
      res.service_id === 'crop_insurance' &&
      answer.status === 'found' &&
      answer.language === 'te' &&
      Boolean(answer.spokenText),
      'Telugu request retrieves database info and produces spoken text in Telugu',
      `Spoken Text sample: "${answer.spokenText.substring(0, 60)}..."`
    );
  }

  // 7. An English request -> preserves existing English workflow
  {
    const res = await processAiQuery({
      transcript: 'What documents are required to open a new bank account?',
      language: 'en'
    });
    const detected = mapAiResultToDetectedResult(res, 'en');
    const answer = getAnswer(detected, 'en');

    assert(
      res.service_id === 'new_account' &&
      res.requested_field === 'required_documents' &&
      answer.status === 'found' &&
      answer.language === 'en' &&
      answer.title.includes('Required Documents'),
      'English request preserves English workflow, fields, and answer presentation',
      `Title: "${answer.title}", Language: "${answer.language}"`
    );
  }

  // 8. Option-based selection -> continues working without regressions
  {
    const incomeDataOk = INCOME_CERTIFICATE_DATA &&
      INCOME_CERTIFICATE_DATA.title &&
      INCOME_CERTIFICATE_DATA.documents?.items?.length > 0;
    const schemesDataOk = Array.isArray(SCHEMES_CATALOG) && SCHEMES_CATALOG.length === 16;

    assert(
      incomeDataOk && schemesDataOk,
      'Option-based selection database sources remain intact, unmutated, and regression-free',
      `Catalog Schemes Count: ${SCHEMES_CATALOG.length}, Income Cert Title (TE): "${INCOME_CERTIFICATE_DATA.title?.te}"`
    );
  }

  // 9. AI API failure or malformed JSON -> handled safely without fabricated information
  {
    // Test validator resilience against garbage input
    let validatorHandled = false;
    try {
      const sanitized = validateAiResponse({
        service_id: 'invented_fake_service',
        requested_field: 'non_existent_field',
        needs_clarification: false
      }, 'te');

      // Validator should normalize invented IDs to 'unknown' and invalid field to 'general_information'
      if (sanitized.service_id === 'unknown' && sanitized.requested_field === 'general_information') {
        validatorHandled = true;
      }
    } catch {
      validatorHandled = false;
    }

    assert(
      validatorHandled,
      'Malformed AI JSON is safely sanitized: invented IDs map to "unknown" without data fabrication',
      'Sanitizer successfully constrained hallucinated service ID and invalid field'
    );
  }

  console.log('\n----------------------------------------------------------------');
  console.log(`Results: ${passed} / ${total} tests passed.`);
  console.log('================================================================');

  if (passed === total) {
    process.exit(0);
  } else {
    process.exit(1);
  }
}

runTests();
