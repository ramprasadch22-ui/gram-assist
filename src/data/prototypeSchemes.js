// Central Scheme Catalog for GramAssist Prototype
// Clean, scalable structure supporting all schemes using the same reusable model.

export const SCHEMES_CATALOG = [
  {
    id: 'ntr_bharosa',
    name: {
      te: 'ఎన్టీఆర్ భరోసా పింఛను పథకం',
      en: 'NTR Bharosa Pension Scheme'
    },
    category: {
      te: 'సామాజిక భద్రత',
      en: 'Social Security'
    },
    aliases: ['ntr', 'bharosa', 'pension', 'ఎన్టీఆర్ భరోసా', 'భరోసా', 'పెన్షన్', 'వృద్ధాప్య'],
    description: {
      te: 'ఈ పథకం ద్వారా అర్హులైన వృద్ధులు, వితంతువులు మరియు దివ్యాంగులకు వారి వర్గాన్ని బట్టి నెలకు రూ. 4,000 నుండి రూ. 15,000 వరకు సామాజిక భద్రతా పింఛను అందుతుంది.',
      en: 'Under this scheme, eligible senior citizens, widows, and persons with disabilities receive a monthly social security pension ranging from ₹4,000 to ₹15,000 based on their category.'
    },
    targetGroup: {
      te: 'వృద్ధులు (60+), వితంతువులు, దివ్యాంగులు, ఒంటరి మహిళలు, చేనేత, గీత మరియు మత్స్యకారులు.',
      en: 'Senior citizens (60+), widows, persons with disabilities, single women, weavers, toddy tappers, and fishermen.'
    },
    matchingRules: {
      minAge: 60,
      specialConditions: ['disability', 'widow', 'single_woman', 'chronic_illness'],
      occupations: ['senior_not_working', 'other']
    },
    mainBenefit: {
      te: 'అర్హత వర్గాన్ని బట్టి నెలకు రూ. 4,000 నుండి రూ. 15,000 వరకు ఆర్థిక పింఛను.',
      en: 'Monthly financial pension ranging from ₹4,000 to ₹15,000 depending on category.'
    },
    basicEligibility: {
      te: [
        'ఆంధ్రప్రదేశ్ శాశ్వత నివాసి అయి ఉండాలి.',
        'కుటుంబ నెలవారీ ఆదాయం గ్రామీణ ప్రాంతాల్లో ₹10,000, పట్టణ ప్రాంతాల్లో ₹12,000 లోపు ఉండాలి.',
        'వ్యవసాయ భూమి 3 ఎకరాల మాగాణి లేదా 10 ఎకరాల మెట్ట లోపు ఉండాలి.',
        'కుటుంబంలో ప్రభుత్వ ఉద్యోగులు లేదా ఆదాయపు పన్ను చెల్లింపుదారులు ఉండరాదు.',
        'వృద్ధాప్య పింఛనుకు 60+ ఏళ్లు (దివ్యాంగులు, వితంతువులకు వయోపరిమితి మినహాయింపు).'
      ],
      en: [
        'Must be a permanent resident of Andhra Pradesh.',
        'Monthly family income under ₹10,000 (rural) or ₹12,000 (urban).',
        'Agricultural landholding below 3 acres wet or 10 acres dry.',
        'No government employees or income tax payees in the household.',
        'Age 60+ for Old Age Pension (age exemption applies to widows and disabled persons).'
      ]
    },
    basicDocuments: {
      te: [
        'ఆధార్ కార్డు',
        'తెల్ల రేషన్ కార్డు / బియ్యం కార్డు',
        'వయస్సు ధ్రువీకరణ లేదా ఓటర్ గుర్తింపు కార్డు',
        'ప్రత్యేక వర్గ ధ్రువపత్రం (సదరం వైకల్య పత్రం / వితంతు పత్రం)'
      ],
      en: [
        'Aadhaar Card',
        'Rice Card / White Ration Card',
        'Age proof document or Voter ID',
        'Category certificate where applicable (SADAREM disability certificate, death certificate for widows)'
      ]
    },
    whereToApply: {
      te: 'గ్రామ / వార్డు సచివాలయం (డిజిటల్ అసిస్టెంట్ లేదా సంక్షేమ కార్యదర్శిని కలవండి).',
      en: 'Grama / Ward Sachivalayam (Consult Digital Assistant or Welfare Secretary).'
    },
    officialSource: 'https://sspensions.ap.gov.in/'
  },
  {
    id: 'pm_kisan',
    name: {
      te: 'పీఎం కిసాన్ సమ్మాన్ నిధి',
      en: 'PM-KISAN Samman Nidhi'
    },
    category: {
      te: 'రైతులకు ఆదాయ సహాయం',
      en: 'Farmer Income Support'
    },
    aliases: ['pm kisan', 'pm-kisan', 'kisan', 'farmer', 'కిసాన్', 'రైతు', 'వ్యవసాయం'],
    description: {
      te: 'ఈ పథకం ద్వారా అర్హులైన రైతులకు సంవత్సరానికి రూ. 6,000 మూడు విడతల్లో నేరుగా బ్యాంకు ఖాతాలో జమ అవుతాయి.',
      en: 'Under this scheme, eligible farmer families receive income support of ₹6,000 per year directly in their bank accounts across three equal installments.'
    },
    targetGroup: {
      te: 'సాగు భూమి కలిగి ఉన్న చిన్న, సన్నకారు రైతు కుటుంబాలు.',
      en: 'Small and marginal landholding farmer families.'
    },
    matchingRules: {
      occupations: ['farmer']
    },
    mainBenefit: {
      te: 'సంవత్సరానికి రూ. 6,000 మూడు సమాన వాయిదాలలో ఒక్కో విడతకు రూ. 2,000 నేరుగా బ్యాంక్ ఖాతాలో జమ.',
      en: '₹6,000 per year in 3 equal installments of ₹2,000 directly deposited to bank account.'
    },
    basicEligibility: {
      te: [
        'స్వంతంగా సాగుభూమి కలిగి ఉన్న రైతు కుటుంబాలు.',
        'భూమి రికార్డులలో (పట్టాదారు పాస్‌బుక్) పేరు నమోదై ఉండాలి.',
        'సంస్థాగత భూ యజమానులు, ప్రభుత్వ ఉద్యోగులు, ఆదాయపు పన్ను చెల్లింపుదారులు మినహాయింపు.'
      ],
      en: [
        'Farmer families with cultivable landholding in their name.',
        'Land records (Pattadar Passbook) must be updated.',
        'Institutional landowners, government employees, and income tax payees are excluded.'
      ]
    },
    basicDocuments: {
      te: [
        'ఆధార్ కార్డు',
        'పట్టాదారు పాస్‌బుక్ / భూమి రికార్డులు',
        'ఆధార్ అనుసంధాన బ్యాంక్ ఖాతా వివరాలు'
      ],
      en: [
        'Aadhaar Card',
        'Pattadar Passbook / Land Ownership Records',
        'Aadhaar-linked active bank account'
      ]
    },
    whereToApply: {
      te: 'పీఎం కిసాన్ పోర్టల్ లేదా రైతు సేవా కేంద్రం / గ్రామ సచివాలయం.',
      en: 'PM-KISAN portal, Rythu Seva Kendram (RSK), or Village Secretariat.'
    },
    officialSource: 'https://pmkisan.gov.in/'
  },
  {
    id: 'thalliki_vandanam',
    name: {
      te: 'తల్లికి వందనం పథకం',
      en: 'Thalliki Vandanam Scheme'
    },
    category: {
      te: 'విద్యా ప్రోత్సాహం',
      en: 'Education Support'
    },
    aliases: ['thalliki', 'vandanam', 'education', 'school', 'తల్లికి వందనం', 'చదువు', 'విద్య', 'పాఠశాల'],
    description: {
      te: 'ఈ పథకం ద్వారా పాఠశాలలు మరియు ఇంటర్మీడియట్ చదువుతున్న అర్హులైన విద్యార్థుల తల్లులకు వారి చదువుల సహాయార్థం సంవత్సరానికి రూ. 15,000 ఆర్థిక సహాయం అందుతుంది.',
      en: 'Under this scheme, eligible mothers of students studying in school and intermediate courses receive financial assistance of ₹15,000 per year to support their education.'
    },
    targetGroup: {
      te: '1 నుండి 12వ తరగతి (ఇంటర్మీడియట్) వరకు చదువుతున్న అర్హులైన పిల్లల తల్లులు / సంరక్షకులు.',
      en: 'Eligible mothers or guardians of children studying in Classes I to XII (Intermediate).'
    },
    matchingRules: {
      specialConditions: ['student']
    },
    mainBenefit: {
      te: 'అర్హత కలిగిన ప్రతి విద్యార్థికి సంవత్సరానికి రూ. 15,000 ఆర్థిక సహాయం (ప్రభుత్వ మార్గదర్శకాలకు లోబడి).',
      en: '₹15,000 per eligible child per year (subject to government verification and guidelines).'
    },
    basicEligibility: {
      te: [
        'పిల్లలు గుర్తింపు పొందిన పాఠశాల లేదా జూనియర్ కళాశాలలో (1 నుండి 12వ తరగతి) చదువుతుండాలి.',
        'ప్రభుత్వ నిబంధనల ప్రకారం విద్యార్థికి అవసరమైన కనీస పాఠశాల హాజరు ఉండాలి.',
        'అర్హులైన తల్లులు/సంరక్షకుల వివరాలు అధికారిక డేటాబేస్‌లో ధృవీకరించబడాలి.',
        'ప్రభుత్వ ఆదాయ మరియు సంక్షేమ మార్గదర్శకాలకు లోబడి ఉండాలి.'
      ],
      en: [
        'Children must be enrolled in recognized schools or junior colleges (Classes I to XII).',
        'Required school attendance criteria as per government norms must be met.',
        'Mothers or legal guardians must be verified in the official government beneficiary database.',
        'Subject to applicable income and welfare verification guidelines.'
      ]
    },
    basicDocuments: {
      te: [
        'తల్లి/సంరక్షకుడు మరియు విద్యార్థి ఆధార్ కార్డులు',
        'పాఠశాల అడ్మిషన్ వివరాలు / స్టడీ ధ్రువీకరణ పత్రం',
        'తెల్ల రేషన్ కార్డు / బియ్యం కార్డు',
        'తల్లి పేరు మీద ఉన్న ఆధార్ అనుసంధాన బ్యాంక్ ఖాతా'
      ],
      en: [
        'Aadhaar cards of mother/guardian and student',
        'School admission details / Study certificate',
        'Rice Card / White Ration Card',
        'Aadhaar-seeded bank account in the mother’s name'
      ]
    },
    whereToApply: {
      te: 'పాఠశాల ప్రధానోపాధ్యాయులు లేదా గ్రామ / వార్డు సచివాలయం (విద్యా & సంక్షేమ అసిస్టెంట్).',
      en: 'School Headmaster or Grama / Ward Sachivalayam (Education & Welfare Assistant).'
    },
    officialSource: 'https://jnanabhumi.ap.gov.in/'
  },
  {
    id: 'post_matric_scholarship',
    name: {
      te: 'పోస్ట్ మెట్రిక్ స్కాలర్‌షిప్ పథకం',
      en: 'Post-Matric Scholarship Scheme'
    },
    category: {
      te: 'ఉన్నత విద్యా ప్రోత్సాహం',
      en: 'Higher Education Support'
    },
    aliases: ['scholarship', 'rtf', 'mtf', 'post matric', 'vidya deevena', 'vasathi deevena', 'స్కాలర్‌షిప్', 'ఫీజు రీయింబర్స్‌మెంట్', 'వసతి'],
    description: {
      te: 'ఈ పథకం ద్వారా ఐటీఐ, పాలిటెక్నిక్, డిగ్రీ మరియు పీజీ చదువుతున్న అర్హులైన విద్యార్థులకు పూర్తి ఫీజు రీయింబర్స్‌మెంట్‌తో పాటు వసతి మరియు భోజన ఖర్చుల సహాయం అందుతుంది.',
      en: 'Under this scheme, eligible post-matric students pursuing ITI, polytechnic, degree, and postgraduate courses receive full tuition fee reimbursement along with maintenance and hostel assistance.'
    },
    targetGroup: {
      te: 'గుర్తింపు పొందిన పోస్ట్-మెట్రిక్ కోర్సులు చదువుతున్న ఎస్సీ, ఎస్టీ, బీసీ, ఈబీసీ, మైనారిటీ మరియు దివ్యాంగ అర్హత గల విద్యార్థులు.',
      en: 'Eligible students belonging to SC, ST, BC, EBC, Minority, and other notified categories pursuing post-matric courses.'
    },
    matchingRules: {
      maxIncome: 250000,
      occupations: ['student'],
      specialConditions: ['student']
    },
    mainBenefit: {
      te: 'అర్హత గల పూర్తి ఫీజు రీయింబర్స్‌మెంట్‌తో పాటు కోర్సును బట్టి వార్షికంగా వసతి మరియు భోజన ఖర్చుల సహాయం.',
      en: 'Eligible tuition fee reimbursement along with maintenance and mess assistance per year.'
    },
    basicEligibility: {
      te: [
        'గుర్తింపు పొందిన ఐటీఐ, పాలిటెక్నిక్, డిగ్రీ, ఇంజనీరింగ్, మెడికల్ లేదా పీజీ కోర్సులలో ప్రవేశం పొంది ఉండాలి.',
        'కుటుంబ వార్షిక ఆదాయం ₹2,50,000 లోపు ఉండాలి (ప్రభుత్వ నిబంధనల ప్రకారం).',
        'కనీసం 75% కళాశాల హాజరు తప్పనిసరి.',
        'అర్హత కలిగిన సామాజిక వర్గం లేదా ఆర్థికంగా వెనుకబడిన వర్గానికి చెంది ఉండాలి.'
      ],
      en: [
        'Admitted into recognized post-matric courses (ITI, Polytechnic, Degree, Professional, or PG).',
        'Annual household income within ₹2,50,000 (subject to category-specific government norms).',
        'Minimum 75% college attendance is required.',
        'Belonging to notified eligible social categories and fulfilling government verification criteria.'
      ]
    },
    basicDocuments: {
      te: [
        'విద్యార్థి మరియు తల్లిదండ్రుల ఆధార్ కార్డులు',
        'కుల ధ్రువీకరణ పత్రం (వర్తించే చోట)',
        'ఆదాయ ధ్రువీకరణ పత్రం లేదా తెల్ల రేషన్ కార్డు',
        'కళాశాల అడ్మిషన్ అలాట్‌మెంట్ ఆర్డర్ మరియు ఫీజు రసీదు',
        'విద్యార్థి/తల్లి బ్యాంక్ ఖాతా వివరాలు'
      ],
      en: [
        'Aadhaar card of student and parents',
        'Caste/Category Certificate (where applicable)',
        'Income Certificate or valid White Ration Card',
        'College admission allotment order and fee details',
        'Active bank account details'
      ]
    },
    whereToApply: {
      te: 'జ్ఞానభూమి పోర్టల్ (jnanabhumi.ap.gov.in) లేదా కళాశాల / గ్రామ సచివాలయం ద్వారా.',
      en: 'JnanaBhumi portal (jnanabhumi.ap.gov.in) through the respective educational institution.'
    },
    officialSource: 'https://jnanabhumi.ap.gov.in/'
  },
  {
    id: 'dr_ntr_vaidya_seva',
    name: {
      te: 'డాక్టర్ ఎన్టీఆర్ వైద్య సేవ',
      en: 'Dr. NTR Vaidya Seva'
    },
    category: {
      te: 'ఆరోగ్య భద్రత',
      en: 'Healthcare Assurance'
    },
    aliases: ['vaidya seva', 'ntr vaidya seva', 'aarogyasri', 'health', 'hospital', 'వైద్య సేవ', 'ఆరోగ్యశ్రీ', 'ఆసుపత్రి', 'చికిత్స'],
    description: {
      te: 'ఈ పథకం ద్వారా తెల్ల రేషన్ కార్డు కలిగిన అర్హులైన కుటుంబాలకు నెట్‌వర్క్ ఆసుపత్రులలో ఎంపిక చేసిన తీవ్ర వ్యాధులకు సంవత్సరానికి రూ. 25 లక్షల వరకు ఉచిత నగదు రహిత చికిత్స లభిస్తుంది.',
      en: 'Under this scheme, eligible ration card holder families receive free cashless medical treatment up to ₹25 lakh per year for covered procedures in network hospitals.'
    },
    targetGroup: {
      te: 'ఆంధ్రప్రదేశ్‌లోని అర్హత కలిగిన బియ్యం కార్డు / దారిద్య్రరేఖకు దిగువన ఉన్న కుటుంబాలు.',
      en: 'Eligible Rice Card / BPL families and notified beneficiary households in Andhra Pradesh.'
    },
    matchingRules: {},
    mainBenefit: {
      te: 'జాబితాలోని ఎంపిక చేసిన తీవ్ర వ్యాధులకు నిర్దేశిత నెట్‌వర్క్ ఆసుపత్రులలో కుటుంబానికి సంవత్సరానికి గరిష్టంగా రూ. 25 లక్షల వరకు నగదు రహిత చికిత్స.',
      en: 'Cashless treatment for covered diseases/therapies in empanelled network hospitals, with current AP support described up to ₹25 lakh per family/year for major selected ailments.'
    },
    basicEligibility: {
      te: [
        'ఆంధ్రప్రదేశ్ ప్రభుత్వం జారీ చేసిన చెల్లుబాటు అయ్యే బియ్యం కార్డు / వైట్ రేషన్ కార్డు కలిగి ఉండాలి.',
        'చికిత్స ప్రభుత్వ గుర్తింపు పొందిన ఎంప్యానెల్డ్ నెట్‌వర్క్ ఆసుపత్రిలో జరగాలి.',
        'వ్యాధి లేదా శస్త్రచికిత్స పథకంలో నిర్దేశించిన అనుమతి పొందిన ప్యాకేజీల జాబితాలో ఉండాలి.',
        'ఆసుపత్రిలోని వైద్య మిత్ర ద్వారా ప్రీ-ఆథరైజేషన్ ఆమోదం పొందాలి.'
      ],
      en: [
        'Family must hold an eligible Rice Card / White Ration Card or valid beneficiary record.',
        'Treatment must be received at an empanelled network hospital.',
        'The ailment/surgery must be covered under the notified scheme procedure list.',
        'Pre-authorization approval through hospital Vaidya Mithra is required for covered admissions.'
      ]
    },
    basicDocuments: {
      te: [
        'బియ్యం కార్డు / వైట్ రేషన్ కార్డు లేదా హెల్త్ కార్డ్',
        'రోగి మరియు కుటుంబ సభ్యుల ఆధార్ కార్డు',
        'వైద్య పరీక్షల నివేదికలు మరియు డాక్టర్ సిఫార్సు పత్రాలు'
      ],
      en: [
        'Rice Card / White Ration Card or Health Card',
        'Aadhaar card of the patient',
        'Relevant medical diagnostic reports and doctor referral where applicable'
      ]
    },
    whereToApply: {
      te: 'ఎంప్యానెల్డ్ నెట్‌వర్క్ ఆసుపత్రిలోని ఆరోగ్య మిత్ర / వైద్య మిత్ర హెల్ప్‌డెస్క్ లేదా గ్రామ సచివాలయం.',
      en: 'Empanelled Network Hospital (Vaidya Mithra helpdesk) or Village Secretariat.'
    },
    officialSource: 'https://ysraarogyasri.ap.gov.in/'
  },
  {
    id: 'deepam_2',
    name: {
      te: 'దీపం 2 ఉచిత గ్యాస్ సిలిండర్ల పథకం',
      en: 'Deepam 2 Free Gas Cylinders Scheme'
    },
    category: {
      te: 'స్వచ్ఛమైన ఇంధనం',
      en: 'Clean Cooking Fuel'
    },
    aliases: ['deepam', 'deepam 2', 'gas', 'lpg', 'cylinder', 'free gas', 'దీపం', 'దీపం 2', 'గ్యాస్', 'సిలిండర్'],
    description: {
      te: 'ఈ పథకం ద్వారా తెల్ల రేషన్ కార్డు మరియు గ్యాస్ కనెక్షన్ కలిగిన అర్హులైన కుటుంబాలకు సంవత్సరానికి 3 వంట గ్యాస్ సిలిండర్ల రీఫిల్స్ ఉచితంగా లభిస్తాయి.',
      en: 'Under this scheme, eligible ration card families with an active gas connection receive 3 free LPG cooking gas cylinder refills every year.'
    },
    targetGroup: {
      te: 'ఆంధ్రప్రదేశ్‌లోని యాక్టివ్ డొమెస్టిక్ ఎల్‌పీజీ గ్యాస్ కనెక్షన్ కలిగిన అర్హులైన బియ్యం కార్డు కుటుంబాలు.',
      en: 'Eligible Rice Card holding families having an active domestic LPG gas connection.'
    },
    matchingRules: {},
    mainBenefit: {
      te: 'సంవత్సరానికి 3 ఉచిత ఎల్‌పీజీ సిలిండర్ల రీఫిల్స్ (సబ్సిడీ మొత్తం నేరుగా ఆధార్ లింక్డ్ బ్యాంక్ ఖాతాలో జమ అవుతుంది).',
      en: '3 free LPG cylinder refills per year (subsidy credited directly to Aadhaar-linked bank account).'
    },
    basicEligibility: {
      te: [
        'చెల్లుబాటు అయ్యే ఆంధ్రప్రదేశ్ బియ్యం కార్డు (తెల్ల రేషన్ కార్డు) కలిగి ఉండాలి.',
        'కుటుంబ సభ్యుల పేరు మీద యాక్టివ్ డొమెస్టిక్ ఎల్‌పీజీ కనెక్షన్ ఉండాలి.',
        'ఎల్‌పీజీ కనెక్షన్, ఆధార్ మరియు బ్యాంక్ ఖాతా ఈ-కేవైసీ (e-KYC) పూర్తయి ఉండాలి.',
        'ప్రభుత్వ మార్గదర్శకాల ప్రకారం నిర్దేశిత వ్యవధిలో సిలిండర్ బుకింగ్ చేసుకోవాలి.'
      ],
      en: [
        'Must possess a valid Andhra Pradesh Rice Card (White Ration Card).',
        'Must have an active domestic LPG connection in the name of a household member.',
        'LPG connection, Aadhaar, and bank account must be e-KYC linked.',
        'Bookings must be made through official oil company distributor channels within designated cycle periods.'
      ]
    },
    basicDocuments: {
      te: [
        'బియ్యం కార్డు / వైట్ రేషన్ కార్డు',
        'కనెక్షన్ హోల్డర్ ఆధార్ కార్డు',
        'ఎల్‌పీజీ కన్స్యూమర్ నంబర్ మరియు గ్యాస్ పాస్‌బుక్',
        'ఆధార్ అనుసంధాన బ్యాంక్ ఖాతా'
      ],
      en: [
        'Rice Card / White Ration Card',
        'Aadhaar card of the LPG connection holder',
        'LPG consumer number / Domestic gas passbook',
        'Aadhaar-seeded bank account'
      ]
    },
    whereToApply: {
      te: 'సంబంధిత ఎల్‌పీజీ గ్యాస్ డిస్ట్రిబ్యూటర్ లేదా గ్రామ / వార్డు సచివాలయం (పౌరసరఫరాల విభాగం).',
      en: 'Respective LPG distributor agency or Grama / Ward Sachivalayam (Civil Supplies).'
    },
    officialSource: 'https://epdsap.ap.gov.in/'
  },
  {
    id: 'stree_nidhi',
    name: {
      te: 'స్త్రీనిధి పరపతి సహకార సమాఖ్య',
      en: 'Stree Nidhi Credit Cooperative'
    },
    category: {
      te: 'మహిళా జీవనోపాధి & పరపతి',
      en: 'Women Livelihood & Credit'
    },
    aliases: ['stree nidhi', 'streenidhi', 'shg loan', 'dwacra loan', 'mahila loan', 'credit', 'స్త్రీనిధి', 'డ్వాక్రా రుణం', 'మహిళా రుణం', 'స్వయం సహాయక సంఘం'],
    description: {
      te: 'ఈ పథకం ద్వారా స్వయం సహాయక సంఘాల మహిళలకు జీవనోపాధి పనులు మరియు వ్యాపార అవసరాల కోసం సకాలంలో సరసమైన వడ్డీతో సులభ రుణాలు అందుతాయి.',
      en: 'Under this scheme, eligible women members of self-help groups receive timely and affordable credit for livelihood activities and micro-enterprises.'
    },
    targetGroup: {
      te: 'గ్రామీణ మరియు పట్టణ ప్రాంతాల్లోని స్వయం సహాయక సంఘాలలో (SHG/డ్వాక్రా) సభ్యులుగా ఉన్న పేద మహిళలు.',
      en: 'Eligible women members of registered Self Help Groups (SHGs) in rural and urban areas.'
    },
    matchingRules: {
      gender: ['female']
    },
    mainBenefit: {
      te: 'జీవనోపాధి పనులు, వ్యాపారం, వ్యవసాయం మరియు కుటుంబ అత్యవసరాల కోసం సత్వర పరపతి రుణాలు (వడ్డీ రాయితీ నిబంధనలకు లోబడి).',
      en: 'Timely livelihood and emergency credit support for agriculture, micro-business, and family needs under favorable cooperative terms.'
    },
    basicEligibility: {
      te: [
        'దరఖాస్తుదారు మహిళ అయి ఉండాలి మరియు చురుకైన స్వయం సహాయక సంఘంలో (SHG) సభ్యురాలై ఉండాలి.',
        'సంఘం (SHG) క్రమం తప్పకుండా పొదుపు మరియు అంతర్గత రుణ లావాదేవీలు నిర్వహిస్తుండాలి.',
        'గ్రామ సమాఖ్య (VO) / వార్డు సమాఖ్య ద్వారా రుణ దరఖాస్తు సిఫార్సు చేయబడాలి.',
        'గతంలో తీసుకున్న రుణాల చెల్లింపు రికార్డు సంతృప్తికరంగా ఉండాలి.'
      ],
      en: [
        'Applicant must be a woman member of an active, registered Self Help Group (SHG).',
        'SHG must adhere to regular savings, meetings, and internal lending practices.',
        'Loan proposal must be resolved and recommended through Village Organization (VO) / Federation.',
        'Satisfactory loan repayment track record in previous credit cycles.'
      ]
    },
    basicDocuments: {
      te: [
        'మహిళా సభ్యురాలి ఆధార్ కార్డు',
        'స్వయం సహాయక సంఘం (SHG) సభ్యత్వ గుర్తింపు / పాస్‌బుక్',
        'సంఘం రుణ తీర్మానం పత్రం (గ్రూప్ రెసొల్యూషన్)',
        'ఆధార్ అనుసంధాన బ్యాంక్ ఖాతా వివరాలు'
      ],
      en: [
        'Aadhaar card of the female SHG member',
        'SHG membership book / ID',
        'SHG loan resolution and recommendation document from Village Organization (VO)',
        'Aadhaar-linked bank account passbook'
      ]
    },
    whereToApply: {
      te: 'స్వయం సహాయక సంఘం (SHG) లీడర్ → గ్రామ సమాఖ్య (VO) → సెర్ప్ / స్త్రీనిధి కో-ఆర్డినేటర్.',
      en: 'Through Self Help Group (SHG) → Village Organization (VO) / Federation → Stree Nidhi process.'
    },
    officialSource: 'https://streenidhi.ap.gov.in/'
  },
  {
    id: 'pmay',
    name: {
      te: 'ప్రధాన మంత్రి ఆవాస్ యోజన గ్రామీణ్',
      en: 'Pradhan Mantri Awas Yojana - Gramin'
    },
    category: {
      te: 'గ్రామీణ గృహ నిర్మాణం',
      en: 'Rural Housing'
    },
    aliases: ['pmay', 'pmay-g', 'pmay g', 'housing', 'rural housing', 'ఆవాస్', 'ఇల్లు', 'గ్రామీణ ఇల్లు', 'గృహం'],
    description: {
      te: 'ఈ పథకం ద్వారా సొంత ఇల్లు లేని గ్రామీణ నిరుపేద కుటుంబాలకు శాశ్వత పక్కా ఇల్లు నిర్మించుకోవడానికి రూ. 1.20 లక్షల వరకు ఆర్థిక సహాయం అందుతుంది.',
      en: 'Under this scheme, eligible houseless rural families receive financial assistance of up to ₹1.20 lakh to construct a permanent pucca house.'
    },
    targetGroup: {
      te: 'గ్రామీణ ప్రాంతాల్లో ఇల్లు లేని లేదా శిథిలావస్థలో ఉన్న ఇళ్లలో నివసిస్తున్న నిరుపేద కుటుంబాలు.',
      en: 'Eligible houseless rural households and families living in qualifying inadequate or dilapidated housing.'
    },
    matchingRules: {
      residence: ['rural']
    },
    mainBenefit: {
      te: 'మైదాన ప్రాంతాలలో యూనిట్ సహాయంగా రూ. 1.20 లక్షలు, వ్యక్తిగత మరుగుదొడ్డి నిర్మాణ సహాయం మరియు ఉపాధి హామీ వేతన మద్దతు.',
      en: 'Unit assistance of ₹1.20 lakh in plain areas, ₹12,000 for toilet construction in convergence with SBM, and 90/95 person-days of MGNREGS wage support, subject to applicable guidelines.'
    },
    basicEligibility: {
      te: [
        'దరఖాస్తు కుటుంబం గ్రామీణ ప్రాంతంలో నివసిస్తుండాలి.',
        'దేశంలో ఎక్కడా పక్కా ఇల్లు ఉండరాదు లేదా అర్హత కలిగిన మట్టి/తాత్కాలిక గృహంలో నివసిస్తుండాలి.',
        'సామాజిక-ఆర్థిక సర్వే లేదా అధికారిక గృహనిర్మాణ డిప్రైవేషన్ ప్రమాణాల ప్రకారం లబ్ధిదారుగా గుర్తించబడాలి.',
        'గ్రామసభ ద్వారా తుది లబ్ధిదారుల జాబితా పరిశీలన మరియు అధికారిక ధృవీకరణ జరగాలి.',
        'తుది అర్హత అధికారిక ప్రభుత్వ పరిశీలన మరియు నిబంధనలపై ఆధారపడి ఉంటుంది.'
      ],
      en: [
        'Must be a bona fide rural household.',
        'Must be houseless or living in qualifying inadequate, kutcha, or dilapidated housing without a pucca house anywhere in India.',
        'Identified under official housing deprivation/beneficiary selection databases.',
        'Beneficiary list subject to Gram Sabha scrutiny and official administrative verification.',
        'Final eligibility is determined through the official verification process.'
      ]
    },
    basicDocuments: {
      te: [
        'కుటుంబ సభ్యుల ఆధార్ కార్డులు / గుర్తింపు పత్రాలు',
        'గ్రామీణ నివాస వివరాలు మరియు జాబ్ కార్డ్ (వర్తించే చోట)',
        'ఇంటి స్థలం వివరాలు / ప్రస్తుత ఇంటి పరిస్థితి వివరాలు',
        'ఆధార్ అనుసంధాన బ్యాంక్ ఖాతా వివరాలు'
      ],
      en: [
        'Aadhaar / Identity details of family members where required',
        'Rural residence details and MGNREGS Job Card (where applicable)',
        'House site / homestead land details where applicable',
        'Aadhaar-seeded bank account details for direct benefit transfer'
      ]
    },
    whereToApply: {
      te: 'గ్రామ పంచాయతీ / గ్రామ సచివాలయం / గ్రామీణాభివృద్ధి అధికారులు మరియు అధికారిక PMAY-G ఎంపిక ప్రక్రియ ద్వారా.',
      en: 'Gram Panchayat / Rural Development authorities / official PMAY-G beneficiary-identification process.'
    },
    officialSource: 'https://pmayg.nic.in/'
  },
  {
    id: 'pmfby',
    name: {
      te: 'ప్రధాన మంత్రి ఫసల్ బీమా యోజన',
      en: 'Pradhan Mantri Fasal Bima Yojana'
    },
    category: {
      te: 'పంటల బీమా',
      en: 'Crop Insurance'
    },
    aliases: ['pmfby', 'crop insurance', 'fasal bima', 'insurance', 'రైతు బీమా', 'పంట బీమా', 'ఫసల్ బీమా', 'వ్యవసాయ బీమా'],
    description: {
      te: 'ఈ పథకం ద్వారా నోటిఫై చేసిన పంటలను సాగుచేసే రైతులకు ప్రకృతి వైపరీత్యాలు మరియు తెగుళ్ల వలన కలిగే పంట నష్టాలకు సమగ్ర బీమా పరిహారం లభిస్తుంది.',
      en: 'Under this scheme, farmers cultivating notified crops receive comprehensive insurance compensation against crop losses caused by natural calamities and pests.'
    },
    targetGroup: {
      te: 'నోటిఫై చేసిన ప్రాంతాల్లో అనుమతించిన పంటలను సాగుచేసే వాస్తవ రైతులు మరియు కౌలుదారులు.',
      en: 'Eligible landholding and tenant farmers/cultivators growing notified crops in notified areas/seasons.'
    },
    matchingRules: {
      occupations: ['farmer']
    },
    mainBenefit: {
      te: 'నోటిఫై చేసిన ప్రకృతి వైపరీత్యాల వలన కలిగే పంట నష్టాలకు సమగ్ర బీమా పరిహారం మరియు పంట రక్షణ.',
      en: 'Comprehensive crop loss insurance coverage and claim compensation. Standard farmer premium rates are 2% for Kharif food/oilseed crops, 1.5% for Rabi crops, and 5% for annual commercial/horticultural crops, subject to notified scheme terms.'
    },
    basicEligibility: {
      te: [
        'రైతు లేదా సాగుదారు నోటిఫై చేసిన పంటలో బీమా చేయగల ఆసక్తి (insurable interest) కలిగి ఉండాలి.',
        'సాగుచేస్తున్న పంట మరియు ప్రాంతం ఆ నిర్దిష్ట సీజన్‌లో ప్రభుత్వ నోటిఫికేషన్‌లో చేర్చబడి ఉండాలి.',
        'నిర్దేశిత గడువు తేదీలలోగా ప్రీమియం చెల్లింపు లేదా దరఖాస్తు నమోదు పూర్తి కావాలి.',
        'పంట నష్టం లేదా దిగుబడి నష్టం అధికారిక పంట కోత ప్రయోగాలు (CCE) లేదా నోటిఫై చేసిన ప్రక్రియ ద్వారా నిర్ధారించబడాలి.',
        'తుది అర్హత మరియు క్లెయిమ్ చెల్లింపు నోటిఫై చేసిన ప్రాంత నిబంధనలు మరియు అధికారిక ధృవీకరణపై ఆధారపడి ఉంటాయి.'
      ],
      en: [
        'Cultivator must have an eligible insurable interest in the cultivated crop.',
        'The crop, area, and season must be notified under the scheme by the state government.',
        'Enrollment and payment of the farmer share of premium must be completed before cut-off dates.',
        'Loss assessment based on notified Crop Cutting Experiments (CCEs) or localized calamity assessment protocols.',
        'Final eligibility depends on notified crop/area parameters and official survey verification.'
      ]
    },
    basicDocuments: {
      te: [
        'రైతు ఆధార్ కార్డు / ఇ-కేవైసీ వివరాలు',
        'భూమి రికార్డులు (పట్టాదారు పాస్‌బుక్ / అడంగల్ / సాగు ధ్రువీకరణ / కౌలు ఒప్పందం వర్తించే చోట)',
        'విత్తనం వేసిన ధ్రువీకరణ లేదా పంట సాగు వివరాలు',
        'ఆధార్ అనుసంధాన బ్యాంక్ ఖాతా వివరాలు'
      ],
      en: [
        'Aadhaar / identity / e-KYC details where applicable',
        'Land ownership record (Pattadar Passbook / RoR / Adangal) or tenancy/cultivation right proof where applicable',
        'Sowing declaration or crop cultivation details',
        'Aadhaar-seeded active bank account passbook'
      ]
    },
    whereToApply: {
      te: 'అధికారిక PMFBY పోర్టల్ (pmfby.gov.in), సీఎస్‌సీ కేంద్రాలు, సంబంధిత బ్యాంక్ శాఖలు లేదా రాష్ట్ర వ్యవసాయ కేంద్రాల ద్వారా.',
      en: 'Official PMFBY portal (pmfby.gov.in), Common Service Centres (CSC), bank branches, or state-authorized enrollment channels.'
    },
    officialSource: 'https://pmfby.gov.in/'
  },
  {
    id: 'ab-pmjay',
    name: {
      te: 'ఆయుష్మాన్ భారత్ పీఎం జేఏవై',
      en: 'Ayushman Bharat PM-JAY'
    },
    category: {
      te: 'ఆరోగ్య భద్రత',
      en: 'Health Assurance'
    },
    aliases: ['pmjay', 'pm-jay', 'ayushman bharat', 'health insurance', 'cashless hospital', 'ఆయుష్మాన్ భారత్', 'ఆరోగ్య బీమా', 'నగదు రహిత వైద్యం'],
    description: {
      te: 'ఈ పథకం ద్వారా అర్హులైన కుటుంబాలు మరియు 70 ఏళ్లు పైబడిన వృద్ధులకు నెట్‌వర్క్ ఆసుపత్రులలో సంవత్సరానికి రూ. 5 లక్షల వరకు ఉచిత నగదు రహిత చికిత్స అందుతుంది.',
      en: 'Under this scheme, eligible families and senior citizens aged 70 and above receive cashless hospital treatment up to ₹5 lakh per year in network hospitals.'
    },
    targetGroup: {
      te: 'అర్హత కలిగిన లబ్ధిదారుల డేటాబేస్‌లో ఉన్న కుటుంబాలు మరియు 70 ఏళ్లు పైబడిన సీనియర్ సిటిజన్లు.',
      en: 'Identified families in the PM-JAY database and eligible senior citizens aged 70 years and above under the expanded coverage.'
    },
    matchingRules: {},
    mainBenefit: {
      te: 'కుటుంబానికి సంవత్సరానికి రూ. 5,00,000 వరకు నగదు రహిత ఆసుపత్రి చికిత్స రక్షణ. ముందస్తు వ్యాధులకు కూడా మొదటి రోజు నుంచే రక్షణ లభిస్తుంది.',
      en: 'Cashless hospitalization coverage up to ₹5 lakh per family per year for covered secondary and tertiary care services, with pre-existing diseases covered from day one.'
    },
    basicEligibility: {
      te: [
        'అధికారిక PM-JAY లబ్ధిదారుల డేటాబేస్ (SECC లేదా అర్హత జాబితా)లో పేరు నమోదై ఉండాలి.',
        'ఇటీవలి విస్తరణ ప్రకారం 70 సంవత్సరాలు మరియు అంతకంటే ఎక్కువ వయస్సు ఉన్న అర్హులైన పౌరులు కూడా ప్రత్యేక వర్గంగా రక్షణ పొందవచ్చు.',
        'చికిత్స ప్రభుత్వ గుర్తింపు పొందిన ఎంప్యానెల్డ్ ఆసుపత్రిలో పొందాలి.',
        'వైద్య ప్రక్రియ లేదా చికిత్స పథకంలో అనుమతించబడిన ప్యాకేజీ జాబితాలో ఉండాలి.',
        'ఆసుపత్రిలో ఈ-కేవైసీ మరియు లబ్ధిదారుని అధికారిక ధృవీకరణ అవసరం.'
      ],
      en: [
        'Individuals identified in the eligible PM-JAY beneficiary database are covered.',
        'Under the recent senior-citizen expansion, eligible citizens aged 70 years and above are also covered.',
        'Treatment must be availed at an empanelled public or private network hospital.',
        'Medical procedure/illness must be covered under the notified benefit packages.',
        'Beneficiary verification and e-KYC through the official portal is required.'
      ]
    },
    basicDocuments: {
      te: [
        'ఆధార్ కార్డు / లబ్ధిదారుని గుర్తింపు పత్రం (ఇ-కేవైసీ కోసం)',
        'ఆయుష్మాన్ కార్డ్ (PM-JAY కార్డ్) లేదా అర్హత జాబితా వివరాలు',
        'చికిత్సకు సంబంధించిన వైద్య పత్రాలు మరియు డాక్టర్ సిఫార్సులు'
      ],
      en: [
        'Aadhaar card / Identity details for e-KYC',
        'Ayushman Card or beneficiary verification proof',
        'Medical consultation and admission records where relevant'
      ]
    },
    whereToApply: {
      te: 'ఎంప్యానెల్డ్ నెట్‌వర్క్ ఆసుపత్రులు, ఆయుష్మాన్ మిత్ర హెల్ప్‌డెస్క్, లేదా అధికారిక PM-JAY పోర్టల్ (beneficiary.nha.gov.in).',
      en: 'Empanelled network hospitals, Ayushman Mitra help desk, or official PM-JAY beneficiary portal (beneficiary.nha.gov.in).'
    },
    officialSource: 'https://pmjay.gov.in/'
  },
  {
    id: 'pm_ujjwala',
    name: {
      te: 'ప్రధాన మంత్రి ఉజ్వల యోజన',
      en: 'Pradhan Mantri Ujjwala Yojana'
    },
    category: {
      te: 'వంట గ్యాస్ / స్వచ్ఛమైన ఇంధనం',
      en: 'LPG / Clean Cooking Fuel'
    },
    aliases: ['ujjwala', 'ujjwala 2.0', 'pmuy', 'gas', 'lpg', 'cylinder', 'cooking gas', 'ఉజ్వల', 'గ్యాస్ కనెక్షన్', 'ఉచిత సిలిండర్'],
    description: {
      te: 'ఈ పథకం ద్వారా గ్యాస్ కనెక్షన్ లేని నిరుపేద కుటుంబాల మహిళలకు డిపాజిట్ రహిత కొత్త ఎల్‌పీజీ కనెక్షన్‌తో పాటు మొదటి సిలిండర్ రీఫిల్ మరియు స్టవ్ ఉచితంగా అందుతాయి.',
      en: 'Under this scheme, eligible women from low-income households without gas access receive a deposit-free LPG connection along with a free first refill and stove.'
    },
    targetGroup: {
      te: 'ఇంట్లో ఎటువంటి ఎల్‌పీజీ కనెక్షన్ లేని నిరుపేద కుటుంబాలకు చెందిన 18 ఏళ్లు నిండిన వయోజన మహిళలు.',
      en: 'Adult women (aged 18+) from eligible low-income households with no existing LPG connection in the family.'
    },
    matchingRules: {
      minAge: 18,
      gender: ['female']
    },
    mainBenefit: {
      te: 'డిపాజిట్ రహిత కొత్త డొమెస్టిక్ ఎల్‌పీజీ కనెక్షన్, మొదటి సిలిండర్ రీఫిల్ మరియు స్టవ్ (హాట్‌ప్లేట్) సహాయం.',
      en: 'Deposit-free domestic LPG connection including waiver of cylinder security deposit, pressure regulator, plus first refill and stove (hotplate) under PMUY 2.0 guidelines.'
    },
    basicEligibility: {
      te: [
        'దరఖాస్తుదారు 18 సంవత్సరాలు నిండిన మహిళ అయి ఉండాలి.',
        'అదే ఇంట్లో/కుటుంబంలో ఎవరి పేరిటా ఇప్పటికే ఎలాంటి ఎల్‌పీజీ గ్యాస్ కనెక్షన్ ఉండరాదు.',
        'కుటుంబం అధికారిక PMUY లబ్ధిదారుల కేటగిరీలు లేదా పేదరిక ప్రమాణాలకు లోబడి ఉండాలి.',
        'ఆయిల్ కంపెనీలు మరియు అధికారిక ప్రక్రియ ద్వారా లబ్ధిదారుని ధృవీకరణ జరగాలి.'
      ],
      en: [
        'Applicant must be a woman who has attained 18 years of age.',
        'No other existing LPG connection in the same household.',
        'Household must satisfy eligible PMUY deprivation/beneficiary categories (SC/ST/BPL/Pradhan Mantri Awas Yojana beneficiaries/Forest dwellers/Most Backward Classes/Tea Garden, etc.).',
        'Subject to official distributor verification and oil marketing company de-duplication checks.'
      ]
    },
    basicDocuments: {
      te: [
        'మహిళా దరఖాస్తుదారు ఆధార్ కార్డు (ఇ-కేవైసీ కోసం)',
        'కుటుంబ కూర్పును తెలిపే రేషన్ కార్డు లేదా కుటుంబ వివరాల డిక్లరేషన్',
        'నివాస చిరునామా ధ్రువీకరణ (ఆధార్ చిరునామా సరిపోతుంది)',
        'దరఖాస్తుదారు బ్యాంక్ ఖాతా వివరాలు'
      ],
      en: [
        'Aadhaar card of female applicant (for e-KYC)',
        'Ration card showing family composition or self-declaration for migrants',
        'Proof of address (Aadhaar suffices if address matches)',
        'Active bank account details of applicant'
      ]
    },
    whereToApply: {
      te: 'సమీప ఎల్‌పీజీ గ్యాస్ డిస్ట్రిబ్యూటర్ ఏజెన్సీ (ఇండేన్, భారత్ గ్యాస్, హెచ్‌పీ) లేదా అధికారిక PMUY పోర్టల్ (pmuy.gov.in).',
      en: 'Nearest LPG distributor agency (Indane, Bharatgas, HP Gas) or official PMUY portal (pmuy.gov.in).'
    },
    officialSource: 'https://pmuy.gov.in/'
  },
  {
    id: 'pmjdy',
    name: {
      te: 'ప్రధాన మంత్రి జన్ ధన్ యోజన',
      en: 'Pradhan Mantri Jan-Dhan Yojana'
    },
    category: {
      te: 'ఆర్థిక సమగ్రత',
      en: 'Financial Inclusion'
    },
    aliases: ['pmjdy', 'jan dhan', 'zero balance', 'bank account', 'జన్ ధన్', 'బ్యాంక్ ఖాతా', 'జీరో బ్యాలెన్స్'],
    description: {
      te: 'ఈ పథకం ద్వారా బ్యాంకు ఖాతా లేని పౌరులకు కనీస నిల్వ అవసరం లేని జీరో బ్యాలెన్స్ పొదుపు ఖాతా, రూపే డెబిట్ కార్డు మరియు ప్రమాద బీమా సౌకర్యం లభిస్తాయి.',
      en: 'Under this scheme, unbanked citizens can open a zero-balance savings bank account with a free RuPay debit card and inbuilt accident insurance coverage.'
    },
    targetGroup: {
      te: 'ఇంతవరకు ప్రాథమిక బ్యాంక్ ఖాతా లేని పౌరులు మరియు ఆర్థిక సేవలు అవసరమైన ప్రతి ఒక్కరూ.',
      en: 'Unbanked citizens needing basic formal banking and savings facilities.'
    },
    matchingRules: {},
    mainBenefit: {
      te: 'కనీస నిల్వ అవసరం లేని ప్రాథమిక పొదుపు ఖాతా, ఉచిత రూపే డెబిట్ కార్డు, మరియు నిబంధనలకు లోబడి రూ. 10,000 వరకు ఓవర్‌డ్రాఫ్ట్ సౌకర్యం.',
      en: 'Basic savings bank deposit account with no minimum balance requirement, RuPay debit card, and eligible overdraft facility up to ₹10,000 subject to bank conditions.'
    },
    basicEligibility: {
      te: [
        'భారతీయ పౌరుడై ఉండాలి (10 సంవత్సరాలు లేదా అంతకంటే ఎక్కువ వయస్సు ఉన్నవారు కూడా ఖాతా తెరవవచ్చు).',
        'దరఖాస్తుదారుకు ఇప్పటికే ఏదైనా బ్యాంకులో ఇతర ప్రాథమిక పొదుపు ఖాతా ఉండకూడదు.',
        'బ్యాంకు నిబంధనల ప్రకారం కేవైసీ (KYC) లేదా సరళీకృత ఖాతా నిబంధనలను పూర్తి చేయాలి.',
        'ఓవర్‌డ్రాఫ్ట్ సౌకర్యం ఖాతా సక్రమ నిర్వహణ మరియు బ్యాంకు పరిశీలనపై ఆధారపడి ఉంటుంది.'
      ],
      en: [
        'Any individual who does not have an existing basic savings bank account.',
        'Must satisfy applicable KYC or simplified account-opening criteria.',
        'Account opening and overdraft eligibility are subject to bank verification and transaction history.'
      ]
    },
    basicDocuments: {
      te: [
        'ఆధార్ కార్డు / గుర్తింపు కార్డు (కేవైసీ పత్రాలు)',
        'నివాస చిరునామా ధ్రువీకరణ పత్రం',
        'పాస్‌పోర్ట్ సైజు ఫోటో'
      ],
      en: [
        'Aadhaar card / Official valid identity proof (for KYC)',
        'Proof of address where required',
        'Passport-size photographs'
      ]
    },
    whereToApply: {
      te: 'ఏదైనా ప్రభుత్వ లేదా ప్రైవేట్ బ్యాంక్ శాఖ, బ్యాంక్ మిత్ర / బిజినెస్ కరస్పాండెంట్ కేంద్రం.',
      en: 'Any commercial bank branch or Bank Mitra / Business Correspondent kiosk.'
    },
    officialSource: 'https://pmjdy.gov.in/'
  },
  {
    id: 'apy',
    name: {
      te: 'అటల్ పెన్షన్ యోజన',
      en: 'Atal Pension Yojana'
    },
    category: {
      te: 'పెన్షన్ / సామాజిక భద్రత',
      en: 'Pension / Social Security'
    },
    aliases: ['apy', 'atal pension', 'pension', 'old age income', 'అటల్ పెన్షన్', 'వృద్ధాప్య పింఛను'],
    description: {
      te: 'ఈ పథకం ద్వారా అసంఘటిత రంగ కార్మికులు 60 సంవత్సరాల వయస్సు తర్వాత తమ పొదుపు ఆధారంగా నెలకు రూ. 1,000 నుండి రూ. 5,000 వరకు ఖచ్చితమైన నెలవారీ పింఛను పొందవచ్చు.',
      en: 'Under this scheme, unorganised sector workers can secure a guaranteed monthly pension of ₹1,000 to ₹5,000 after reaching the age of 60 based on their contributions.'
    },
    targetGroup: {
      te: '18 నుండి 40 సంవత్సరాల వయస్సు గల పొదుపు బ్యాంక్ ఖాతా కలిగిన భారతీయ పౌరులు.',
      en: 'Indian citizens aged between 18 and 40 years holding an active savings bank or post office account.'
    },
    matchingRules: {
      minAge: 18,
      maxAge: 40
    },
    mainBenefit: {
      te: '60 సంవత్సరాల వయస్సు తర్వాత ఎంచుకున్న కాంట్రిబ్యూషన్ ప్రకారం నెలకు రూ. 1,000 నుండి రూ. 5,000 వరకు ప్రభుత్వ గ్యారెంటీడ్ నెలవారీ పింఛను మరియు నామినీకి కార్పస్ రక్షణ.',
      en: 'Guaranteed minimum monthly pension of ₹1,000 to ₹5,000 after age 60, depending on selected contribution level, with spouse pension and corpus return to nominee as per scheme rules.'
    },
    basicEligibility: {
      te: [
        'చేరే సమయానికి వయస్సు 18 నుండి 40 సంవత్సరాల మధ్య ఉండాలి.',
        'సేవింగ్స్ బ్యాంక్ ఖాతా లేదా పోస్టాఫీస్ పొదుపు ఖాతా కలిగి ఉండాలి.',
        '60 సంవత్సరాల వయస్సు వచ్చే వరకు క్రమం తప్పకుండా నెలవారీ/త్రైమాసిక వాయిదాలు చెల్లించాలి.',
        'ప్రభుత్వ తాజా నిబంధనల ప్రకారం ఆదాయపు పన్ను చెల్లింపుదారులు కొత్తగా నమోదు చేసుకోరాదు.'
      ],
      en: [
        'Age must be between 18 and 40 years at the time of joining.',
        'Must possess an active savings bank or post office savings account.',
        'Must contribute regularly until reaching 60 years of age.',
        'New enrollment is subject to the applicable income-tax-payer restriction guidelines.'
      ]
    },
    basicDocuments: {
      te: [
        'ఆధార్ కార్డు / కేవైసీ పత్రం',
        'సేవింగ్స్ బ్యాంక్ లేదా పోస్టాఫీస్ ఖాతా వివరాలు (ఆటో-డెబిట్ కోసం)',
        'నామినీ మరియు జీవిత భాగస్వామి వివరాలు'
      ],
      en: [
        'Aadhaar card / Identity proof',
        'Savings bank / Post office account details for auto-debit facility',
        'Nominee and spouse details'
      ]
    },
    whereToApply: {
      te: 'మీ సేవింగ్స్ ఖాతా ఉన్న బ్యాంక్ శాఖ లేదా పోస్టాఫీస్ ద్వారా.',
      en: 'Bank branch where you hold a savings account or designated post office.'
    },
    officialSource: 'https://npscra.nsdl.co.in/'
  },
  {
    id: 'pmmvy',
    name: {
      te: 'ప్రధాన మంత్రి మాతృ వందన యోజన',
      en: 'Pradhan Mantri Matru Vandana Yojana'
    },
    category: {
      te: 'మాతృత్వం మరియు తల్లి-శిశు సంక్షేమం',
      en: 'Maternity and Mother-Child Welfare'
    },
    aliases: ['pmmvy', 'matru vandana', 'maternity', 'pregnancy', 'mother', 'మాతృ వందన', 'గర్భిణి', 'ప్రసవం'],
    description: {
      te: 'ఈ పథకం ద్వారా అర్హులైన గర్భిణులు మరియు బాలింతలకు పోషకాహారం మరియు ఆరోగ్య సంరక్షణ కోసం రూ. 5,000 నుండి రూ. 6,000 వరకు విడతల వారీగా నగదు సహాయం అందుతుంది.',
      en: 'Under this scheme, eligible pregnant women and lactating mothers receive cash assistance of ₹5,000 to ₹6,000 in installments for nutrition and health care.'
    },
    targetGroup: {
      te: 'అర్హులైన గర్భిణులు మరియు బాలింతలు (మొదటి సంతానానికి మరియు రెండో సంతానం ఆడపిల్ల అయినప్పుడు).',
      en: 'Eligible pregnant women and lactating mothers for the first living child, and for the second child if it is a girl.'
    },
    matchingRules: {
      gender: ['female']
    },
    mainBenefit: {
      te: 'మొదటి సంతానానికి అర్హత గల వాయిదాలలో రూ. 5,000; రెండో సంతానం ఆడపిల్ల అయితే రూ. 6,000 ఆర్థిక సహాయం.',
      en: 'Cash incentive of ₹5,000 for the first child in prescribed installments, and ₹6,000 for the second child if the child is a girl, alongside applicable Janani Suraksha Yojana (JSY) benefits.'
    },
    basicEligibility: {
      te: [
        'దరఖాస్తుదారు గర్భిణి లేదా బాలింత అయి ఉండాలి మరియు అధికారిక PMMVY సామాజిక-ఆర్థిక వర్గాల పరిధిలోకి రావాలి.',
        'మొదటి కాన్పుకు లేదా రెండో కాన్పులో ఆడపిల్ల జన్మించిన సందర్భంలో మాత్రమే వర్తిస్తుంది.',
        'సమీప అంగన్‌వాడీ లేదా ఆరోగ్య కేంద్రంలో గర్భధారణ ప్రారంభ నమోదు తప్పనిసరి.',
        'నిర్దేశిత ఏఎన్‌సీ (ANC) వైద్య పరీక్షలు, సంస్థాగత ప్రసవం మరియు శిశు టీకాలు పూర్తయి ఉండాలి.'
      ],
      en: [
        'Must be a pregnant woman or lactating mother meeting prescribed social/economic criteria.',
        'Applicable for first live birth, or second child if the newborn is a girl.',
        'Timely pregnancy registration at Anganwadi / Health Centre and prescribed antenatal check-ups (ANC).',
        'Child birth registration and completion of first cycle of immunizations as per guidelines.'
      ]
    },
    basicDocuments: {
      te: [
        'తల్లి మరియు భర్త ఆధార్ కార్డులు',
        'తల్లి ఎంసీపీ కార్డు (MCP / RCHI Card)',
        'తల్లి పేరు మీద ఉన్న ఆధార్ అనుసంధాన బ్యాంక్ లేదా పోస్టాఫీస్ ఖాతా',
        'శిశువు జనన ధ్రువీకరణ పత్రం మరియు టీకా వివరాలు (రెండో విడత కోసం)'
      ],
      en: [
        'Aadhaar card of mother and husband',
        'Mother and Child Protection (MCP) / RCHI card',
        'Aadhaar-seeded bank or post office savings account in the woman’s name',
        'Child birth registration certificate and immunization record (for applicable installments)'
      ]
    },
    whereToApply: {
      te: 'గ్రామ అంగన్‌వాడీ కార్యకర్త, ఆశా (ASHA) కార్యకర్త, లేదా అధికారిక PMMVY పోర్టల్ (pmmvy.wcd.gov.in) ద్వారా.',
      en: 'Anganwadi Worker, ASHA worker / local primary health centre channel, or official PMMVY portal (pmmvy.wcd.gov.in).'
    },
    officialSource: 'https://pmmvy.wcd.gov.in/'
  },
  {
    id: 'nmmss',
    name: {
      te: 'నేషనల్ మీన్స్ కం మెరిట్ స్కాలర్షిప్',
      en: 'National Means-cum-Merit Scholarship'
    },
    category: {
      te: 'పాఠశాల విద్య / ప్రతిభా స్కాలర్షిప్',
      en: 'School Education / Merit Scholarship'
    },
    aliases: ['nmmss', 'merit scholarship', 'class 8 scholarship', 'means cum merit', 'ఎన్‌ఎంఎంఎస్‌ఎస్', 'మెరిట్ స్కాలర్‌షిప్'],
    description: {
      te: 'ఈ పథకం ద్వారా ఎనిమిదో తరగతి పరీక్షలో ప్రతిభ చూపిన పేద విద్యార్థులకు 9వ తరగతి నుండి 12వ తరగతి వరకు చదువుకోవడానికి సంవత్సరానికి రూ. 12,000 ఉపకార వేతనం అందుతుంది.',
      en: 'Under this scheme, meritorious students from economically weaker sections receive a scholarship of ₹12,000 per year for studying Classes 9 to 12.'
    },
    targetGroup: {
      te: 'ప్రభుత్వ లేదా ఎయిడెడ్ పాఠశాలల్లో 8వ తరగతి చదువుతున్న ఆర్థికంగా వెనుకబడిన ప్రతిభావంతులైన విద్యార్థులు.',
      en: 'Meritorious students studying in Class VIII in government, local body, or government-aided schools with qualifying parental income.'
    },
    matchingRules: {
      maxIncome: 350000,
      occupations: ['student'],
      specialConditions: ['student']
    },
    mainBenefit: {
      te: 'ఎంపికైన విద్యార్థికి 9 నుండి 12వ తరగతి వరకు చదువుకోవడానికి సంవత్సరానికి రూ. 12,000 చొప్పున స్కాలర్‌షిప్ (వార్షిక రెన్యూవల్ నిబంధనలకు లోబడి).',
      en: 'Scholarship of ₹12,000 per year (₹1,000 per month) for study in Classes IX to XII, subject to prescribed annual academic renewal conditions.'
    },
    basicEligibility: {
      te: [
        'గుర్తింపు పొందిన ప్రభుత్వ, స్థానిక సంస్థ లేదా ఎయిడెడ్ పాఠశాలలో 8వ తరగతి చదువుతూ ఉండాలి.',
        'తల్లిదండ్రుల వార్షిక ఆదాయం అన్ని మార్గాల ద్వారా ₹3,50,000 మించరాదు.',
        '7వ తరగతి పరీక్షల్లో కనీసం 55% మార్కులు సాధించి ఉండాలి (ఎస్సీ/ఎస్టీ విద్యార్థులకు 50%).',
        'రాష్ట్ర ప్రభుత్వం నిర్వహించే ఎన్‌ఎంఎంఎస్‌ఎస్ (NMMSS) అర్హత పరీక్షలో ఉత్తీర్ణులై మెరిట్ జాబితాలో నిలవాలి.',
        'కేంద్రీయ విద్యాలయాలు, నవోదయ మరియు ప్రైవేట్ రెసిడెన్షియల్ పాఠశాల విద్యార్థులకు వర్తించదు.'
      ],
      en: [
        'Must be studying as a regular student in Class VIII in a government, local body, or government-aided school.',
        'Parental annual income from all sources must not exceed ₹3,50,000.',
        'Minimum 55% marks or equivalent grade in Class VII examination (50% for SC/ST students).',
        'Must qualify the State-level NMMSS selection examination and be placed in the merit quota.',
        'Students of KVs, JNVs, and private residential boarding schools are not eligible.'
      ]
    },
    basicDocuments: {
      te: [
        'విద్యార్థి ఆధార్ కార్డు / గుర్తింపు పత్రం',
        'తల్లిదండ్రుల వార్షిక ఆదాయ ధ్రువీకరణ పత్రం',
        '7వ తరగతి మార్కుల జాబితా / ప్రగతి పత్రం',
        'కుల ధ్రువీకరణ పత్రం (వర్తించే చోట)',
        'విద్యార్థి పేరు మీద ఉన్న ఆధార్ అనుసంధాన బ్యాంక్ ఖాతా'
      ],
      en: [
        'Student Aadhaar / identity details',
        'Competent authority Parental Income Certificate (below ₹3.5 Lakh)',
        'Class VII marksheet / academic pass record',
        'Caste/category certificate where applicable',
        'Aadhaar-seeded bank account in the student’s name'
      ]
    },
    whereToApply: {
      te: 'పాఠశాల ప్రధానోపాధ్యాయుల ద్వారా లేదా సంబంధిత విద్యాశాఖ పరీక్షల విభాగం / నేషనల్ స్కాలర్‌షిప్ పోర్టల్ (NSP) ద్వారా.',
      en: 'Through school Headmaster, State Examination Authority, and National Scholarship Portal (scholarships.gov.in).'
    },
    officialSource: 'https://scholarships.gov.in/'
  },
  {
    id: 'pmegp',
    name: {
      te: 'ప్రధాన మంత్రి ఉపాధి కల్పన కార్యక్రమం',
      en: 'Prime Minister Employment Generation Programme'
    },
    category: {
      te: 'స్వయం ఉపాధి / సూక్ష్మ వ్యాపారం',
      en: 'Self-Employment / Micro Enterprise'
    },
    aliases: ['pmegp', 'employment generation', 'business loan', 'subsidy loan', 'kvic', 'ఉపాధి కల్పన', 'స్వయం ఉపాధి', 'వ్యాపార రుణం', 'సబ్సిడీ'],
    description: {
      te: 'ఈ పథకం ద్వారా కొత్త సూక్ష్మ పరిశ్రమలు లేదా వ్యాపారాలు ప్రారంభించే యువతకు ప్రాజెక్ట్ వ్యయంపై 15 శాతం నుండి 35 శాతం వరకు ప్రభుత్వ రాయితీతో కూడిన బ్యాంక్ రుణాలు లభిస్తాయి.',
      en: 'Under this scheme, eligible entrepreneurs setting up new micro-enterprises receive bank loans with a government margin money subsidy ranging from 15% to 35% of the project cost.'
    },
    targetGroup: {
      te: 'కొత్త సూక్ష్మ పరిశ్రమ లేదా వ్యాపారం ప్రారంభించాలనుకునే 18 ఏళ్లు నిండిన అర్హులైన పౌరులు మరియు స్వయం సహాయక సంఘాలు.',
      en: 'Eligible individuals aged 18+ and permitted entities seeking to establish viable new micro-enterprises.'
    },
    matchingRules: {
      minAge: 18
    },
    mainBenefit: {
      te: 'బ్యాంక్ ఆమోదిత ప్రాజెక్ట్ వ్యయంపై 15% నుండి 35% వరకు ప్రభుత్వ మార్జిన్ మనీ సబ్సిడీ (గ్రామీణంలో 25% నుండి 35%, పట్టణంలో 15% నుండి 25%).',
      en: 'Margin money subsidy ranging from 15% to 35% on bank-appraised project cost (General category: 25% rural, 15% urban; Special categories: 35% rural, 25% urban). Note: This is a government margin money subsidy linked to bank finance, not direct liquid cash.'
    },
    basicEligibility: {
      te: [
        'దరఖాస్తుదారుకు కనీసం 18 సంవత్సరాల వయస్సు నిండి ఉండాలి.',
        'పథకం కేవలం కొత్త సూక్ష్మ ప్రాజెక్టులు/యూనిట్లకు మాత్రమే వర్తిస్తుంది (ఇప్పటికే ప్రభుత్వ రాయితీ పొందిన పాత యూనిట్లకు వర్తించదు).',
        'తయారీ రంగంలో ₹10 లక్షల కంటే ఎక్కువ, సర్వీస్ రంగంలో ₹5 లక్షల కంటే ఎక్కువ ప్రాజెక్టులకు కనీసం 8వ తరగతి పాసై ఉండాలి.',
        'ప్రాజెక్ట్ సమగ్ర నివేదిక (DPR) సమర్పించి బ్యాంక్ ద్వారా క్రెడిట్ అప్రైజల్ ఆమోదం పొందాలి.'
      ],
      en: [
        'Applicant must be at least 18 years of age.',
        'Assistance is available strictly for new eligible micro-enterprise projects (existing units are excluded).',
        'For manufacturing projects above ₹10 lakh and service projects above ₹5 lakh, applicant must have passed Class VIII.',
        'Project feasibility is subject to technical appraisal and loan sanction by the financing bank branch.'
      ]
    },
    basicDocuments: {
      te: [
        'ఆధార్ కార్డు / కేవైసీ పత్రాలు',
        'సమగ్ర ప్రాజెక్ట్ నివేదిక (Detailed Project Report - DPR)',
        'విద్యార్హత ధ్రువీకరణ పత్రాలు (వర్తించే చోట)',
        'కుల/ప్రత్యేక కేటగిరీ ధ్రువీకరణ పత్రం (ప్రత్యేక సబ్సిడీ కోసం)',
        'బ్యాంక్ ఖాతా మరియు వ్యాపార స్థల వివరాలు'
      ],
      en: [
        'Aadhaar card / KYC documents',
        'Detailed Project Report (DPR) detailing project costs and revenue model',
        'Educational qualification certificate where applicable',
        'Special category certificate (SC/ST/OBC/Women/Ex-servicemen/PH) for higher subsidy',
        'Bank account details and proof of business premises'
      ]
    },
    whereToApply: {
      te: 'ఆన్‌లైన్ PMEGP ఇ-పోర్టల్ (kviconline.gov.in/pmegpeportal), కేవీఐసీ (KVIC), కేవీఐబీ (KVIB), లేదా జిల్లా పరిశ్రమల కేంద్రం (DIC).',
      en: 'Official PMEGP e-Portal (kviconline.gov.in/pmegpeportal), KVIC, KVIB, or District Industries Centre (DIC).'
    },
    officialSource: 'https://www.kviconline.gov.in/pmegpeportal/'
  }
];

// Helper resolving localized scheme representations for UI
export function getPrototypeSchemes(language = 'te') {
  return SCHEMES_CATALOG.map((s) => ({
    id: s.id,
    name: s.name[language] || s.name.en,
    category: s.category[language] || s.category.en,
    aliases: s.aliases,
    description: s.description[language] || s.description.en,
    targetGroup: s.targetGroup[language] || s.targetGroup.en,
    matchingRules: s.matchingRules,
    mainBenefit: s.mainBenefit[language] || s.mainBenefit.en,
    basicEligibility: s.basicEligibility[language] || s.basicEligibility.en,
    basicDocuments: s.basicDocuments[language] || s.basicDocuments.en,
    whereToApply: s.whereToApply[language] || s.whereToApply.en,
    officialSource: s.officialSource,
    // Backward compatibility aliases
    benefits: [s.mainBenefit[language] || s.mainBenefit.en],
    documents: s.basicDocuments[language] || s.basicDocuments.en,
    sourcePlaceholder: s.officialSource
  }));
}
