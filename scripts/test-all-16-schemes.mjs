// =============================================================================
// Comprehensive Acceptance Suite for All 16 GramAssist Schemes
// Verifies:
// 1. Catalog parity between prototypeSchemes.js (16) and SERVICES_CATALOG (31 total, 16 schemes)
// 2. AI validation (validateAiResponse) preserves all 16 scheme IDs and rejects invalid IDs
// 3. Retrieval logic across 128 combinations (16 schemes x 4 intents x 2 languages)
// 4. Voice intent recognition for all 11 newly registered schemes (Telugu, English, aliases, abbreviations)
// 5. Preserves existing category clarification, disambiguation, and legacy service behaviors
// =============================================================================

import { SCHEMES_CATALOG } from '../src/data/prototypeSchemes.js';
import {
  SERVICES_CATALOG,
  detectIntent
} from '../src/services/intentDetectionService.js';
import {
  validateAiResponse,
  getTopicOptions,
  simulateAiQueryUnderstanding
} from '../server/aiService.js';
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
console.log('GramAssist All 16 Schemes Voice Recognition Acceptance Suite');
console.log('================================================================\n');

async function runTests() {
  // ---------------------------------------------------------------------------
  // Section 1: Catalog Parity & Structural Integrity
  // ---------------------------------------------------------------------------
  console.log('--- Section 1: Catalog Parity & Structural Integrity ---');

  const protoIds = SCHEMES_CATALOG.map((s) => s.id);
  const voiceSchemeServices = SERVICES_CATALOG.filter((s) => s.categoryId === 'schemes');
  const voiceSchemeIds = voiceSchemeServices.map((s) => s.id);
  const allVoiceIds = SERVICES_CATALOG.map((s) => s.id);

  assert(
    SCHEMES_CATALOG.length === 16,
    'SCHEMES_CATALOG contains exactly 16 schemes',
    `Count: ${SCHEMES_CATALOG.length}`
  );

  const protoDupes = protoIds.filter((item, index) => protoIds.indexOf(item) !== index);
  assert(
    protoDupes.length === 0,
    'All 16 IDs in SCHEMES_CATALOG are unique',
    `Duplicates: ${JSON.stringify(protoDupes)}`
  );

  assert(
    voiceSchemeServices.length === 16,
    'SERVICES_CATALOG registers all 16 schemes under category "schemes"',
    `Count: ${voiceSchemeServices.length}`
  );

  const missingFromVoice = protoIds.filter((id) => !voiceSchemeIds.includes(id));
  assert(
    missingFromVoice.length === 0,
    'Zero schemes missing from voice catalog',
    missingFromVoice.length === 0 ? 'All 16 IDs present' : `Missing: ${JSON.stringify(missingFromVoice)}`
  );

  assert(
    SERVICES_CATALOG.length === 31,
    'SERVICES_CATALOG total count is 31 (6 certs + 6 banking + 3 insurance + 16 schemes)',
    `Total services: ${SERVICES_CATALOG.length}`
  );

  const voiceDupes = allVoiceIds.filter((item, index) => allVoiceIds.indexOf(item) !== index);
  assert(
    voiceDupes.length === 0,
    'All 31 service IDs in SERVICES_CATALOG are unique (zero duplicates)',
    `Duplicates: ${JSON.stringify(voiceDupes)}`
  );

  const certCount = SERVICES_CATALOG.filter((s) => s.categoryId === 'certificates').length;
  const bankCount = SERVICES_CATALOG.filter((s) => s.categoryId === 'banking').length;
  const insCount = SERVICES_CATALOG.filter((s) => s.categoryId === 'insurance').length;
  assert(
    certCount === 6 && bankCount === 6 && insCount === 3,
    'Existing certificate, banking, and insurance entries remain intact',
    `Certs: ${certCount}, Banking: ${bankCount}, Insurance: ${insCount}`
  );

  // ---------------------------------------------------------------------------
  // Section 2: AI Validation Tests (validateAiResponse)
  // ---------------------------------------------------------------------------
  console.log('\n--- Section 2: AI Validation Tests (validateAiResponse) ---');

  const newSchemeIds = [
    'post_matric_scholarship',
    'dr_ntr_vaidya_seva',
    'stree_nidhi',
    'pmfby',
    'ab-pmjay',
    'pm_ujjwala',
    'pmjdy',
    'apy',
    'pmmvy',
    'nmmss',
    'pmegp'
  ];

  const schemeOptions = getTopicOptions('schemes');

  for (const schemeId of newSchemeIds) {
    const rawAiPayload = {
      service_id: schemeId,
      requested_field: 'required_documents',
      language: 'te',
      needs_clarification: false,
      clarification_question: null,
      search_params: {}
    };
    const validated = validateAiResponse(rawAiPayload, 'schemes', schemeOptions, 'te');
    assert(
      validated.service_id === schemeId && validated.category === 'schemes',
      `validateAiResponse preserves valid scheme ID "${schemeId}"`,
      `service_id: "${validated.service_id}", category: "${validated.category}"`
    );
  }

  const invalidTest = validateAiResponse({
    service_id: 'invented_fake_scheme_123',
    requested_field: 'required_documents',
    language: 'te',
    needs_clarification: false
  }, 'schemes', schemeOptions, 'te');
  assert(
    invalidTest.service_id === 'unknown',
    'validateAiResponse safely converts non-existent service ID to "unknown"',
    `service_id: "${invalidTest.service_id}"`
  );

  // ---------------------------------------------------------------------------
  // Section 3: Verified Answer Retrieval (128 combinations)
  // ---------------------------------------------------------------------------
  console.log('\n--- Section 3: Verified Answer Retrieval Tests ---');

  const intents = ['documents', 'eligibility', 'procedure', 'general_info'];

  let docsTeCount = 0;
  for (const scheme of SCHEMES_CATALOG) {
    const detected = {
      status: 'matched',
      service: { id: scheme.id, name_te: scheme.name.te, name_en: scheme.name.en },
      category: { id: 'schemes', name_te: 'పథకాలు', name_en: 'Schemes' },
      intent: { id: 'documents', label_te: 'కావాల్సిన పత్రాలు', label_en: 'Required Documents' }
    };
    const ans = getAnswer(detected, 'te');
    if (ans && ans.status === 'found' && ans.title && ans.keyPoints?.length > 0 && ans.spokenText) {
      docsTeCount++;
    }
  }
  assert(
    docsTeCount === 16,
    'All 16 schemes retrieve valid "documents" intent in Telugu',
    `Verified: ${docsTeCount} / 16`
  );

  let eligTeCount = 0;
  for (const scheme of SCHEMES_CATALOG) {
    const detected = {
      status: 'matched',
      service: { id: scheme.id, name_te: scheme.name.te, name_en: scheme.name.en },
      category: { id: 'schemes', name_te: 'పథకాలు', name_en: 'Schemes' },
      intent: { id: 'eligibility', label_te: 'అర్హత నిబంధనలు', label_en: 'Eligibility' }
    };
    const ans = getAnswer(detected, 'te');
    if (ans && ans.status === 'found' && ans.title && ans.keyPoints?.length > 0 && ans.spokenText) {
      eligTeCount++;
    }
  }
  assert(
    eligTeCount === 16,
    'All 16 schemes retrieve valid "eligibility" intent in Telugu',
    `Verified: ${eligTeCount} / 16`
  );

  let procTeCount = 0;
  for (const scheme of SCHEMES_CATALOG) {
    const detected = {
      status: 'matched',
      service: { id: scheme.id, name_te: scheme.name.te, name_en: scheme.name.en },
      category: { id: 'schemes', name_te: 'పథకాలు', name_en: 'Schemes' },
      intent: { id: 'procedure', label_te: 'దరఖాస్తు విధానం', label_en: 'Procedure' }
    };
    const ans = getAnswer(detected, 'te');
    if (ans && ans.status === 'found' && ans.title && ans.whereToApply && ans.spokenText) {
      procTeCount++;
    }
  }
  assert(
    procTeCount === 16,
    'All 16 schemes retrieve valid "procedure" intent in Telugu',
    `Verified: ${procTeCount} / 16`
  );

  let genTeCount = 0;
  for (const scheme of SCHEMES_CATALOG) {
    const detected = {
      status: 'matched',
      service: { id: scheme.id, name_te: scheme.name.te, name_en: scheme.name.en },
      category: { id: 'schemes', name_te: 'పథకాలు', name_en: 'Schemes' },
      intent: { id: 'general_info', label_te: 'సాధారణ సమాచారం', label_en: 'General Info' }
    };
    const ans = getAnswer(detected, 'te');
    if (ans && ans.status === 'found' && ans.title && ans.summary && ans.spokenText) {
      genTeCount++;
    }
  }
  assert(
    genTeCount === 16,
    'All 16 schemes retrieve valid "general_info" intent in Telugu',
    `Verified: ${genTeCount} / 16`
  );

  let enSuccessCount = 0;
  for (const scheme of SCHEMES_CATALOG) {
    for (const intentId of intents) {
      const detected = {
        status: 'matched',
        service: { id: scheme.id, name_te: scheme.name.te, name_en: scheme.name.en },
        category: { id: 'schemes', name_te: 'పథకాలు', name_en: 'Schemes' },
        intent: { id: intentId, label_te: intentId, label_en: intentId }
      };
      const ans = getAnswer(detected, 'en');
      if (ans && ans.status === 'found' && ans.title && ans.spokenText && ans.language === 'en') {
        enSuccessCount++;
      }
    }
  }
  assert(
    enSuccessCount === 64,
    'All 16 schemes x 4 intents retrieve valid English answers (64/64 combinations)',
    `Verified: ${enSuccessCount} / 64`
  );

  let spokenTextFullCount = 0;
  for (const scheme of SCHEMES_CATALOG) {
    for (const intentId of intents) {
      for (const lang of ['te', 'en']) {
        const detected = {
          status: 'matched',
          service: { id: scheme.id, name_te: scheme.name.te, name_en: scheme.name.en },
          category: { id: 'schemes', name_te: 'పథకాలు', name_en: 'Schemes' },
          intent: { id: intentId, label_te: intentId, label_en: intentId }
        };
        const ans = getAnswer(detected, lang);
        if (ans?.spokenText && typeof ans.spokenText === 'string' && ans.spokenText.length >= 10) {
          spokenTextFullCount++;
        }
      }
    }
  }
  assert(
    spokenTextFullCount === 128,
    'All 128 combinations produce complete, non-empty spokenText suitable for TTS',
    `Total verified: ${spokenTextFullCount} / 128`
  );

  // ---------------------------------------------------------------------------
  // Section 4: Voice Intent Recognition (All 11 New Schemes)
  // ---------------------------------------------------------------------------
  console.log('\n--- Section 4: Voice Intent Recognition on 11 New Schemes ---');

  const recognitionCases = [
    {
      id: 'post_matric_scholarship',
      queries: [
        { q: 'పోస్ట్ మెట్రిక్ స్కాలర్‌షిప్ ఎలా దరఖాస్తు చేయాలి', lang: 'te', expectedIntent: 'procedure' },
        { q: 'జగనన్న విద్యా దీవెన అర్హత ఏమిటి', lang: 'te', expectedIntent: 'eligibility' },
        { q: 'post matric scholarship required documents', lang: 'en', expectedIntent: 'documents' }
      ]
    },
    {
      id: 'dr_ntr_vaidya_seva',
      queries: [
        { q: 'డాక్టర్ ఎన్టీఆర్ వైద్య సేవ పథకం వివరాలు', lang: 'te', expectedIntent: 'general_info' },
        { q: 'dr ntr vaidya seva hospital documents', lang: 'en', expectedIntent: 'documents' }
      ]
    },
    {
      id: 'stree_nidhi',
      queries: [
        { q: 'స్త్రీనిధి రుణం అర్హత నిబంధనలు', lang: 'te', expectedIntent: 'eligibility' },
        { q: 'మహిళా సంఘం రుణం ఎలా తీసుకోవాలి', lang: 'te', expectedIntent: 'procedure' },
        { q: 'stree nidhi loan application process', lang: 'en', expectedIntent: 'procedure' }
      ]
    },
    {
      id: 'pmfby',
      queries: [
        { q: 'ఫసల్ బీమా యోజన దరఖాస్తు విధానం', lang: 'te', expectedIntent: 'procedure' },
        { q: 'పీఎంఎఫ్ బీవై పత్రాలు ఏమి కావాలి', lang: 'te', expectedIntent: 'documents' },
        { q: 'pmfby scheme eligibility', lang: 'en', expectedIntent: 'eligibility' }
      ]
    },
    {
      id: 'ab-pmjay',
      queries: [
        { q: 'ఆయుష్మాన్ భారత్ కార్డు కావాల్సిన పత్రాలు', lang: 'te', expectedIntent: 'documents' },
        { q: 'పీఎంజేవై పథకం అర్హతలు', lang: 'te', expectedIntent: 'eligibility' },
        { q: 'ayushman bharat pm-jay hospital treatment', lang: 'en', expectedIntent: 'general_info' }
      ]
    },
    {
      id: 'pm_ujjwala',
      queries: [
        { q: 'ప్రధాన మంత్రి ఉజ్వల యోజన 2.0 గ్యాస్ వివరాలు', lang: 'te', expectedIntent: 'general_info' },
        { q: 'ఉజ్వల గ్యాస్ పథకం ఎలా దరఖాస్తు చేయాలి', lang: 'te', expectedIntent: 'procedure' },
        { q: 'pm ujjwala scheme documents required', lang: 'en', expectedIntent: 'documents' }
      ]
    },
    {
      id: 'pmjdy',
      queries: [
        { q: 'జన్ ధన్ యోజన ఖాతా తెరవడం ఎలా', lang: 'te', expectedIntent: 'procedure' },
        { q: 'జన్ ధన్ ఖాతా కావాల్సిన కాగితాలు', lang: 'te', expectedIntent: 'documents' },
        { q: 'pmjdy zero balance account eligibility', lang: 'en', expectedIntent: 'eligibility' }
      ]
    },
    {
      id: 'apy',
      queries: [
        { q: 'అటల్ పెన్షన్ యోజన అర్హత వయస్సు', lang: 'te', expectedIntent: 'eligibility' },
        { q: 'అటల్ పింఛను ఎలా దరఖాస్తు చేసుకోవాలి', lang: 'te', expectedIntent: 'procedure' },
        { q: 'atal pension yojana documents', lang: 'en', expectedIntent: 'documents' }
      ]
    },
    {
      id: 'pmmvy',
      queries: [
        { q: 'ప్రధాన మంత్రి మాతృ వందన యోజన అర్హతలు', lang: 'te', expectedIntent: 'eligibility' },
        { q: 'మాతృ వందన పత్రాలు ఏమి కావాలి', lang: 'te', expectedIntent: 'documents' },
        { q: 'pm matru vandana yojana apply procedure', lang: 'en', expectedIntent: 'procedure' }
      ]
    },
    {
      id: 'nmmss',
      queries: [
        { q: 'నేషనల్ మీన్స్ కమ్ మెరిట్ స్కాలర్‌షిప్ పరీక్ష వివరాలు', lang: 'te', expectedIntent: 'general_info' },
        { q: '8వ తరగతి స్కాలర్‌షిప్ అర్హత ఏమిటి', lang: 'te', expectedIntent: 'eligibility' },
        { q: 'nmmss scholarship required documents', lang: 'en', expectedIntent: 'documents' }
      ]
    },
    {
      id: 'pmegp',
      queries: [
        { q: 'ప్రధాన మంత్రి ఉపాధి కల్పన కార్యక్రమం వివరాలు', lang: 'te', expectedIntent: 'general_info' },
        { q: 'సబ్సిడీ వ్యాపార రుణం ఎలా దరఖాస్తు చేయాలి', lang: 'te', expectedIntent: 'procedure' },
        { q: 'pmegp loan eligibility and documents', lang: 'en', expectedIntent: 'documents' }
      ]
    }
  ];

  for (const item of recognitionCases) {
    let allQueriesMatch = true;
    const matchDetails = [];

    for (const testQ of item.queries) {
      const localRes = detectIntent(testQ.q, testQ.lang);
      const aiSim = simulateAiQueryUnderstanding(testQ.q, testQ.lang);

      const localMatched = localRes.status === 'matched' && localRes.service?.id === item.id;
      const aiMatched = aiSim.service_id === item.id;

      if (!localMatched || !aiMatched) {
        allQueriesMatch = false;
        matchDetails.push(`"${testQ.q}": local=${localRes.service?.id}, ai=${aiSim.service_id}`);
      } else {
        matchDetails.push(`"${testQ.q}" -> ${localRes.service?.id}`);
      }
    }

    assert(
      allQueriesMatch,
      `Voice intent engine recognizes "${item.id}" across Telugu, English, and aliases`,
      matchDetails.join(' | ')
    );
  }

  // ---------------------------------------------------------------------------
  // Section 5: Boundary & Ambiguity Protection
  // ---------------------------------------------------------------------------
  console.log('\n--- Section 5: Boundary & Ambiguity Protection ---');

  // Case 36: Explicit named scheme does not resolve to generic insurance or banking
  {
    const q = 'పీఎం కిసాన్ సమ్మాన్ నిధి దరఖాస్తు విధానం';
    const res = detectIntent(q, 'te');
    assert(
      res.status === 'matched' && res.service?.id === 'pm_kisan' && res.category?.id === 'schemes',
      'Explicit scheme "పీఎం కిసాన్" correctly maps to pm_kisan (schemes), not banking or insurance',
      `Service: ${res.service?.id}, Category: ${res.category?.id}`
    );
  }

  // Case 37: Broad generic insurance request triggers clarification, not premature scheme match
  {
    const q = 'నేను ఒక బీమా గురించి తెలుసుకుందాం అనుకుంటున్నాను';
    const res = detectIntent(q, 'te');
    assert(
      res.status === 'category_clarification' && res.needsClarification === true && res.category?.id === 'insurance',
      'Broad generic insurance request triggers clarification without premature scheme selection',
      `Status: ${res.status}, Category: ${res.category?.id}`
    );
  }

  // Case 38: Broad generic banking request triggers clarification
  {
    const q = 'బ్యాంకింగ్ వివరాలు చెప్పండి';
    const res = detectIntent(q, 'te');
    assert(
      res.status === 'category_clarification' && res.needsClarification === true && res.category?.id === 'banking',
      'Broad generic banking request triggers clarification',
      `Status: ${res.status}, Category: ${res.category?.id}`
    );
  }

  // Case 39: General "పంట బీమా" resolves to crop_insurance
  {
    const q = 'పంట బీమా వివరాలు';
    const res = detectIntent(q, 'te');
    assert(
      res.status === 'matched' && res.service?.id === 'crop_insurance' && res.category?.id === 'insurance',
      'Generic "పంట బీమా" resolves to crop_insurance preserving existing insurance flow',
      `Service: ${res.service?.id}, Category: ${res.category?.id}`
    );
  }

  // Case 40: General "ఆరోగ్య బీమా" resolves to health_insurance
  {
    const q = 'ఆరోగ్య బీమా పత్రాలు';
    const res = detectIntent(q, 'te');
    assert(
      res.status === 'matched' && res.service?.id === 'health_insurance' && res.category?.id === 'insurance',
      'Generic "ఆరోగ్య బీమా" resolves to health_insurance preserving existing insurance flow',
      `Service: ${res.service?.id}, Category: ${res.category?.id}`
    );
  }

  console.log('\n================================================================');
  console.log(`Results: ${passed} / ${total} tests passed.`);
  console.log('================================================================');

  if (passed !== total) {
    process.exit(1);
  }
}

runTests().catch((err) => {
  console.error('Fatal test error:', err);
  process.exit(1);
});
