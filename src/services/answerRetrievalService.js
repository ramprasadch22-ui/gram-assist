// =============================================================================
// GramAssist Answer Retrieval Service
// Retrieves verified civic guidance from domain data sources based on detected intent.
// 100% data-driven, zero external network calls, zero AI fabrication.
// Sources: certificatesPrototype.js, bankingPrototype.js, insurancePrototype.js,
//          prototypeSchemes.js, knowledgeBase.json
// =============================================================================

import {
  INCOME_CERTIFICATE_DATA,
  CASTE_CERTIFICATE_DATA,
  RESIDENCE_NATIVITY_CERTIFICATE_DATA,
  BIRTH_CERTIFICATE_DATA,
  DEATH_CERTIFICATE_DATA,
  FAMILY_MEMBER_CERTIFICATE_DATA
} from '../data/certificatesPrototype.js';

import { getBankingData } from '../data/bankingPrototype.js';
import knowledgeBase from '../data/knowledgeBase.json' with { type: 'json' };

import {
  CROP_INSURANCE_DATA,
  LIFE_INSURANCE_DATA,
  HEALTH_INSURANCE_DATA
} from '../data/insurancePrototype.js';

import { SCHEMES_CATALOG } from '../data/prototypeSchemes.js';
import { getSchemesApplicationProblems } from '../data/schemesApplicationProblems.js';

/**
 * Maps certificate service IDs to their corresponding data objects
 */
const CERTIFICATES_DATA_MAP = {
  income_certificate: INCOME_CERTIFICATE_DATA,
  caste_certificate: CASTE_CERTIFICATE_DATA,
  residence_certificate: RESIDENCE_NATIVITY_CERTIFICATE_DATA,
  residence_nativity_certificate: RESIDENCE_NATIVITY_CERTIFICATE_DATA,
  birth_certificate: BIRTH_CERTIFICATE_DATA,
  death_certificate: DEATH_CERTIFICATE_DATA,
  family_member_certificate: FAMILY_MEMBER_CERTIFICATE_DATA
};

/**
 * Maps insurance service IDs to their corresponding data objects
 */
const INSURANCE_DATA_MAP = {
  crop_insurance: CROP_INSURANCE_DATA,
  life_insurance: LIFE_INSURANCE_DATA,
  health_insurance: HEALTH_INSURANCE_DATA
};

/**
 * Helper to safely extract a bilingual string from a node
 * @param {Object|string} node - { te: '...', en: '...' } or string
 * @param {string} lang - 'te' or 'en'
 * @returns {string}
 */
function resolveText(node, lang = 'te') {
  if (!node) return '';
  if (typeof node === 'string') return node;
  return node[lang] || node.te || node.en || '';
}

/**
 * Formats a clean, conversational text string suitable for speech synthesis
 */
function buildSpokenText({ title, summary, keyPoints, whereToApply, note }, lang) {
  const parts = [];

  if (title) parts.push(title);
  if (summary) parts.push(summary);

  if (keyPoints && keyPoints.length > 0) {
    // Include all key points so automatic speech and replay match the displayed answer
    const speakPoints = keyPoints.map((p, idx) => {
      const clean = typeof p === 'string' ? p : `${p.label}: ${p.value}`;
      return `${idx + 1}. ${clean}`;
    });
    parts.push(speakPoints.join('. '));
  }

  if (whereToApply) {
    const prefix = lang === 'te' ? 'దరఖాస్తు కేంద్రం: ' : 'Where to apply: ';
    parts.push(prefix + whereToApply);
  }

  if (note) {
    const notePrefix = lang === 'te' ? 'ముఖ్య గమనిక: ' : 'Important note: ';
    parts.push(notePrefix + note);
  }

  return parts.filter(Boolean).join('. ').replace(/\s+/g, ' ').trim();
}

/**
 * Collects document checklist items across all certificate document schemas
 */
function extractCertificateDocumentItems(docs, lang) {
  if (!docs) return [];
  const formatItem = (it) => {
    const name = resolveText(it.name, lang);
    const desc = resolveText(it.desc, lang);
    return desc ? `${name} — ${desc}` : name;
  };

  if (Array.isArray(docs.items) && docs.items.length > 0) {
    return docs.items.map(formatItem).filter(Boolean);
  }

  const collected = [];
  // Residence / Nativity schema
  if (docs.residenceDocs?.items || docs.nativityDocs?.items) {
    for (const group of [docs.residenceDocs, docs.nativityDocs]) {
      if (!group?.items) continue;
      const groupLabel = resolveText(group.title, lang);
      group.items.forEach((it) => {
        const formatted = formatItem(it);
        if (formatted) {
          collected.push(groupLabel ? `${groupLabel}: ${formatted}` : formatted);
        }
      });
    }
    return collected;
  }

  // Birth / Death schema (institutional + home + generalRecords)
  for (const key of ['institutionalBirths', 'homeBirths', 'institutionalDeaths', 'homeDeaths']) {
    if (docs[key]) {
      const t = resolveText(docs[key].title, lang);
      const d = resolveText(docs[key].desc, lang);
      if (t || d) collected.push(t && d ? `${t} — ${d}` : (t || d));
    }
  }
  if (Array.isArray(docs.generalRecords)) {
    docs.generalRecords.forEach((it) => {
      const formatted = formatItem(it);
      if (formatted) collected.push(formatted);
    });
  }
  return collected;
}

/**
 * Retrieves answers for Certificate queries
 */
function retrieveCertificateAnswer(serviceId, intentId, lang) {
  const data = CERTIFICATES_DATA_MAP[serviceId];
  if (!data) return null;

  const serviceTitle = resolveText(data.title, lang);
  const channelsText = (data.eligibilityChannels?.channels || []).map((c) => resolveText(c.name, lang)).filter(Boolean).join(', ');

  // 1. Documents Checklist
  if (intentId === 'documents') {
    const intro = resolveText(data.documents?.intro, lang);
    const items = extractCertificateDocumentItems(data.documents, lang);
    const note = resolveText(data.documents?.note, lang);

    return {
      status: 'found',
      title: `${serviceTitle} — ${lang === 'te' ? 'కావాల్సిన పత్రాలు' : 'Required Documents'}`,
      summary: intro || (lang === 'te' ? 'ఈ సర్టిఫికెట్ కొరకు సమర్పించాల్సిన పత్రాలు:' : 'Documents required for this certificate:'),
      keyPoints: items,
      note,
      whereToApply: channelsText
    };
  }

  // 2. Eligibility & Authorities
  if (intentId === 'eligibility') {
    const elig = data.eligibilityChannels;
    const guidanceTitle = resolveText(elig?.eligibilityGuidance?.title, lang) || resolveText(elig?.title, lang);
    const guidanceDesc = resolveText(elig?.eligibilityGuidance?.desc, lang);
    const guidanceNote = resolveText(elig?.eligibilityGuidance?.note, lang);
    const prereqTitle = resolveText(elig?.prerequisite?.title, lang);
    const prereqDesc = resolveText(elig?.prerequisite?.desc, lang);
    const authority = resolveText(elig?.issuingAuthority?.mandal, lang) || resolveText(elig?.issuingAuthority?.desc, lang);

    const points = [guidanceDesc, guidanceNote].filter(Boolean);
    if (prereqTitle || prereqDesc) {
      points.push(prereqTitle && prereqDesc ? `${prereqTitle}: ${prereqDesc}` : (prereqTitle || prereqDesc));
    }
    if (authority) {
      points.push((lang === 'te' ? 'జారీ చేసే అధికారి: ' : 'Issuing Authority: ') + authority);
    }

    return {
      status: 'found',
      title: `${serviceTitle} — ${lang === 'te' ? 'అర్హత నిబంధనలు' : 'Eligibility Guidance'}`,
      summary: guidanceTitle,
      keyPoints: points,
      whereToApply: channelsText
    };
  }

  // 3. Application Procedure / Steps / New Application
  if (intentId === 'procedure' || intentId === 'new_application') {
    const subtitle = resolveText(data.steps?.subtitle, lang);
    const stepsList = (data.steps?.list || []).map((s) => {
      const title = resolveText(s.title, lang);
      const desc = resolveText(s.desc, lang);
      return `${lang === 'te' ? 'దశ' : 'Step'} ${s.step}: ${title} — ${desc}`;
    });
    const fee = resolveText(data.timelineFeesValidity?.feePolicy?.desc, lang) || resolveText(data.timelineFeesValidity?.feePolicy, lang);

    return {
      status: 'found',
      title: `${serviceTitle} — ${lang === 'te' ? 'దరఖాస్తు విధానం' : 'Application Procedure'}`,
      summary: subtitle || (lang === 'te' ? 'దశలవారీ దరఖాస్తు విధానం:' : 'Step-by-step application process:'),
      keyPoints: stepsList,
      note: fee ? `${lang === 'te' ? 'రుసుము విధానం: ' : 'Fee Policy: '}${fee}` : '',
      whereToApply: channelsText
    };
  }

  // 4. Renewal
  if (intentId === 'renewal') {
    // Only income certificate has seasonal 1-year validity in AP
    if (serviceId === 'income_certificate') {
      const validityText = resolveText(data.timelineFeesValidity?.validity?.desc, lang) || resolveText(data.timelineFeesValidity?.validity, lang);
      return {
        status: 'found',
        title: `${serviceTitle} — ${lang === 'te' ? 'చెల్లుబాటు & రెన్యూవల్' : 'Validity & Renewal'}`,
        summary: validityText,
        keyPoints: [
          lang === 'te'
            ? 'ఆదాయ సర్టిఫికెట్ జారీ చేసిన తేదీ నుండి 1 సంవత్సరం వరకు చెల్లుబాటు అవుతుంది.'
            : 'Income Certificate is valid for 1 year from the date of issue.',
          lang === 'te'
            ? 'గడువు ముగిసిన తర్వాత, తాజా ఆర్థిక సంవత్సర ఆదాయ ఆధారాలతో సచివాలయం లేదా మీసేవ ద్వారా కొత్తగా దరఖాస్తు చేసుకోవాలి.'
            : 'After expiration, submit a fresh application with current financial year records via Sachivalayam or MeeSeva.'
        ],
        whereToApply: channelsText
      };
    }

    // For vital/permanent certificates (birth, death, caste, nativity)
    return {
      status: 'unsupported',
      title: serviceTitle,
      summary: lang === 'te' ? 'రెన్యూవల్ వర్తించదు' : 'Renewal Not Applicable',
      keyPoints: [
        lang === 'te'
          ? 'ఈ ధ్రువీకరణ పత్రానికి ఎలాంటి గడువు ముగింపు ఉండదు; ఇది శాశ్వతమైనది.'
          : 'This certificate does not expire; it has permanent validity.',
        lang === 'te'
          ? 'ఒరిజినల్ పత్రం పోయినట్లయితే రశీదు నంబరుతో రెండవ కాపీ (Second Copy) తీసుకోవచ్చు.'
          : 'If lost or damaged, a certified second copy or reprint can be requested.'
      ],
      message: lang === 'te'
        ? `${serviceTitle} కు రెన్యూవల్ అవసరం లేదు; ఇది శాశ్వతమైనది.`
        : `${serviceTitle} does not expire and does not require renewal.`
    };
  }

  // 5. Status & Delays
  if (intentId === 'status') {
    const issues = data.problemsSafety?.commonIssues || [];
    const statusIssues = issues.filter((iss) => ['delay', 'delayed_case', 'rejected', 'family_dispute'].includes(iss.id));
    const selectedIssues = statusIssues.length > 0 ? statusIssues : issues;
    const timelineDesc = resolveText(data.timelineFeesValidity?.timeline?.desc, lang) || resolveText(data.timelineFeesValidity?.timeline, lang);
    const grievanceSteps = (data.problemsSafety?.grievanceHierarchy?.steps || []).slice(0, 2).map((st) => {
      const name = resolveText(st.name, lang);
      const desc = resolveText(st.desc, lang);
      return `${name}: ${desc}`;
    });

    const points = [
      ...selectedIssues.map((iss) => `${resolveText(iss.title, lang)}: ${resolveText(iss.remedy, lang)}`),
      ...grievanceSteps
    ].filter(Boolean);

    return {
      status: 'found',
      title: `${serviceTitle} — ${lang === 'te' ? 'దరఖాస్తు స్థితి & ఆలస్యం' : 'Application Status & Tracking'}`,
      summary: timelineDesc || resolveText(data.problemsSafety?.subtitle, lang),
      keyPoints: points,
      whereToApply: channelsText
    };
  }

  // 6. Correction / Updating Details
  if (intentId === 'correction') {
    const issues = data.problemsSafety?.commonIssues || [];
    const corrIssues = issues.filter((iss) => ['clerical_error', 'name_inclusion', 'address_mismatch', 'family_dispute'].includes(iss.id));
    const selectedIssues = corrIssues.length > 0 ? corrIssues : issues;
    const grievanceSteps = (data.problemsSafety?.grievanceHierarchy?.steps || []).slice(0, 1).map((st) => {
      const name = resolveText(st.name, lang);
      const desc = resolveText(st.desc, lang);
      return `${name}: ${desc}`;
    });

    const points = [
      ...selectedIssues.map((iss) => `${resolveText(iss.title, lang)} — ${resolveText(iss.remedy, lang)}`),
      ...grievanceSteps
    ].filter(Boolean);

    return {
      status: 'found',
      title: `${serviceTitle} — ${lang === 'te' ? 'సవరణ లేదా వివరాల మార్పు' : 'Correction / Details Update'}`,
      summary: resolveText(data.problemsSafety?.subtitle, lang) || resolveText(data.about?.subtitle, lang),
      keyPoints: points,
      whereToApply: channelsText
    };
  }

  // 7. General Information
  const about = data.about || {};
  const points = [];

  const def = resolveText(about.definition?.desc, lang) || resolveText(about.definition, lang);
  if (def) points.push(def);

  // Residence / Nativity concepts
  for (const conceptKey of ['residenceConcept', 'nativityConcept', 'registrationVsCertificate']) {
    if (about[conceptKey]) {
      const t = resolveText(about[conceptKey].title, lang);
      const d = resolveText(about[conceptKey].desc, lang) || resolveText(about[conceptKey].registration?.desc, lang);
      if (d) points.push(t ? `${t}: ${d}` : d);
    }
  }

  // Common uses (items array or desc)
  if (Array.isArray(about.commonUses?.items) && about.commonUses.items.length > 0) {
    const usesText = about.commonUses.items.slice(0, 3).map((u) => resolveText(u.title, lang) || resolveText(u.desc, lang)).filter(Boolean).join(', ');
    if (usesText) {
      points.push(`${resolveText(about.commonUses.title, lang) || (lang === 'te' ? 'ప్రధాన ఉపయోగాలు' : 'Common Uses')}: ${usesText}`);
    }
  } else {
    const usesDesc = resolveText(about.commonUses?.desc, lang);
    if (usesDesc) points.push(usesDesc);
  }

  // Important boundaries / policy notes
  for (const noteKey of ['importantBoundary', 'criticalWarning', 'criticalLegalBoundary', 'statutoryFrameworkNote', 'causeOfDeathClarification', 'noRigidRuleNote', 'keyBoundary']) {
    if (about[noteKey]) {
      const nd = resolveText(about[noteKey].desc, lang) || resolveText(about[noteKey], lang);
      if (nd) {
        points.push(nd);
        break;
      }
    }
  }

  return {
    status: 'found',
    title: serviceTitle,
    summary: resolveText(about.subtitle, lang) || resolveText(data.subtitle, lang),
    keyPoints: points.filter(Boolean),
    whereToApply: channelsText
  };
}

/**
 * Retrieves answers for Banking queries
 */
function retrieveBankingAnswer(serviceId, intentId, lang, queryText = '') {
  const bankingData = getBankingData(lang);

  // Check knowledgeBase.json + bankingData for bank account opening
  if (serviceId === 'new_account') {
    const kbEntry = knowledgeBase.entries.find((e) => e.id === 'bank_account_opening');
    if (kbEntry && kbEntry.intents) {
      const title = kbEntry['title_' + lang] || kbEntry.title_te;

      // Documents for Bank Account
      if (intentId === 'documents') {
        const docIntent = kbEntry.intents.documents;
        const items = (docIntent.items || []).map((it) => it['name_' + lang] || it.name_te);
        return {
          status: 'found',
          title: `${title} — ${lang === 'te' ? 'కావాల్సిన పత్రాలు' : 'Required Documents'}`,
          summary: docIntent['answer_' + lang] || docIntent.answer_te,
          keyPoints: items,
          note: kbEntry.important_notes?.[lang] || ''
        };
      }

      // Procedure / Steps / New Account Opening
      if (intentId === 'procedure' || intentId === 'new_application') {
        const stepIntent = kbEntry.intents.steps;
        const steps = (stepIntent.steps_list || []).map((s) => {
          const txt = s['text_' + lang] || s.text_te;
          return `${lang === 'te' ? 'దశ' : 'Step'} ${s.step_number}: ${txt}`;
        });
        const whereTxt = kbEntry.intents.where?.[`answer_${lang}`] || '';
        return {
          status: 'found',
          title: `${title} — ${lang === 'te' ? 'ఖాతా తెరవడం ఎలా' : 'How to Open an Account'}`,
          summary: stepIntent['answer_' + lang] || stepIntent.answer_te,
          keyPoints: steps,
          whereToApply: whereTxt,
          note: kbEntry.important_notes?.[lang] || ''
        };
      }

      // Eligibility
      if (intentId === 'eligibility') {
        const eligIntent = kbEntry.intents.eligibility;
        return {
          status: 'found',
          title: `${title} — ${lang === 'te' ? 'అర్హత నిబంధనలు' : 'Eligibility'}`,
          summary: eligIntent['answer_' + lang] || eligIntent.answer_te,
          keyPoints: [kbEntry.important_notes?.[lang] || ''],
          whereToApply: kbEntry.intents.where?.[`answer_${lang}`] || ''
        };
      }

      // General Information for Bank Account
      const acctTypes = (bankingData?.newAccount?.accountTypes || []).map((t) => `${t.title}: ${t.purpose}`);
      const defaultDocs = bankingData?.newAccount?.defaultGeneralGuidance?.documents?.slice(0, 2) || [];
      return {
        status: 'found',
        title,
        summary: kbEntry['summary_' + lang] || kbEntry.summary_te || '',
        keyPoints: acctTypes.length > 0 ? acctTypes : defaultDocs,
        whereToApply: kbEntry.intents.where?.[`answer_${lang}`] || bankingData?.newAccount?.defaultGeneralGuidance?.where || '',
        note: kbEntry.important_notes?.[lang] || bankingData?.newAccount?.defaultGeneralGuidance?.importantInfo || ''
      };
    }
  }

  if (!bankingData) return null;

  // KYC
  if (serviceId === 'kyc') {
    const kyc = bankingData.kyc;
    const title = lang === 'te' ? 'బ్యాంక్ కేవైసీ (KYC) మార్గదర్శకాలు' : 'Bank KYC Guidelines';

    if (intentId === 'documents') {
      return {
        status: 'found',
        title: `${title} — ${lang === 'te' ? 'కావాల్సిన పత్రాలు (OVD)' : 'Required Documents (OVD)'}`,
        summary: lang === 'te' ? 'RBI అధికారికంగా ఆమోదించిన వ్యక్తిగత ధ్రువీకరణ పత్రాలు:' : 'Officially Valid Documents (OVD) accepted by RBI:',
        keyPoints: kyc.documents || []
      };
    }

    if (intentId === 'status') {
      const kycProblems = (kyc.problems || []).map((p) => {
        const firstStep = p.steps?.[0] ? ` — ${p.steps[0]}` : '';
        return `${p.title}: ${p.issue}${firstStep}`;
      });
      return {
        status: 'found',
        title: `${title} — ${lang === 'te' ? 'కేవైసీ స్థితి & సమస్యలు' : 'KYC Status & Issues'}`,
        summary: kyc.updateProcess?.where || (lang === 'te' ? 'పెండింగ్, తిరస్కరణ లేదా ఖాతా పరిమితి సమస్యల మార్గదర్శకం:' : 'Guidance for pending, rejected, or restricted KYC accounts:'),
        keyPoints: kycProblems
      };
    }

    if (intentId === 'general_info') {
      const whyLines = (kyc.whatIsKyc?.whyNeeded || '').split('\n\n').map((s) => s.trim()).filter(Boolean);
      return {
        status: 'found',
        title,
        summary: kyc.whatIsKyc?.explanation || '',
        keyPoints: whyLines.length > 0 ? whyLines : (kyc.documents || []).slice(0, 3),
        whereToApply: kyc.updateProcess?.where || ''
      };
    }

    // Procedure / Correction
    return {
      status: 'found',
      title: `${title} — ${lang === 'te' ? 'అప్‌డేట్ విధానం' : 'Update Process'}`,
      summary: kyc.updateProcess?.where || '',
      keyPoints: kyc.updateProcess?.steps || []
    };
  }

  // ATM / Debit Card
  if (serviceId === 'atm_card') {
    const atm = bankingData.atmDebitCard;
    const isPinQuery = /పిన్|pin/i.test(queryText);
    const isRetained = /ఇరుక్కు|చిక్కు|లోపలే|ఉండిపోయి|బయటకు\s*రాలే|stuck|retained|swallowed/i.test(queryText);
    const isLostQuery = !isRetained && /పోయి|పోయిన|దొంగిలించ|బ్లాక్|lost|stolen|block/i.test(queryText);
    const isCashNotDispensed = /డబ్బులు?\s*కట్|డబ్బు\s*కట్|నగదు\s*రాలేదు|తక్కువ\s*నగదు|కట్\s*అయి|not dispensed|deducted|less cash|partial/i.test(queryText);
    const isNotWorking = /పని\s*చేయ|పనిచేయ|తిరస్క|not working|declined|expired|damaged/i.test(queryText);
    const isSafetyOrStatus = intentId === 'status' || /అనుమతి లేని|భద్రత|ఫిర్యాదు|unauthorized|safety|grievance/i.test(queryText);

    if (isPinQuery && atm?.pinGuidance) {
      const title = lang === 'te' ? 'ఏటీఎం పిన్ జనరేషన్ & రీసెట్' : 'ATM PIN Generation & Reset';
      return {
        status: 'found',
        title,
        summary: atm.pinGuidance.whatToDo || atm.pinGuidance.explanation || '',
        keyPoints: [
          ...(atm.pinGuidance.options || []).map((opt) => `${lang === 'te' ? 'మార్గాలు' : 'Options'}: ${opt}`),
          atm.pinGuidance.wrongPinWarning,
          atm.pinGuidance.criticalSafety
        ].filter(Boolean),
        note: atm.pinGuidance.optionsNote || ''
      };
    }

    if (isRetained && atm?.cardRetainedGuidance) {
      const cr = atm.cardRetainedGuidance;
      return {
        status: 'found',
        title: cr.title || (lang === 'te' ? 'ATMలో కార్డ్ ఇరుక్కుంది' : 'ATM Card Retained in Machine'),
        summary: cr.explanation || '',
        keyPoints: cr.steps || [],
        note: cr.warning || ''
      };
    }

    if (isLostQuery && atm?.cardLostGuidance) {
      const title = lang === 'te' ? 'ఏటీఎం కార్డ్ బ్లాకింగ్ & భద్రత' : 'ATM Card Lost / Blocking & Safety';
      return {
        status: 'found',
        title,
        summary: atm.cardLostGuidance.urgentAction || '',
        keyPoints: atm.cardLostGuidance.steps || [],
        note: atm.cardLostGuidance.contactWarning || ''
      };
    }

    if (isCashNotDispensed && atm?.cashNotDispensedGuidance) {
      const cnd = atm.cashNotDispensedGuidance;
      return {
        status: 'found',
        title: lang === 'te' ? 'ఏటీఎంలో నగదు రాకపోవడం — ఫిర్యాదు & RBI నిబంధన' : 'ATM Cash Not Dispensed — Complaint & RBI Rule',
        summary: cnd.scenarioA?.action || '',
        keyPoints: [
          cnd.scenarioA?.rbiRule,
          cnd.scenarioA?.compensation,
          cnd.scenarioB ? `${cnd.scenarioB.title}: ${cnd.scenarioB.action}` : '',
          cnd.detailsToKeep?.items?.length ? `${cnd.detailsToKeep.title} ${cnd.detailsToKeep.items.slice(0, 4).join(', ')}` : ''
        ].filter(Boolean)
      };
    }

    if (isNotWorking && atm?.cardNotWorkingGuidance) {
      const cnw = atm.cardNotWorkingGuidance;
      return {
        status: 'found',
        title: lang === 'te' ? 'ఏటీఎం కార్డ్ పని చేయకపోవడం — కారణాలు & పరిష్కారం' : 'ATM Card Not Working — Reasons & Action',
        summary: cnw.explanation || '',
        keyPoints: [
          ...(cnw.possibleReasons || []).slice(0, 4),
          cnw.action
        ].filter(Boolean),
        note: cnw.usageControls || ''
      };
    }

    if (isSafetyOrStatus && atm?.unauthorizedSafetyGuidance) {
      const usg = atm.unauthorizedSafetyGuidance;
      return {
        status: 'found',
        title: lang === 'te' ? 'ఏటీఎం భద్రత & ఫిర్యాదుల పరిష్కారం' : 'ATM Safety & Grievance Redressal',
        summary: usg.unauthorized?.action || '',
        keyPoints: [
          ...(usg.unauthorized?.steps || []),
          ...(usg.grievance?.steps || [])
        ].filter(Boolean),
        note: usg.grievance?.helpline || ''
      };
    }

    // New card / General ATM guidance
    const title = lang === 'te' ? 'ఏటీఎం / డెబిట్ కార్డు సేవలు' : 'ATM / Debit Card Services';
    return {
      status: 'found',
      title,
      summary: atm?.newCardGuidance?.whatToDo || atm?.newCardGuidance?.explanation || '',
      keyPoints: [
        ...(atm?.newCardGuidance?.channels || []),
        atm?.pinGuidance?.whatToDo,
        atm?.cardLostGuidance?.urgentAction
      ].filter(Boolean),
      note: atm?.newCardGuidance?.importantNote || ''
    };
  }

  // Deposit & Withdrawal
  if (serviceId === 'deposit_withdrawal') {
    const dw = bankingData.depositWithdrawal;
    const isProblem = intentId === 'status' || /సమస్య|రాలేదు|రసీదు|కట్|తక్కువ|problem|issue|missing|wrong/i.test(queryText);
    const isMitra = /మిత్ర|బీసీ|వేలిముద్ర|aeps|mitra|bc|csp/i.test(queryText);
    const isCdm = /మెషిన్|సీడీఎం|cdm|machine/i.test(queryText);
    const isDeposit = /జమ|వేయ|డిపాజిట్|deposit/i.test(queryText) && !/తీయ|విత్‌డ్రా|withdraw/i.test(queryText);
    const isWithdraw = /తీయ|విత్‌డ్రా|డ్రా|withdraw/i.test(queryText) && !/జమ|వేయ|డిపాజిట్|deposit/i.test(queryText);

    if (isProblem && dw?.cashProblems) {
      return {
        status: 'found',
        title: lang === 'te' ? 'నగదు డిపాజిట్ / విత్‌డ్రా సమస్యలు & పరిష్కారం' : 'Deposit & Withdrawal Issues — Resolution',
        summary: dw.cashProblems.grievance?.title || (lang === 'te' ? 'నగదు లావాదేవీ సమస్యలు ఎదురైతే:' : 'Steps for cash transaction issues:'),
        keyPoints: [
          ...(dw.cashProblems.scenarios || []).slice(0, 3).map((s) => `${s.title}: ${s.action}`),
          ...(dw.cashProblems.grievance?.steps || []).slice(0, 2)
        ].filter(Boolean),
        note: dw.cashProblems.grievance?.helpline || ''
      };
    }

    if (isMitra && dw?.bankMitraBc) {
      return {
        status: 'found',
        title: lang === 'te' ? 'బ్యాంక్ మిత్ర / BC కేంద్రం ద్వారా నగదు సేవలు' : 'Bank Mitra / BC Cash Services',
        summary: dw.bankMitraBc.explanation || '',
        keyPoints: [
          ...(dw.bankMitraBc.services || []),
          dw.bankMitraBc.aepsNote
        ].filter(Boolean),
        note: (dw.bankMitraBc.safetyTips || []).slice(0, 2).join(' ')
      };
    }

    if (isCdm && dw?.cdmDeposit) {
      return {
        status: 'found',
        title: lang === 'te' ? 'క్యాష్ డిపాజిట్ మెషిన్ (CDM) ద్వారా డబ్బు జమ' : 'Cash Deposit Machine (CDM) Deposit',
        summary: dw.cdmDeposit.explanation || '',
        keyPoints: dw.cdmDeposit.steps || [],
        note: dw.cdmDeposit.cdmFailure || dw.cdmDeposit.limitsChargesNote || ''
      };
    }

    if (intentId === 'documents') {
      return {
        status: 'found',
        title: lang === 'te' ? 'డిపాజిట్ & విత్‌డ్రాయల్ — అవసరమైన వివరాలు' : 'Deposit & Withdrawal — Required Information',
        summary: dw?.branchWithdraw?.whatToCarry || (lang === 'te' ? 'ఖాతాలో డబ్బు జమ చేయడానికి లేదా తీసుకోవడానికి:' : 'Required for branch cash transactions:'),
        keyPoints: [
          ...(dw?.branchDeposit?.neededInfo || []),
          dw?.branchDeposit?.passbookNote,
          dw?.branchDeposit?.largeDepositWarning
        ].filter(Boolean),
        note: dw?.branchWithdraw?.afterWithdrawal || ''
      };
    }

    if (isDeposit && dw?.branchDeposit) {
      return {
        status: 'found',
        title: lang === 'te' ? 'బ్యాంక్ ఖాతాలో డబ్బు జమ చేయడం (Deposit)' : 'Cash Deposit at Bank Branch',
        summary: dw.branchDeposit.explanation || '',
        keyPoints: dw.branchDeposit.steps || [],
        whereToApply: lang === 'te' ? 'బ్యాంకు శాఖ కౌంటర్, CDM మెషిన్ లేదా అధీకృత బ్యాంక్ మిత్ర' : 'Bank Branch Counter, CDM, or Bank Mitra',
        note: dw.branchDeposit.verification || ''
      };
    }

    if (isWithdraw && dw?.branchWithdraw) {
      return {
        status: 'found',
        title: lang === 'te' ? 'బ్యాంక్ ఖాతా నుండి డబ్బు తీయడం (Withdrawal)' : 'Cash Withdrawal from Bank Account',
        summary: dw.branchWithdraw.explanation || '',
        keyPoints: [
          ...(dw.branchWithdraw.methods || []).map((m) => `${lang === 'te' ? 'పద్ధతి' : 'Method'}: ${m}`),
          dw.branchWithdraw.whatToCarry,
          dw.atmWithdraw?.explanation
        ].filter(Boolean),
        whereToApply: lang === 'te' ? 'బ్యాంకు శాఖ, ATM లేదా బ్యాంక్ మిత్ర (AePS)' : 'Bank Branch, ATM, or Bank Mitra (AePS)',
        note: dw.branchWithdraw.afterWithdrawal || ''
      };
    }

    // General deposit & withdrawal overview
    return {
      status: 'found',
      title: lang === 'te' ? 'బ్యాంకులో డిపాజిట్ & విత్‌డ్రావల్ సేవలు' : 'Bank Deposit & Withdrawal Services',
      summary: dw?.branchDeposit?.explanation || '',
      keyPoints: [
        ...(dw?.branchDeposit?.steps || []).slice(0, 2),
        dw?.branchWithdraw?.explanation,
        dw?.bankMitraBc?.explanation,
        dw?.atmWithdraw?.explanation
      ].filter(Boolean),
      whereToApply: lang === 'te' ? 'బ్యాంకు శాఖ కౌంటర్, CDM, ATM లేదా బ్యాంక్ మిత్ర' : 'Bank Branch, CDM, ATM, or Bank Mitra',
      note: dw?.branchWithdraw?.afterWithdrawal || ''
    };
  }

  // UPI & Phone Banking
  if (serviceId === 'upi_phone') {
    const upi = bankingData.upiPhoneBanking;
    const isPinOrQr = intentId === 'correction' || /పిన్|క్యూఆర్|మార్చ|pin|qr|reset|change/i.test(queryText);
    const isFailedOrWrong = intentId === 'status' || /పెండింగ్|కట్|రాలేదు|విఫల|తప్పు|ఫిర్యాదు|pending|failed|debited|wrong|complaint/i.test(queryText);
    const isSetup = intentId === 'new_application' || /కొత్త|సెటప్|ప్రారంభ|రిజిస్టర్|123pay|setup|start|register|install/i.test(queryText);
    const isPhoneBanking = /ఫోన్\s*బ్యాంకింగ్|మొబైల్\s*బ్యాంకింగ్|phone banking|mobile banking|ussd/i.test(queryText);
    const isSendReceive = /పంప|రావ|చెల్లింపు|డబ్బు|send|pay|receive/i.test(queryText);

    if (isFailedOrWrong) {
      const target = /తప్పు|wrong/i.test(queryText) ? upi?.wrongPayment : (
        /కట్|debited/i.test(queryText) ? upi?.debitedNotReceived : upi?.paymentFailedPending
      );
      return {
        status: 'found',
        title: target?.title || (lang === 'te' ? 'UPI చెల్లింపు సమస్యలు & ఫిర్యాదు' : 'UPI Payment Issues & Complaint Help'),
        summary: target?.scenario || target?.reality || target?.differenceTitle || '',
        keyPoints: [
          ...(target?.steps || target?.actionSteps || target?.tatRules || []).slice(0, 3),
          ...(upi?.complaintHelp?.steps || []).slice(0, 2)
        ].filter(Boolean),
        note: upi?.complaintHelp?.helpline || target?.warning || ''
      };
    }

    if (isPinOrQr && upi?.upiPinQrSafety) {
      return {
        status: 'found',
        title: upi.upiPinQrSafety.title,
        summary: upi.upiPinQrSafety.pinComparisonTitle || '',
        keyPoints: [
          ...(upi.upiPinQrSafety.pins || []).map((p) => `${p.name}: ${p.use}`),
          ...(upi.upiPinQrSafety.qrSafety || []).slice(0, 2),
          upi.upiPinQrSafety.collectRequest
        ].filter(Boolean),
        note: upi.upiPinQrSafety.warning || ''
      };
    }

    if (isPhoneBanking && upi?.phoneMobileBanking) {
      return {
        status: 'found',
        title: upi.phoneMobileBanking.title,
        summary: upi.phoneMobileBanking.channelsTitle || '',
        keyPoints: [
          ...(upi.phoneMobileBanking.channels || []).map((c) => `${c.name}: ${c.desc}`),
          ...(upi.phoneMobileBanking.securityRules || []).slice(0, 1)
        ].filter(Boolean),
        note: upi.phoneMobileBanking.warning || ''
      };
    }

    if (isSetup && upi?.setupUpi) {
      return {
        status: 'found',
        title: upi.setupUpi.title,
        summary: upi.setupUpi.prerequisitesTitle || '',
        keyPoints: [
          ...(upi.setupUpi.setupSteps || []),
          upi.setupUpi.featurePhoneNote
        ].filter(Boolean),
        note: upi.setupUpi.warning || ''
      };
    }

    if (isSendReceive && upi?.sendMoney) {
      return {
        status: 'found',
        title: upi.sendMoney.title,
        summary: upi.receiveMoney?.goldenRule || upi.sendMoney.stepsTitle || '',
        keyPoints: upi.sendMoney.steps || [],
        note: upi.sendMoney.limitsNote || upi.sendMoney.warning || ''
      };
    }

    // General UPI & Phone Banking overview
    return {
      status: 'found',
      title: upi?.upiBasics?.title || (lang === 'te' ? 'యూపీఐ & ఫోన్ బ్యాంకింగ్' : 'UPI & Phone Banking'),
      summary: upi?.upiBasics?.meaning || '',
      keyPoints: [
        ...(upi?.upiBasics?.features || []),
        upi?.setupUpi?.featurePhoneNote,
        upi?.advisory?.limitsText
      ].filter(Boolean),
      note: upi?.upiBasics?.warning || ''
    };
  }

  // Fraud / Grievances
  if (serviceId === 'fraud_problems') {
    const fraud = bankingData.fraudProblems;
    const isUnauthorized = /అనుమతి\s*లేని|లావాదేవీ\s*చేయలేదు|కట్|unauthorized|deducted|money lost/i.test(queryText);
    const isUpiScam = /యూపీఐ|క్యూఆర్|లింక్|ఫోన్‌పే|గూగుల్ పే|upi|qr|collect|scam/i.test(queryText);
    const isFakeCallOrApk = /ఫేక్|నకిలీ|కాల్|మెసేజ్|ఓటీపీ|యాప్|apk|remote|fake|otp|app/i.test(queryText);
    const isReportOrStatus = intentId === 'status' || /ఫిర్యాదు|అంబుడ్స్|రాలేదు|1930|report|complaint|ombudsman/i.test(queryText);

    if (isUnauthorized && fraud?.unauthorizedTransaction) {
      const ut = fraud.unauthorizedTransaction;
      return {
        status: 'found',
        title: ut.title,
        summary: ut.question || fraud.fraudActNow?.corePrinciple || '',
        keyPoints: [
          ...(ut.steps || []).slice(0, 4),
          ut.rbiGuidance
        ].filter(Boolean),
        whereToApply: fraud.fraudActNow?.reportPath || 'Bank → 1930 → cybercrime.gov.in',
        note: ut.warning || ''
      };
    }

    if (isUpiScam && fraud?.upiScam) {
      const us = fraud.upiScam;
      return {
        status: 'found',
        title: us.title,
        summary: us.goldenWarningsTitle || '',
        keyPoints: [
          ...(us.goldenWarnings || []).slice(0, 3),
          us.actionIfLost
        ].filter(Boolean),
        whereToApply: fraud.fraudActNow?.reportPath || 'Bank → 1930 → cybercrime.gov.in',
        note: us.warning || ''
      };
    }

    if (isFakeCallOrApk && fraud?.fakeCallsMessagesApps) {
      const fc = fraud.fakeCallsMessagesApps;
      return {
        status: 'found',
        title: fc.title,
        summary: fc.fakeCustomerCareWarning || '',
        keyPoints: [
          fc.fakeCustomerCareAdvice,
          fc.fakeMessagesAction,
          fc.remoteAppWarning,
          fc.apkWarning
        ].filter(Boolean),
        note: fc.credentialWarning || ''
      };
    }

    if (isReportOrStatus && fraud?.reportFraud) {
      const rf = fraud.reportFraud;
      const cns = fraud.complaintNotSolved;
      return {
        status: 'found',
        title: rf.title,
        summary: `${rf.situationATitle} (${rf.situationAPath})`,
        keyPoints: [
          ...(rf.situationASteps || []).slice(0, 3),
          ...(cns?.steps || []).slice(0, 2)
        ].filter(Boolean),
        whereToApply: `${rf.cyberPortalLabel || 'cybercrime.gov.in'} | 1930`,
        note: cns?.helplineBanner || rf.importantDistinction || ''
      };
    }

    // Default emergency fraud guidance from bankingPrototype.js
    const act = fraud?.fraudActNow;
    return {
      status: 'found',
      title: act?.title || (lang === 'te' ? 'బ్యాంకింగ్ మోసాలు — అత్యవసర రక్షణ' : 'Banking Fraud — Emergency Actions'),
      summary: act?.corePrinciple || (lang === 'te' ? 'మోసం జరిగిన వెంటనే చేయాల్సిన పనులు:' : 'Immediate actions in case of fraud:'),
      keyPoints: [
        ...(act?.protectSteps || []).slice(0, 2),
        ...(act?.reportDetails || []).slice(0, 2),
        ...(act?.stopItems || []).slice(0, 1)
      ].filter(Boolean),
      whereToApply: act?.reportPath || '1930 / cybercrime.gov.in',
      note: act?.helplineText || act?.warning || ''
    };
  }

  // General banking fallback
  return {
    status: 'found',
    title: lang === 'te' ? 'బ్యాంకింగ్ మార్గదర్శకత్వం' : 'Banking Guidance',
    summary: lang === 'te' ? 'సమీప బ్యాంకు శాఖ లేదా అధీకృత బ్యాంక్ మిత్ర (CSP) కేంద్రాన్ని సంప్రదించండి.' : 'Contact your nearest bank branch or Customer Service Point (Bank Mitra).',
    keyPoints: [
      lang === 'te'
        ? 'సేవింగ్స్, KYC, కార్డులు మరియు డిపాజిట్ల కొరకు మీ సంబంధిత బ్యాంకు నిబంధనలు వర్తిస్తాయి.'
        : 'Rules vary across commercial and regional rural banks for savings, cards, and deposits.'
    ]
  };
}

/**
 * Retrieves answers for Insurance queries
 */
function retrieveInsuranceAnswer(serviceId, intentId, lang) {
  const data = INSURANCE_DATA_MAP[serviceId];
  if (!data) return null;

  // Crop Insurance
  if (serviceId === 'crop_insurance') {
    const title = lang === 'te' ? 'పంట బీమా (PMFBY / AP మోడల్)' : 'Crop Insurance (PMFBY / AP Model)';

    // Eligibility
    if (intentId === 'eligibility') {
      const crit = data.eligibilityEnrollment?.criteriaList || [];
      return {
        status: 'found',
        title: `${title} — ${lang === 'te' ? 'అర్హత నిబంధనలు' : 'Eligibility Criteria'}`,
        summary: resolveText(data.eligibilityEnrollment?.subtitle, lang),
        keyPoints: crit.map((c) => `${resolveText(c.title, lang)}: ${resolveText(c.desc, lang)}`),
        note: resolveText(data.eligibilityEnrollment?.ePantaNotice, lang)
      };
    }

    // Procedure / Enrollment / New Application
    if (intentId === 'procedure' || intentId === 'new_application') {
      const pmfby = data.pmfbyApPremium;
      const capItems = (pmfby?.capsList || []).map((c) => `${resolveText(c.season, lang)}: ${resolveText(c.desc, lang)}`);
      return {
        status: 'found',
        title: `${title} — ${lang === 'te' ? 'నమోదు & ప్రీమియం విధానం' : 'Enrollment & Premium Model'}`,
        summary: resolveText(pmfby?.apStatus?.desc, lang) || resolveText(pmfby?.capsIntro?.desc, lang) || resolveText(pmfby?.subtitle, lang),
        keyPoints: [
          ...capItems,
          resolveText(pmfby?.capsIntro?.desc, lang),
          lang === 'te'
            ? 'రైతు సేవ కేంద్రం (RSK), బ్యాంక్ లేదా CSC ద్వారా నోటిఫైడ్ గడువులోపు నమోదు చేసుకొని అధికారిక రశీదు పొందాలి.'
            : 'Enroll through RSK, Bank, or CSC before the notified cutoff date and retain the official receipt.'
        ].filter(Boolean),
        whereToApply: lang === 'te' ? 'రైతు సేవ కేంద్రం (RSK) లేదా ప్రాథమిక వ్యవసాయ సహకార సంఘం' : 'Rythu Seva Kendram (RSK) or PACS',
        note: resolveText(pmfby?.advisory, lang)
      };
    }

    // Documents
    if (intentId === 'documents') {
      return {
        status: 'found',
        title: `${title} — ${lang === 'te' ? 'కావాల్సిన ఆధారాలు' : 'Required Documents'}`,
        summary: lang === 'te' ? 'పంట బీమా నమోదుకు అవసరమైన వివరాలు:' : 'Records required for crop insurance enrollment:',
        keyPoints: [
          lang === 'te'
            ? 'ఈ-క్రాప్ / ఈ-పంట (e-Crop) సర్వే నమోదు ధ్రువీకరణ'
            : 'e-Crop survey booking verification record',
          lang === 'te'
            ? 'ఆధార్ కార్డు మరియు ఆధార్-సీడెడ్ బ్యాంక్ సేవింగ్స్ ఖాతా వివరాలు'
            : 'Aadhaar Card and Aadhaar-seeded active bank savings account',
          lang === 'te'
            ? 'భూమి యాజమాన్య రుజువు (పట్టాదారు పాస్‌బుక్ / RoR 1B) లేదా కౌలు రైతులకు CCRC కార్డ్'
            : 'Land ownership title (Pattadar Passbook / RoR 1B) or valid CCRC for tenant farmers'
        ],
        whereToApply: lang === 'te' ? 'రైతు సేవ కేంద్రం (RSK)' : 'Rythu Seva Kendram (RSK)'
      };
    }

    // Status / Claims
    if (intentId === 'status') {
      const losses = data.coveredLossesReporting;
      const contacts = (losses?.reportingSection?.contacts || []).map((c) => resolveText(c, lang)).filter(Boolean);
      return {
        status: 'found',
        title: `${title} — ${lang === 'te' ? 'పంట నష్టం క్లెయిమ్ సమాచారం' : 'Loss Reporting & Claim Information'}`,
        summary: resolveText(losses?.reportingSection?.guideline, lang) || resolveText(losses?.subtitle, lang),
        keyPoints: [
          ...contacts,
          ...(losses?.coveredStages || []).slice(0, 2).map((s) => `${resolveText(s.stage, lang)}: ${resolveText(s.desc, lang)}`)
        ].filter(Boolean),
        whereToApply: lang === 'te' ? 'రైతు సేవ కేంద్రం (RSK) లేదా క్రాప్ ఇన్సూరెన్స్ యాప్' : 'RSK or Crop Insurance Portal / App',
        note: resolveText(losses?.reportingSection?.evidenceNotice, lang)
      };
    }

    // General crop insurance
    const termsPoints = (data.basics?.terms || []).slice(0, 2).map((t) => `${resolveText(t.term, lang)}: ${resolveText(t.desc, lang)}`);
    return {
      status: 'found',
      title,
      summary: resolveText(data.basics?.whatIsIt?.desc, lang) || resolveText(data.basics?.subtitle, lang),
      keyPoints: [
        resolveText(data.basics?.pmfbyFramework?.desc, lang),
        ...termsPoints
      ].filter(Boolean),
      whereToApply: lang === 'te' ? 'రైతు సేవ కేంద్రం (RSK) లేదా ప్రాథమిక వ్యవసాయ సహకార సంఘం' : 'Rythu Seva Kendram (RSK) or PACS',
      note: resolveText(data.basics?.note, lang)
    };
  }

  // Life Insurance
  if (serviceId === 'life_insurance') {
    const title = lang === 'te' ? 'జీవిత బీమా (PMJJBY / PMSBY)' : 'Life Insurance (PMJJBY / PMSBY)';
    const defaultWhere = lang === 'te' ? 'మీ సేవింగ్స్ ఖాతా ఉన్న బ్యాంకు శాఖ లేదా బ్యాంక్ మిత్ర' : 'Your savings account bank branch or Bank Mitra';

    if (intentId === 'documents') {
      const typicalDocs = (data.beforeYouBuy?.typicalDocs || []).map((d) => `${resolveText(d.category, lang)}: ${resolveText(d.items, lang)}`);
      return {
        status: 'found',
        title: `${title} — ${lang === 'te' ? 'కావాల్సిన పత్రాలు' : 'Required Documents'}`,
        summary: resolveText(data.beforeYouBuy?.documentsNote?.desc, lang) || resolveText(data.beforeYouBuy?.subtitle, lang),
        keyPoints: typicalDocs,
        whereToApply: defaultWhere
      };
    }

    if (intentId === 'eligibility') {
      const govtTypes = (data.types?.categories || []).slice(4, 6).map((c) => `${resolveText(c.name || c.title, lang)}: ${resolveText(c.bestFor || c.desc, lang)}`);
      const fallbackTypes = (data.types?.categories || []).slice(0, 3).map((c) => `${resolveText(c.name || c.title, lang)}: ${resolveText(c.bestFor || c.desc, lang)}`);
      return {
        status: 'found',
        title: `${title} — ${lang === 'te' ? 'అర్హత & పాలసీ రకాలు' : 'Eligibility & Plan Types'}`,
        summary: lang === 'te'
          ? 'PMJJBY (18–50 ఏళ్లు, ₹2 లక్షల జీవిత బీమా) మరియు PMSBY (18–70 ఏళ్లు, ₹2 లక్షల ప్రమాద బీమా) తో పాటు వ్యక్తిగత జీవిత బీమా పాలసీలు:'
          : 'PMJJBY (ages 18–50, ₹2 Lakh life cover), PMSBY (ages 18–70, ₹2 Lakh accidental cover), and individual life plans:',
        keyPoints: govtTypes.length > 0 ? govtTypes : fallbackTypes,
        whereToApply: defaultWhere
      };
    }

    if (intentId === 'procedure' || intentId === 'new_application') {
      const checklist = (data.beforeYouBuy?.checklist || []).slice(0, 4).map((c) => `${resolveText(c.title, lang)}: ${resolveText(c.desc, lang)}`);
      return {
        status: 'found',
        title: `${title} — ${lang === 'te' ? 'నమోదు & పాలసీ విధానం' : 'Enrollment & Purchase Guide'}`,
        summary: resolveText(data.beforeYouBuy?.subtitle, lang) || defaultWhere,
        keyPoints: checklist,
        whereToApply: defaultWhere
      };
    }

    if (intentId === 'status') {
      const timelines = data.claimAfterDeath?.timelines;
      const levels = (data.claimProblems?.levels || []).slice(0, 2).map((l) => `${resolveText(l.name, lang)}: ${resolveText(l.desc, lang)}`);
      return {
        status: 'found',
        title: `${title} — ${lang === 'te' ? 'క్లెయిమ్ స్థితి & పరిష్కార గడువు' : 'Claim Status & Escalation'}`,
        summary: resolveText(timelines?.title, lang) || resolveText(data.claimProblems?.subtitle, lang),
        keyPoints: [
          timelines?.normalClaim ? `${resolveText(timelines.normalClaim.title, lang)}: ${resolveText(timelines.normalClaim.desc, lang)}` : '',
          timelines?.investigationClaim ? `${resolveText(timelines.investigationClaim.title, lang)}: ${resolveText(timelines.investigationClaim.desc, lang)}` : '',
          ...levels
        ].filter(Boolean),
        whereToApply: defaultWhere,
        note: resolveText(timelines?.disclaimer, lang)
      };
    }

    // General Life Insurance overview
    const principles = (data.basics?.corePrinciples || []).map((p) => `${resolveText(p.title, lang)}: ${resolveText(p.desc, lang)}`);
    return {
      status: 'found',
      title,
      summary: resolveText(data.basics?.whatIsIt?.desc, lang),
      keyPoints: principles.length > 0 ? principles : [
        lang === 'te'
          ? 'PMJJBY: 18 నుండి 50 సంవత్సరాల వారికి ₹2 లక్షల జీవిత బీమా రక్షణ.'
          : 'PMJJBY: ₹2 Lakh life cover for ages 18 to 50 via bank auto-debit.',
        lang === 'te'
          ? 'PMSBY: 18 నుండి 70 సంవత్సరాల వారికి ₹2 లక్షల ప్రమాద బీమా రక్షణ.'
          : 'PMSBY: ₹2 Lakh accidental insurance cover for ages 18 to 70.'
      ],
      whereToApply: defaultWhere,
      note: resolveText(data.basics?.alert?.desc || data.basics?.alert, lang)
    };
  }

  // Health Insurance
  const title = lang === 'te' ? 'ఆరోగ్య బీమా (ఆరోగ్యశ్రీ / PM-JAY)' : 'Health Insurance (Aarogyasri / PM-JAY)';
  const defaultWhere = lang === 'te' ? 'నెట్‌వర్క్ ఆసుపత్రిలోని ఆరోగ్యమిత్ర డెస్క్ లేదా గ్రామ సచివాలయం' : 'Aarogyamithra Desk at empaneled hospitals or Sachivalayam';

  if (intentId === 'documents') {
    const cashlessSteps = (data.cashlessReimbursement?.cashlessSection?.steps || []).slice(0, 2).map((s) => `${resolveText(s.title, lang)}: ${resolveText(s.desc, lang)}`);
    const docNotice = resolveText(data.cashlessReimbursement?.reimbursementSection?.documentNotice?.desc, lang);
    const abhaNote = resolveText(data.govtSchemes?.abhaNotice?.desc, lang);
    return {
      status: 'found',
      title: `${title} — ${lang === 'te' ? 'కావాల్సిన పత్రాలు' : 'Required Documents'}`,
      summary: docNotice || (lang === 'te' ? 'చికిత్స మరియు క్లెయిమ్ కొరకు అవసరమైన పత్రాలు:' : 'Documents required for treatment & claims:'),
      keyPoints: [
        ...cashlessSteps,
        abhaNote
      ].filter(Boolean),
      whereToApply: defaultWhere
    };
  }

  if (intentId === 'eligibility') {
    const schemesList = (data.govtSchemes?.schemesList || []).map((s) => {
      const sName = resolveText(s.name, lang);
      const sWhat = resolveText(s.coverDetails, lang) || resolveText(s.whatItIs, lang);
      return sWhat ? `${sName}: ${sWhat}` : sName;
    });
    return {
      status: 'found',
      title: `${title} — ${lang === 'te' ? 'అర్హత & ప్రభుత్వ ఆరోగ్య పథకాలు' : 'Eligibility & Govt Health Schemes'}`,
      summary: resolveText(data.govtSchemes?.subtitle, lang),
      keyPoints: schemesList,
      whereToApply: defaultWhere,
      note: resolveText(data.govtSchemes?.abhaNotice?.title, lang)
    };
  }

  if (intentId === 'procedure' || intentId === 'new_application') {
    const steps = (data.cashlessReimbursement?.cashlessSection?.steps || []).slice(0, 4).map((s) => `${resolveText(s.title, lang)}: ${resolveText(s.desc, lang)}`);
    return {
      status: 'found',
      title: `${title} — ${lang === 'te' ? 'క్యాష్‌లెస్ & దరఖాస్తు విధానం' : 'Cashless & Enrollment Procedure'}`,
      summary: resolveText(data.cashlessReimbursement?.cashlessSection?.title, lang) || resolveText(data.cashlessReimbursement?.subtitle, lang),
      keyPoints: steps,
      whereToApply: defaultWhere,
      note: resolveText(data.cashlessReimbursement?.cashlessSection?.warningBox?.desc, lang)
    };
  }

  if (intentId === 'status') {
    const situations = (data.claimHospitalProblems?.commonSituations || []).slice(0, 3).map((s) => `${resolveText(s.title, lang)}: ${resolveText(s.desc, lang)}`);
    const escSteps = (data.claimHospitalProblems?.escalationHierarchy?.steps || []).slice(0, 2).map((s) => resolveText(s.title || s.desc || s, lang));
    return {
      status: 'found',
      title: `${title} — ${lang === 'te' ? 'క్లెయిమ్ స్థితి & ఆసుపత్రి సమస్యలు' : 'Claim Status & Hospital Issues'}`,
      summary: resolveText(data.claimHospitalProblems?.subtitle, lang),
      keyPoints: [...situations, ...escSteps].filter(Boolean),
      whereToApply: defaultWhere
    };
  }

  // General Health Insurance overview
  const govtHighlights = (data.govtSchemes?.schemesList || []).slice(0, 3).map((s) => `${resolveText(s.name, lang)}: ${resolveText(s.coverDetails, lang) || resolveText(s.whatItIs, lang)}`);
  return {
    status: 'found',
    title,
    summary: resolveText(data.basics?.whatIsIt?.desc, lang),
    keyPoints: govtHighlights.length > 0 ? govtHighlights : [
      lang === 'te'
        ? 'డాక్టర్ ఎన్టీఆర్ వైద్య సేవ / ఆరోగ్యశ్రీ: నెట్‌వర్క్ ఆసుపత్రులలో నగదు రహిత చికిత్స.'
        : 'Aarogyasri: Free cashless hospital care in empaneled hospitals.',
      lang === 'te'
        ? 'ఆయుష్మాన్ భారత్ PM-JAY: సంవత్సరానికి ₹5 లక్షల వరకు ఆరోగ్య రక్షణ.'
        : 'Ayushman Bharat PM-JAY: Cashless coverage up to ₹5 lakh per year.'
    ],
    whereToApply: defaultWhere,
    note: resolveText(data.basics?.note, lang)
  };
}

/**
 * Retrieves answers for Government Scheme queries
 */
function retrieveSchemeAnswer(serviceId, intentId, lang) {
  const scheme = SCHEMES_CATALOG.find((s) => s.id === serviceId);
  if (!scheme) return null;

  const schemeName = resolveText(scheme.name, lang);
  const defaultWhere = lang === 'te' ? 'మీ గ్రామ/వార్డు సచివాలయం' : 'Your local village or ward secretariat';
  const resolvedWhere = resolveText(scheme.whereToApply, lang) || defaultWhere;

  // 1. Eligibility
  if (intentId === 'eligibility') {
    let rules = (scheme.basicEligibility?.[lang] || scheme.basicEligibility?.te || []);
    if (!rules || rules.length === 0) {
      rules = [
        lang === 'te'
          ? 'ఈ పథకం నిర్దిష్ట అర్హత ప్రమాణాలు ప్రస్తుత డేటాబేస్‌లో లేవు. దయచేసి మీ గ్రామ/వార్డు సచివాలయాన్ని సంప్రదించండి.'
          : 'Specific eligibility criteria for this scheme are currently not listed in our database. Please consult your local secretariat.'
      ];
    }
    return {
      status: 'found',
      title: `${schemeName} — ${lang === 'te' ? 'అర్హత నిబంధనలు' : 'Eligibility Criteria'}`,
      summary: resolveText(scheme.targetGroup, lang),
      keyPoints: rules,
      note: resolveText(scheme.mainBenefit, lang),
      whereToApply: resolvedWhere
    };
  }

  // 2. Documents
  if (intentId === 'documents') {
    let docs = (scheme.basicDocuments?.[lang] || scheme.basicDocuments?.te || []);
    if (!docs || docs.length === 0) {
      docs = [
        lang === 'te'
          ? 'ఈ పథకానికి నిర్దిష్ట పత్రాల జాబితా ప్రస్తుతానికి అందుబాటులో లేదు. మీ గుర్తింపు పత్రాలతో సచివాలయాన్ని సంప్రదించండి.'
          : 'A specific document list for this scheme is currently not listed. Please consult your local secretariat with your basic identity documents.'
      ];
    }
    return {
      status: 'found',
      title: `${schemeName} — ${lang === 'te' ? 'కావాల్సిన పత్రాలు' : 'Required Documents'}`,
      summary: lang === 'te' ? 'దరఖాస్తు కొరకు జతచేయాల్సిన ముఖ్య పత్రాలు:' : 'Key documents required for applying:',
      keyPoints: docs,
      whereToApply: resolvedWhere
    };
  }

  // 3. Procedure / Where to Apply / New Application
  if (intentId === 'procedure' || intentId === 'new_application') {
    const docs = (scheme.basicDocuments?.[lang] || scheme.basicDocuments?.te || []).slice(0, 3);
    const portal = typeof scheme.officialSource === 'string'
      ? scheme.officialSource
      : (scheme.officialSource?.url || '');

    return {
      status: 'found',
      title: `${schemeName} — ${lang === 'te' ? 'దరఖాస్తు విధానం' : 'Where and How to Apply'}`,
      summary: resolvedWhere,
      keyPoints: [
        lang === 'te'
          ? 'మీ గ్రామ/వార్డు సచివాలయంలోని సంక్షేమ సహాయకుడిని (Welfare Assistant) లేదా సంబంధిత అధికారిని సంప్రదించండి.'
          : 'Consult the Welfare Assistant or designated official at your village/ward secretariat.',
        docs.length > 0
          ? `${lang === 'te' ? 'వెళ్లేటప్పుడు వెంట తీసుకెళ్లాల్సిన పత్రాలు: ' : 'Carry along with you: '}${docs.join(', ')}`
          : ''
      ].filter(Boolean),
      whereToApply: resolvedWhere,
      note: portal ? `${lang === 'te' ? 'అధికారిక పోర్టల్: ' : 'Official Portal: '}${portal}` : ''
    };
  }

  // 4. Status / Pending / Rejected / Benefit Not Received
  if (intentId === 'status') {
    const sapList = getSchemesApplicationProblems(lang) || [];
    const sapEntry = sapList.find((s) => s.id === serviceId);
    const portal = typeof scheme.officialSource === 'string'
      ? scheme.officialSource
      : (scheme.officialSource?.url || '');

    if (sapEntry && sapEntry.problems && Object.keys(sapEntry.problems).length > 0) {
      const problemEntries = Object.entries(sapEntry.problems);
      const priorityKeys = ['pending', 'rejected', 'benefit_not_received'];
      problemEntries.sort(([aKey], [bKey]) => {
        const aIdx = priorityKeys.indexOf(aKey);
        const bIdx = priorityKeys.indexOf(bKey);
        if (aIdx !== -1 && bIdx !== -1) return aIdx - bIdx;
        if (aIdx !== -1) return -1;
        if (bIdx !== -1) return 1;
        return 0;
      });

      const keyPoints = problemEntries.slice(0, 4).map(([, prob]) => {
        const step = prob.steps?.[0] ? ` — ${prob.steps[0]}` : '';
        return `${prob.title}: ${prob.issue}${step}`;
      });

      return {
        status: 'found',
        title: `${schemeName} — ${lang === 'te' ? 'దరఖాస్తు స్థితి & సమస్యల పరిష్కారం' : 'Application Status & Issue Resolution'}`,
        summary: sapEntry.application?.information || resolvedWhere,
        keyPoints,
        whereToApply: sapEntry.application?.where || resolvedWhere,
        note: portal ? `${lang === 'te' ? 'అధికారిక పోర్టల్: ' : 'Official Portal: '}${portal}` : ''
      };
    }
  }

  // 5. General Information
  return {
    status: 'found',
    title: schemeName,
    summary: resolveText(scheme.description, lang),
    keyPoints: [
      `${lang === 'te' ? 'లబ్ధిదారులు: ' : 'Target Beneficiaries: '}${resolveText(scheme.targetGroup, lang)}`,
      `${lang === 'te' ? 'పథకం ప్రయోజనం: ' : 'Key Benefit: '}${resolveText(scheme.mainBenefit, lang)}`
    ],
    whereToApply: resolvedWhere
  };
}

/**
 * Main Answer Retrieval Function
 *
 * @param {Object} detectedResult - The object returned by detectIntent()
 * @param {string} [language='te'] - 'te' or 'en'
 * @returns {Object} Normalized answer structure
 */
export function getAnswer(detectedResult, language = 'te') {
  const lang = language === 'en' ? 'en' : 'te';

  const defaultNotFound = {
    status: 'unavailable',
    title: '',
    summary: '',
    keyPoints: [],
    language: lang,
    spokenText: '',
    message: lang === 'te'
      ? 'ఈ అభ్యర్థనకు సంబంధించిన అధికారిక వివరాలు అందుబాటులో లేవు.'
      : 'Official guidance for this specific request is currently not available.'
  };

  const isMatchable = detectedResult &&
    (detectedResult.status === 'matched' || detectedResult.status === 'unsupported_intent') &&
    detectedResult.service;

  if (!isMatchable) {
    const fallbackMsg = detectedResult?.message?.[lang] ||
      (typeof detectedResult?.message === 'string' ? detectedResult.message : defaultNotFound.message);

    return {
      ...defaultNotFound,
      status: detectedResult?.status || 'unknown',
      spokenText: fallbackMsg,
      message: fallbackMsg
    };
  }

  const serviceId = detectedResult.service.id;
  const categoryId = detectedResult.category?.id || '';
  const intentId = detectedResult.intent?.id || 'general_info';

  // Handle unsupported intents (e.g. renewal of vital permanent records)
  if (detectedResult.status === 'unsupported_intent') {
    const serviceTitle = lang === 'te' ? detectedResult.service.name_te : detectedResult.service.name_en;
    const msg = detectedResult.message?.[lang] || detectedResult.message?.te || (
      lang === 'te' ? `${serviceTitle} కు ఈ చర్య వర్తించదు.` : `This action is not applicable for ${serviceTitle}.`
    );

    return {
      status: 'unsupported',
      serviceId,
      categoryId,
      intentId: 'unsupported',
      title: serviceTitle,
      summary: lang === 'te' ? 'ఈ చర్య వర్తించదు' : 'Action Not Applicable',
      keyPoints: [
        lang === 'te'
          ? `${serviceTitle} కు ఈ చర్య వర్తించదు. ఇది శాశ్వతమైనది లేదా ఈ సేవ పరిధిలోకి రాదు.`
          : `This action is not applicable for ${serviceTitle}. It does not expire or is not supported.`,
        lang === 'te'
          ? 'సహాయం కొరకు గ్రామ/వార్డు సచివాలయాన్ని సంప్రదించండి.'
          : 'Please consult your village/ward secretariat for assistance.'
      ],
      language: lang,
      spokenText: msg,
      message: msg
    };
  }

  let result = null;

  // Route to the appropriate domain data extractor
  const queryText = (detectedResult.transcript || '').toLowerCase();
  if (categoryId === 'certificates') {
    result = retrieveCertificateAnswer(serviceId, intentId, lang);
  } else if (categoryId === 'banking') {
    result = retrieveBankingAnswer(serviceId, intentId, lang, queryText);
  } else if (categoryId === 'insurance') {
    result = retrieveInsuranceAnswer(serviceId, intentId, lang);
  } else if (categoryId === 'schemes') {
    result = retrieveSchemeAnswer(serviceId, intentId, lang);
  }

  if (!result || result.status !== 'found') {
    if (result && result.status === 'unsupported') {
      return {
        ...result,
        serviceId,
        categoryId,
        intentId,
        language: lang,
        spokenText: result.message || result.summary || ''
      };
    }
    return defaultNotFound;
  }

  // Synthesize spoken text for Text-to-Speech
  const spokenText = buildSpokenText(result, lang);

  return {
    ...result,
    serviceId,
    categoryId,
    intentId,
    language: lang,
    spokenText
  };
}
