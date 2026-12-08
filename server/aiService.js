// =============================================================================
// GramAssist AI Service (Server-side)
// Handles AI-powered query understanding using Google Gemini API.
// Reads API key strictly on the server from environment variables.
// Validates all AI structured output against the local catalog.
// Zero SQL execution, zero data hallucination.
// =============================================================================

import {
  SERVICES_CATALOG,
  detectIntent,
  detectMainTopic,
  CATEGORIES,
  CATEGORY_TAXONOMY
} from '../src/services/intentDetectionService.js';

// Load .env file if available (Node 20.6+ native support)
try {
  if (typeof process.loadEnvFile === 'function') {
    process.loadEnvFile();
  }
} catch {
  // .env may not exist yet or already loaded
}

/**
 * Valid fields that can be requested
 */
export const VALID_REQUESTED_FIELDS = [
  'required_documents',
  'eligibility',
  'application_process',
  'fees',
  'renewal',
  'status',
  'general_information',
  'find_schemes'
];

/**
 * Mapping from AI requested_field to answerRetrievalService intent ID
 */
export const FIELD_TO_INTENT_MAP = {
  required_documents: 'documents',
  eligibility: 'eligibility',
  application_process: 'procedure',
  fees: 'procedure',
  renewal: 'renewal',
  status: 'status',
  general_information: 'general_info',
  find_schemes: 'find_schemes'
};

/**
 * Step 2: Dynamically collect all existing options for the identified topic.
 * Zero hardcoded catalog in prompts; retrieved strictly from source data.
 *
 * @param {string} topicId - 'banking' | 'certificates' | 'insurance' | 'schemes'
 * @returns {Array<Object>} List of service options for this topic
 */
export function getTopicOptions(topicId) {
  return SERVICES_CATALOG.filter((s) => s.categoryId === topicId).map((s) => ({
    id: s.id,
    category: s.categoryId,
    name_en: s.name_en,
    name_te: s.name_te,
    aliases: s.aliases.slice(0, 10),
    supported_fields: s.supportedIntents.map((intentId) => {
      if (intentId === 'documents') return 'required_documents';
      if (intentId === 'procedure' || intentId === 'new_application') return 'application_process';
      if (intentId === 'eligibility') return 'eligibility';
      if (intentId === 'renewal') return 'renewal';
      if (intentId === 'status') return 'status';
      return 'general_information';
    })
  }));
}

/**
 * Step 3: Constructs the dynamic topic-scoped system prompt for the AI model.
 * Injects ONLY the options of the locally verified main topic.
 *
 * @param {string} topicId
 * @param {Array<Object>} topicOptions
 * @returns {string}
 */
export function buildSystemPrompt(topicId, topicOptions) {
  const catName = CATEGORIES[topicId]?.name_te || topicId;

  return `You are the GramAssist Civic AI Intent Engine for Andhra Pradesh, India.
The user request has already been verified to belong to the topic: "${topicId}" (${catName}).
You MUST NOT change the main topic. You must determine the specific service and intent within this topic.

OPTIONS FOR TOPIC "${topicId}":
${JSON.stringify(topicOptions, null, 2)}

VALID REQUESTED FIELDS:
- "required_documents": user asks for documents, proofs, certificates needed (కావాల్సిన పత్రాలు / కాగితాలు / proofs)
- "eligibility": user asks who can apply, qualifications, criteria, limits (అర్హత నిబంధనలు / ఎవరు అర్హులు)
- "application_process": user asks how to apply, procedure, steps, where to submit (ఎలా దరఖాస్తు చేయాలి / విధానం / నేనేం చేయాలి / what should I do)
- "fees": user asks about cost, challan, fee (ఫీజు / రుసుము)
- "renewal": user asks how to renew, validity period (రెన్యూవల్ / గడువు)
- "status": user asks about application status, tracking (దరఖాస్తు స్థితి / స్టేటస్)
- "general_information": general query, overview, or purpose (సాధారణ సమాచారం / వివరాలు)
- "find_schemes": personalized scheme search (only applicable in schemes topic)

RULES:
1. "main_topic" MUST be set strictly to "${topicId}". Do not return any other topic.
2. "status":
   - Set to "MATCHED" if a clear service within these options is identified.
   - Set to "AMBIGUOUS" if the request refers to multiple services or is too generic within this topic without specifying which service.
   - Set to "NOT_FOUND" if the user query asks for an unsupported or out-of-scope service not present in the options.
3. If "status" is "MATCHED", select "service_id" strictly from the options above.
4. If "status" is "AMBIGUOUS", provide a polite Telugu question in "clarification_question" asking the user to choose among the relevant services.
5. If "status" is "NOT_FOUND", set "service_id" to "unknown".
6. In "schemes" topic, if the user asks for personalized discovery ("schemes for me", "I am a student / farmer"), set "requested_field" to "find_schemes", "service_id" to null, and extract profile info into "search_params.profile".
7. Output STRICT JSON adhering to schema. No markdown formatting.`;
}

/**
 * Validates and normalizes the AI response object against the verified topic options.
 *
 * @param {Object} raw
 * @param {string} topicId - Locally locked topic ID
 * @param {Array<Object>} topicOptions - Scoped options
 * @param {string} defaultLang
 * @returns {Object} Validated structured intent
 */
export function validateAiResponse(raw, topicId, topicOptions = [], defaultLang = 'te') {
  if (!raw || typeof raw !== 'object') {
    throw new Error('AI returned non-object response');
  }

  const normLang = (l) => (l && l.startsWith('en')) ? 'en' : 'te';
  const language = raw.language ? normLang(raw.language) : normLang(defaultLang);
  const status = (raw.status || '').toUpperCase();
  const needsClarification = Boolean(raw.needs_clarification || status === 'AMBIGUOUS');
  let clarificationQuestion = raw.clarification_question || null;

  let serviceId = raw.service_id || null;
  // Main topic is STRICTLY locked to the local topicId
  const category = topicId;

  // Verify serviceId against topicOptions
  if (serviceId && serviceId !== 'unknown') {
    const matchedService = topicOptions.find((s) => s.id === serviceId);
    if (!matchedService) {
      const byName = topicOptions.find(
        (s) => s.name_en.toLowerCase() === serviceId.toLowerCase() || s.name_te === serviceId
      );
      serviceId = byName ? byName.id : 'unknown';
    }
  }

  let requestedField = raw.requested_field || 'general_information';
  if (!VALID_REQUESTED_FIELDS.includes(requestedField)) {
    requestedField = 'general_information';
  }

  if (needsClarification && !clarificationQuestion) {
    clarificationQuestion = CATEGORY_TAXONOMY[topicId]?.clarificationQuestion[language] ||
      (language === 'te'
        ? 'మీరు అడిగిన సేవ గురించి మరింత సమాచారం కావాలి. దయచేసి స్పష్టంగా చెప్పండి.'
        : 'Please provide more details about the service you need.');
  }

  return {
    status: (status === 'MATCHED' || status === 'AMBIGUOUS' || status === 'NOT_FOUND') ? status : (needsClarification ? 'AMBIGUOUS' : (serviceId === 'unknown' ? 'NOT_FOUND' : 'MATCHED')),
    main_topic: topicId,
    service_id: serviceId,
    requested_field: requestedField,
    language,
    needs_clarification: needsClarification,
    clarification_question: clarificationQuestion,
    category,
    search_params: raw.search_params && typeof raw.search_params === 'object' ? raw.search_params : {}
  };
}

/**
 * Deterministic local simulation of AI query understanding.
 * Used when GEMINI_API_KEY is not configured or in offline/test environments.
 * Follows the EXACT same prompt logic, context handling, and JSON schema.
 *
 * @param {string} transcript - User transcript
 * @param {string} language - 'te' or 'en'
 * @param {Object} [context] - Optional conversation context
 * @returns {Object} Structured JSON matching schema
 */
export function simulateAiQueryUnderstanding(transcript, language = 'te', context = null) {
  const lang = (language && language.startsWith('en')) ? 'en' : 'te';
  const detected = detectIntent(transcript, lang, context);

  let field = 'general_information';
  const text = (transcript || '').toLowerCase();
  const hasMedicalExpenseContext = /ఆసుపత్రి\s*ఖర్చు|హాస్పిటల్\s*ఖర్చు|వైద్య\s*ఖర్చు|చికిత్స\s*ఖర్చు|ఆపరేషన్\s*ఖర్చు|మందుల\s*ఖర్చు|hospital\s+expense|medical\s+expense|treatment\s+cost/i.test(text);
  const hasExplicitFeeKeyword = !hasMedicalExpenseContext &&
    !/ఫీజు\s*రీయింబర్స్|fee\s*reimbursement/i.test(text) &&
    /ఫీజు|రుసుము|చలాన్|దరఖాస్తు\s*ఖర్చు|ఎంత\s*ఖర్చు|\bfees?\b|\bcharges?\b|application\s*cost/i.test(text);

  if (detected.intent) {
    if (detected.intent.id === 'documents') field = 'required_documents';
    else if (detected.intent.id === 'eligibility') field = 'eligibility';
    else if (detected.intent.id === 'procedure' || detected.intent.id === 'new_application') {
      field = hasExplicitFeeKeyword ? 'fees' : 'application_process';
    }
    else if (detected.intent.id === 'renewal') field = 'renewal';
    else if (detected.intent.id === 'status') field = 'status';
  } else {
    if (/పత్రాలు|కాగితాలు|డాక్యుమెంట్|documents|proof/i.test(text)) {
      field = 'required_documents';
    } else if (/అర్హత|నిబంధనలు|eligibility|eligible|criteria/i.test(text)) {
      field = 'eligibility';
    } else if (/విధానం|ఎలా|పద్ధతి|process|procedure|steps|apply/i.test(text)) {
      field = 'application_process';
    } else if (hasExplicitFeeKeyword) {
      field = 'fees';
    } else if (/రెన్యూవల్|గడువు|చెల్లుబాటు|renew|renewal|validity/i.test(text)) {
      field = 'renewal';
    } else if (/స్టేటస్|స్థితి|ట్రాకింగ్|status|track/i.test(text)) {
      field = 'status';
    }
  }

  // 1. Matched specific service (only when status is definitively matched and does not require clarification)
  if (detected.service && detected.status === 'matched' && !detected.needsClarification) {
    return {
      status: 'MATCHED',
      main_topic: detected.category?.id || null,
      service_id: detected.service.id,
      requested_field: field,
      language: lang,
      needs_clarification: false,
      clarification_question: null,
      category: detected.category?.id || null,
      search_params: {},
      source: 'local_deterministic'
    };
  }

  // 1.5 Personalized Scheme Discovery
  if (detected.status === 'find_schemes') {
    return {
      status: detected.needsClarification ? 'AMBIGUOUS' : 'MATCHED',
      main_topic: 'schemes',
      service_id: null,
      requested_field: 'find_schemes',
      language: lang,
      needs_clarification: Boolean(detected.needsClarification),
      clarification_question: detected.clarificationQuestion || null,
      category: 'schemes',
      extractedProfile: detected.extractedProfile || {},
      matchedSchemes: detected.matchedSchemes || [],
      guidance_message: detected.message?.[lang] || detected.message?.te || null,
      search_params: {
        profile: detected.extractedProfile || {},
        matchedSchemes: detected.matchedSchemes || []
      },
      source: 'local_deterministic'
    };
  }

  // 2. Broad category inquiry or ambiguous multiple services
  if (
    detected.status === 'category_clarification' ||
    detected.status === 'ambiguous' ||
    detected.status === 'unclear_intent'
  ) {
    return {
      status: 'AMBIGUOUS',
      main_topic: detected.category?.id || null,
      service_id: detected.service?.id || null,
      requested_field: field,
      language: lang,
      needs_clarification: true,
      clarification_question:
        detected.clarificationQuestion ||
        detected.message?.[lang] ||
        detected.message?.te ||
        null,
      category: detected.category?.id || null,
      search_params: {},
      source: 'local_deterministic'
    };
  }

  // 3. Category recognized but out-of-scope for Secretariat (e.g. vehicle insurance)
  if (detected.status === 'category_unsupported') {
    return {
      status: 'NOT_FOUND',
      main_topic: detected.category?.id || null,
      service_id: 'unknown',
      requested_field: 'general_information',
      language: lang,
      needs_clarification: false,
      clarification_question: null,
      category: detected.category?.id || null,
      guidance_message: detected.message?.[lang] || detected.message?.te || null,
      search_params: {},
      source: 'local_deterministic'
    };
  }

  // 4. Unknown service
  return {
    status: 'NOT_FOUND',
    main_topic: null,
    service_id: 'unknown',
    requested_field: 'general_information',
    language: lang,
    needs_clarification: false,
    clarification_question: null,
    category: null,
    search_params: {},
    source: 'local_deterministic'
  };
}

/**
 * Step 3 & 4: Calls Google Gemini API with topic-scoped prompt and structured schema.
 *
 * @param {string} transcript - Transcribed user speech
 * @param {string} topicId - Identified main topic
 * @param {Array<Object>} topicOptions - Options for this topic
 * @param {string} language - 'te' or 'en'
 * @param {Object} [context] - Optional conversation context
 * @param {string} apiKey - Gemini API key
 * @returns {Promise<Object>}
 */
export async function callGeminiApi(transcript, topicId, topicOptions, language = 'te', context = null, apiKey) {
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not set');
  }

  const primaryModel = process.env.GEMINI_MODEL || 'gemini-flash-latest';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${primaryModel}:generateContent?key=${apiKey}`;

  let userPrompt = `Verified Main Topic: "${topicId}"\nUser Speech: "${transcript}"\nLanguage: "${language}"`;
  if (context && (context.previousQuery || context.clarificationQuestion || context.recommendedSchemes)) {
    userPrompt += `\nCONVERSATION CONTEXT:
Previous Query: "${context.previousQuery || ''}"
System Asked Clarification: "${context.clarificationQuestion || ''}"
Intent Context: "${context.intent || ''}"`;
    if (context.recommendedSchemes && context.recommendedSchemes.length > 0) {
      userPrompt += `\nRecommended Schemes in Order: ${context.recommendedSchemes.map((s, idx) => `${idx + 1}. ${s.id} (${s.name})`).join(', ')}`;
    }
    if (context.selectedScheme) {
      userPrompt += `\nSelected Scheme: ${context.selectedScheme.id}`;
    }
  }

  const payload = {
    system_instruction: {
      parts: [{ text: buildSystemPrompt(topicId, topicOptions) }]
    },
    contents: [
      {
        role: 'user',
        parts: [{ text: userPrompt }]
      }
    ],
    generationConfig: {
      response_mime_type: 'application/json',
      response_schema: {
        type: 'OBJECT',
        properties: {
          status: { type: 'STRING', enum: ['MATCHED', 'AMBIGUOUS', 'NOT_FOUND'] },
          main_topic: { type: 'STRING' },
          service_id: { type: 'STRING', nullable: true },
          requested_field: {
            type: 'STRING',
            enum: VALID_REQUESTED_FIELDS
          },
          language: { type: 'STRING', enum: ['te', 'en'] },
          needs_clarification: { type: 'BOOLEAN' },
          clarification_question: { type: 'STRING', nullable: true },
          search_params: { type: 'OBJECT' }
        },
        required: ['status', 'main_topic', 'requested_field', 'language', 'needs_clarification']
      }
    }
  };

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(10000)
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Gemini API error (${response.status}): ${errorText}`);
  }

  const result = await response.json();
  const textContent = result?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!textContent) {
    throw new Error('Gemini API returned empty response');
  }

  const parsed = JSON.parse(textContent);
  const validated = validateAiResponse(parsed, topicId, topicOptions, language);
  return {
    ...validated,
    source: 'gemini_api'
  };
}

/**
 * Main query processor implementing the 5-step intent-detection pipeline across all topics:
 * Step 1: Local main-topic detection (authoritative)
 * Step 2: Collect relevant options for identified topic
 * Step 3: Send input & scoped options to Gemini
 * Step 4: Validate structured result
 * Step 5: Answer retrieval compatible output
 *
 * @param {Object} options
 * @param {string} options.transcript
 * @param {string} [options.language='te']
 * @param {Object} [options.context]
 * @returns {Promise<Object>}
 */
export async function processAiQuery({ transcript, language = 'te', context = null }) {
  const lang = (language && language.startsWith('en')) ? 'en' : 'te';

  // Step 1: Local main-topic detection (Decided by our system, not Gemini)
  const topicDetection = detectMainTopic(transcript, lang, context);

  // If topic cannot be identified reliably or is ambiguous across topics
  if (topicDetection.status === 'NOT_FOUND') {
    // If local main-topic detection finds no topic, run local fallback to check for personalized schemes or generic unknown
    const fallback = simulateAiQueryUnderstanding(transcript, lang, context);
    return fallback;
  }

  if (topicDetection.status === 'AMBIGUOUS') {
    return {
      status: 'AMBIGUOUS',
      main_topic: null,
      service_id: null,
      requested_field: 'general_information',
      language: lang,
      needs_clarification: true,
      clarification_question: topicDetection.clarificationQuestion,
      category: null,
      search_params: {},
      source: 'local_deterministic'
    };
  }

  // Authoritative locked main topic
  const mainTopic = topicDetection.categoryId;

  // Step 2: Collect the relevant options for the identified topic
  const topicOptions = getTopicOptions(mainTopic);

  // Step 3 & 4: Query Gemini with the scoped topic options, or use deterministic fallback
  const rawKey = (process.env.GEMINI_API_KEY || process.env.AI_API_KEY || '').trim();
  const apiKey = (rawKey && rawKey !== 'your_gemini_api_key_here' && !rawKey.startsWith('your_') && rawKey.length > 10)
    ? rawKey
    : null;

  if (apiKey) {
    try {
      return await callGeminiApi(transcript, mainTopic, topicOptions, lang, context, apiKey);
    } catch (err) {
      console.warn(`[GramAssist AI] Gemini call failed (${err.message}). Safely using deterministic fallback for ${mainTopic}.`);
      const fallback = simulateAiQueryUnderstanding(transcript, lang, context);
      return {
        ...fallback,
        main_topic: mainTopic,
        source: 'local_fallback',
        apiError: err.message
      };
    }
  }

  // Fallback when no Gemini API key configured
  const fallback = simulateAiQueryUnderstanding(transcript, lang, context);
  return {
    ...fallback,
    main_topic: mainTopic
  };
}
