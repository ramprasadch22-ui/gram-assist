// =============================================================================
// GramAssist AI Query Service (Frontend)
// Bridges the user's speech transcript to the AI backend endpoint.
// Translates structured AI output into verified database retrieval payloads.
// Implements safe timeouts, network fallbacks, and schema validation.
// =============================================================================

import {
  SERVICES_CATALOG,
  CATEGORIES,
  INTENTS,
  detectIntent as localRuleDetectIntent
} from './intentDetectionService.js';

/**
 * Mapping from AI requested_field to answerRetrievalService internal intent ID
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
 * Sends the user speech transcript to the server AI endpoint.
 *
 * @param {Object} options
 * @param {string} options.transcript - Transcribed speech
 * @param {string} [options.language='te'] - 'te' or 'en'
 * @param {Object} [options.context] - Follow-up conversation context
 * @param {number} [options.timeoutMs=8000] - Request timeout
 * @returns {Promise<Object>}
 */
export async function queryAiIntent({
  transcript,
  language = 'te',
  context = null,
  timeoutMs = 8000
}) {
  if (!transcript || !transcript.trim()) {
    throw new Error('Transcript is required');
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    const response = await fetch('/api/ai/intent', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        transcript: transcript.trim(),
        language,
        context
      }),
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`Server returned HTTP ${response.status}`);
    }

    const data = await response.json();
    return {
      success: true,
      transcript: transcript.trim(),
      service_id: data.service_id,
      category: data.category || null,
      guidance_message: data.guidance_message || null,
      requested_field: data.requested_field || 'general_information',
      language: data.language || language,
      needs_clarification: Boolean(data.needs_clarification),
      clarification_question: data.clarification_question || null,
      extractedProfile: data.extractedProfile || data.search_params?.profile || {},
      matchedSchemes: data.matchedSchemes || data.search_params?.matchedSchemes || [],
      search_params: data.search_params || {},
      source: data.source || 'gemini_api'
    };
  } catch (err) {
    console.warn('[GramAssist AI Client] Backend call failed, using safe local fallback:', err.message);

    // Fallback directly to local rule-based engine
    const lang = (language && language.startsWith('en')) ? 'en' : 'te';
    const localResult = localRuleDetectIntent(transcript, lang, context);

    if (localResult.status === 'find_schemes') {
      return {
        success: true,
        transcript: transcript.trim(),
        service_id: null,
        category: 'schemes',
        guidance_message: localResult.message?.[lang] || localResult.message?.en || localResult.message?.te || null,
        requested_field: 'find_schemes',
        language: lang,
        needs_clarification: Boolean(localResult.needsClarification),
        clarification_question: localResult.clarificationQuestion || null,
        extractedProfile: localResult.extractedProfile || {},
        matchedSchemes: localResult.matchedSchemes || [],
        search_params: {
          profile: localResult.extractedProfile || {},
          matchedSchemes: localResult.matchedSchemes || []
        },
        source: 'local_fallback',
        isAiFallback: true,
        fallbackReason: err.message
      };
    }

    let requestedField = 'general_information';
    if (localResult.intent) {
      if (localResult.intent.id === 'documents') requestedField = 'required_documents';
      else if (localResult.intent.id === 'eligibility') requestedField = 'eligibility';
      else if (localResult.intent.id === 'procedure' || localResult.intent.id === 'new_application') requestedField = 'application_process';
      else if (localResult.intent.id === 'renewal') requestedField = 'renewal';
      else if (localResult.intent.id === 'status') requestedField = 'status';
    }

    return {
      success: true,
      transcript: transcript.trim(),
      service_id: localResult.service?.id || (localResult.status === 'unknown' ? 'unknown' : null),
      category: localResult.category?.id || null,
      guidance_message: localResult.status === 'category_unsupported'
        ? (localResult.message?.[lang] || localResult.message?.en || localResult.message?.te || null)
        : null,
      requested_field: requestedField,
      language: lang,
      needs_clarification: Boolean(localResult.needsClarification),
      clarification_question: localResult.needsClarification
        ? (localResult.clarificationQuestion || localResult.message?.[lang] || localResult.message?.en || localResult.message?.te || null)
        : null,
      search_params: {},
      source: 'local_fallback',
      isAiFallback: true,
      fallbackReason: err.message
    };
  }
}

/**
 * Translates structured AI output into a normalized intent detection object
 * compatible with answerRetrievalService.getAnswer().
 *
 * @param {Object} aiResult - Output from queryAiIntent()
 * @param {string} [language='te'] - 'te' or 'en'
 * @param {string} [transcript=''] - Original user transcript
 * @returns {Object} Normalized detection result
 */
export function mapAiResultToDetectedResult(aiResult, language = 'te', transcript = '') {
  const lang = (language && language.startsWith('en')) ? 'en' : 'te';
  const resolvedTranscript = transcript || aiResult?.transcript || '';

  if (!aiResult) {
    return {
      transcript: resolvedTranscript,
      status: 'unknown',
      service: null,
      category: null,
      intent: null,
      needsClarification: false,
      message: {
        te: 'మీ అభ్యర్థనను గుర్తించలేకపోయాము.',
        en: 'Could not understand the request.'
      }
    };
  }

  // 0. Personalized Scheme Discovery (find_schemes)
  if (aiResult.requested_field === 'find_schemes') {
    const isClarify = Boolean(aiResult.needs_clarification);
    const clarificationQ = aiResult.clarification_question || (
      lang === 'te'
        ? 'మీకు సరిపోయే పథకాలను సూచించడానికి, మీ వృత్తి లేదా పని ఏమిటో చెప్పండి?'
        : 'To suggest the right schemes for you, please tell us your occupation or profession?'
    );

    return {
      transcript: resolvedTranscript,
      status: 'find_schemes',
      service: null,
      category: {
        id: 'schemes',
        name_te: 'పథకాలు',
        name_en: 'Government Schemes'
      },
      intent: INTENTS.find_schemes || { id: 'find_schemes', label_te: 'పథకాల సిఫార్సులు', label_en: 'Scheme Recommendations' },
      needsClarification: isClarify,
      clarificationQuestion: isClarify ? clarificationQ : null,
      extractedProfile: aiResult.extractedProfile || aiResult.search_params?.profile || {},
      matchedSchemes: aiResult.matchedSchemes || aiResult.search_params?.matchedSchemes || [],
      message: {
        te: isClarify ? clarificationQ : (aiResult.guidance_message || 'మీ వివరాల ఆధారంగా మీకు సంబంధించినవి కాగల పథకాలు గుర్తించబడ్డాయి.'),
        en: isClarify ? clarificationQ : (aiResult.guidance_message || 'Potentially relevant schemes identified based on your details.')
      },
      source: aiResult.source
    };
  }

  // 1. Clarification Required (e.g. broad category like insurance or certificates)
  if (aiResult.needs_clarification) {
    const q = aiResult.clarification_question || (
      lang === 'te'
        ? 'మరింత సమాచారం అవసరం. దయచేసి స్పష్టంగా చెప్పండి.'
        : 'More information needed. Please clarify.'
    );

    const categoryObj = aiResult.category
      ? (CATEGORIES[aiResult.category] || { id: aiResult.category, name_te: aiResult.category, name_en: aiResult.category })
      : null;

    return {
      transcript: resolvedTranscript,
      status: 'unclear_intent',
      service: null,
      category: categoryObj,
      intent: null,
      needsClarification: true,
      clarificationQuestion: q,
      message: {
        te: q,
        en: q
      },
      source: aiResult.source
    };
  }

  // 2. Specific guidance for category-recognized but out-of-scope services (e.g. vehicle insurance)
  if (aiResult.guidance_message) {
    const categoryObj = aiResult.category
      ? (CATEGORIES[aiResult.category] || { id: aiResult.category, name_te: aiResult.category, name_en: aiResult.category })
      : null;

    return {
      transcript: resolvedTranscript,
      status: 'unknown',
      service: null,
      category: categoryObj,
      intent: null,
      needsClarification: false,
      message: {
        te: aiResult.guidance_message,
        en: aiResult.guidance_message
      },
      source: aiResult.source
    };
  }

  // 3. Unknown Service / Non-existent Service
  if (!aiResult.service_id || aiResult.service_id === 'unknown') {
    return {
      transcript: resolvedTranscript,
      status: 'unknown',
      service: null,
      category: null,
      intent: null,
      needsClarification: false,
      message: {
        te: 'మీరు అడిగిన సేవ లేదా పథకం మా అధికారిక వ్యవస్థలో అందుబాటులో లేదు. దయచేసి నిర్దిష్ట సేవ పేరుతో మళ్ళీ ప్రయత్నించండి.',
        en: 'The requested service or scheme is not recognized in our database. Please specify an available government service.'
      },
      source: aiResult.source
    };
  }

  // 4. Find service in verified catalog
  const service = SERVICES_CATALOG.find((s) => s.id === aiResult.service_id);
  if (!service) {
    return {
      transcript: resolvedTranscript,
      status: 'unknown',
      service: null,
      category: null,
      intent: null,
      needsClarification: false,
      message: {
        te: 'ఈ సేవకు సంబంధించిన సమాచారం అందుబాటులో లేదు.',
        en: 'Information for this service is not available.'
      },
      source: aiResult.source
    };
  }

  const category = CATEGORIES[service.categoryId] || {
    id: service.categoryId,
    name_te: service.categoryId,
    name_en: service.categoryId
  };

  const mappedIntentId = FIELD_TO_INTENT_MAP[aiResult.requested_field] || 'general_info';
  const intent = INTENTS[mappedIntentId] || INTENTS.general_info;

  // Check if this intent is supported by this service
  const isSupported = !service.supportedIntents || service.supportedIntents.includes(mappedIntentId);

  return {
    transcript: resolvedTranscript,
    status: isSupported ? 'matched' : 'unsupported_intent',
    service: {
      id: service.id,
      name_te: service.name_te,
      name_en: service.name_en
    },
    category: {
      id: category.id,
      name_te: category.name_te,
      name_en: category.name_en
    },
    intent: {
      id: intent.id,
      label_te: intent.label_te,
      label_en: intent.label_en
    },
    needsClarification: false,
    message: {
      te: isSupported
        ? `${service.name_te} — ${intent.label_te}`
        : `${service.name_te} కు ఈ చర్య వర్తించదు.`,
      en: isSupported
        ? `${service.name_en} — ${intent.label_en}`
        : `This action is not applicable for ${service.name_en}.`
    },
    source: aiResult.source,
    search_params: aiResult.search_params || {}
  };
}
