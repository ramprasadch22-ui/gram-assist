// =============================================================================
// GramAssist Intent Detection Service
// Deterministic, rule-based topic and user intent matching from speech transcripts.
// Reuses verified service names, Telugu/English aliases, and categories.
// Pure JavaScript, zero network calls, zero external dependencies.
// =============================================================================

import { matchSchemes } from '../utils/schemeMatcher.js';

/**
 * Supported Categories in GramAssist
 */
export const CATEGORIES = {
  certificates: {
    id: 'certificates',
    name_te: 'సర్టిఫికెట్లు',
    name_en: 'Certificates'
  },
  banking: {
    id: 'banking',
    name_te: 'బ్యాంకింగ్',
    name_en: 'Banking'
  },
  insurance: {
    id: 'insurance',
    name_te: 'బీమా',
    name_en: 'Insurance'
  },
  schemes: {
    id: 'schemes',
    name_te: 'పథకాలు',
    name_en: 'Government Schemes'
  }
};

/**
 * Standard Intents across GramAssist
 */
export const INTENTS = {
  new_application: {
    id: 'new_application',
    label_te: 'కొత్త దరఖాస్తు',
    label_en: 'New Application'
  },
  renewal: {
    id: 'renewal',
    label_te: 'రెన్యూవల్',
    label_en: 'Renewal'
  },
  correction: {
    id: 'correction',
    label_te: 'సవరణ లేదా మార్పు',
    label_en: 'Correction / Updating Details'
  },
  status: {
    id: 'status',
    label_te: 'దరఖాస్తు స్థితి / ట్రాకింగ్',
    label_en: 'Application Status'
  },
  documents: {
    id: 'documents',
    label_te: 'కావాల్సిన పత్రాలు',
    label_en: 'Required Documents'
  },
  eligibility: {
    id: 'eligibility',
    label_te: 'అర్హత నిబంధనలు',
    label_en: 'Eligibility'
  },
  procedure: {
    id: 'procedure',
    label_te: 'దరఖాస్తు విధానం',
    label_en: 'Application Procedure'
  },
  general_info: {
    id: 'general_info',
    label_te: 'సాధారణ సమాచారం',
    label_en: 'General Information'
  },
  find_schemes: {
    id: 'find_schemes',
    label_te: 'పథకాల సిఫార్సులు',
    label_en: 'Scheme Recommendations'
  }
};

/**
 * Category Taxonomy for GramAssist
 * Defines official categories, bilingual labels, category-level keywords,
 * clarification questions, and common out-of-scope guidance.
 */
export const CATEGORY_TAXONOMY = {
  insurance: {
    id: 'insurance',
    name_te: 'బీమా',
    name_en: 'Insurance',
    categoryAliases: [
      'బీమా',
      'భీమా',
      'ఇన్సూరెన్స్',
      'ఇన్సూరెన్సు',
      'పాలసీ',
      'insurance',
      'policy',
      'bima',
      'beema',
      'insurence'
    ],
    services: ['crop_insurance', 'life_insurance', 'health_insurance'],
    clarificationQuestion: {
      te: 'మీకు ఏ రకమైన బీమా వివరాలు కావాలి? పంట బీమా (PMFBY), జీవిత బీమా (PMJJBY / PMSBY), లేదా ఆరోగ్య బీమా (ఆరోగ్యశ్రీ / ఆయుష్మాన్ భారత్)?',
      en: 'Which type of insurance do you need? Crop Insurance (PMFBY), Life Insurance (PMJJBY / PMSBY), or Health Insurance (Aarogyasri / PM-JAY)?'
    },
    unsupportedHints: [
      {
        keywords: [
          'వాహన బీమా',
          'వాహనం బీమా',
          'బైక్ బీమా',
          'కారు బీమా',
          'వెహికల్ ఇన్సూరెన్స్',
          'ఆటో బీమా',
          'మోటార్ బీమా',
          'vehicle insurance',
          'bike insurance',
          'car insurance',
          'motor insurance'
        ],
        message: {
          te: 'వాహన బీమా (వెహికల్ ఇన్సూరెన్స్) గ్రామ సచివాలయం పరిధిలోకి రాదు. దీని కొరకు గుర్తింపు పొందిన బీమా కంపెనీలు లేదా ఆర్టీవో ప్రతినిధులను సంప్రదించాలి.',
          en: 'Vehicle insurance is not provided through village secretariats. Please contact authorized insurance companies or RTO agents.'
        }
      }
    ]
  },
  certificates: {
    id: 'certificates',
    name_te: 'సర్టిఫికెట్లు',
    name_en: 'Certificates',
    categoryAliases: [
      'సర్టిఫికెట్',
      'సర్టిఫికేట్',
      'సర్టిఫికెట్లు',
      'సర్టిఫికేట్లు',
      'ధ్రువీకరణ పత్రం',
      'ధృవీకరణ పత్రం',
      'ధ్రువీకరణ',
      'ధృవీకరణ',
      'certificate',
      'certificates',
      'cert'
    ],
    services: [
      'income_certificate',
      'caste_certificate',
      'residence_certificate',
      'birth_certificate',
      'death_certificate',
      'family_member_certificate'
    ],
    clarificationQuestion: {
      te: 'మీకు ఏ సర్టిఫికెట్ వివరాలు కావాలి? ఆదాయ, కుల, నివాస, జనన, మరణ లేదా కుటుంబ సభ్యుల సర్టిఫికెట్లలో ఒకదాన్ని చెప్పండి.',
      en: 'Which certificate do you need? Please specify Income, Caste, Residence, Birth, Death, or Family Member Certificate.'
    },
    unsupportedHints: [
      {
        keywords: ['డ్రైవింగ్ లైసెన్స్', 'లైసెన్స్', 'driving license', 'license', 'dl'],
        message: {
          te: 'డ్రైవింగ్ లైసెన్స్ రవాణా శాఖ (RTO) ద్వారా పొందాలి. ఇది గ్రామ సచివాలయ సర్టిఫికెట్ల పరిధిలోకి రాదు.',
          en: 'Driving license is issued by the Transport Department (RTO) and is not available through the village secretariat.'
        }
      },
      {
        keywords: ['పాస్‌పోర్ట్', 'పాస్ పోర్ట్', 'passport'],
        message: {
          te: 'పాస్‌పోర్ట్ సేవలు విదేశాంగ మంత్రిత్వ శాఖ (పాస్‌పోర్ట్ సేవా కేంద్రం) ద్వారా పొందాలి.',
          en: 'Passport services are handled directly by Passport Seva Kendras (Ministry of External Affairs).'
        }
      }
    ]
  },
  banking: {
    id: 'banking',
    name_te: 'బ్యాంకింగ్',
    name_en: 'Banking',
    categoryAliases: [
      'బ్యాంకింగ్',
      'బ్యాంకు',
      'బ్యాంక్',
      'ఖాతా',
      'అకౌంట్',
      'అకౌంటు',
      'banking',
      'bank',
      'account'
    ],
    services: [
      'new_account',
      'kyc',
      'atm_card',
      'deposit_withdrawal',
      'upi_phone',
      'fraud_problems'
    ],
    clarificationQuestion: {
      te: 'మీకు ఏ బ్యాంకింగ్ సేవ వివరాలు కావాలి? కొత్త ఖాతా తెరవడం, కేవైసీ / ఆధార్ లింకింగ్, ఏటీఎం కార్డు, డిపాజిట్/విత్‌డ్రావల్, యూపీఐ, లేదా బ్యాంకింగ్ మోసాల ఫిర్యాదు?',
      en: 'Which banking service do you need? New account opening, KYC / Aadhaar linking, ATM card, deposit/withdrawal, UPI, or reporting fraud?'
    },
    unsupportedHints: [
      {
        keywords: ['క్రెడిట్ కార్డు', 'క్రెడిట్ కార్డ్', 'credit card'],
        message: {
          te: 'క్రెడిట్ కార్డు సేవలు నేరుగా మీ సంబంధిత బ్యాంక్ శాఖ ద్వారా దరఖాస్తు చేసుకోవాలి.',
          en: 'Credit card services must be applied directly through your respective commercial bank branch.'
        }
      }
    ]
  },
  schemes: {
    id: 'schemes',
    name_te: 'ప్రభుత్వ పథకాలు',
    name_en: 'Government Schemes',
    categoryAliases: [
      'పథకాలు',
      'పథకం',
      'స్కీమ్',
      'స్కీములు',
      'ప్రభుత్వ పథకాలు',
      'ప్రభుత్వ పథకం',
      'పథకం వివరాలు',
      'స్కాలర్షిప్',
      'స్కాలర్షిప్ లు',
      'స్కాలర్షిప్పులు',
      'స్కాలర్‌షిప్',
      'స్కాలర్‌షిప్పులు',
      'ఉపకార వేతనం',
      'ఉపకార వేతనాలు',
      'విద్యార్థులకు ఆర్థిక సహాయం',
      'scholarship',
      'scholarships',
      'scheme',
      'schemes',
      'government scheme',
      'govt schemes'
    ],
    services: [
      'ntr_bharosa',
      'pm_kisan',
      'thalliki_vandanam',
      'post_matric_scholarship',
      'dr_ntr_vaidya_seva',
      'deepam_2',
      'stree_nidhi',
      'pmay',
      'pmfby',
      'ab-pmjay',
      'pm_ujjwala',
      'pmjdy',
      'apy',
      'pmmvy',
      'nmmss',
      'pmegp'
    ],
    clarificationQuestion: {
      te: 'మీకు ఏ ప్రభుత్వ పథకం వివరాలు కావాలి? పీఎం కిసాన్ / రైతు భరోసా, ఎన్టీఆర్ భరోసా పింఛను, తల్లికి వందనం, దీపం 2.0 ఉచిత గ్యాస్, లేదా పీఎం ఆవాస్ యోజన?',
      en: 'Which government scheme details do you need? PM-Kisan / Rythu Bharosa, NTR Bharosa Pension, Thalliki Vandanam, Deepam 2.0 Free Gas, or PMAY Housing?'
    },
    unsupportedHints: [
      {
        keywords: ['రుణమాఫీ', 'రుణ మాఫీ', 'రుణాలు మాఫీ', 'loan waiver', 'loan waiver scheme'],
        message: {
          te: 'ప్రస్తుతం ప్రత్యేక రుణమాఫీ పథకం గ్రామ సచివాలయాల వద్ద నమోదు చేయబడటం లేదు. తాజా మార్గదర్శకాల కొరకు మీ మండల వ్యవసాయ అధికారి లేదా బ్యాంకును సంప్రదించండి.',
          en: 'Specific loan waiver schemes are currently not processed at village secretariats. Please contact your local bank or Mandal Agriculture Office.'
        }
      },
      {
        keywords: [
          'రేషన్ కార్డు',
          'రేషన్ కార్డ్',
          'బియ్యం కార్డు',
          'బియ్యం కార్డ్',
          'రేషన్',
          'బియ్యం కార్డు స్టేటస్',
          'రేషన్ కార్డు స్థితి',
          'ration card',
          'rice card',
          'ration card status',
          'ration'
        ],
        message: {
          te: 'రేషన్ లేదా బియ్యం కార్డు సేవలు మరియు స్థితి కొరకు గ్రామ/వార్డు సచివాలయంలోని పౌర సరఫరాల సహాయకుడిని (Civil Supplies Assistant) సంప్రదించండి లేదా epds.ap.gov.in పోర్టల్ చూడండి.',
          en: 'For ration card or rice card services and status, please contact the Civil Supplies Assistant at your village/ward secretariat or visit the epds.ap.gov.in portal.'
        }
      }
    ]
  }
};

/**
 * Catalog of all supported services with bilingual aliases and supported actions
 */
export const SERVICES_CATALOG = [
  // --- 1. Certificates ---
  {
    id: 'income_certificate',
    categoryId: 'certificates',
    name_te: 'ఆదాయ సర్టిఫికెట్',
    name_en: 'Income Certificate',
    supportedIntents: [
      'new_application',
      'renewal',
      'status',
      'correction',
      'documents',
      'eligibility',
      'procedure',
      'general_info'
    ],
    aliases: [
      'ఆదాయ ధ్రువీకరణ పత్రం',
      'ఆదాయ ధృవీకరణ పత్రం',
      'ఆదాయ ధ్రువీకరణ',
      'ఆదాయ ధృవీకరణ',
      'ఆదాయ సర్టిఫికెట్',
      'ఆదాయ సర్టిఫికేట్',
      'ఆదాయ పత్రం',
      'ఆదాయం పత్రం',
      'ఆదాయం దాఖలా',
      'ఇన్‌కమ్ సర్టిఫికెట్',
      'ఇంకమ్ సర్టిఫికెట్',
      'ఇన్కమ్ సర్టిఫికేట్',
      'స్కాలర్‌షిప్ కొరకు ఆదాయం కాగితం',
      'ఫీజు రీయింబర్స్‌మెంట్ కొరకు ఆదాయ పత్రం',
      'income certificate',
      'income cert',
      'income proof'
    ]
  },
  {
    id: 'caste_certificate',
    categoryId: 'certificates',
    name_te: 'కుల ధ్రువీకరణ పత్రం',
    name_en: 'Caste Certificate',
    supportedIntents: [
      'new_application',
      'status',
      'correction',
      'documents',
      'eligibility',
      'procedure',
      'general_info'
    ],
    aliases: [
      'కుల ధ్రువీకరణ పత్రం',
      'కుల ధృవీకరణ పత్రం',
      'కుల ధ్రువీకరణ',
      'కుల ధృవీకరణ',
      'కుల సర్టిఫికెట్',
      'కుల సర్టిఫికేట్',
      'ఇంటిగ్రేటెడ్ సర్టిఫికెట్',
      'క్యాస్ట్ సర్టిఫికెట్',
      'కులం కాగితం',
      'కులం దాఖలా',
      'స్కూల్ అడ్మిషన్ కోసం కులం కాగితం',
      'caste certificate',
      'community certificate',
      'integrated certificate'
    ]
  },
  {
    id: 'residence_certificate',
    categoryId: 'certificates',
    name_te: 'నివాస / స్థానికత సర్టిఫికెట్',
    name_en: 'Residence / Nativity Certificate',
    supportedIntents: [
      'new_application',
      'status',
      'correction',
      'documents',
      'eligibility',
      'procedure',
      'general_info'
    ],
    aliases: [
      'నివాస ధ్రువీకరణ పత్రం',
      'నివాస ధృవీకరణ పత్రం',
      'నివాస ధ్రువీకరణ',
      'నివాస ధృవీకరణ',
      'నివాస సర్టిఫికెట్',
      'నివాస సర్టిఫికేట్',
      'స్థానికత ధ్రువీకరణ',
      'స్థానికత సర్టిఫికెట్',
      'స్థానికత సర్టిఫికేట్',
      'రెసిడెన్స్ సర్టిఫికెట్',
      'నేటివిటీ సర్టిఫికెట్',
      'స్థానిక నివాస ధ్రువీకరణ',
      'residence certificate',
      'nativity certificate',
      'domicile certificate',
      'residence proof'
    ]
  },
  {
    id: 'birth_certificate',
    categoryId: 'certificates',
    name_te: 'జనన ధ్రువీకరణ పత్రం',
    name_en: 'Birth Certificate',
    supportedIntents: [
      'new_application',
      'status',
      'correction',
      'documents',
      'procedure',
      'general_info'
    ],
    aliases: [
      'జనన ధ్రువీకరణ పత్రం',
      'జనన ధృవీకరణ పత్రం',
      'జనన ధ్రువీకరణ',
      'జనన ధృవీకరణ',
      'జనన సర్టిఫికెట్',
      'జనన సర్టిఫికేట్',
      'జనన నమోదు',
      'పుట్టిన సర్టిఫికెట్',
      'పుట్టిన సర్టిఫికేట్',
      'బర్త్ సర్టిఫికెట్',
      'పిల్లల పుట్టిన తేదీ సర్టిఫికెట్',
      'పుట్టిన దాఖలా',
      'birth certificate',
      'birth registration',
      'birth proof'
    ]
  },
  {
    id: 'death_certificate',
    categoryId: 'certificates',
    name_te: 'మరణ ధ్రువీకరణ పత్రం',
    name_en: 'Death Certificate',
    supportedIntents: [
      'new_application',
      'status',
      'correction',
      'documents',
      'procedure',
      'general_info'
    ],
    aliases: [
      'మరణ ధ్రువీకరణ పత్రం',
      'మరణ ధృవీకరణ పత్రం',
      'మరణ ధ్రువీకరణ',
      'మరణ ధృవీకరణ',
      'మరణ సర్టిఫికెట్',
      'మరణ సర్టిఫికేట్',
      'మరణ నమోదు',
      'చనిపోయిన సర్టిఫికెట్',
      'చనిపోయిన సర్టిఫికేట్',
      'డెత్ సర్టిఫికెట్',
      'చనిపోయిన దాఖలా',
      'death certificate',
      'death registration'
    ]
  },
  {
    id: 'family_member_certificate',
    categoryId: 'certificates',
    name_te: 'కుటుంబ సభ్యుల సర్టిఫికెట్',
    name_en: 'Family Member Certificate',
    supportedIntents: [
      'new_application',
      'status',
      'correction',
      'documents',
      'procedure',
      'general_info'
    ],
    aliases: [
      'కుటుంబ సభ్యుల ధ్రువీకరణ పత్రం',
      'కుటుంబ సభ్యుల ధృవీకరణ పత్రం',
      'కుటుంబ సభ్యుల సర్టిఫికెట్',
      'కుటుంబ సభ్యుల సర్టిఫికేట్',
      'ఫ్యామిలీ మెంబర్ సర్టిఫికెట్',
      'కుటుంబ సర్టిఫికెట్',
      'కుటుంబ సర్టిఫికేట్',
      'వారసత్వ సర్టిఫికెట్',
      'family member certificate',
      'family certificate'
    ]
  },

  // --- 2. Banking Services ---
  {
    id: 'new_account',
    categoryId: 'banking',
    name_te: 'బ్యాంక్ ఖాతా తెరవడం',
    name_en: 'New Account Opening',
    supportedIntents: [
      'new_application',
      'documents',
      'eligibility',
      'procedure',
      'general_info'
    ],
    aliases: [
      'బ్యాంక్ ఖాతా తెరవడం',
      'బ్యాంకు ఖాతా తెరవడం',
      'ఖాతా తెరవడం',
      'బ్యాంక్ ఖాతా',
      'బ్యాంకు ఖాతా',
      'సేవింగ్స్ ఖాతా',
      'సేవింగ్స్ అకౌంట్',
      'కొత్త అకౌంట్',
      'కొత్త అకౌంటు',
      'జీరో బ్యాలెన్స్ ఖాతా',
      'బ్యాంక్ అకౌంట్',
      'బ్యాంకు అకౌంట్',
      'ఖాతా తెరవాలి',
      'ఖాతా కావాలి',
      'అకౌంట్ ఓపెన్ చేయాలి',
      'కొత్త పాస్ పుస్తకం',
      'బ్యాంకులో ఖాతా',
      'bank account opening',
      'open bank account',
      'open savings account',
      'new bank account',
      'create account',
      'bank account'
    ]
  },
  {
    id: 'kyc',
    categoryId: 'banking',
    name_te: 'కేవైసీ & ఆధార్ లింకింగ్',
    name_en: 'KYC & Aadhaar Linking',
    supportedIntents: [
      'correction',
      'documents',
      'procedure',
      'status',
      'general_info'
    ],
    aliases: [
      'కేవైసీ అప్‌డేట్',
      'రీ కేవైసీ',
      'రీ-కేవైసీ',
      'కేవైసీ',
      'ఆధార్ బ్యాంక్ లింక్',
      'ఆధార్ సీడింగ్',
      'ఆధార్ లింకింగ్',
      'కేవైసీ చేయించాలి',
      'ఖాతా ఆగిపోయింది కేవైసీ',
      'బ్యాంక్ ఆధార్ సీడింగ్',
      're-kyc',
      're kyc',
      'kyc update',
      'kyc verification',
      'kyc'
    ]
  },
  {
    id: 'atm_card',
    categoryId: 'banking',
    name_te: 'ఏటీఎం / డెబిట్ కార్డు',
    name_en: 'ATM / Debit Card',
    supportedIntents: [
      'new_application',
      'correction',
      'status',
      'procedure',
      'general_info'
    ],
    aliases: [
      'ఏటీఎం కార్డు',
      'డెబిట్ కార్డు',
      'ఏటీఎం పిన్',
      'ఏటీఎం బ్లాక్',
      'ఎటిఎం కార్డు',
      'ఎటిఎం పిన్',
      'ఏటీఎం పోయింది',
      'కార్డు పనిచేయడం లేదు',
      'కొత్త ఏటీఎం కావాలి',
      'ఏటీఎం కార్డు రావడం లేదు',
      'atm card',
      'debit card',
      'atm pin',
      'block atm'
    ]
  },
  {
    id: 'deposit_withdrawal',
    categoryId: 'banking',
    name_te: 'డిపాజిట్ & విత్‌డ్రావల్',
    name_en: 'Deposit & Withdrawal',
    supportedIntents: [
      'procedure',
      'documents',
      'status',
      'general_info'
    ],
    aliases: [
      'డబ్బులు జమ చేయడం',
      'డబ్బులు తీయడం',
      'డబ్బులు డిపాజిట్',
      'డబ్బులు విత్‌డ్రా',
      'డిపాజిట్',
      'విత్‌డ్రావల్',
      'డబ్బులు వేయడం',
      'డబ్బులు డ్రా చేయడం',
      'ఖాతాలో డబ్బులు వేయాలి',
      'క్యాష్ డిపాజిట్',
      'cash deposit',
      'cash withdrawal',
      'money deposit',
      'withdraw cash'
    ]
  },
  {
    id: 'upi_phone',
    categoryId: 'banking',
    name_te: 'యూపీఐ & ఫోన్ బ్యాంకింగ్',
    name_en: 'UPI & Phone Banking',
    supportedIntents: [
      'new_application',
      'procedure',
      'correction',
      'status',
      'general_info'
    ],
    aliases: [
      'ఫోన్‌పే',
      'గూగుల్ పే',
      'పేటీఎం',
      'యూపీఐ పిన్',
      'యూపీఐ',
      'ఫోన్ బ్యాంకింగ్',
      'యూపీఐ పనిచేయడం లేదు',
      'గూగుల్ పే పనిచేయడం లేదు',
      'ఫోన్‌పే రావడం లేదు',
      'డబ్బులు పంపించాను కానీ రాలేదు',
      'డబ్బులు పంపించాను వెళ్లలేదు',
      'డబ్బులు పంపించాను రాలేదు',
      'యూపీఐలో డబ్బులు కట్ అయ్యాయి',
      'యూపీఐ పెండింగ్',
      'పేమెంట్ ఫెయిల్',
      'upi payment',
      'upi pin',
      'phonepe',
      'google pay',
      'gpay',
      'paytm',
      'bhim',
      'upi',
      'money deducted in upi',
      'money deducted not received',
      'money sent not received',
      'payment pending',
      'payment failed'
    ]
  },
  {
    id: 'fraud_problems',
    categoryId: 'banking',
    name_te: 'బ్యాంకింగ్ మోసాలు & ఫిర్యాదులు',
    name_en: 'Banking Fraud & Grievances',
    supportedIntents: [
      'procedure',
      'status',
      'general_info'
    ],
    aliases: [
      'బ్యాంకింగ్ మోసం',
      'ఖాతాలో డబ్బులు కట్ అయ్యాయి',
      'ఖాతా నుండి డబ్బులు కట్ అయ్యాయి',
      'డబ్బులు కట్ అయ్యాయి',
      'అనుమతి లేకుండా డబ్బులు కట్',
      'అనుమతి లేకుండా డబ్బు',
      'లావాదేవీ చేయలేదు',
      'డబ్బులు తిరిగి పొందడం',
      'ఓటీపీ మోసం',
      'సైబర్ ఫ్రాడ్',
      'సైబర్ మోసం',
      'ఫిర్యాదు',
      'డబ్బులు పోయాయి',
      'ఫ్రాడ్ జరిగింది',
      'మోసం జరిగింది',
      'ఓటీపీ చెప్పాను డబ్బులు కట్ అయ్యాయి',
      'మోసపోయాను',
      'డబ్బులు మాయమయ్యాయి',
      'ఫ్రాడ్',
      'మోసం',
      'స్కామ్',
      'bank fraud',
      'unauthorized debit',
      'unauthorized withdrawal',
      'unauthorized transaction',
      'money deducted without permission',
      'money lost from account',
      'money stolen from account',
      'cyber fraud',
      'cyber crime',
      'bank scam',
      'fraud',
      'scam'
    ]
  },

  // --- 3. Insurance Services ---
  {
    id: 'crop_insurance',
    categoryId: 'insurance',
    name_te: 'పంట బీమా (PMFBY)',
    name_en: 'Crop Insurance (PMFBY)',
    supportedIntents: [
      'new_application',
      'eligibility',
      'documents',
      'procedure',
      'status',
      'general_info'
    ],
    aliases: [
      'పంట బీమా',
      'పంట భీమా',
      'పంట నష్టపరిహారం',
      'పంట నష్టం',
      'వైఎస్సార్ పంట బీమా',
      'వైఎస్సార్ ఉచిత పంట బీమా',
      'వైఎస్సార్ పంట భీమా',
      'పంట ఎండిపోయింది',
      'పంట నష్టపోయింది',
      'వరదల్లో పంట నష్టం',
      'వర్షాల వల్ల పంట నష్టం',
      'పురుగు పట్టి పంట నష్టం',
      'పంట నష్ట పరిహారం',
      'రైతు బీమా పంట',
      'పంట బీమా పథకం',
      'crop insurance',
      'crop compensation',
      'crop damage claim',
      'crop loss',
      'crop damaged'
    ]
  },
  {
    id: 'life_insurance',
    categoryId: 'insurance',
    name_te: 'జీవిత బీమా',
    name_en: 'Life Insurance',
    supportedIntents: [
      'new_application',
      'eligibility',
      'documents',
      'procedure',
      'status',
      'general_info'
    ],
    aliases: [
      'జీవిత బీమా',
      'జీవిత భీమా',
      'లైఫ్ ఇన్సూరెన్స్',
      'జీవన్ జ్యోతి',
      'సురక్ష బీమా',
      'పీఎం జేజేబీవై',
      'పీఎం ఎస్బీవై',
      'చనిపోతే బీమా',
      'మరణిస్తే పరిహారం',
      'జీవిత రక్షణ బీమా',
      'ప్రమాద బీమా',
      'వ్యక్తి చనిపోయినప్పుడు బీమా',
      'life insurance',
      'pmjjby',
      'pmsby',
      'term insurance',
      'death claim insurance'
    ]
  },
  {
    id: 'health_insurance',
    categoryId: 'insurance',
    name_te: 'ఆరోగ్య బీమా',
    name_en: 'Health Insurance',
    supportedIntents: [
      'new_application',
      'eligibility',
      'documents',
      'procedure',
      'status',
      'general_info'
    ],
    aliases: [
      'ఆరోగ్య బీమా',
      'ఆరోగ్య భీమా',
      'హెల్త్ ఇన్సూరెన్స్',
      'ఆరోగ్యశ్రీ',
      'వైద్య సేవ',
      'ఆసుపత్రి ఖర్చులు',
      'వైద్య ఖర్చులు',
      'హాస్పిటల్ బిల్లు',
      'చికిత్స కొరకు సాయం',
      'ఉచిత వైద్యం',
      'ఆపరేషన్ ఖర్చులు',
      'health insurance',
      'aarogyasri',
      'medical insurance',
      'hospital expenses'
    ]
  },

  // --- 4. Government Schemes ---
  {
    id: 'ntr_bharosa',
    categoryId: 'schemes',
    name_te: 'ఎన్టీఆర్ భరోసా పింఛను',
    name_en: 'NTR Bharosa Pension',
    supportedIntents: [
      'new_application',
      'eligibility',
      'documents',
      'status',
      'procedure',
      'general_info'
    ],
    aliases: [
      'ఎన్టీఆర్ భరోసా పింఛను',
      'ఎన్టీఆర్ భరోసా పెన్షన్',
      'ఎన్టీఆర్ భరోసా',
      'ఎన్టీఆర్ పింఛను',
      'వృద్ధాప్య పింఛను',
      'వృద్ధాప్య పెన్షన్',
      'వితంతు పింఛను',
      'వితంతు పెన్షన్',
      'దివ్యాంగుల పింఛను',
      'దివ్యాంగుల పెన్షన్',
      'పెన్షన్ పథకం',
      'పింఛను పథకం',
      'ముసలివాళ్ల పెన్షన్',
      'పెన్షన్ రాలేదు',
      'పింఛను డబ్బులు రాలేదు',
      'పింఛను డబ్బులు',
      'పెన్షన్ డబ్బులు',
      'పింఛను రాలేదు',
      'పెన్షన్ పడలేదు',
      'పింఛను పడలేదు',
      'పింఛను',
      'పెన్షన్',
      'ntr bharosa pension',
      'ntr bharosa',
      'old age pension',
      'widow pension',
      'disability pension',
      'pension scheme',
      'pension benefit',
      'pension money',
      'pension'
    ]
  },
  {
    id: 'pm_kisan',
    categoryId: 'schemes',
    name_te: 'పీఎం కిసాన్ / రైతు భరోసా',
    name_en: 'PM-Kisan / Rythu Bharosa',
    supportedIntents: [
      'new_application',
      'eligibility',
      'documents',
      'status',
      'procedure',
      'general_info'
    ],
    aliases: [
      'ప్రధాన మంత్రి కిసాన్ సమ్మాన్ నిధి',
      'ప్రధానమంత్రి కిసాన్ సమ్మాన్ నిధి',
      'ప్రధాన మంత్రి కిసాన్ పథకం',
      'ప్రధానమంత్రి కిసాన్ పథకం',
      'ప్రధాన మంత్రి కిసాన్ యోజన',
      'ప్రధానమంత్రి కిసాన్ యోజన',
      'ప్రధాన మంత్రి కిసాన్',
      'ప్రధానమంత్రి కిసాన్',
      'పీఎం కిసాన్ పథకం',
      'పీఎం కిసాన్',
      'పిఎం కిసాన్',
      'రైతు భరోసా',
      'పీఎం కిసాన్ సమ్మాన్',
      'రైతు సహాయం',
      'రైతులకు పెట్టుబడి సాయం',
      'రైతు డబ్బులు పడలేదు',
      'కిసాన్ డబ్బులు',
      'పీఎం కిసాన్ డబ్బులు',
      'pm kisan scheme',
      'pm kisan',
      'pm-kisan',
      'pradhan mantri kisan',
      'rythu bharosa',
      'kisan samman nidhi'
    ]
  },
  {
    id: 'thalliki_vandanam',
    categoryId: 'schemes',
    name_te: 'తల్లికి వందనం',
    name_en: 'Thalliki Vandanam',
    supportedIntents: [
      'new_application',
      'eligibility',
      'documents',
      'status',
      'procedure',
      'general_info'
    ],
    aliases: [
      'తల్లికి వందనం పథకం',
      'తల్లికి వందనం',
      'అమ్మ ఒడి పథకం',
      'అమ్మ ఒడి',
      'స్కూల్ పిల్లల పథకం',
      'బడికి వెళ్లే పిల్లల పథకం',
      'బడి పిల్లల పథకం',
      'చదువుకునే పిల్లలకు డబ్బులు',
      'తల్లికి వందనం ఎప్పుడు పడుతుంది',
      'thalliki vandanam',
      'amma vodi'
    ]
  },
  {
    id: 'deepam_2',
    categoryId: 'schemes',
    name_te: 'దీపం 2.0 ఉచిత గ్యాస్',
    name_en: 'Deepam 2.0 Free Gas',
    supportedIntents: [
      'new_application',
      'eligibility',
      'documents',
      'status',
      'procedure',
      'general_info'
    ],
    aliases: [
      'దీపం 2 పథకం',
      'దీపం పథకం',
      'దీపం 2',
      'ఉచిత గ్యాస్ సిలిండర్',
      'ఉచిత గ్యాస్',
      'ఉచిత గ్యాస్ పథకం',
      'సిలిండర్ సబ్సిడీ',
      'ఉచిత సిలిండర్',
      'గ్యాస్ పథకం',
      'మూడు ఉచిత సిలిండర్లు',
      'deepam 2 scheme',
      'deepam scheme',
      'deepam 2',
      'free gas cylinder',
      'free gas'
    ]
  },
  {
    id: 'pmay',
    categoryId: 'schemes',
    name_te: 'పీఎం ఆవాస్ యోజన (గృహ నిర్మాణం)',
    name_en: 'PMAY Housing Scheme',
    supportedIntents: [
      'new_application',
      'eligibility',
      'documents',
      'status',
      'procedure',
      'general_info'
    ],
    aliases: [
      'పీఎం ఆవాస్ యోజన',
      'పీఎం ఆవాస్',
      'ఇళ్ల స్థలాలు',
      'పేదల ఇళ్ల పథకం',
      'గృహ నిర్మాణ పథకం',
      'ఇల్లు కట్టుకోవడానికి',
      'సొంత ఇల్లు పథకం',
      'గృహ నిర్మాణం',
      'ఇంటి స్థలం పథకం',
      'ప్రధాన మంత్రి ఆవాస్ యోజన',
      'pmay housing',
      'pm awas yojana',
      'awas yojana',
      'pmay'
    ]
  },
  {
    id: 'post_matric_scholarship',
    categoryId: 'schemes',
    name_te: 'పోస్ట్ మెట్రిక్ స్కాలర్‌షిప్ (RTF / MTF)',
    name_en: 'Post-Matric Scholarship (RTF / MTF)',
    supportedIntents: [
      'new_application',
      'eligibility',
      'documents',
      'status',
      'procedure',
      'general_info'
    ],
    aliases: [
      'పోస్ట్ మెట్రిక్ స్కాలర్‌షిప్',
      'పోస్ట్ మెట్రిక్',
      'విద్యా దీవెన',
      'వసతి దీవెన',
      'జగనన్న విద్యా దీవెన',
      'జగనన్న వసతి దీవెన',
      'కాలేజ్ స్కాలర్‌షిప్',
      'ఫీజు రీయింబర్స్‌మెంట్',
      'హాస్టల్ వసతి దీవెన',
      'డిగ్రీ స్కాలర్‌షిప్',
      'ఆర్టీఎఫ్ ఎంటీఎఫ్',
      'post matric scholarship',
      'post matric',
      'vidya deevena',
      'vasathi deevena',
      'fee reimbursement',
      'rtf mtf',
      'college scholarship'
    ]
  },
  {
    id: 'dr_ntr_vaidya_seva',
    categoryId: 'schemes',
    name_te: 'డాక్టర్ ఎన్టీఆర్ వైద్య సేవ',
    name_en: 'Dr. NTR Vaidya Seva',
    supportedIntents: [
      'new_application',
      'eligibility',
      'documents',
      'status',
      'procedure',
      'general_info'
    ],
    aliases: [
      'డాక్టర్ ఎన్టీఆర్ వైద్య సేవ',
      'ఎన్టీఆర్ వైద్య సేవ',
      'ఎన్టీఆర్ వైద్యసేవ',
      'వైద్య సేవ పథకం',
      'ఆరోగ్యశ్రీ పథకం',
      'డాక్టర్ ఎన్టీఆర్ ఆరోగ్య సేవ',
      'dr ntr vaidya seva',
      'ntr vaidya seva',
      'vaidya seva scheme'
    ]
  },
  {
    id: 'stree_nidhi',
    categoryId: 'schemes',
    name_te: 'స్త్రీనిధి పరపతి సహకార సమాఖ్య',
    name_en: 'Stree Nidhi Credit Cooperative',
    supportedIntents: [
      'new_application',
      'eligibility',
      'documents',
      'status',
      'procedure',
      'general_info'
    ],
    aliases: [
      'స్త్రీనిధి పథకం',
      'స్త్రీనిధి',
      'స్త్రీ నిధి',
      'స్త్రీ నిధి రుణం',
      'డ్వాక్రా రుణం',
      'మహిళా సంఘం రుణం',
      'స్వయం సహాయక సంఘం రుణం',
      'డ్వాక్రా సంఘాలు',
      'స్త్రీనిధి సమాఖ్య',
      'stree nidhi',
      'streenidhi',
      'dwacra loan',
      'shg loan',
      'mahila loan',
      'stree nidhi loan'
    ]
  },
  {
    id: 'pmfby',
    categoryId: 'schemes',
    name_te: 'ప్రధాన మంత్రి ఫసల్ బీమా యోజన (PMFBY)',
    name_en: 'Pradhan Mantri Fasal Bima Yojana (PMFBY)',
    supportedIntents: [
      'new_application',
      'eligibility',
      'documents',
      'status',
      'procedure',
      'general_info'
    ],
    aliases: [
      'ప్రధాన మంత్రి ఫసల్ బీమా యోజన',
      'ఫసల్ బీమా యోజన',
      'ఫసల్ బీమా',
      'పీఎంఎఫ్ బీవై',
      'పీఎం ఫసల్ బీమా',
      'pmfby',
      'fasal bima yojana',
      'pm fasal bima',
      'pmfby scheme'
    ]
  },
  {
    id: 'ab-pmjay',
    categoryId: 'schemes',
    name_te: 'ఆయుష్మాన్ భారత్ - ప్రధాన మంత్రి జన్ ఆరోగ్య యోజన (PM-JAY)',
    name_en: 'Ayushman Bharat - PM-JAY',
    supportedIntents: [
      'new_application',
      'eligibility',
      'documents',
      'status',
      'procedure',
      'general_info'
    ],
    aliases: [
      'ఆయుష్మాన్ భారత్',
      'పీఎం జేఏవై',
      'పీఎంజేవై',
      'ప్రధాన మంత్రి జన్ ఆరోగ్య యోజన',
      'జన్ ఆరోగ్య యోజన',
      'ఆయుష్మాన్ కార్డు',
      'ఆయుష్మాన్ భారత్ పథకం',
      'ayushman bharat',
      'pm-jay',
      'pm jay',
      'pmjay',
      'ayushman card',
      'ayushman bharat scheme'
    ]
  },
  {
    id: 'pm_ujjwala',
    categoryId: 'schemes',
    name_te: 'ప్రధాన మంత్రి ఉజ్వల యోజన 2.0 (PMUY)',
    name_en: 'Pradhan Mantri Ujjwala Yojana 2.0 (PMUY)',
    supportedIntents: [
      'new_application',
      'eligibility',
      'documents',
      'status',
      'procedure',
      'general_info'
    ],
    aliases: [
      'ప్రధాన మంత్రి ఉజ్వల యోజన',
      'ఉజ్వల యోజన',
      'ఉజ్వల గ్యాస్ పథకం',
      'ఉజ్వల 2.0',
      'ఉజ్వల పథకం',
      'ఉజ్వల గ్యాస్',
      'పీఎంయూవై',
      'pm ujjwala',
      'pmuy',
      'ujjwala yojana',
      'ujjwala 2.0',
      'ujjwala scheme',
      'pradhan mantri ujjwala yojana'
    ]
  },
  {
    id: 'pmjdy',
    categoryId: 'schemes',
    name_te: 'ప్రధాన మంత్రి జన్ ధన్ యోజన (PMJDY)',
    name_en: 'Pradhan Mantri Jan Dhan Yojana (PMJDY)',
    supportedIntents: [
      'new_application',
      'eligibility',
      'documents',
      'status',
      'procedure',
      'general_info'
    ],
    aliases: [
      'ప్రధాన మంత్రి జన్ ధన్ యోజన',
      'జన్ ధన్ యోజన',
      'జన్ ధన్ ఖాతా',
      'జన్ ధన్ అకౌంట్',
      'జన్ ధన్ పథకం',
      'పీఎంజేడీవై',
      'pmjdy',
      'jan dhan yojana',
      'jan dhan account',
      'pm jan dhan',
      'jan dhan scheme'
    ]
  },
  {
    id: 'apy',
    categoryId: 'schemes',
    name_te: 'అటల్ పెన్షన్ యోజన (APY)',
    name_en: 'Atal Pension Yojana (APY)',
    supportedIntents: [
      'new_application',
      'eligibility',
      'documents',
      'status',
      'procedure',
      'general_info'
    ],
    aliases: [
      'అటల్ పెన్షన్ యోజన',
      'అటల్ పెన్షన్',
      'అటల్ పింఛను',
      'ఏపీవై',
      'అటల్ పెన్షన్ పథకం',
      'apy pension',
      'atal pension yojana',
      'atal pension',
      'apy scheme'
    ]
  },
  {
    id: 'pmmvy',
    categoryId: 'schemes',
    name_te: 'ప్రధాన మంత్రి మాతృ వందన యోజన (PMMVY)',
    name_en: 'Pradhan Mantri Matru Vandana Yojana (PMMVY)',
    supportedIntents: [
      'new_application',
      'eligibility',
      'documents',
      'status',
      'procedure',
      'general_info'
    ],
    aliases: [
      'ప్రధాన మంత్రి మాతృ వందన యోజన',
      'మాతృ వందన యోజన',
      'మాతృ వందన',
      'గర్భిణుల పథకం',
      'గర్భిణి స్త్రీల సహాయం',
      'పీఎంఎంవీవై',
      'pmmvy',
      'matru vandana yojana',
      'matru vandana',
      'pm matru vandana',
      'pmmvy scheme'
    ]
  },
  {
    id: 'nmmss',
    categoryId: 'schemes',
    name_te: 'నేషనల్ మీన్స్-కమ్-మెరిట్ స్కాలర్‌షిప్ (NMMSS)',
    name_en: 'National Means-cum-Merit Scholarship (NMMSS)',
    supportedIntents: [
      'new_application',
      'eligibility',
      'documents',
      'status',
      'procedure',
      'general_info'
    ],
    aliases: [
      'నేషనల్ మీన్స్ కమ్ మెరిట్ స్కాలర్‌షిప్',
      'మీన్స్ కమ్ మెరిట్',
      'ఎన్‌ఎంఎంఎస్‌ఎస్',
      '8వ తరగతి స్కాలర్‌షిప్',
      'మెరిట్ స్కాలర్‌షిప్ పథకం',
      'nmmss scholarship',
      'nmmss',
      'means cum merit scholarship',
      'national means cum merit'
    ]
  },
  {
    id: 'pmegp',
    categoryId: 'schemes',
    name_te: 'ప్రధాన మంత్రి ఉపాధి కల్పన కార్యక్రమం (PMEGP)',
    name_en: 'Prime Minister\'s Employment Generation Programme (PMEGP)',
    supportedIntents: [
      'new_application',
      'eligibility',
      'documents',
      'status',
      'procedure',
      'general_info'
    ],
    aliases: [
      'ప్రధాన మంత్రి ఉపాధి కల్పన కార్యక్రమం',
      'ఉపాధి కల్పన పథకం',
      'పీఎంఈజీపీ',
      'సబ్సిడీ వ్యాపార రుణం',
      'కేవీఐసీ రుణం',
      'ఉపాధి పథకం',
      'pmegp scheme',
      'pmegp loan',
      'pmegp',
      'prime minister employment generation programme',
      'kvic loan'
    ]
  }
];

/**
 * Curated keyword patterns for intents
 */
const INTENT_PATTERNS = [
  {
    intentId: 'renewal',
    keywords: [
      'రెన్యూవల్',
      'రెన్యూ',
      'గడువు ముగిసింది',
      'తిరిగి పొందాలి',
      'పునరుద్ధరణ',
      'renew',
      'renewal',
      'expired',
      're-apply'
    ]
  },
  {
    intentId: 'correction',
    keywords: [
      'దిద్దుబాటు',
      'మార్పు',
      'మార్చాలి',
      'సవరణ',
      'తప్పు పడింది',
      'అప్‌డేట్',
      'పేరు మార్చాలి',
      'correction',
      'correct',
      'change',
      'update',
      'modify',
      'spelling mistake',
      'name change',
      'edit'
    ]
  },
  {
    intentId: 'status',
    keywords: [
      'స్టేటస్',
      'స్థితి',
      'ఎక్కడి వరకు వచ్చింది',
      'డబ్బులు రాలేదు',
      'డబ్బులు పడలేదు',
      'సర్టిఫికెట్ రాలేదు',
      'రాలేదు',
      'రావడం లేదు',
      'వెళ్లలేదు',
      'పడలేదు',
      'జమ కాలేదు',
      'నిలిచిపోయింది',
      'ఆగిపోయింది',
      'పెండింగ్',
      'రిజెక్ట్',
      'జాప్యం',
      'ట్రాకింగ్',
      'ట్రాక్',
      'తనిఖీ',
      'status',
      'track',
      'check status',
      'application status',
      'payment pending',
      'payment failed',
      'benefit not received',
      'money not received',
      'debited not received',
      'not credited',
      'not deposited',
      'not received',
      'pending',
      'rejected',
      'failed',
      'where is my'
    ]
  },
  {
    intentId: 'documents',
    keywords: [
      'కావాల్సిన పత్రాలు',
      'ఏమేమి పత్రాలు',
      'పత్రాలు కావాలి',
      'పత్రాలు',
      'డాక్యుమెంట్లు',
      'కాగితాలు',
      'ఏమేమి కావాలి',
      'రుజువులు',
      'required documents',
      'what documents',
      'documents needed',
      'document checklist',
      'papers needed',
      'proof required',
      'documents'
    ]
  },
  {
    intentId: 'eligibility',
    keywords: [
      'ఎవరు అర్హులు',
      'అర్హత నిబంధనలు',
      'అర్హతలు',
      'అర్హత',
      'నిబంధనలు',
      'వయోపరిమితి',
      'ఆదాయ పరిమితి',
      'who is eligible',
      'eligibility criteria',
      'eligibility',
      'who can apply',
      'qualify',
      'requirements'
    ]
  },
  {
    intentId: 'procedure',
    keywords: [
      'ఎలా దరఖాస్తు చేయాలి',
      'ఎక్కడ దరఖాస్తు చేయాలి',
      'దరఖాస్తు విధానం',
      'విధానం',
      'దశలు',
      'ప్రాసెస్',
      'ఎక్కడికి వెళ్లాలి',
      'ఎలా పొందాలి',
      'ఎలా వస్తుంది',
      'ఎవరిని కలవాలి',
      'ఎలా చేయాలి',
      'ఎలా తెరవాలి',
      'తెరవడం ఎలా',
      'చేయాలో',
      'ఏం చేయాలో',
      'నేనేం చేయాలి',
      'నేను ఏం చేయాలి',
      'ఏం చేయాలి',
      'ఎలా ఫిర్యాదు చేయాలి',
      'ఎవరికి ఫిర్యాదు చేయాలి',
      'మర్చిపోయాను',
      'మరిచిపోయాను',
      'రీసెట్',
      'బ్లాక్',
      'పోయాయి',
      'పోయింది',
      'మోసం జరిగింది',
      'మోసపోయాను',
      'మాయమయ్యాయి',
      'డబ్బులు కట్ అయ్యాయి',
      'డబ్బు కట్ అయింది',
      'అనుమతి లేకుండా',
      'లావాదేవీ చేయలేదు',
      'చిక్కుకుపోయింది',
      'ఇరుక్కుంది',
      'పనిచేయడం లేదు',
      'పని చేయడం లేదు',
      'పరిష్కారం',
      'ఫీజు',
      'రుసుము',
      'చలాన్',
      'ఎలా',
      'how to apply',
      'where to apply',
      'application process',
      'procedure',
      'steps to apply',
      'process',
      'how can i apply',
      'how to get',
      'what should i do',
      'what to do',
      'forgot',
      'reset',
      'stolen',
      'lost',
      'block',
      'retained',
      'stuck',
      'not dispensed',
      'unauthorized',
      'fraud',
      'scam',
      'hacked',
      'wrong payment',
      'application fee',
      'fees',
      'charges',
      'not working'
    ]
  },
  {
    intentId: 'new_application',
    keywords: [
      'కొత్త దరఖాస్తు',
      'కొత్తగా దరఖాస్తు',
      'దరఖాస్తు చేసుకోవాలి',
      'దరఖాస్తు చేయాలి',
      'కొత్తగా కావాలి',
      'కొత్తది కావాలి',
      'కొత్త',
      'తీసుకోవాలి',
      'నమోదు చేసుకోవాలి',
      'నమోదు',
      'అప్లై చేయాలి',
      'అప్లై',
      'కావాలి',
      'new application',
      'apply for',
      'want to apply',
      'fresh application',
      'how to get new',
      'register for',
      'need a new',
      'apply',
      'want new',
      'new'
    ]
  },
  {
    intentId: 'general_info',
    keywords: [
      'సమాచారం',
      'వివరాలు',
      'తెలుసుకోవాలి',
      'తెలుసుకుందాం',
      'గురించి చెప్పండి',
      'అంటే ఏమిటి',
      'వైద్య చికిత్స',
      'ఉచిత వైద్యం',
      'ఆసుపత్రి ఖర్చులు',
      'వైద్య ఖర్చులు',
      'ఆపరేషన్ ఖర్చులు',
      'హాస్పిటల్ బిల్లు',
      'పంట ఎండిపోయింది',
      'పంట నష్టపోయింది',
      'చనిపోయినప్పుడు',
      'ఇల్లు కట్టుకోవడానికి',
      'బడికి వెళ్లే పిల్లల',
      'ఉచిత గ్యాస్ సిలిండర్',
      'నష్టం',
      'నష్టపరిహారం',
      'పరిహారం',
      'ఎంత వస్తుంది',
      'ఎప్పుడు వస్తుంది',
      'క్లెయిమ్',
      'సాయం',
      'సహాయం',
      'information',
      'details',
      'know about',
      'tell me about',
      'what is',
      'about',
      'compensation',
      'claim',
      'hospital treatment',
      'hospital expenses',
      'medical expenses',
      'free gas cylinder',
      'treatment',
      'benefits'
    ]
  }
];

// Generic help phrases indicating the user needs assistance, but the specific intent is unclear
const UNCLEAR_HELP_KEYWORDS = [
  'need help',
  'help with',
  'help me',
  'assistance',
  'assist',
  'some help',
  'doubt',
  'సహాయం కావాలి',
  'సహాయం చేయండి',
  'సహాయం',
  'సందేహం ఉంది',
  'సందేహం',
  'సలహా కావాలి',
  'సలహా'
];

/**
 * Normalizes text safely across Telugu and English scripts.
 * Strips zero-width characters, applies Unicode NFC normalization,
 * and harmonizes common phonetic / speech recognition variations.
 *
 * @param {string} text - Raw input transcript
 * @returns {string} Normalized lowercase string
 */
export function normalizeText(text) {
  if (!text || typeof text !== 'string') return '';
  return text
    .replace(/[\u200B\uFEFF]/g, ' ') // Zero-width spaces & BOM to space
    .replace(/[\u200C\u200D]/g, '')  // Zero-width joiners to strip
    .normalize('NFC')
    .toLowerCase()
    .replace(/[.,/#!$%^&*;:{}=\-_`~()?"'–—]/g, ' ')
    // Normalize common phonetic variations in Telugu speech / STT
    .replace(/భీమా/g, 'బీమా')
    .replace(/ఇన్సూరెన్సు/g, 'ఇన్సూరెన్స్')
    .replace(/సర్టిఫికేట్/g, 'సర్టిఫికెట్')
    .replace(/ధృవీకరణ/g, 'ధ్రువీకరణ')
    .replace(/ఎటిఎం|ఎటియం/g, 'ఏటీఎం')
    .replace(/యూపిఐ/g, 'యూపీఐ')
    .replace(/స్కీములు|స్కీము/g, 'స్కీమ్')
    .replace(/ప్రధానమంత్రి/g, 'ప్రధాన మంత్రి')
    .replace(/పిఎం/g, 'పీఎం')
    .replace(/స్కాలర్\s*షిప్పులు|స్కాలర్షిప్పులు|స్కాలర్\s*షిప్లు|స్కాలర్షిప్లు|స్కాలర్\s*షిప్\s*లు|స్కాలర్షిప్\s*లు|స్కాలర్\s*షిప్స్|స్కాలర్షిప్స్/g, 'స్కాలర్షిప్')
    .replace(/స్కాలర్‌షిప్/g, 'స్కాలర్షిప్')
    .replace(/ఉపకారవేతనం|ఉపకారవేతనాలు|ఉపకార\s*వేతనాలు/g, 'ఉపకార వేతనం')
    .replace(/ఇంటర్మీడియట్|ఇంటర్మీడియెట్|ఇంటరు/g, 'ఇంటర్')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Checks if a phrase is present in the text with token boundary awareness.
 * Prevents false substring matches (e.g. 'సినిమా' matching 'బీమా').
 *
 * @param {string} text - Normalized full text
 * @param {string} phrase - Target phrase / alias to find
 * @returns {boolean}
 */
export function containsPhrase(text, phrase) {
  if (!text || !phrase) return false;
  const normText = normalizeText(text);
  const normPhrase = normalizeText(phrase);
  if (!normText || !normPhrase) return false;

  // If the phrase contains spaces or is >= 8 characters, substring check is safe
  if (normPhrase.includes(' ') || normPhrase.length >= 8) {
    return normText.includes(normPhrase);
  }

  // For short single-word phrases (e.g. 'బీమా', 'ఖాతా', 'kyc', 'dl'):
  // Must match as a discrete token / word boundary, NOT as a substring of an unrelated word
  const escaped = normPhrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const boundaryRegex = new RegExp(`(^|\\s)${escaped}($|\\s)`);
  return boundaryRegex.test(normText);
}

/**
 * Helper to match intent patterns in a normalized string
 * @param {string} normText
 * @returns {Object|null}
 */
export function matchIntentInText(normText) {
  if (!normText) return null;
  const hasHelpKeyword = UNCLEAR_HELP_KEYWORDS.some((kw) => containsPhrase(normText, kw));
  const GENERIC_HELP_ONLY_TOKENS = new Set(['సాయం', 'సహాయం', 'కావాలి', 'కొత్త', 'new', 'about']);

  for (const pattern of INTENT_PATTERNS) {
    for (const kw of pattern.keywords) {
      if (containsPhrase(normText, kw)) {
        // Demote generic help tokens unless a specific informational/problem keyword also matched
        if (hasHelpKeyword && GENERIC_HELP_ONLY_TOKENS.has(kw)) {
          continue;
        }
        return {
          intent: INTENTS[pattern.intentId],
          matchedKeyword: kw
        };
      }
    }
  }

  return null;
}

/**
 * Extracts minimal user profile details from Telugu/English text.
 * Strictly captures only: age, gender, occupation, and widow status (when relevant/provided).
 * Does not ask for or extract district, income, caste, residence type, or disability.
 * Does not infer gender from occupation or wording such as "student".
 *
 * @param {string} text - Raw transcript
 * @returns {Object} Extracted profile attributes
 */
export function extractProfileDetails(text) {
  const profile = {
    age: '',
    gender: '',
    occupation: '',
    specialConditions: [],
    educationLevel: '',
    targetCategory: ''
  };

  if (!text || typeof text !== 'string') {
    return profile;
  }

  const norm = normalizeText(text);
  const lower = text.toLowerCase();

  // 1. Occupation & Education extraction (Minimal: farmer, agri_labour, student, small_business, homemaker, senior_not_working)
  // Farmer
  if (
    /రైతు|రైతును|రైతుల|వ్యవసాయం|వ్యవసాయదారు|పొలం\s*పని|సాగు/.test(norm) ||
    /\b(farmer|farmers|farming|agriculture|cultivator)\b/i.test(lower)
  ) {
    profile.occupation = 'farmer';
  }
  // Agricultural Labourer
  else if (
    /వ్యవసాయ\s*కూలీ|కూలీ|కూలి|రోజువారీ\s*కూలీ/.test(norm) ||
    /\b(agricultural\s+labourer|agri\s+labour|farm\s+labourer|daily\s+wage|labourer|laborer)\b/i.test(lower)
  ) {
    profile.occupation = 'agri_labour';
  }
  // Student (Note: add 'student' to specialConditions to ensure compatibility with student scheme rules; do not infer gender)
  else if (
    /విద్యార్థి|విద్యార్థిని|విద్యార్థులు|చదువుకుంటున్న|చదువుతున్న|చదువుకునే|కాలేజ్|కళాశాల|స్కూల్|పాఠశాల|బడి|స్టూడెంట్|ఇంటర్|డిగ్రీ|పాలిటెక్నిక్|ఐటీఐ|పీజీ/.test(norm) ||
    /\b(student|students|studying|college|school|intermediate|degree|polytechnic|iti|inter)\b/i.test(lower)
  ) {
    profile.occupation = 'student';
    if (!profile.specialConditions.includes('student')) {
      profile.specialConditions.push('student');
    }
  }
  // Small Business / Self Employed
  else if (
    /చిన్న\s*వ్యాపారం|స్వయం\s*ఉపాధి|దుకాణం|షాపు|వ్యాపారి|వ్యాపారం/.test(norm) ||
    /\b(small\s+business|self\s+employed|shopkeeper|vendor|business\s+owner)\b/i.test(lower)
  ) {
    profile.occupation = 'small_business';
  }
  // Homemaker
  else if (
    /గృహిణి|ఇల్లాలు/.test(norm) ||
    /\b(homemaker|housewife)\b/i.test(lower)
  ) {
    profile.occupation = 'homemaker';
  }
  // Senior / Not working
  else if (
    /వృద్ధుడు|వృద్ధురాలు|వృద్ధాప్యం|పెద్ద\s*వయస్సు|రిటైర్డ్|పని\s*చేయడం\s*లేదు/.test(norm) ||
    /\b(senior\s+citizen|elderly|retired|not\s+working|senior)\b/i.test(lower)
  ) {
    profile.occupation = 'senior_not_working';
  }

  // 2. Widow status (only when relevant/provided naturally)
  if (
    /వితంతువు|వితంతు|భర్త\s*చనిపోయారు/.test(norm) ||
    /\b(widow|husband\s+passed\s+away|lost\s+(?:my\s+)?husband)\b/i.test(lower)
  ) {
    if (!profile.specialConditions.includes('widow')) {
      profile.specialConditions.push('widow');
    }
    profile.gender = 'female';
  }

  // 3. Gender extraction (Strict: only when explicitly specified as gender, not inferred from occupation)
  if (!profile.gender) {
    if (
      /\b(?:female|woman|women|girl|lady)\b/i.test(lower) ||
      /(?:^|[\s,])(?:మహిళ|స్త్రీ|ఆడ|మహిళను)(?:$|[\s,])/i.test(norm)
    ) {
      profile.gender = 'female';
    } else if (
      /\b(?:male|man|men|boy)\b/i.test(lower) ||
      /(?:^|[\s,])(?:పురుషుడు|మగ|పురుషుడిని)(?:$|[\s,])/i.test(norm)
    ) {
      profile.gender = 'male';
    }
  }

  // 4. Age extraction (Strict: 1 to 120)
  const ageMatch =
    norm.match(/(\d{1,3})\s*(?:సంవత్సరాలు|సంవత్సరాల|ఏళ్లు|ఏళ్ల)/) ||
    norm.match(/(?:వయస్సు|వయసు)\s*(?:is\s*)?(\d{1,3})/) ||
    lower.match(/\b(?:age|aged)\s*(?:is\s*)?(\d{1,3})\b/) ||
    lower.match(/\b(\d{1,3})\s*(?:years?\s*(?:old)?|yrs?\s*(?:old)?)\b/);

  if (ageMatch) {
    const parsedAge = parseInt(ageMatch[1], 10);
    if (!isNaN(parsedAge) && parsedAge >= 1 && parsedAge <= 120) {
      profile.age = String(parsedAge);
    }
  }

  // 5. Education Level Extraction (intermediate, school, college)
  if (
    /ఇంటర్|ఇంటర్మీడియట్|ఇంటర్మీడియెట్/.test(norm) ||
    /\b(intermediate|inter|11th|12th|\+2|plus\s*two)\b/i.test(lower)
  ) {
    profile.educationLevel = 'intermediate';
    profile.occupation = 'student';
    if (!profile.specialConditions.includes('student')) {
      profile.specialConditions.push('student');
    }
  } else if (
    /పాఠశాల|బడి|స్కూల్|8వ\s*తరగతి|9వ\s*తరగతి|10వ\s*తరగతి/.test(norm) ||
    /\b(school|class\s*8|class\s*9|class\s*10|8th\s*class|9th\s*class|10th\s*class)\b/i.test(lower)
  ) {
    profile.educationLevel = 'school';
    profile.occupation = 'student';
    if (!profile.specialConditions.includes('student')) {
      profile.specialConditions.push('student');
    }
  } else if (
    /కాలేజ్|కళాశాల|డిగ్రీ|పాలిటెక్నిక్|ఐటీఐ|పీజీ|ఇంజనీరింగ్|యూనివర్సిటీ/.test(norm) ||
    /\b(college|degree|polytechnic|iti|engineering|post\s*matric|post-matric|university)\b/i.test(lower)
  ) {
    profile.educationLevel = 'college';
    profile.occupation = 'student';
    if (!profile.specialConditions.includes('student')) {
      profile.specialConditions.push('student');
    }
  }

  // 6. Scholarship Search Target Category
  if (
    /స్కాలర్షిప్|స్కాలర్‌షిప్|ఉపకార\s*వేతనం|విద్యార్థులకు\s*ఆర్థిక\s*సహాయం|చదువుకు\s*ఆర్థిక\s*సహాయం/.test(norm) ||
    /\b(scholarships?|fellowships?|stipends?|student\s+aid|education\s+support)\b/i.test(lower)
  ) {
    profile.targetCategory = 'scholarships';
    if (!profile.occupation) {
      profile.occupation = 'student';
      if (!profile.specialConditions.includes('student')) {
        profile.specialConditions.push('student');
      }
    }
  }

  return profile;
}

/**
 * Detects whether the user is asking for personalized scheme recommendations.
 * Distinguishes personalized discovery from direct queries and broad category inquiries.
 *
 * @param {string} norm - Normalized text
 * @param {string} text - Raw text
 * @param {Object} profile - Extracted profile details
 * @returns {boolean}
 */
export function isPersonalizedSchemeDiscovery(norm, text, profile) {
  const lower = (text || '').toLowerCase();
  const cleanNorm = (norm || '').toLowerCase();

  // Pattern A: Explicit personalized discovery queries
  const discoveryPatternsTelugu = [
    /నాకు\s*సరిపోయే\s*పథక/,
    /నాకు\s*ఉపయోగపడే\s*పథక/,
    /నాకు\s*ఏ\s*పథక/,
    /నాకు\s*వర్తించే\s*పథక/,
    /నా\s*కోసం\s*పథక/,
    /నాకు\s*పథకాలు\s*ఏమున్నాయి/,
    /పథకాలకు\s*నేను\s*అర్హు/,
    /పథకాలు\s*వెతక/,
    /పథకాల\s*శోధన/,
    /పథకాల\s*సూచన/,
    /స్కాలర్షిప్/,
    /స్కాలర్‌షిప్/,
    /ఉపకార\s*వేతనం/,
    /విద్యార్థులకు\s*ఆర్థిక\s*సహాయం/,
    /చదువుకు\s*ఆర్థిక\s*సహాయం/,
    /విద్యార్థులకు\s*పథక/,
    /చదువుకు\s*పథక/
  ];

  for (const pat of discoveryPatternsTelugu) {
    if (pat.test(norm) || pat.test(lower)) return true;
  }

  const discoveryPatternsEnglish = [
    /\bfind\s+(?:government\s+)?schemes?\s+for\s+me\b/i,
    /\bschemes?\s+for\s+me\b/i,
    /\bschemes?\s+(?:can|could|might)\s+help\s+me\b/i,
    /\bschemes?\s+(?:might|can|could)\s+benefit\s+me\b/i,
    /\bwhich\s+schemes?\s+(?:can|could|will)\s+help\b/i,
    /\bwhat\s+schemes?\s+(?:can|could|will)\s+(?:i\s+get|help\s+me|benefit\s+me)\b/i,
    /\bwhich\s+schemes?\s+am\s+i\s+eligible\s+for\b/i,
    /\bwhat\s+schemes?\s+am\s+i\s+eligible\s+for\b/i,
    /\brecommend\s+(?:government\s+)?schemes?\b/i,
    /\bsuggest\s+(?:government\s+)?schemes?\b/i,
    /\bfind\s+schemes?\b/i,
    /\b(?:any\s+)?scholarships?\s+(?:for\s+me|available|can\s+i\s+get|can\s+help|for\s+students?)\b/i,
    /\bfind\s+(?:any\s+)?scholarships?\b/i,
    /\bscholarships?\s+for\s+me\b/i,
    /\bscholarship\s+discovery\b/i,
    /\bscholarships?\b/i
  ];

  for (const pat of discoveryPatternsEnglish) {
    if (pat.test(lower) || pat.test(cleanNorm)) return true;
  }

  // Pattern B: Profile attribute stated AND inquiry about schemes/welfare/scholarships
  const hasProfileAttribute = Boolean(
    profile.occupation ||
    profile.educationLevel ||
    (profile.specialConditions && profile.specialConditions.length > 0) ||
    (profile.age && parseInt(profile.age, 10) >= 60)
  );

  const mentionsSchemeTelugu = /పథక|పథకం|పథకాలు|సాయం|సహాయం|స్కాలర్షిప్|స్కాలర్‌షిప్|ఉపకార\s*వేతనం/.test(norm) || /పథక|పథకం|పథకాలు|సాయం|సహాయం|స్కాలర్షిప్|స్కాలర్‌షిప్|ఉపకార\s*వేతనం/.test(lower);
  const mentionsSchemeEnglish = /\b(schemes?|benefits?|welfare|assistance|support|scholarships?|stipends?)\b/i.test(lower) || /\b(schemes?|benefits?|welfare|assistance|support|scholarships?|stipends?)\b/i.test(cleanNorm);

  if (hasProfileAttribute && (mentionsSchemeTelugu || mentionsSchemeEnglish)) {
    return true;
  }

  return false;
}

/**
 * Step 1: Authoritative Local Main-Topic Detection.
 * Determines the primary topic/category (banking, certificates, insurance, schemes)
 * strictly using the local rule base.
 *
 * @param {string} transcript - Spoken or typed transcript
 * @param {string} [language='te'] - 'te' or 'en'
 * @param {Object} [context=null] - Optional conversation context
 * @returns {Object} { status: 'MATCHED'|'AMBIGUOUS'|'NOT_FOUND', categoryId: string|null, category: Object|null, clarificationQuestion: string|null }
 */
export function detectMainTopic(transcript, language = 'te', context = null) {
  const norm = normalizeText(transcript);
  const lang = (language && language.startsWith('en')) ? 'en' : 'te';

  if (!norm) {
    return {
      status: 'NOT_FOUND',
      categoryId: null,
      category: null,
      clarificationQuestion: null
    };
  }

  // 1. Context preservation
  if (context?.category && CATEGORIES[context.category]) {
    // If context already specifies category and user didn't explicitly switch to another category
    let switched = false;
    for (const catKey of Object.keys(CATEGORY_TAXONOMY)) {
      if (catKey === context.category) continue;
      const cat = CATEGORY_TAXONOMY[catKey];
      for (const alias of cat.categoryAliases) {
        if (containsPhrase(norm, alias)) {
          switched = true;
          break;
        }
      }
      if (switched) break;
    }
    if (!switched) {
      return {
        status: 'MATCHED',
        categoryId: context.category,
        category: CATEGORIES[context.category],
        clarificationQuestion: null
      };
    }
  }

  // 2. Score categories based on specific service matches and category alias matches
  const scores = {
    banking: 0,
    certificates: 0,
    insurance: 0,
    schemes: 0
  };

  // Check specific service aliases
  for (const service of SERVICES_CATALOG) {
    for (const alias of service.aliases) {
      if (containsPhrase(norm, alias)) {
        const weight = normalizeText(alias).length >= 8 ? 3 : 2;
        scores[service.categoryId] = (scores[service.categoryId] || 0) + weight;
        break;
      }
    }
  }

  // Check category taxonomy aliases
  for (const catKey of Object.keys(CATEGORY_TAXONOMY)) {
    const cat = CATEGORY_TAXONOMY[catKey];
    for (const alias of cat.categoryAliases) {
      if (containsPhrase(norm, alias)) {
        scores[catKey] = (scores[catKey] || 0) + 2;
        break;
      }
    }
  }

  // Check personalized scheme discovery keywords
  const initialProfile = extractProfileDetails(transcript);
  if (isPersonalizedSchemeDiscovery(norm, transcript, initialProfile)) {
    scores.schemes = (scores.schemes || 0) + 3;
  }

  // Find winner
  const scoredCategories = Object.entries(scores)
    .filter(([_, score]) => score > 0)
    .sort((a, b) => b[1] - a[1]);

  if (scoredCategories.length === 0) {
    return {
      status: 'NOT_FOUND',
      categoryId: null,
      category: null,
      clarificationQuestion: null
    };
  }

  const top = scoredCategories[0];
  const second = scoredCategories[1];

  // If tie or extremely close conflicting categories with low scores
  if (second && second[1] === top[1] && top[1] <= 2) {
    const q = lang === 'te'
      ? 'మీరు అడిగిన సమాచారం స్పష్టంగా లేదు. దయచేసి బ్యాంకింగ్, సర్టిఫికెట్లు, బీమా లేదా ప్రభుత్వ పథకాలలో దేని గురించి కావాలో చెప్పండి.'
      : 'Your request is ambiguous. Please specify whether you need help with Banking, Certificates, Insurance, or Government Schemes.';
    return {
      status: 'AMBIGUOUS',
      categoryId: null,
      category: null,
      clarificationQuestion: q
    };
  }

  const matchedCatId = top[0];
  return {
    status: 'MATCHED',
    categoryId: matchedCatId,
    category: CATEGORIES[matchedCatId],
    clarificationQuestion: null
  };
}

/**
 * Detects the main service/topic and intent from a spoken transcript.
 * Supports multi-tier detection:
 * 1. Conversation Context Follow-up Resolution
 * 2. Specific Service Identification
 * 3. Broad Category Clarification & Out-of-Scope Hints
 * 4. Genuinely Unsupported / Unknown
 *
 * @param {string} transcript - The spoken text (Telugu or English)
 * @param {string} [language='te'] - Active app language ('te' or 'en')
 * @param {Object} [context=null] - Optional conversation context from previous turns
 * @returns {Object} Structured detection result
 */
export function detectIntent(transcript, language = 'te', context = null) {
  const norm = normalizeText(transcript);
  const lang = (language && language.startsWith('en')) ? 'en' : 'te';

  const baseResult = {
    transcript: transcript || '',
    language: lang,
    status: 'unknown',
    service: null,
    category: null,
    intent: null,
    needsClarification: true,
    matchedKeywords: [],
    message: {
      te: 'మీ అభ్యర్థనను గుర్తించలేకపోయాము. దయచేసి నిర్దిష్ట సేవ, పథకం లేదా సర్టిఫికెట్ పేరుతో మళ్ళీ మాట్లాడండి.',
      en: 'Could not identify the requested service. Please speak again mentioning the specific scheme, certificate, or banking service.'
    }
  };

  if (!norm) {
    return baseResult;
  }

  // ---------------------------------------------------------------------------
  // TIER 1: Conversation Context Follow-up Resolution
  // ---------------------------------------------------------------------------
  if (context && (context.category || context.previousQuery || context.clarificationQuestion || context.intent === 'find_schemes' || context.status === 'find_schemes' || context.intent === 'scheme_selection')) {
    // 1A. Scheme Selection Follow-up Resolution
    if (context.intent === 'scheme_selection') {
      const recSchemes = context.recommendedSchemes || [];
      const recIds = new Set(recSchemes.map((s) => s.id));

      // Check if user abruptly switched to an out-of-scope hint or an unrelated service or category
      let switchedToUnrelated = false;

      // Check unsupported hints across all categories (e.g. driving license, vehicle insurance, ration card, loan waiver)
      for (const catKey of Object.keys(CATEGORY_TAXONOMY)) {
        const cat = CATEGORY_TAXONOMY[catKey];
        if (cat.unsupportedHints) {
          for (const hint of cat.unsupportedHints) {
            for (const kw of hint.keywords) {
              if (containsPhrase(norm, kw)) {
                switchedToUnrelated = true;
                break;
              }
            }
            if (switchedToUnrelated) break;
          }
        }
        if (switchedToUnrelated) break;
      }

      // Check leaf services NOT in recommendedSchemes
      if (!switchedToUnrelated) {
        for (const service of SERVICES_CATALOG) {
          if (recIds.has(service.id)) continue;
          for (const alias of service.aliases) {
            if (containsPhrase(norm, alias)) {
              switchedToUnrelated = true;
              break;
            }
          }
          if (switchedToUnrelated) break;
        }
      }

      // Check category aliases for certificates, banking, insurance
      if (!switchedToUnrelated) {
        for (const catKey of ['certificates', 'banking', 'insurance']) {
          const cat = CATEGORY_TAXONOMY[catKey];
          if (cat?.categoryAliases) {
            for (const catAlias of cat.categoryAliases) {
              if (containsPhrase(norm, catAlias)) {
                switchedToUnrelated = true;
                break;
              }
            }
          }
          if (switchedToUnrelated) break;
        }
      }

      if (!switchedToUnrelated) {
        // Detect ordinal indicators (1st, 2nd, 3rd, 4th, 5th, etc.)
        let matchedOrdinal = null;
        if (/(^|\s)(మొదటిది|మొదటి|ఒకటవది|ఒకటోది|ఒకటి|1వ|first|1st|one|number\s*1|no\.?\s*1|scheme\s*1)(\s|$)/i.test(norm)) {
          matchedOrdinal = 1;
        } else if (/(^|\s)(రెండవది|రెండోది|రెండవ|రెండో|రెండు|2వ|second|2nd|two|number\s*2|no\.?\s*2|scheme\s*2)(\s|$)/i.test(norm)) {
          matchedOrdinal = 2;
        } else if (/(^|\s)(మూడవది|మూడోది|మూడవ|మూడో|మూడు|3వ|third|3rd|three|number\s*3|no\.?\s*3|scheme\s*3)(\s|$)/i.test(norm)) {
          matchedOrdinal = 3;
        } else if (/(^|\s)(నాలుగవది|నాలుగోది|నాలుగవ|నాలుగో|నాలుగు|4వ|fourth|4th|four|number\s*4|no\.?\s*4|scheme\s*4)(\s|$)/i.test(norm)) {
          matchedOrdinal = 4;
        } else if (/(^|\s)(ఐదవది|ఐదోది|ఐదవ|ఐదో|ఐదు|5వ|fifth|5th|five|number\s*5|no\.?\s*5|scheme\s*5)(\s|$)/i.test(norm)) {
          matchedOrdinal = 5;
        } else {
          const digitMatch = norm.match(/(?:^|\s)([1-9])(?:\s|$)/);
          if (digitMatch) {
            matchedOrdinal = parseInt(digitMatch[1], 10);
          }
        }

        // 1. Ordinal matched
        if (matchedOrdinal !== null) {
          if (matchedOrdinal < 1 || matchedOrdinal > recSchemes.length) {
            return {
              transcript,
              language: lang,
              status: 'find_schemes',
              service: null,
              category: {
                id: 'schemes',
                name_te: 'పథకాలు',
                name_en: 'Government Schemes'
              },
              intent: INTENTS.find_schemes,
              needsClarification: true,
              extractedProfile: context.profile || {},
              matchedSchemes: recSchemes,
              clarificationQuestion: lang === 'te'
                ? `మీరు ఎంచుకున్న సంఖ్యకు సరిపోయే పథకం జాబితాలో లేదు. దయచేసి 1 నుండి ${recSchemes.length} లోపు ఎంచుకోండి లేదా పథకం పేరు చెప్పండి.`
                : `The selected number is not in the list. Please choose between 1 and ${recSchemes.length} or mention the scheme name.`,
              message: {
                te: `మీరు ఎంచుకున్న సంఖ్యకు సరిపోయే పథకం జాబితాలో లేదు. దయచేసి 1 నుండి ${recSchemes.length} లోపు ఎంచుకోండి లేదా పథకం పేరు చెప్పండి.`,
                en: `The selected number is not in the list. Please choose between 1 and ${recSchemes.length} or mention the scheme name.`
              }
            };
          }

          const chosenScheme = recSchemes[matchedOrdinal - 1];
          const fullService = SERVICES_CATALOG.find((s) => s.id === chosenScheme.id) || chosenScheme;
          const matchedIntentObj = matchIntentInText(norm);
          const detectedIntent = matchedIntentObj?.intent || INTENTS.general_info;

          return {
            transcript,
            language: lang,
            status: 'matched',
            service: {
              id: fullService.id,
              name_te: fullService.name_te || chosenScheme.name,
              name_en: fullService.name_en || chosenScheme.name
            },
            category: {
              id: 'schemes',
              name_te: 'పథకాలు',
              name_en: 'Government Schemes'
            },
            intent: {
              id: detectedIntent.id,
              label_te: detectedIntent.label_te,
              label_en: detectedIntent.label_en
            },
            needsClarification: false,
            matchedKeywords: [chosenScheme.name, matchedIntentObj?.matchedKeyword].filter(Boolean),
            message: {
              te: `${fullService.name_te || chosenScheme.name} - ${detectedIntent.label_te} కోసం మీ అభ్యర్థన గుర్తించబడింది.`,
              en: `Identified request for ${fullService.name_en || chosenScheme.name} - ${detectedIntent.label_en}.`
            }
          };
        }

        // 2. Explicit scheme name or alias mentioned in recommended schemes
        let matchedRecScheme = null;
        let matchedAliasUsed = null;
        for (const rec of recSchemes) {
          const service = SERVICES_CATALOG.find((s) => s.id === rec.id);
          const aliasesToCheck = service ? service.aliases : [rec.name];
          for (const alias of aliasesToCheck) {
            if (containsPhrase(norm, alias)) {
              matchedRecScheme = service || rec;
              matchedAliasUsed = alias;
              break;
            }
          }
          if (matchedRecScheme) break;
        }

        if (matchedRecScheme) {
          const matchedIntentObj = matchIntentInText(norm);
          const detectedIntent = matchedIntentObj?.intent || INTENTS.general_info;

          return {
            transcript,
            language: lang,
            status: 'matched',
            service: {
              id: matchedRecScheme.id,
              name_te: matchedRecScheme.name_te || matchedRecScheme.name,
              name_en: matchedRecScheme.name_en || matchedRecScheme.name
            },
            category: {
              id: 'schemes',
              name_te: 'పథకాలు',
              name_en: 'Government Schemes'
            },
            intent: {
              id: detectedIntent.id,
              label_te: detectedIntent.label_te,
              label_en: detectedIntent.label_en
            },
            needsClarification: false,
            matchedKeywords: [matchedAliasUsed, matchedIntentObj?.matchedKeyword].filter(Boolean),
            message: {
              te: `${matchedRecScheme.name_te || matchedRecScheme.name} - ${detectedIntent.label_te} కోసం మీ అభ్యర్థన గుర్తించబడింది.`,
              en: `Identified request for ${matchedRecScheme.name_en || matchedRecScheme.name} - ${detectedIntent.label_en}.`
            }
          };
        }

        // 3. Follow-up intent query on selectedScheme or single recommendation
        const matchedIntentObj = matchIntentInText(norm);
        const targetScheme = context.selectedScheme || (recSchemes.length === 1 ? recSchemes[0] : null);
        if (matchedIntentObj && targetScheme) {
          const fullService = SERVICES_CATALOG.find((s) => s.id === targetScheme.id) || targetScheme;
          return {
            transcript,
            language: lang,
            status: 'matched',
            service: {
              id: fullService.id,
              name_te: fullService.name_te || targetScheme.name,
              name_en: fullService.name_en || targetScheme.name
            },
            category: {
              id: 'schemes',
              name_te: 'పథకాలు',
              name_en: 'Government Schemes'
            },
            intent: {
              id: matchedIntentObj.intent.id,
              label_te: matchedIntentObj.intent.label_te,
              label_en: matchedIntentObj.intent.label_en
            },
            needsClarification: false,
            matchedKeywords: [fullService.name_en, matchedIntentObj.matchedKeyword].filter(Boolean),
            message: {
              te: `${fullService.name_te || targetScheme.name} - ${matchedIntentObj.intent.label_te} కోసం మీ అభ్యర్థన గుర్తించబడింది.`,
              en: `Identified request for ${fullService.name_en || targetScheme.name} - ${matchedIntentObj.intent.label_en}.`
            }
          };
        }

        // 4. User provides updated profile info during selection
        const followUpProfile = extractProfileDetails(transcript);
        const existingProfile = context.profile || {};
        const hasNewProfileInfo = Boolean(
          followUpProfile.occupation ||
          followUpProfile.specialConditions.length > 0 ||
          followUpProfile.age ||
          followUpProfile.gender
        );

        if (hasNewProfileInfo) {
          const mergedProfile = {
            age: followUpProfile.age || existingProfile.age || '',
            gender: followUpProfile.gender || existingProfile.gender || '',
            occupation: followUpProfile.occupation || existingProfile.occupation || '',
            specialConditions: Array.from(new Set([
              ...(existingProfile.specialConditions || []),
              ...(followUpProfile.specialConditions || [])
            ]))
          };

          const matches = matchSchemes(mergedProfile, lang, { allowFallback: false });
          if (matches.length > 0) {
            const topSchemes = matches.slice(0, 4);
            const schemeNames = topSchemes.map((s) => s.name).join(', ');

            return {
              transcript,
              language: lang,
              status: 'find_schemes',
              service: null,
              category: {
                id: 'schemes',
                name_te: 'పథకాలు',
                name_en: 'Government Schemes'
              },
              intent: INTENTS.find_schemes,
              needsClarification: false,
              extractedProfile: mergedProfile,
              matchedSchemes: topSchemes,
              message: {
                te: `మీరు అందించిన అదనపు వివరాల ఆధారంగా మీకు సంబంధించిన పథకాలు: ${schemeNames}. పూర్తి సమాచారం క్రింద ఇవ్వబడింది.`,
                en: `Based on the updated details provided, relevant schemes for you: ${schemeNames}. Full details are displayed below.`
              }
            };
          }
        }

        // 5. Unrecognized or ambiguous phrase in scheme_selection -> ask for clarification
        return {
          transcript,
          language: lang,
          status: 'find_schemes',
          service: null,
          category: {
            id: 'schemes',
            name_te: 'పథకాలు',
            name_en: 'Government Schemes'
          },
          intent: INTENTS.find_schemes,
          needsClarification: true,
          extractedProfile: context.profile || {},
          matchedSchemes: recSchemes,
          clarificationQuestion: lang === 'te'
            ? 'సిఫార్సు చేయబడిన పథకాలలో ఏ పథకం వివరాలు కావాలో మొదటిది, రెండవది అని చెప్పండి లేదా పథకం పేరు చెప్పండి.'
            : 'Please tell us which recommended scheme you would like to explore by saying the first, second, or the scheme name.',
          message: {
            te: 'సిఫార్సు చేయబడిన పథకాలలో ఏ పథకం వివరాలు కావాలో మొదటిది, రెండవది అని చెప్పండి లేదా పథకం పేరు చెప్పండి.',
            en: 'Please tell us which recommended scheme you would like to explore by saying the first, second, or the scheme name.'
          }
        };
      }
    }

    // 1B. Discovery Profile Collection Follow-up Resolution
    if (context.intent === 'find_schemes' || context.status === 'find_schemes' || (context.profile && !context.intent)) {
      // Check if user abruptly switched to an out-of-scope hint, another category, or direct leaf service
      let switchedToOther = false;
      for (const catKey of Object.keys(CATEGORY_TAXONOMY)) {
        const cat = CATEGORY_TAXONOMY[catKey];
        if (cat.unsupportedHints) {
          for (const hint of cat.unsupportedHints) {
            for (const kw of hint.keywords) {
              if (containsPhrase(norm, kw)) {
                switchedToOther = true;
                break;
              }
            }
            if (switchedToOther) break;
          }
        }
        if (switchedToOther) break;
        if (catKey !== 'schemes' && cat.categoryAliases) {
          for (const catAlias of cat.categoryAliases) {
            if (containsPhrase(norm, catAlias)) {
              switchedToOther = true;
              break;
            }
          }
          if (switchedToOther) break;
        }
      }

      if (!switchedToOther) {
        for (const service of SERVICES_CATALOG) {
          for (const alias of service.aliases) {
            if (containsPhrase(norm, alias)) {
              switchedToOther = true;
              break;
            }
          }
          if (switchedToOther) break;
        }
      }

      // If user did not switch to an explicit service or other category, treat as profile answer
      if (!switchedToOther) {
        const followUpProfile = extractProfileDetails(transcript);
        const existingProfile = context.profile || {};

        const mergedTargetCategory = followUpProfile.targetCategory || existingProfile.targetCategory || (
          context.clarificationQuestion?.includes('స్కాలర్‌షిప్‌') || context.clarificationQuestion?.includes('scholarship')
            ? 'scholarships'
            : ''
        );

        const mergedEducationLevel = followUpProfile.educationLevel || existingProfile.educationLevel || '';

        const mergedOccupation = followUpProfile.occupation || existingProfile.occupation || (
          mergedEducationLevel || mergedTargetCategory === 'scholarships' ? 'student' : ''
        );

        const mergedSpecialConditions = Array.from(new Set([
          ...(existingProfile.specialConditions || []),
          ...(followUpProfile.specialConditions || []),
          ...(mergedOccupation === 'student' ? ['student'] : [])
        ]));

        // Merge details without overwriting known values with empty/unknown values
        const mergedProfile = {
          age: followUpProfile.age || existingProfile.age || '',
          gender: followUpProfile.gender || existingProfile.gender || '',
          occupation: mergedOccupation,
          specialConditions: mergedSpecialConditions,
          educationLevel: mergedEducationLevel,
          targetCategory: mergedTargetCategory
        };

        const isScholarshipSearch = mergedProfile.targetCategory === 'scholarships';
        const hasSufficientInfo = isScholarshipSearch
          ? Boolean(mergedProfile.educationLevel || mergedProfile.occupation === 'student')
          : Boolean(
              mergedProfile.occupation ||
              mergedProfile.specialConditions.includes('widow') ||
              (mergedProfile.age && parseInt(mergedProfile.age, 10) >= 60)
            );

        if (hasSufficientInfo) {
          const matches = matchSchemes(mergedProfile, lang, {
            allowFallback: false,
            category: isScholarshipSearch ? 'scholarships' : undefined
          });
          if (matches.length > 0) {
            const topSchemes = matches.slice(0, 4);
            const schemeNames = topSchemes.map((s) => s.name).join(', ');

            const introMessage = isScholarshipSearch
              ? (lang === 'te'
                  ? `మీరు అందించిన విద్యా వివరాల ఆధారంగా మీకు సంబంధించినవి కాగల స్కాలర్‌షిప్‌లు / పథకాలు: ${schemeNames}. పూర్తి సమాచారం క్రింద ఇవ్వబడింది.`
                  : `Based on your education details, potentially relevant scholarships / schemes for you: ${schemeNames}. Full details are displayed below.`)
              : (lang === 'te'
                  ? `మీరు అందించిన వివరాల ఆధారంగా మీకు సంబంధించినవి కాగల పథకాలు: ${schemeNames}. పూర్తి సమాచారం క్రింద ఇవ్వబడింది.`
                  : `Based on the details provided, potentially relevant schemes for you: ${schemeNames}. Full details are displayed below.`);

            return {
              transcript,
              language: lang,
              status: 'find_schemes',
              service: null,
              category: {
                id: 'schemes',
                name_te: 'పథకాలు',
                name_en: 'Government Schemes'
              },
              intent: INTENTS.find_schemes,
              needsClarification: false,
              extractedProfile: mergedProfile,
              matchedSchemes: topSchemes,
              message: {
                te: introMessage,
                en: introMessage
              }
            };
          } else {
            // Explain limitation: no schemes matched known profile
            return {
              transcript,
              language: lang,
              status: 'find_schemes',
              service: null,
              category: {
                id: 'schemes',
                name_te: 'పథకాలు',
                name_en: 'Government Schemes'
              },
              intent: INTENTS.find_schemes,
              needsClarification: true,
              extractedProfile: mergedProfile,
              matchedSchemes: [],
              clarificationQuestion: lang === 'te'
                ? 'మీరు చెప్పిన వివరాలతో నిర్దిష్ట పథకాలు సరిపోలలేదు. మరింత ఖచ్చితమైన పథకాల కోసం మీ వయస్సు లేదా ఇతర వివరాలు చెప్పండి.'
                : 'No specific schemes matched the details provided. To help find relevant schemes, please share your age or other details.',
              message: {
                te: 'మీరు చెప్పిన వివరాలతో నిర్దిష్ట పథకాలు సరిపోలలేదు. మరింత ఖచ్చితమైన పథకాల కోసం మీ వయస్సు లేదా ఇతర వివరాలు చెప్పండి.',
                en: 'No specific schemes matched the details provided. To help find relevant schemes, please share your age or other details.'
              }
            };
          }
        } else {
          // Still need essential detail
          const clarifyText = isScholarshipSearch
            ? (lang === 'te'
                ? 'మీకు సరిపోయే స్కాలర్‌షిప్‌లను సూచించడానికి, మీరు ఏ తరగతి లేదా కోర్సు చదువుతున్నారో చెప్పండి? (ఉదాహరణకు: పాఠశాల, ఇంటర్మీడియట్, లేదా డిగ్రీ/కాలేజ్)'
                : 'To suggest the right scholarships for you, please tell us which class or course you are studying? (For example: School, Intermediate, or Degree/College)')
            : (lang === 'te'
                ? 'మీకు సరిపోయే పథకాలను సూచించడానికి, మీ వృత్తి లేదా పని ఏమిటో చెప్పండి? (ఉదాహరణకు: రైతు, విద్యార్థి, చిన్న వ్యాపారం, లేదా గృహిణి)'
                : 'To suggest the right schemes for you, please tell us your occupation or profession? (For example: farmer, student, small business, or homemaker)');

          return {
            transcript,
            language: lang,
            status: 'find_schemes',
            service: null,
            category: {
              id: 'schemes',
              name_te: 'పథకాలు',
              name_en: 'Government Schemes'
            },
            intent: INTENTS.find_schemes,
            needsClarification: true,
            extractedProfile: mergedProfile,
            matchedSchemes: [],
            clarificationQuestion: clarifyText,
            message: {
              te: clarifyText,
              en: clarifyText
            }
          };
        }
      }
    }

    // 1B. Standard Category Follow-up Resolution
    const combinedText = `${context.previousQuery || ''} ${transcript}`.trim();
    const contextCategory = context.category || null;

    // Check if the follow-up answer specifically narrows down within the category
    const contextCandidates = [];
    for (const service of SERVICES_CATALOG) {
      if (contextCategory && service.categoryId !== contextCategory) {
        continue;
      }
      for (const alias of service.aliases) {
        if (containsPhrase(norm, alias) || containsPhrase(normalizeText(combinedText), alias)) {
          contextCandidates.push({
            service,
            matchedAlias: alias,
            matchLength: normalizeText(alias).length
          });
        }
      }
    }

    if (contextCandidates.length > 0) {
      contextCandidates.sort((a, b) => b.matchLength - a.matchLength);
      const chosenService = contextCandidates[0].service;
      const category = CATEGORIES[chosenService.categoryId] || null;

      // Detect intent from current or combined transcript
      const matchedIntentObj = matchIntentInText(norm) || matchIntentInText(normalizeText(combinedText));
      const detectedIntent = matchedIntentObj?.intent || INTENTS.general_info;

      return {
        transcript,
        language: lang,
        status: 'matched',
        service: {
          id: chosenService.id,
          name_te: chosenService.name_te,
          name_en: chosenService.name_en
        },
        category: category
          ? { id: category.id, name_te: category.name_te, name_en: category.name_en }
          : null,
        intent: {
          id: detectedIntent.id,
          label_te: detectedIntent.label_te,
          label_en: detectedIntent.label_en
        },
        needsClarification: false,
        matchedKeywords: [contextCandidates[0].matchedAlias, matchedIntentObj?.matchedKeyword].filter(Boolean),
        message: {
          te: `${chosenService.name_te} - ${detectedIntent.label_te} కోసం మీ అభ్యర్థన గుర్తించబడింది.`,
          en: `Identified request for ${chosenService.name_en} - ${detectedIntent.label_en}.`
        }
      };
    }
  }

  // ---------------------------------------------------------------------------
  // TIER 2: Specific Leaf Service Matching
  // ---------------------------------------------------------------------------
  const matchedServices = [];

  for (const service of SERVICES_CATALOG) {
    let longestMatchLen = 0;
    let bestMatchedAlias = null;

    for (const alias of service.aliases) {
      if (containsPhrase(norm, alias)) {
        const normAlias = normalizeText(alias);
        if (normAlias.length > longestMatchLen) {
          longestMatchLen = normAlias.length;
          bestMatchedAlias = alias;
        }
      }
    }

    if (bestMatchedAlias) {
      matchedServices.push({
        service,
        matchedAlias: bestMatchedAlias,
        matchLength: longestMatchLen
      });
    }
  }

  if (matchedServices.length > 0) {
    // Sort by match length descending (longer alias matches are more specific)
    matchedServices.sort((a, b) => b.matchLength - a.matchLength);

    // Check if multiple distinct services matched with substantial ambiguity
    const distinctServiceIds = Array.from(new Set(matchedServices.map((m) => m.service.id)));
    if (distinctServiceIds.length > 1) {
      const topMatch = matchedServices[0];
      const secondMatch = matchedServices.find((m) => m.service.id !== topMatch.service.id);

      if (secondMatch && secondMatch.matchLength >= 6 && Math.abs(topMatch.matchLength - secondMatch.matchLength) < 8) {
        // Exclude 1: Shorter match is a subphrase/substring of the longer match
        const normTop = normalizeText(topMatch.matchedAlias);
        const normSecond = normalizeText(secondMatch.matchedAlias);
        const isSubphrase = normTop.includes(normSecond);

        // Exclude 2: Preference for specific named government scheme over cross-category generic service
        const isSchemePreference = (
          topMatch.service.categoryId === 'schemes' &&
          secondMatch.service.categoryId !== 'schemes' &&
          topMatch.matchLength >= secondMatch.matchLength
        );

        // Exclude 3: Specific banking operation/issue vs generic account container phrase (without open/new/create cues)
        const hasAccountOpeningCue = /కొత్త|తెరవ|ఓపెన్|open|create|new\s+(?:bank\s+)?account/i.test(norm);
        const isBankingProblemVsContainer = (
          topMatch.service.categoryId === 'banking' &&
          topMatch.service.id !== 'new_account' &&
          secondMatch.service.id === 'new_account' &&
          !hasAccountOpeningCue
        );

        if (!isSubphrase && !isSchemePreference && !isBankingProblemVsContainer) {
          const candidateList = [topMatch.service, secondMatch.service];
          const namesTe = candidateList.map((s) => s.name_te).join(', ');
          const namesEn = candidateList.map((s) => s.name_en).join(', ');

          return {
            ...baseResult,
            status: 'ambiguous',
            needsClarification: true,
            matchedServices: candidateList.map((s) => ({
              id: s.id,
              name_te: s.name_te,
              name_en: s.name_en,
              categoryId: s.categoryId
            })),
            matchedKeywords: [topMatch.matchedAlias, secondMatch.matchedAlias],
            message: {
              te: `ఒకటి కంటే ఎక్కువ సేవలు గుర్తించబడ్డాయి (${namesTe}). దయచేసి ఒకదాన్ని ఎంచుకోండి లేదా స్పష్టంగా చెప్పండి.`,
              en: `Multiple services were identified (${namesEn}). Please clarify which one you need.`
            }
          };
        }
      }
    }

    // Primary selected service
    const bestMatch = matchedServices[0];
    const matchedService = bestMatch.service;
    const category = CATEGORIES[matchedService.categoryId] || null;

    const matchedIntentObj = matchIntentInText(norm);
    const detectedIntent = matchedIntentObj?.intent || null;
    const matchedIntentKeyword = matchedIntentObj?.matchedKeyword || null;

    if (detectedIntent) {
      const isSupported = matchedService.supportedIntents.includes(detectedIntent.id);

      if (!isSupported) {
        return {
          transcript,
          language: lang,
          status: 'unsupported_intent',
          service: {
            id: matchedService.id,
            name_te: matchedService.name_te,
            name_en: matchedService.name_en
          },
          category: category
            ? {
                id: category.id,
                name_te: category.name_te,
                name_en: category.name_en
              }
            : null,
          intent: null,
          needsClarification: true,
          matchedKeywords: [bestMatch.matchedAlias, matchedIntentKeyword].filter(Boolean),
          message: {
            te: `${matchedService.name_te} కు ఈ చర్య వర్తించదు. దయచేసి మీకు కావాల్సిన వివరాలను అడగండి.`,
            en: `This action is not applicable for ${matchedService.name_en}. Please clarify what information you need.`
          }
        };
      }

      return {
        transcript,
        language: lang,
        status: 'matched',
        service: {
          id: matchedService.id,
          name_te: matchedService.name_te,
          name_en: matchedService.name_en
        },
        category: category
          ? {
              id: category.id,
              name_te: category.name_te,
              name_en: category.name_en
            }
          : null,
        intent: {
          id: detectedIntent.id,
          label_te: detectedIntent.label_te,
          label_en: detectedIntent.label_en
        },
        needsClarification: false,
        matchedKeywords: [bestMatch.matchedAlias, matchedIntentKeyword].filter(Boolean),
        message: {
          te: `${matchedService.name_te} - ${detectedIntent.label_te} కోసం మీ అభ్యర్థన గుర్తించబడింది.`,
          en: `Identified request for ${matchedService.name_en} - ${detectedIntent.label_en}.`
        }
      };
    }

    // Service recognized, but intent is generic or unclear -> provide helpful prompt
    return {
      transcript,
      language: lang,
      status: 'unclear_intent',
      service: {
        id: matchedService.id,
        name_te: matchedService.name_te,
        name_en: matchedService.name_en
      },
      category: category
        ? {
            id: category.id,
            name_te: category.name_te,
            name_en: category.name_en
          }
        : null,
      intent: null,
      needsClarification: true,
      matchedKeywords: [bestMatch.matchedAlias],
      message: {
        te: `${matchedService.name_te} గురించి మీకు ఏమి కావాలి? (కొత్త దరఖాస్తు, పత్రాలు, అర్హత లేదా విధానం?)`,
        en: `What do you need regarding ${matchedService.name_en}? (New application, documents, eligibility, or procedure?)`
      }
    };
  }

  // ---------------------------------------------------------------------------
  // TIER 2.5: Personalized Scheme Discovery (find_schemes)
  // Evaluated ONLY when no specific leaf service was matched in Tier 2.
  // Must execute before Tier 3 broad category clarification.
  // ---------------------------------------------------------------------------
  const initialProfile = extractProfileDetails(transcript);
  if (isPersonalizedSchemeDiscovery(norm, transcript, initialProfile)) {
    const isScholarshipSearch = initialProfile.targetCategory === 'scholarships' ||
      /స్కాలర్షిప్|స్కాలర్‌షిప్|ఉపకార\s*వేతనం|scholarship/i.test(transcript) ||
      /స్కాలర్షిప్|స్కాలర్‌షిప్|ఉపకార\s*వేతనం|scholarship/i.test(norm);

    if (isScholarshipSearch) {
      initialProfile.targetCategory = 'scholarships';
      if (!initialProfile.occupation) {
        initialProfile.occupation = 'student';
        if (!initialProfile.specialConditions.includes('student')) {
          initialProfile.specialConditions.push('student');
        }
      }
    }

    const hasSufficientInfo = isScholarshipSearch
      ? Boolean(initialProfile.educationLevel || initialProfile.occupation === 'student')
      : Boolean(
          initialProfile.occupation ||
          initialProfile.specialConditions.includes('widow') ||
          (initialProfile.age && parseInt(initialProfile.age, 10) >= 60)
        );

    if (hasSufficientInfo) {
      const matches = matchSchemes(initialProfile, lang, {
        allowFallback: false,
        category: isScholarshipSearch ? 'scholarships' : undefined
      });
      if (matches.length > 0) {
        const topSchemes = matches.slice(0, 4);
        const schemeNames = topSchemes.map((s) => s.name).join(', ');

        const introMessage = isScholarshipSearch
          ? (lang === 'te'
              ? `మీరు అందించిన విద్యా వివరాల ఆధారంగా మీకు సంబంధించినవి కాగల స్కాలర్‌షిప్‌లు / పథకాలు: ${schemeNames}. పూర్తి సమాచారం క్రింద ఇవ్వబడింది.`
              : `Based on your education details, potentially relevant scholarships / schemes for you: ${schemeNames}. Full details are displayed below.`)
          : (lang === 'te'
              ? `మీరు అందించిన వివరాల ఆధారంగా మీకు సంబంధించినవి కాగల పథకాలు: ${schemeNames}. పూర్తి సమాచారం క్రింద ఇవ్వబడింది.`
              : `Based on the details provided, potentially relevant schemes for you: ${schemeNames}. Full details are displayed below.`);

        return {
          transcript,
          language: lang,
          status: 'find_schemes',
          service: null,
          category: {
            id: 'schemes',
            name_te: 'పథకాలు',
            name_en: 'Government Schemes'
          },
          intent: INTENTS.find_schemes,
          needsClarification: false,
          extractedProfile: initialProfile,
          matchedSchemes: topSchemes,
          message: {
            te: introMessage,
            en: introMessage
          }
        };
      } else {
        // No scheme matched known profile
        return {
          transcript,
          language: lang,
          status: 'find_schemes',
          service: null,
          category: {
            id: 'schemes',
            name_te: 'పథకాలు',
            name_en: 'Government Schemes'
          },
          intent: INTENTS.find_schemes,
          needsClarification: true,
          extractedProfile: initialProfile,
          matchedSchemes: [],
          clarificationQuestion: lang === 'te'
            ? 'మీరు చెప్పిన వివరాలతో నిర్దిష్ట పథకాలు సరిపోలలేదు. మరింత ఖచ్చితమైన పథకాల కోసం మీ వయస్సు లేదా ఇతర వివరాలు చెప్పండి.'
            : 'No specific schemes matched the details provided. To help find relevant schemes, please share your age or other details.',
          message: {
            te: 'మీరు చెప్పిన వివరాలతో నిర్దిష్ట పథకాలు సరిపోలలేదు. మరింత ఖచ్చితమైన పథకాల కోసం మీ వయస్సు లేదా ఇతర వివరాలు చెప్పండి.',
            en: 'No specific schemes matched the details provided. To help find relevant schemes, please share your age or other details.'
          }
        };
      }
    }

    // Insufficient profile: ask one targeted follow-up question
    if (isScholarshipSearch) {
      const clarifyQ = lang === 'te'
        ? 'మీకు సరిపోయే స్కాలర్‌షిప్‌లను సూచించడానికి, మీరు ఏ తరగతి లేదా కోర్సు చదువుతున్నారో చెప్పండి? (ఉదాహరణకు: పాఠశాల, ఇంటర్మీడియట్, లేదా డిగ్రీ/కాలేజ్)'
        : 'To suggest the right scholarships for you, please tell us which class or course you are studying? (For example: School, Intermediate, or Degree/College)';

      return {
        transcript,
        language: lang,
        status: 'find_schemes',
        service: null,
        category: {
          id: 'schemes',
          name_te: 'పథకాలు',
          name_en: 'Government Schemes'
        },
        intent: INTENTS.find_schemes,
        needsClarification: true,
        extractedProfile: initialProfile,
        matchedSchemes: [],
        clarificationQuestion: clarifyQ,
        message: {
          te: clarifyQ,
          en: clarifyQ
        }
      };
    }

    // Standard occupation clarification
    const clarifyOccupation = lang === 'te'
      ? 'మీకు సరిపోయే పథకాలను సూచించడానికి, మీ వృత్తి లేదా పని ఏమిటో చెప్పండి? (ఉదాహరణకు: రైతు, విద్యార్థి, చిన్న వ్యాపారం, లేదా గృహిణి)'
      : 'To suggest the right schemes for you, please tell us your occupation or profession? (For example: farmer, student, small business, or homemaker)';

    return {
      transcript,
      language: lang,
      status: 'find_schemes',
      service: null,
      category: {
        id: 'schemes',
        name_te: 'పథకాలు',
        name_en: 'Government Schemes'
      },
      intent: INTENTS.find_schemes,
      needsClarification: true,
      extractedProfile: initialProfile,
      matchedSchemes: [],
      clarificationQuestion: clarifyOccupation,
      message: {
        te: clarifyOccupation,
        en: clarifyOccupation
      }
    };
  }

  // ---------------------------------------------------------------------------
  // TIER 3: Category-Level Evaluation (Broad Clarification & Out-of-Scope Hints)
  // ---------------------------------------------------------------------------
  for (const catKey of Object.keys(CATEGORY_TAXONOMY)) {
    const cat = CATEGORY_TAXONOMY[catKey];

    // 3A. Check for known out-of-scope services in this category (e.g. vehicle insurance, driving license)
    if (cat.unsupportedHints && cat.unsupportedHints.length > 0) {
      for (const hint of cat.unsupportedHints) {
        for (const kw of hint.keywords) {
          if (containsPhrase(norm, kw)) {
            return {
              transcript,
              language: lang,
              status: 'category_unsupported',
              service: null,
              category: {
                id: cat.id,
                name_te: cat.name_te,
                name_en: cat.name_en
              },
              intent: null,
              needsClarification: false,
              matchedKeywords: [kw],
              message: hint.message
            };
          }
        }
      }
    }

    // 3B. Check for broad category inquiry (e.g. "బీమా గురించి తెలుసుకుందాం", "సర్టిఫికెట్ కావాలి")
    for (const catAlias of cat.categoryAliases) {
      if (containsPhrase(norm, catAlias)) {
        return {
          transcript,
          language: lang,
          status: 'category_clarification',
          service: null,
          category: {
            id: cat.id,
            name_te: cat.name_te,
            name_en: cat.name_en
          },
          intent: null,
          needsClarification: true,
          clarificationQuestion: cat.clarificationQuestion[lang] || cat.clarificationQuestion.te,
          matchedKeywords: [catAlias],
          message: cat.clarificationQuestion
        };
      }
    }
  }

  // ---------------------------------------------------------------------------
  // TIER 4: Genuinely Unsupported / Unknown Query
  // ---------------------------------------------------------------------------
  return {
    ...baseResult,
    status: 'unknown',
    needsClarification: false,
    message: {
      te: 'మీరు అడిగిన సేవ లేదా పథకం మా అధికారిక వ్యవస్థలో అందుబాటులో లేదు. దయచేసి నిర్దిష్ట సేవ పేరుతో మళ్ళీ ప్రయత్నించండి.',
      en: 'The requested service or scheme is not recognized in our database. Please specify an available government service.'
    }
  };
}
