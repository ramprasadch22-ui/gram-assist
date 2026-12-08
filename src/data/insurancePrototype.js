// Prototype Insurance Guidance Data for GramAssist
// Covers Life Insurance (జీవిత బీమా), Health Insurance (ఆరోగ్య బీమా), and Crop Insurance (పంట బీమా)
// STRICTLY GUIDANCE ONLY - Contains prototype/dummy educational data for rural citizens.

export const LIFE_INSURANCE_DATA = {
  id: 'life_insurance',
  heroVoiceSupporting: {
    te: 'లైఫ్ ఇన్సూరెన్స్ గురించి మీకు ఏ సందేహం ఉన్నా ఇక్కడ తెలుసుకోండి',
    en: 'Find answers and guidance regarding life insurance here'
  },
  options: [
    {
      id: 'basics',
      title: {
        te: 'లైఫ్ ఇన్సూరెన్స్ అంటే ఏమిటి?',
        en: 'Life Insurance Basics'
      },
      subtitle: {
        te: 'పాలసీ ప్రాథమిక నియమాలు మరియు ముఖ్యమైన పదాలు',
        en: 'Core concept, benefits and fundamental terms'
      },
      icon: 'Shield'
    },
    {
      id: 'types',
      title: {
        te: 'లైఫ్ ఇన్సూరెన్స్ రకాలు',
        en: 'Types of Life Insurance'
      },
      subtitle: {
        te: 'టర్మ్, పొదుపు లింక్డ్ మరియు ప్రభుత్వ బీమా పథకాలు',
        en: 'Term, savings-linked and government schemes'
      },
      icon: 'Layers'
    },
    {
      id: 'before_you_buy',
      title: {
        te: 'కొనేముందు తెలుసుకోండి',
        en: 'Before You Buy'
      },
      subtitle: {
        te: 'పాలసీ ఎంపిక, షరతులు మరియు తనిఖీ జాబితా',
        en: 'Key checks, CIS sheet and buyer diligence'
      },
      icon: 'Search'
    },
    {
      id: 'policy_maintenance',
      title: {
        te: 'పాలసీని ఎలా నిర్వహించాలి?',
        en: 'Policy Maintenance'
      },
      subtitle: {
        te: 'ఫ్రీ-లుక్, గ్రేస్ పీరియడ్ మరియు పాలసీ భద్రత',
        en: 'Free-look 30d, grace period & servicing'
      },
      icon: 'Settings'
    },
    {
      id: 'claim_after_death',
      title: {
        te: 'డెత్ క్లెయిమ్ ఎలా చేయాలి?',
        en: 'Claim After Death'
      },
      subtitle: {
        te: 'నామినీ చేయవలసిన పనులు మరియు పత్రాల జాబితా',
        en: 'Nominee claim steps, documents & timelines'
      },
      icon: 'FileText'
    },
    {
      id: 'claim_complaint_problem',
      title: {
        te: 'క్లెయిమ్ లేదా ఫిర్యాదు సమస్య',
        en: 'Claim / Complaint Problem'
      },
      subtitle: {
        te: 'పరిష్కారం కాలేదా? బీమా భరోసా & అంబుడ్స్‌మన్',
        en: 'Grievance escalation, Bima Bharosa & Ombudsman'
      },
      icon: 'AlertTriangle'
    },
    {
      id: 'insurance_fraud_safety',
      title: {
        te: 'ఇన్సూరెన్స్ మోసం నుండి జాగ్రత్త',
        en: 'Insurance Fraud Safety'
      },
      subtitle: {
        te: 'నకిలీ కాల్స్, తప్పుడు బోనస్ ఆఫర్లు & సైబర్ భద్రత',
        en: 'Fake bonus scams, impersonation & safety'
      },
      icon: 'ShieldAlert'
    }
  ],
  basics: {
    badge: {
      te: 'ప్రాథమిక పరిజ్ఞానం',
      en: 'Foundational Knowledge'
    },
    title: {
      te: 'లైఫ్ ఇన్సూరెన్స్ అంటే ఏమిటి?',
      en: 'Life Insurance Basics'
    },
    subtitle: {
      te: 'కుటుంబ ఆర్థిక భద్రత కొరకు ఒక చట్టబద్ధమైన ఒప్పందం',
      en: 'A legal financial contract for family security'
    },
    whatIsIt: {
      title: {
        te: 'లైఫ్ ఇన్సూరెన్స్ అంటే ఏమిటి?',
        en: 'What is Life Insurance?'
      },
      desc: {
        te: 'లైఫ్ ఇన్సూరెన్స్ (జీవిత బీమా) అనేది పాలసీదారునికి మరియు బీమా కంపెనీకి మధ్య జరిగే చట్టబద్ధమైన ఆర్థిక ఒప్పందం. పాలసీ అమల్లో ఉన్న కాలంలో బీమా చేయబడిన వ్యక్తి అనుకోకుండా మరణిస్తే, కంపెనీ నిర్దిష్ట మొత్తాన్ని (హామీ మొత్తం / Sum Assured) నామినీకి చెల్లిస్తుంది. ఇది కుటుంబానికి ఆర్థిక రక్షణ కల్పిస్తుంది.',
        en: 'Life insurance is a legal financial contract between a policyholder and an insurance company. If the insured person passes away during the policy term, the insurer pays a predetermined sum (Sum Assured / Death Benefit) to the designated nominee. Its primary purpose is financial protection for dependents.'
      }
    },
    corePrinciples: [
      {
        title: { te: 'కుటుంబ ఆర్థిక రక్షణ', en: 'Family Financial Security' },
        desc: {
          te: 'కుటుంబాన్ని పోషించే వ్యక్తి మరణిస్తే, వారిపై ఆధారపడిన కుటుంబ సభ్యులకు రోజువారీ ఖర్చులు, పిల్లల చదువులు మరియు అప్పులు తీర్చుకోవడానికి ఈ మొత్తం ఆసరాగా నిలుస్తుంది.',
          en: 'If the primary earning member passes away, this money supports the surviving family with daily living expenses, children education, and loan repayments.'
        }
      },
      {
        title: { te: 'ఇది రుణం లేదా పెట్టుబడి వ్యాపారం కాదు', en: 'Not a Loan or Get-Rich Scheme' },
        desc: {
          te: 'ఇన్సూరెన్స్ అనేది అత్యవసర నగదు రుణం కాదు. అలాగే తక్కువ కాలంలో అధిక లాభాలు ఇచ్చే వ్యాపార పథకం కాదు. ఇది కేవలం అనుకోని విపత్తు నుండి కుటుంబానికి ఇచ్చే రక్షణ కవచం.',
          en: 'Life insurance is neither an instant emergency cash loan nor a short-term high-return scheme. It is primarily risk protection against tragic loss of life.'
        }
      }
    ],
    terms: [
      {
        term: { te: 'పాలసీదారుడు / ప్రోపోజర్ (Policyholder)', en: 'Policyholder / Proposer' },
        desc: {
          te: 'పాలసీని కొనుగోలు చేసి, ప్రీమియం చెల్లించే ప్రధాన వ్యక్తి.',
          en: 'The person who purchases and owns the policy and pays the premiums.'
        }
      },
      {
        term: { te: 'బీమా చేయబడిన వ్యక్తి (Life Assured)', en: 'Life Assured' },
        desc: {
          te: 'ఎవరి ప్రాణానికి బీమా రక్షణ కల్పించబడిందో ఆ వ్యక్తి (సాధారణంగా పాలసీదారుడే అయి ఉంటారు).',
          en: 'The individual whose life is covered by the insurance policy.'
        }
      },
      {
        term: { te: 'నామినీ (Nominee)', en: 'Nominee' },
        desc: {
          te: 'బీమా చేయబడిన వ్యక్తి మరణిస్తే, క్లెయిమ్ డబ్బును పొందేందుకు పాలసీదారుడు ఎంపిక చేసిన నమ్మకమైన కుటుంబ సభ్యుడు.',
          en: 'The designated family member chosen by the policyholder to receive the death benefit.'
        }
      },
      {
        term: { te: 'ప్రీమియం (Premium)', en: 'Premium' },
        desc: {
          te: 'బీమా రక్షణ అమలులో ఉండేందుకు క్రమం తప్పకుండా (నెలవారీ, వార్షికంగా మొదలైనవి) కంపెనీకి చెల్లించే రుసుము.',
          en: 'The periodic fee paid to the insurer (monthly, quarterly, half-yearly, or annually) to keep cover active.'
        }
      },
      {
        term: { te: 'హామీ మొత్తం (Sum Assured)', en: 'Sum Assured' },
        desc: {
          te: 'బీమా ఒప్పందం ప్రకారం కంపెనీ చెల్లించడానికి అంగీకరించిన ప్రాథమిక గ్యారెంటీ మొత్తం.',
          en: 'The guaranteed baseline amount that the insurer agrees to pay under the policy.'
        }
      },
      {
        term: { te: 'పాలసీ కాలపరిమితి (Policy Term)', en: 'Policy Term' },
        desc: {
          te: 'బీమా రక్షణ ఎన్ని సంవత్సరాల పాటు అమలులో ఉంటుందో తెలిపే సమయం (ఉదాహరణకు 10, 20 లేదా 30 ఏళ్లు).',
          en: 'The duration (in years) for which the life insurance coverage remains active.'
        }
      },
      {
        term: { te: 'డెత్ బెనిఫిట్ (Death Benefit)', en: 'Death Benefit' },
        desc: {
          te: 'పాలసీ అమలులో ఉండగా బీమా చేయబడిన వ్యక్తి మరణిస్తే నామినీకి చెల్లించే మొత్తం.',
          en: 'The payout made to the nominee upon the death of the life assured during the policy term.'
        }
      },
      {
        term: { te: 'మెచ్యూరిటీ బెనిఫిట్ (Maturity Benefit)', en: 'Maturity Benefit' },
        desc: {
          te: 'పాలసీ కాలపరిమితి ముగిసిన తర్వాత కూడా వ్యక్తి జీవించి ఉంటే వచ్చే మొత్తం (పొదుపు లింక్డ్ పాలసీలలో మాత్రమే ఉంటుంది; ప్యూర్ టర్మ్ ఇన్సూరెన్స్‌లో ఉండదు).',
          en: 'The payout received at the end of the term if the insured person survives (applicable in savings-linked policies, not in pure term insurance).'
        }
      }
    ],
    alert: {
      te: 'గమనిక: ఇన్సూరెన్స్‌లో రకాలను బట్టి నియమాలు మారతాయి. ప్యూర్ టర్మ్ ఇన్సూరెన్స్‌లో మరణిస్తే మాత్రమే పరిహారం వస్తుంది, జీవించి ఉంటే ఏ మొత్తమూ తిరిగి రాదు.',
      en: 'Important: Pure term insurance pays money only upon death during the term; it does not return money if the policyholder survives the term.'
    }
  },
  types: {
    badge: {
      te: 'పాలసీ రకాలు',
      en: 'Policy Categories'
    },
    title: {
      te: 'లైఫ్ ఇన్సూరెన్స్ రకాలు',
      en: 'Types of Life Insurance'
    },
    subtitle: {
      te: 'టర్మ్, పొదుపు లింక్డ్ మరియు ప్రభుత్వ జీవిత బీమా రకాలు',
      en: 'Term, savings-linked and government life policies'
    },
    categories: [
      {
        id: 'term_insurance',
        name: { te: 'టర్మ్ ఇన్సూరెన్స్ (Term Insurance)', en: 'Term Insurance (Pure Risk Cover)' },
        categoryType: { te: 'ప్యూర్ ప్రొటెక్షన్ / స్వచ్ఛమైన రక్షణ', en: 'Pure Protection' },
        whatItIs: {
          te: 'నిర్దిష్ట కాలపరిమితికి స్వచ్ఛమైన ప్రాణ రక్షణ కల్పించే పాలసీ.',
          en: 'Pure life protection policy for a specified number of years.'
        },
        deathPayout: {
          te: 'పాలసీ కాలంలో మరణిస్తే నామినీకి పూర్తి హామీ మొత్తం (Sum Assured) చెల్లిస్తారు.',
          en: 'Full sum assured is paid to the nominee if death occurs during the policy term.'
        },
        survivalPayout: {
          te: 'కాలపరిమితి ముగిసిన తర్వాత జీవించి ఉంటే ఎలాంటి మొత్తమూ తిరిగి రాదు (సున్నా మెచ్యూరిటీ).',
          en: 'No money is returned if the insured person survives the policy term (zero maturity benefit).'
        },
        premiumCost: {
          te: 'చాలా తక్కువ ప్రీమియంతో అత్యధిక బీమా రక్షణ (₹25 లక్షలు నుండి ₹1 కోటి వరకు) లభిస్తుంది.',
          en: 'Provides very high insurance coverage for the lowest premium cost.'
        },
        whoItIsFor: {
          te: 'కుటుంబాన్ని పోషించే ప్రతి ఒక్కరికీ, ముఖ్యంగా తక్కువ బడ్జెట్‌లో ఎక్కువ రక్షణ కోరుకునే వారికి.',
          en: 'Primary breadwinners who need maximum financial cover for their family on an affordable budget.'
        }
      },
      {
        id: 'endowment_plan',
        name: { te: 'ఎండోమెంట్ పాలసీ (Endowment Plan)', en: 'Endowment Plan (Insurance + Savings)' },
        categoryType: { te: 'రక్షణ + పొదుపు కలయిక', en: 'Protection + Savings' },
        whatItIs: {
          te: 'జీవిత బీమా రక్షణతో పాటు దీర్ఘకాలిక పొదుపును కలిపి అందించే సంప్రదాయ పాలసీ.',
          en: 'Traditional life policy combining life protection with long-term savings.'
        },
        deathPayout: {
          te: 'వ్యక్తి మరణిస్తే నామినీకి హామీ మొత్తంతో పాటు అప్పటి వరకు చేరిన బోనస్ చెల్లిస్తారు.',
          en: 'Pays the sum assured plus any accrued bonuses to the nominee upon death.'
        },
        survivalPayout: {
          te: 'పాలసీ ముగిసే వరకు జీవించి ఉంటే హామీ మొత్తం మరియు బోనస్ లభిస్తుంది (మెచ్యూరిటీ బెనిఫిట్).',
          en: 'Pays maturity benefit (sum assured plus accrued bonuses) if the policyholder survives the term.'
        },
        premiumCost: {
          te: 'టర్మ్ ఇన్సూరెన్స్‌తో పోలిస్తే ప్రీమియం చాలా ఎక్కువ, అలాగే లభించే జీవిత రక్షణ మొత్తం తక్కువగా ఉంటుంది.',
          en: 'Substantially higher premium compared to term insurance for a much lower sum assured.'
        },
        whoItIsFor: {
          te: 'క్రమశిక్షణతో కూడిన పొదుపు మరియు హామీతో కూడిన రాబడిని కోరుకునే వారికి.',
          en: 'Individuals looking for disciplined long-term savings combined with modest life cover.'
        }
      },
      {
        id: 'money_back',
        name: { te: 'మనీ-బ్యాక్ పాలసీ (Money-Back Policy)', en: 'Money-Back Policy (Periodic Liquidity)' },
        categoryType: { te: 'రక్షణ + విడతలవారీ చెల్లింపులు', en: 'Protection + Periodic Payouts' },
        whatItIs: {
          te: 'పాలసీ అమల్లో ఉన్న కాలంలో ప్రతి కొన్ని సంవత్సరాలకు కొంత శాతం సొమ్మును తిరిగి చెల్లించే పథకం.',
          en: 'A policy that pays back a percentage of the sum assured at periodic intervals during the term.'
        },
        deathPayout: {
          te: 'మరణిస్తే, గతంలో చెల్లించిన మనీ-బ్యాక్ మొత్తాలతో సంబంధం లేకుండా పూర్తి హామీ మొత్తం చెల్లిస్తారు.',
          en: 'Pays full sum assured on death, irrespective of survival payouts already made.'
        },
        survivalPayout: {
          te: 'నిర్దిష్ట వ్యవధుల్లో విడతలవారీ చెల్లింపులు మరియు కాలపరిమితి ముగింపులో మిగిలిన మొత్తం బోనస్‌తో వస్తుంది.',
          en: 'Provides survival installments at set intervals and the remaining balance with bonus at maturity.'
        },
        premiumCost: {
          te: 'ఎండోమెంట్ ప్లాన్‌ల కన్నా ఎక్కువ ప్రీమియం ఉంటుంది.',
          en: 'Higher premium due to liquidity and periodic payouts.'
        },
        whoItIsFor: {
          te: 'పిల్లల చదువుల ఫీజులు లేదా వ్యవసాయ పెట్టుబడుల కోసం క్రమ వ్యవధుల్లో నగదు అవసరం ఉన్న వారికి.',
          en: 'Families requiring periodic cash flow at predictable life stages alongside insurance.'
        }
      },
      {
        id: 'whole_life',
        name: { te: 'హోల్ లైఫ్ ఇన్సూరెన్స్ (Whole Life Insurance)', en: 'Whole Life Insurance (Lifelong Cover)' },
        categoryType: { te: 'జీవితాంతం రక్షణ (99-100 ఏళ్ల వరకు)', en: 'Lifelong Cover (up to age 99-100)' },
        whatItIs: {
          te: 'వ్యక్తికి జీవితాంతం (సాధారణంగా 99 లేదా 100 సంవత్సరాల వయస్సు వరకు) బీమా రక్షణ కల్పించే పాలసీ.',
          en: 'A policy offering life protection for the policyholder’s entire lifetime (often up to age 99 or 100).'
        },
        deathPayout: {
          te: 'వ్యక్తి ఎప్పుడు మరణించినా నామినీకి గ్యారెంటీగా హామీ మొత్తం లభిస్తుంది.',
          en: 'Guaranteed death benefit payout to the nominee whenever the insured passes away.'
        },
        survivalPayout: {
          te: 'పాలసీదారుడు 100 ఏళ్ల వరకు జీవిస్తే మెచ్యూరిటీ ప్రయోజనం అందుతుంది.',
          en: 'Maturity payout if the policyholder survives beyond age 100.'
        },
        premiumCost: {
          te: 'పరిమిత కాలం పాటు ప్రీమియం చెల్లించే వెసులుబాటు ఉంటుంది.',
          en: 'Offers limited premium paying terms with lifetime risk coverage.'
        },
        whoItIsFor: {
          te: 'తమ తర్వాతి తరానికి ఆస్తి లేదా శాశ్వత ఆర్థిక భద్రతను విడిచిపెట్టాలనుకునే వారికి.',
          en: 'Individuals wishing to leave a guaranteed financial legacy for future generations.'
        }
      },
      {
        id: 'pmjjby',
        name: { te: 'ప్రధాన మంత్రి జీవన్ జ్యోతి బీమా యోజన (PMJJBY)', en: 'PMJJBY (Govt. Life Cover)' },
        categoryType: { te: 'ప్రభుత్వ సామాజిక భద్రతా పథకం', en: 'Government Social Security Scheme' },
        whatItIs: {
          te: 'బ్యాంక్ లేదా పోస్టాఫీస్ సేవింగ్స్ ఖాతాదారులకు భారత ప్రభుత్వం అందించే సరసమైన జీవిత బీమా పథకం.',
          en: 'An affordable government-backed life insurance scheme for bank and post office savings account holders.'
        },
        deathPayout: {
          te: 'ఏ కారణం చేతనైనా మరణిస్తే నామినీకి ₹2,00,000 (రూ. 2 లక్షలు) హామీ మొత్తం చెల్లిస్తారు.',
          en: 'Provides ₹2,00,000 (₹2 Lakhs) life risk cover for death due to any cause.'
        },
        survivalPayout: {
          te: 'జీవించి ఉంటే ఎటువంటి మెచ్యూరిటీ బెనిఫిట్ ఉండదు (ప్యూర్ రిస్క్ కవర్).',
          en: 'Zero maturity benefit on survival (pure term risk coverage).'
        },
        premiumCost: {
          te: 'సంవత్సరానికి కేవలం ₹436 (ప్రస్తుత నిబంధనల ప్రకారం). ప్రతి సంవత్సరం మే 25 నుండి మే 31 మధ్య ఆటో-డెబిట్ అవుతుంది. కవర్ కాలం: జూన్ 1 నుండి మే 31 వరకు.',
          en: '₹436 per year (subject to prevailing terms). Auto-debited between 25 May and 31 May. Coverage period is 1 June to 31 May.'
        },
        whoItIsFor: {
          te: '18 నుండి 50 సంవత్సరాల వయస్సు గల బ్యాంక్/పోస్టాఫీస్ ఖాతాదారులందరికీ.',
          en: 'Bank and post office account holders aged 18 to 50 years.'
        },
        specialRule: {
          te: 'ముఖ్య నియమం: కొత్తగా చేరిన మొదటి 30 రోజులు ప్రమాదవశాత్తు మరణానికి మాత్రమే కవర్ ఉంటుంది (లియన్ పీరియడ్). ఒక వ్యక్తి ఎన్ని బ్యాంక్ ఖాతాలు ఉన్నా ఒక్క PMJJBY పాలసీ మాత్రమే పొందగలరు.',
          en: 'Key rule: 30-day initial lien/waiting period for non-accidental death on new enrollments. Only 1 PMJJBY cover per citizen across all bank accounts.'
        }
      },
      {
        id: 'rpli',
        name: { te: 'రూరల్ పోస్టల్ లైఫ్ ఇన్సూరెన్స్ (RPLI)', en: 'Rural Postal Life Insurance (RPLI)' },
        categoryType: { te: 'గ్రామీణ తపాలా శాఖ జీవిత బీమా', en: 'Department of Posts Rural Life Scheme' },
        whatItIs: {
          te: 'గ్రామీణ ప్రాంతాల్లో నివసించే ప్రజల కోసం భారత తపాలా శాఖ (India Post) అందిస్తున్న ప్రత్యేక జీవిత బీమా.',
          en: 'Life insurance specifically designed for rural residents by the Department of Posts (India Post).'
        },
        deathPayout: {
          te: 'ఎంచుకున్న పాలసీ ప్రకారం పూర్తి హామీ మొత్తం మరియు ఆర్జించిన బోనస్ నామినీకి లభిస్తుంది.',
          en: 'Pays full sum assured plus accrued postal bonuses to nominee.'
        },
        survivalPayout: {
          te: 'గ్రామ్ సంతోష్ (ఎండోమెంట్), గ్రామ్ సురక్ష వంటి పథకాల్లో మెచ్యూరిటీపై గ్యారెంటీ సొమ్ము లభిస్తుంది.',
          en: 'Offers maturity benefits on schemes like Gram Santosh (Endowment) and Gram Suraksha (Whole Life).'
        },
        premiumCost: {
          te: 'తక్కువ ప్రీమియం మరియు ప్రభుత్వ హామీతో మంచి బోనస్ రేట్లు ఉంటాయి.',
          en: 'Low premiums and competitive government bonus rates.'
        },
        whoItIsFor: {
          te: 'గ్రామీణ ప్రాంతాల్లో నివాసం ఉంటున్న పౌరులందరికీ. గ్రామ పోస్టాఫీస్ లేదా గ్రామీణ డాక్ సేవక్ (GDS) ద్వారా చేరవచ్చు.',
          en: 'Rural residents, accessible via village branch post offices and Gramin Dak Sevaks (GDS).'
        }
      }
    ],
    note: {
      te: 'సలహా: ఏ బీమా పాలసీ అయినా కొనే ముందు మీ కుటుంబ వార్షిక ఖర్చులు, పిల్లల అవసరాలు మరియు మీ బడ్జెట్‌ను బట్టి ఎంచుకోండి.',
      en: 'Advice: Choose a policy based on your family annual expenses, children milestones, and affordable budget.'
    }
  },
  beforeYouBuy: {
    badge: {
      te: 'కొనేముందు జాగ్రత్తలు',
      en: 'Buyer Diligence'
    },
    title: {
      te: 'కొనేముందు తెలుసుకోండి',
      en: 'Before You Buy'
    },
    subtitle: {
      te: 'పాలసీ ఎంపిక, షరతులు మరియు తనిఖీ జాబితా',
      en: 'Key checks, CIS sheet and buyer diligence'
    },
    checklist: [
      {
        title: { te: 'కస్టమర్ ఇన్ఫర్మేషన్ షీట్ (CIS) తప్పక అడగండి', en: 'Demand Customer Information Sheet (CIS)' },
        desc: {
          te: 'IRDAI నిబంధనల ప్రకారం, పాలసీ తీసుకునే ముందు ఏజెంట్ లేదా కంపెనీ మీకు సరళమైన భాషలో ఒక CIS పత్రాన్ని ఇవ్వాలి. ఇందులో పాలసీ ప్రయోజనాలు, మినహాయింపులు (ఏ సందర్భాల్లో డబ్బు రాదు), మరియు క్లెయిమ్ విధానం స్పష్టంగా ఉంటాయి.',
          en: 'Under IRDAI regulations, insurers must provide a standardized Customer Information Sheet (CIS) in plain language detailing benefits, exclusions, waiting periods, and claim steps before sale.'
        }
      },
      {
        title: { te: 'పాలసీ కాలం vs ప్రీమియం చెల్లింపు కాలం (PPT)', en: 'Policy Term vs Premium Paying Term (PPT)' },
        desc: {
          te: 'పాలసీ ఎన్ని సంవత్సరాలు రక్షణ ఇస్తుంది (Policy Term), మరియు మీరు ఎన్ని సంవత్సరాలు ప్రీమియం చెల్లించాలి (Premium Paying Term) అనే తేడాను గమనించండి. జీవితాంతం చెల్లించాలా లేక కొన్నేళ్లు మాత్రమేనా అనేది స్పష్టంగా తెలుసుకోండి.',
          en: 'Distinguish between the total coverage duration (Policy Term) and the number of years you must pay premiums (PPT). Verify whether it is regular pay, limited pay, or single pay.'
        }
      },
      {
        title: { te: 'ఆరోగ్యం & అలవాట్ల వివరాలు నిజాయితీగా చెప్పండి', en: 'Truthful Health & Habit Disclosure' },
        desc: {
          te: 'గతంలో ఉన్న అనారోగ్యాలు, ఆపరేషన్లు, పొగతాగడం లేదా మద్యపానం వంటి అలవాట్లు, మరియు సరైన వయస్సు వివరాలను దరఖాస్తులో దాచవద్దు. తప్పుడు సమాచారం ఇస్తే భవిష్యత్తులో క్లెయిమ్ పూర్తిగా తిరస్కరించబడుతుంది.',
          en: 'Never hide prior medical conditions, surgeries, tobacco/alcohol habits, or actual age on the proposal form. Non-disclosure gives the insurer legal grounds to reject claims.'
        }
      },
      {
        title: { te: 'మినహాయింపులు (Exclusions) పరిశీలించండి', en: 'Review Policy Exclusions' },
        desc: {
          te: 'పాలసీలో ఏ కారణాల వల్ల మరణిస్తే పరిహారం రాదో ముందుగానే తెలుసుకోండి (ఉదాహరణకు: పాలసీ ప్రారంభమైన మొదటి 12 నెలల్లో ఆత్మహత్య చేసుకుంటే పరిహారం చెల్లించబడదు).',
          en: 'Understand what is not covered (e.g., standard suicide clause during the initial 12 months, unapproved high-risk or illegal activities).'
        }
      },
      {
        title: { te: 'అధికారిక మరియు గుర్తింపు పొందిన మార్గాల ద్వారానే కొనండి', en: 'Buy Through Authorized Regulated Channels' },
        desc: {
          te: 'IRDAI వద్ద రిజిస్టర్ అయిన బీమా కంపెనీలు, అధికారిక బ్యాంక్ బ్రాంచ్‌లు లేదా లైసెన్స్ ఉన్న ఏజెంట్ల ద్వారా మాత్రమే పాలసీ తీసుకోండి. ఏజెంట్ లైసెన్స్ కార్డును తనిఖీ చేయండి.',
          en: 'Purchase only from IRDAI-registered insurance companies, authorized bank branches, official portals, or licensed agents. Verify agent identity.'
        }
      },
      {
        title: { te: 'ఖాళీ ఫారమ్‌లు లేదా చెక్కులపై సంతకం చేయవద్దు', en: 'Never Sign Blank Forms or Blank Cheques' },
        desc: {
          te: 'ఏజెంట్ చెప్పే మాటలను గుడ్డిగా నమ్మి ఖాళీ ప్రపోజల్ ఫారమ్‌లపై లేదా ఖాళీ చెక్కులపై ఎప్పుడూ సంతకం చేయకండి. ప్రతి వివరమూ మీ సమక్షంలోనే నింపబడిందని నిర్ధారించుకోండి.',
          en: 'Never sign blank proposal forms or hand over blank cheques to any agent. Ensure every detail is completed accurately before signing.'
        }
      }
    ],
    documentsNote: {
      title: {
        te: 'పత్రాల నిబంధన (డాక్యుమెంట్లు ప్లాన్‌ను బట్టి మారుతాయి)',
        en: 'Documentation Notice (Varies by Insurer & Plan)'
      },
      desc: {
        te: 'అన్ని బీమా కంపెనీలకు మరియు అన్ని ప్లాన్‌లకు ఒకే రకమైన పత్రాల జాబితా ఉండదు. మీ వయస్సు, ఎంచుకున్న హామీ మొత్తం మరియు వైద్య పరీక్షల అవసరాన్ని బట్టి పత్రాలు మారుతాయి.',
        en: 'There is no universal fixed document checklist. Specific requirements depend on the insurer, sum assured, applicant age, and underwriting guidelines.'
      }
    },
    typicalDocs: [
      {
        category: { te: 'గుర్తింపు రుజువు (Identity Proof)', en: 'Identity Proof' },
        items: { te: 'ఆధార్ కార్డ్, ఓటర్ ఐడీ, పాన్ కార్డ్ లేదా పాస్‌పోర్ట్', en: 'Aadhaar Card, Voter ID, PAN Card, or Passport' }
      },
      {
        category: { te: 'చిరునామా రుజువు (Address Proof)', en: 'Address Proof' },
        items: { te: 'ఆధార్ కార్డ్, విద్యుత్ బిల్లు, లేదా రేషన్ కార్డ్', en: 'Aadhaar Card, Electricity Bill, or Ration Card' }
      },
      {
        category: { te: 'వయస్సు ధ్రువీకరణ (Age Proof)', en: 'Age Proof' },
        items: { te: 'పాన్ కార్డ్, బర్త్ సర్టిఫికెట్, లేదా 10వ తరగతి మార్కుల మెమో', en: 'PAN Card, Birth Certificate, or School Leaving Certificate' }
      },
      {
        category: { te: 'బ్యాంక్ వివరాలు (Bank Details)', en: 'Bank Details' },
        items: { te: 'బ్యాంక్ పాస్‌బుక్ కాపీ లేదా రద్దయిన చెక్కు (Cancelled Cheque)', en: 'Bank Passbook copy or Cancelled Cheque for auto-debit/claim credits' }
      },
      {
        category: { te: 'ఆదాయ ధ్రువీకరణ (పెద్ద మొత్తాల కవర్ కోసం)', en: 'Income Proof (For High Cover Plans)' },
        items: { te: 'వ్యవసాయ పట్టాదారు పాస్‌బుక్, ఐటీ రిటర్న్స్ లేదా శాలరీ స్లిప్', en: 'Agricultural passbook, IT Returns, or Salary Slips where applicable' }
      }
    ]
  },
  policyMaintenance: {
    badge: {
      te: 'పాలసీ నిర్వహణ',
      en: 'Policy Maintenance'
    },
    title: {
      te: 'పాలసీని ఎలా నిర్వహించాలి?',
      en: 'Policy Maintenance'
    },
    subtitle: {
      te: 'ఫ్రీ-లుక్, గ్రేస్ పీరియడ్ మరియు పాలసీ భద్రత',
      en: 'Free-look 30d, grace period & servicing'
    },
    sections: [
      {
        id: 'free_look',
        title: {
          te: 'ఫ్రీ-లుక్ పీరియడ్ (ఉచిత పరిశీలన సమయం - 30 రోజులు)',
          en: 'Free-Look Period (30 Days from Receipt)'
        },
        desc: {
          te: 'IRDAI తాజా నిబంధనల ప్రకారం, పాలసీ బాండ్ (భౌతికంగా లేదా ఎలక్ట్రానిక్‌గా) చేతికి అందిన తేదీ నుండి మీకు 30 రోజుల ఫ్రీ-లుక్ సమయం ఉంటుంది. ఈ 30 రోజుల్లో పాలసీ నిబంధనలు లేదా షరతులు మీకు నచ్చకపోతే, పాలసీని రద్దు చేసి డబ్బును తిరిగి పొందవచ్చు (అప్పటి వరకు కవర్ చేసిన రోజుల ప్రీమియం, వైద్య పరీక్షల ఖర్చులు మరియు స్టాంప్ డ్యూటీ మినహాయించి మిగిలిన మొత్తం వాపసు వస్తుంది).',
          en: 'Under updated IRDAI regulations, policyholders are entitled to a 30-day Free-Look period starting from the date of physical or electronic receipt of the policy bond. If you disagree with any terms or conditions, you can cancel the policy for a refund (subject to deduction of proportionate risk premium, medical examination charges, and stamp duty).'
        },
        highlight: {
          te: 'ముఖ్య విషయం: ఫ్రీ-లుక్ సమయం పాలసీ డాక్యుమెంట్ చేతికి వచ్చిన రోజు నుండి మాత్రమే లెక్కించబడుతుంది.',
          en: 'Crucial: The 30-day window starts strictly from the day you receive the policy document, not the payment date.'
        }
      },
      {
        id: 'grace_period',
        title: {
          te: 'గ్రేస్ పీరియడ్ (ప్రీమియం చెల్లింపు గడువు)',
          en: 'Grace Period (Premium Due Extension)'
        },
        desc: {
          te: 'ప్రీమియం గడువు తేదీ నాటికి చెల్లించలేకపోతే, కంపెనీ కొంత అదనపు సమయాన్ని (గ్రేస్ పీరియడ్) ఇస్తుంది: నెలవారీ ప్రీమియం అయితే 15 రోజులు, త్రైమాసిక/అర్ధవార్షిక/వార్షిక ప్రీమియం అయితే 30 రోజులు. ఈ గ్రేస్ పీరియడ్‌లో బీమా రక్షణ యథావిధిగా కొనసాగుతుంది. ఈ సమయంలో దురదృష్టవశాత్తు మరణం సంభవిస్తే, పెండింగ్ ప్రీమియం మినహాయించుకుని పూర్తి క్లెయిమ్ చెల్లిస్తారు.',
          en: 'If you miss paying premium on the due date, insurers provide a grace period: 15 days for monthly mode, and 30 days for quarterly, half-yearly, or annual modes. During grace period, insurance coverage remains fully active. If death occurs during this time, claim is paid after deducting unpaid premium.'
        },
        highlight: {
          te: 'గమనిక: గ్రేస్ పీరియడ్ దాటితే పాలసీ ల్యాప్స్ అవుతుంది.',
          en: 'Note: If premium is unpaid even after grace period expires, policy lapses.'
        }
      },
      {
        id: 'policy_lapse_revival',
        title: {
          te: 'పాలసీ ల్యాప్స్ మరియు పునరుద్ధరణ (Lapse & Revival)',
          en: 'Policy Lapse & Revival'
        },
        desc: {
          te: 'గ్రేస్ పీరియడ్ ముగిసినా ప్రీమియం చెల్లించకపోతే పాలసీ ల్యాప్స్ (రద్దు) అవుతుంది. ల్యాప్స్ అయిన పాలసీలో బీమా రక్షణ నిలిచిపోతుంది. అయితే, నిర్దిష్ట కాలంలోగా బకాయి ప్రీమియంలు వడ్డీతో పాటు చెల్లించి, మంచి ఆరోగ్య ధ్రువీకరణ ఇచ్చి పాలసీని తిరిగి పునరుద్ధరించుకోవచ్చు (Revival).',
          en: 'Failure to pay premium before the grace period ends causes the policy to lapse, terminating life cover. A lapsed policy can generally be revived within the insurer specified revival window by paying accumulated unpaid premiums with interest and submitting health declarations.'
        }
      },
      {
        id: 'nominee_servicing',
        title: {
          te: 'నామినీ మరియు చిరునామా తాజాపరచడం (Servicing & Updates)',
          en: 'Nomination & Profile Servicing'
        },
        desc: {
          te: 'వివాహం జరిగినప్పుడు లేదా గతంలో ఉన్న నామినీ మరణించినప్పుడు వెంటనే కంపెనీకి దరఖాస్తు ఇచ్చి నామినీ పేరు మార్చండి. మీ మొబైల్ నంబర్ లేదా చిరునామా మారినప్పుడు కూడా కంపెనీకి తెలియజేయండి. పాలసీ బాండ్‌ను డిజిలాకర్ లేదా e-ఇన్సూరెన్స్ అకౌంట్ (eIA) లో భద్రపరుచుకుని కుటుంబ సభ్యులకు దాని గురించి చెప్పి ఉంచండి.',
          en: 'Update nominee details following major life events (marriage, demise of nominee) by submitting a change of nomination form. Promptly notify the insurer of mobile number or address changes. Store policy documents safely or link via DigiLocker / e-Insurance Account (eIA) and inform family.'
        }
      }
    ]
  },
  claimAfterDeath: {
    badge: {
      te: 'డెత్ క్లెయిమ్ విధానం',
      en: 'Death Claim Procedure'
    },
    title: {
      te: 'డెత్ క్లెయిమ్ ఎలా చేయాలి?',
      en: 'Claim After Death'
    },
    subtitle: {
      te: 'నామినీ చేయవలసిన పనులు మరియు పత్రాల జాబితా',
      en: 'Nominee claim steps, documents & timelines'
    },
    steps: [
      {
        stepNumber: '1',
        title: { te: 'బీమా కంపెనీకి తక్షణ సమాచారం ఇవ్వండి', en: 'Step 1: Inform the Insurer Promptly' },
        desc: {
          te: 'బీమా చేయబడిన వ్యక్తి మరణించిన వెంటనే నామినీ లేదా కుటుంబ సభ్యులు కంపెనీ బ్రాంచ్, టోల్ ఫ్రీ నంబర్ లేదా ఆన్‌లైన్ ద్వారా సమాచారం ఇవ్వాలి. పాలసీ నంబర్, మరణించిన తేదీ మరియు కారణం తెలియజేయండి.',
          en: 'Nominee or family must notify the insurer branch, toll-free helpline, or official portal immediately with policy number, date of death, and cause of death.'
        }
      },
      {
        stepNumber: '2',
        title: { te: 'అధికారిక క్లెయిమ్ ఫారమ్ పొందండి', en: 'Step 2: Collect & Fill Claim Form' },
        desc: {
          te: 'కంపెనీ బ్రాంచ్ లేదా వెబ్‌సైట్ నుండి డెత్ క్లెయిమ్ ఫారమ్‌ను తీసుకోండి. నామినీ వివరాలు, మరణించిన వివరాలు మరియు క్లెయిమ్ డబ్బు జమ కావాల్సిన బ్యాంక్ ఖాతా వివరాలను స్పష్టంగా నింపండి.',
          en: 'Obtain the official death claim form from the insurer branch or website. Fill deceased details and nominee bank account information accurately.'
        }
      },
      {
        stepNumber: '3',
        title: { te: 'అవసరమైన పత్రాలను సమర్పించండి', en: 'Step 3: Submit Required Documents' },
        desc: {
          te: 'మున్సిపాలిటీ లేదా పంచాయతీ జారీ చేసిన ఒరిజినల్ డెత్ సర్టిఫికెట్, పాలసీ బాండ్ పత్రం, నామినీ ఆధార్/పాన్ మరియు నామినీ బ్యాంక్ పాస్‌బుక్ లేదా రద్దయిన చెక్కును జత చేయండి.',
          en: 'Submit original Death Certificate issued by Registrar, original Policy Bond, nominee KYC documents, and nominee bank passbook/cancelled cheque for direct bank transfer.'
        }
      },
      {
        stepNumber: '4',
        title: { te: 'రసీదు మరియు ట్రాకింగ్ నంబర్ తీసుకోండి', en: 'Step 4: Obtain Written Acknowledgment' },
        desc: {
          te: 'పత్రాలు సమర్పించిన తర్వాత బ్రాంచ్ నుండి స్టాంప్ వేసిన అక్నాలెడ్జ్‌మెంట్ రసీదు లేదా ఎస్ఎంఎస్ క్లెయిమ్ రిఫరెన్స్ నంబర్‌ను తప్పనిసరిగా భద్రపరుచుకోండి.',
          en: 'Always obtain an official stamped acknowledgment receipt or SMS claim reference number to track the claim status.'
        }
      }
    ],
    documentsSection: {
      title: { te: 'సమర్పించాల్సిన ముఖ్య పత్రాలు', en: 'Core Claim Documents' },
      naturalDeath: {
        title: { te: 'సాధారణ / అనారోగ్య మరణం అయితే:', en: 'In Case of Natural / Medical Demise:' },
        docs: [
          { te: 'రిజిస్ట్రార్ జారీ చేసిన ఒరిజినల్ డెత్ సర్టిఫికెట్ (మరణ ధ్రువీకరణ పత్రం)', en: 'Original Death Certificate issued by Municipal/Panchayat Registrar' },
          { te: 'ఒరిజినల్ పాలసీ బాండ్ డాక్యుమెంట్ (లేకపోతే ఇండెమ్నిటీ బాండ్)', en: 'Original Policy Bond document' },
          { te: 'క్లెయిమెంట్ / నామినీ గుర్తింపు & చిరునామా రుజువులు (ఆధార్, పాన్)', en: 'Nominee KYC (Aadhaar, PAN card, voter card)' },
          { te: 'నామినీ బ్యాంక్ పాస్‌బుక్ కాపీ లేదా క్యాన్సిల్డ్ చెక్కు (డైరెక్ట్ NEFT క్రెడిట్ కోసం)', en: 'Nominee bank passbook copy or cancelled cheque' },
          { te: 'ఆసుపత్రిలో చికిత్స పొందితే: డిశ్చార్జ్ సమ్మరీ మరియు మెడికల్ రికార్డులు', en: 'Hospital death summary and treatment records (if hospitalized)' }
        ]
      },
      accidentalDeath: {
        title: { te: 'ప్రమాదవశాత్తు లేదా అసహజ మరణం అయితే (అదనపు పత్రాలు):', en: 'In Case of Accidental Demise (Additional Documents):' },
        docs: [
          { te: 'పోలీస్ ఎఫ్ఐఆర్ (FIR కాపీ)', en: 'Police First Information Report (FIR copy)' },
          { te: 'పోస్ట్‌మార్టం నివేదిక (Post-Mortem Report)', en: 'Post-Mortem Report' },
          { te: 'పంచనామా / విచారణ నివేదిక (Inquest / Panchnama Report)', en: 'Police Inquest / Panchnama Report' },
          { te: 'పోలీస్ ఫైనల్ ఇన్వెస్టిగేషన్ రిపోర్ట్', en: 'Final Police Investigation / Closure Report' }
        ]
      }
    },
    timelines: {
      title: { te: 'IRDAI పరిష్కార కాలపరిమితి మార్గదర్శకాలు', en: 'Regulatory Turnaround Time (TAT) Guidelines' },
      normalClaim: {
        title: { te: 'విచారణ అవసరం లేని సాధారణ క్లెయిమ్‌లు', en: 'Straightforward Claims (No Investigation)' },
        desc: {
          te: 'అన్ని అవసరమైన పత్రాలు అందిన తేదీ నుండి 15 రోజుల్లోగా బీమా కంపెనీ క్లెయిమ్‌ను పరిష్కరించి డబ్బు చెల్లించాలి.',
          en: 'Insurer must settle and pay the claim within 15 days of receiving all necessary documents.'
        }
      },
      investigationClaim: {
        title: { te: 'విచారణ అవసరమైన క్లెయిమ్‌లు (ఉదా: ప్రారంభ మరణాలు)', en: 'Claims Requiring Investigation (e.g. Early Deaths)' },
        desc: {
          te: 'పాలసీ తీసుకున్న మొదటి 3 ఏళ్లలోపు మరణం సంభవిస్తే కంపెనీ దర్యాప్తు చేయవచ్చు. ఈ దర్యాప్తును 30 రోజుల్లో పూర్తి చేసి, మొత్తం 45 రోజుల్లోగా క్లెయిమ్ నిర్ణయాన్ని తెలియజేయాలి.',
          en: 'If early death occurs (e.g. within 3 years of policy inception), investigation must be completed within 30 days, and claim settled within 45 days overall.'
        }
      },
      disclaimer: {
        te: 'గమనిక: ఈ సమయాలు మార్గదర్శకాలు మాత్రమే. అన్ని పత్రాలు పూర్తి స్థాయిలో ఉన్నప్పుడు మాత్రమే ఇది వర్తిస్తుంది.',
        en: 'Note: These turnaround timelines are regulatory standards and depend on submission of complete, valid documentation.'
      }
    }
  },
  claimProblems: {
    badge: {
      te: 'సమస్యల పరిష్కారం',
      en: 'Grievance Redressal'
    },
    title: {
      te: 'క్లెయిమ్ లేదా ఫిర్యాదు సమస్య',
      en: 'Claim / Complaint Problem'
    },
    subtitle: {
      te: 'పరిష్కారం కాలేదా? బీమా భరోసా & అంబుడ్స్‌మన్',
      en: 'Grievance escalation, Bima Bharosa & Ombudsman'
    },
    commonIssues: [
      {
        title: { te: 'క్లెయిమ్ ఆలస్యం (Unreasonable Delays)', en: 'Unreasonable Claim Delays' },
        desc: {
          te: 'అన్ని పత్రాలు సమర్పించినా నెలల తరబడి ఎటువంటి సమాధానం రాకపోవడం లేదా కంపెనీ స్పందించకపోవడం.',
          en: 'No update or prolonged silence despite submitting all required paperwork.'
        }
      },
      {
        title: { te: 'అన్యాయమైన క్లెయిమ్ తిరస్కరణ (Unfair Repudiation)', en: 'Unfair Claim Rejection' },
        desc: {
          te: 'చెల్లని లేదా సాంకేతిక కారణాలు చూపిస్తూ కంపెనీ మీ డెత్ క్లెయిమ్‌ను నిరాకరించడం.',
          en: 'Company rejecting claim on technical or disputable grounds.'
        }
      },
      {
        title: { te: 'తప్పుడు అమ్మకం (Mis-selling)', en: 'Mis-selling by Agents' },
        desc: {
          te: 'ఏజెంట్ ఒక రకం పాలసీ అని చెప్పి వేరొక పాలసీ ఇవ్వడం లేదా తప్పుడు హామీలు ఇవ్వడం.',
          en: 'Agent misrepresenting terms or promising unrealistic returns/schemes.'
        }
      }
    ],
    levels: [
      {
        level: '1',
        name: { te: 'లెవల్ 1: కంపెనీ గ్రీవెన్స్ అధికారి (Insurer GRO)', en: 'Level 1: Insurer Grievance Redressal Officer (GRO)' },
        desc: {
          te: 'మొదట మీ బీమా కంపెనీ బ్రాంచ్ మేనేజర్ లేదా గ్రీవెన్స్ ఆఫీసర్ (GRO) కు లిఖితపూర్వకంగా ఫిర్యాదు చేయండి. ఫిర్యాదు కాపీపై తేదీతో కూడిన స్టాంప్ మరియు టోకెన్ నంబర్ తీసుకోండి. కంపెనీ 14 రోజుల్లోగా సమస్యను పరిష్కరించాలి.',
          en: 'First lodge a written complaint with the insurer branch manager or Grievance Redressal Officer (GRO). Always retain a stamped copy and grievance token. Insurers must address complaints within 14 days.'
        }
      },
      {
        level: '2',
        name: { te: 'లెవల్ 2: IRDAI బీమా భరోసా పోర్టల్ (Bima Bharosa)', en: 'Level 2: IRDAI Bima Bharosa Portal' },
        desc: {
          te: 'కంపెనీ 14 రోజుల్లో పరిష్కరించకపోతే లేదా ఇచ్చిన సమాధానం అసంతృప్తిగా ఉంటే, IRDAI అధికారిక బీమా భరోసా పోర్టల్ (bima-bharosa.irdai.gov.in) లో ఆన్‌లైన్ ఫిర్యాదు నమోదు చేయండి. లేదా టోల్ ఫ్రీ హెల్ప్‌లైన్ 155255 / 1800 4254 732 కు కాల్ చేయండి.',
          en: 'If the insurer does not resolve within 14 days or rejects unsatisfactorily, register the complaint on IRDAI Bima Bharosa portal (bima-bharosa.irdai.gov.in) or call toll-free 155255 / 1800 4254 732.'
        }
      },
      {
        level: '3',
        name: { te: 'లెవల్ 3: ఇన్సూరెన్స్ అంబుడ్స్‌మన్ (Insurance Ombudsman)', en: 'Level 3: Insurance Ombudsman' },
        desc: {
          te: 'కంపెనీ క్లెయిమ్ తిరస్కరించినా, లేదా 30 రోజులు గడిచినా స్పందించకపోతే, మీరు స్వతంత్ర ఇన్సూరెన్స్ అంబుడ్స్‌మన్‌ను ఆశ్రయించవచ్చు.',
          en: 'If the insurer rejects your claim or fails to reply within 30 days, you can approach the independent Insurance Ombudsman.'
        },
        rules: [
          { te: 'పరిహార పరిమితి: అంబుడ్స్‌మన్ ₹50 లక్షల వరకు వివాదాలపై తీర్పు ఇవ్వగలరు.', en: 'Compensation Limit: Can award settlements up to ₹50 Lakhs.' },
          { te: 'సమయ పరిమితి: కంపెనీ తిరస్కరణ పత్రం అందిన తేదీ నుండి 1 సంవత్సరంలోపు ఫిర్యాదు చేయాలి.', en: 'Time Limit: Complaint must be filed within 1 year of insurer final rejection.' },
          { te: 'పూర్తిగా ఉచితం: ఎటువంటి ఫీజు చెల్లించనక్కర్లేదు, లాయర్ అవసరం లేదు.', en: 'Completely Free: No court fees and no lawyers required.' },
          { te: 'ముఖ్య షరతు: కేసు ఏ కోర్టులో లేదా వినియోగదారుల ఫోరంలో పెండింగ్‌లో ఉండకూడదు.', en: 'Condition: Case must not be pending before any civil court or consumer forum.' }
        ]
      }
    ]
  },
  insuranceFraudSafety: {
    badge: {
      te: 'భద్రతా హెచ్చరికలు',
      en: 'Safety Warnings'
    },
    title: {
      te: 'ఇన్సూరెన్స్ మోసం నుండి జాగ్రత్త',
      en: 'Insurance Fraud Safety'
    },
    subtitle: {
      te: 'నకిలీ కాల్స్, తప్పుడు బోనస్ ఆఫర్లు & సైబర్ భద్రత',
      en: 'Fake bonus scams, impersonation & safety'
    },
    scams: [
      {
        title: { te: 'IRDAI లేదా RBI పేరుతో వచ్చే నకిలీ కాల్స్', en: 'Fake Calls Impersonating IRDAI / RBI' },
        warning: {
          te: 'తాము IRDAI లేదా రిజర్వ్ బ్యాంక్ అధికారులమని, మీ పాత పాలసీపై బోనస్ లేదా లాభాల వాటా వచ్చిందని చెప్పే మోసగాళ్ల మాటలు నమ్మకండి. IRDAI మరియు RBI ఎవరికీ వ్యక్తిగతంగా ఫోన్లు చేసి పాలసీలు అమ్మవు లేదా బోనస్‌లు పంచవు.',
          en: 'Scammers call claiming to be officers from IRDAI, RBI, or Ministry of Finance offering unclaimed bonus or policy settlements. Fact: IRDAI and RBI never call citizens to disburse funds or sell insurance.'
        }
      },
      {
        title: { te: 'బోనస్ కోసం ముందుగా డబ్బు అడిగే మోసాలు', en: 'Advance-Fee Bogus Bonus Scams' },
        warning: {
          te: '"మీకు ₹2 లక్షల బోనస్ రావాలంటే ప్రాసెసింగ్ ఫీజు లేదా జీఎస్టీ కింద ₹25,000 కట్టండి" అని అడిగితే అది 100% మోసం. నిజమైన ఇన్సూరెన్స్ బోనస్‌ల కోసం ఎవరూ ముందుగా ఫీజులు అడగరు.',
          en: 'Callers claiming: "Pay ₹25,000 processing fee/GST to release ₹2,00,000 bonus on your lapsed policy". Genuine insurers never demand upfront advance fees into personal bank accounts.'
        }
      },
      {
        title: { te: 'నకిలీ ఏజెంట్లు మరియు వెబ్‌సైట్లు', en: 'Fake Agents & Phishing Portals' },
        warning: {
          te: 'గుర్తింపు లేని వ్యక్తులకు నగదు ఇవ్వవద్దు. కంపెనీ అధికారిక రసీదు లేకుండా ఎవరికీ డబ్బులు చెల్లించవద్దు. ప్రముఖ కంపెనీల పేర్లతో ఉండే నకిలీ వెబ్‌సైట్ల లింక్‌లపై క్లిక్ చేయవద్దు.',
          en: 'Never hand cash to unverified agents without an instant official printed/digital insurer receipt. Do not click on unverified SMS links pretending to be insurers.'
        }
      }
    ],
    goldenRules: [
      {
        rule: { te: 'OTP, UPI పిన్ లేదా పాస్‌వర్డ్ ఎవరికీ చెప్పవద్దు', en: 'Never Share OTP, UPI PIN, or Passwords' },
        desc: {
          te: 'ఏ బీమా కంపెనీ కూడా మీ బ్యాంక్ పాస్‌వర్డ్, యూపీఐ పిన్ లేదా ఓటీపీని ఫోన్ ద్వారా అడగదు.',
          en: 'No genuine insurer or government agency will ever ask for your banking passwords, UPI PINs, or OTPs.'
        }
      },
      {
        rule: { te: 'సంతకం చేసిన ఖాళీ చెక్కులు లేదా ఫారమ్‌లు ఇవ్వకండి', en: 'Never Hand Over Signed Blank Cheques or Forms' },
        desc: {
          te: 'ఏజెంట్ అడిగినా ఖాళీ కాగితాలు, ఖాళీ చెక్కులపై సంతకం చేయవద్దు.',
          en: 'Never sign blank proposal forms or hand signed blank cheques to any agent.'
        }
      },
      {
        rule: { te: 'అధికారిక రసీదు తప్పనిసరిగా తీసుకోండి', en: 'Always Insist on Official Insurer Receipt' },
        desc: {
          te: 'ప్రీమియం చెల్లించిన వెంటనే కంపెనీ జారీ చేసిన అసలు రసీదు మాత్రమే తీసుకోండి.',
          en: 'Always obtain the official insurer-generated receipt immediately upon premium payment.'
        }
      }
    ],
    emergencyContacts: {
      title: { te: 'మోసం జరిగితే వెంటనే చేయవలసిన పనులు', en: 'In Case Fraud Occurred — Immediate Actions' },
      actions: [
        {
          target: { te: 'నేషనల్ సైబర్ క్రైమ్ హెల్ప్‌లైన్', en: 'National Cyber Crime Helpline' },
          contact: '1930',
          desc: { te: 'ఆర్థిక మోసం జరిగిన వెంటనే 1930 నంబర్‌కు కాల్ చేయండి లేదా cybercrime.gov.in లో ఫిర్యాదు చేయండి.', en: 'Call 1930 immediately or lodge report on cybercrime.gov.in.' }
        },
        {
          target: { te: 'మీ బ్యాంక్ హెల్ప్‌లైన్', en: 'Your Bank Helpline' },
          contact: { te: 'బ్యాంక్ బ్రాంచ్ / కస్టమర్ కేర్', en: 'Bank Branch / Customer Care' },
          desc: { te: 'బ్యాంక్ వివరాలు లీక్ అయితే తక్షణమే ఖాతా మరియు కార్డులను బ్లాక్ చేయించండి.', en: 'Block cards and freeze bank account immediately if credentials were compromised.' }
        },
        {
          target: { te: 'సంచార్ సాథి / చక్షు పోర్టల్', en: 'Sanchar Saathi / Chakshu Facility' },
          contact: 'sancharsaathi.gov.in',
          desc: { te: 'మోసపూరిత కాల్స్, నకిలీ ఎస్ఎంఎస్‌లను టెలికాం శాఖ చక్షు పోర్టల్‌లో రిపోర్ట్ చేయండి.', en: 'Report suspicious spam calls, scam numbers, and phishing SMS to DoT Chakshu portal.' }
        }
      ]
    }
  }
};

export const HEALTH_INSURANCE_DATA = {
  id: 'health_insurance',
  navTitle: {
    te: 'ఆరోగ్య బీమా',
    en: 'Health Insurance'
  },
  heroVoiceSupporting: {
    te: 'ఆరోగ్య బీమా గురించి మీకు ఏ సందేహం ఉన్నా ఇక్కడ తెలుసుకోండి',
    en: 'Find answers and guidance regarding health insurance here'
  },
  headingQuestion: {
    te: 'మీకు ఏ మార్గదర్శకత్వం కావాలి?',
    en: 'What guidance do you need?'
  },
  backToAllTopics: {
    te: 'అన్ని అంశాలు',
    en: 'All Topics'
  },
  options: [
    {
      id: 'basics',
      title: {
        te: 'ఆరోగ్య బీమా అంటే ఏమిటి?',
        en: 'Health Insurance Basics'
      },
      subtitle: {
        te: 'ప్రాథమిక నియమాలు, ముఖ్యమైన పదాలు మరియు రకాలు',
        en: 'Core concepts, key terms and coverage types'
      },
      icon: 'HeartPulse'
    },
    {
      id: 'govt_schemes',
      title: {
        te: 'ప్రభుత్వ ఆరోగ్య పథకాలు',
        en: 'Government Health Schemes'
      },
      subtitle: {
        te: 'PM-JAY, వయ వందన (70+) మరియు డా. ఎన్టీఆర్ వైద్య సేవ',
        en: 'PM-JAY, Vay Vandana (70+) & Dr. NTR Vaidya Seva'
      },
      icon: 'Landmark'
    },
    {
      id: 'before_buying',
      title: {
        te: 'బీమా తీసుకునే ముందు',
        en: 'Before Buying Insurance'
      },
      subtitle: {
        te: 'పాలసీ ఎంపిక, షరతులు మరియు తనిఖీ చేయాల్సిన విషయాలు',
        en: 'Policy checks, conditions and buyer diligence'
      },
      icon: 'Search'
    },
    {
      id: 'cashless_reimbursement',
      title: {
        te: 'క్యాష్లెస్ / ఖర్చు తిరిగి పొందడం',
        en: 'Cashless & Reimbursement'
      },
      subtitle: {
        te: 'ఆసుపత్రిలో నేరుగా చెల్లింపు లేదా బిల్లులు సమర్పించి పొందడం',
        en: 'Cashless hospital claims and reimbursement process'
      },
      icon: 'CreditCard'
    },
    {
      id: 'claim_hospital_problems',
      title: {
        te: 'క్లెయిమ్ / ఆసుపత్రి సమస్య',
        en: 'Claim / Hospital Problem'
      },
      subtitle: {
        te: 'జాప్యం, తిరస్కరణ మరియు ఫిర్యాదుల పరిష్కార క్రమం',
        en: 'Delays, denials and grievance escalation'
      },
      icon: 'AlertTriangle'
    },
    {
      id: 'fraud_safety',
      title: {
        te: 'మోసం / భద్రత',
        en: 'Fraud & Safety'
      },
      subtitle: {
        te: 'నకిలీ కాల్స్, తప్పుడు క్లెయిమ్ మెసేజ్‌లు మరియు సైబర్ భద్రత',
        en: 'Fake calls, bogus claims and fraud warnings'
      },
      icon: 'ShieldAlert'
    }
  ],
  basics: {
    badge: {
      te: 'ప్రాథమిక పరిజ్ఞానం',
      en: 'Foundational Knowledge'
    },
    title: {
      te: 'ఆరోగ్య బీమా అంటే ఏమిటి?',
      en: 'Health Insurance Basics'
    },
    subtitle: {
      te: 'ఆసుపత్రి ఖర్చుల భారం నుండి కుటుంబానికి రక్షణ కల్పించే ఒప్పందం',
      en: 'Financial protection against hospitalization expenses'
    },
    whatIsIt: {
      title: {
        te: 'ఆరోగ్య బీమా అంటే ఏమిటి?',
        en: 'What is Health Insurance?'
      },
      desc: {
        te: 'ఆరోగ్య బీమా (Health Insurance) అనేది ఆసుపత్రిలో చేరినప్పుడు అయ్యే వైద్య ఖర్చులను భరించే ఆర్థిక రక్షణ ఒప్పందం. పాలసీ నిబంధనల ప్రకారం, ఆసుపత్రి బిల్లులను బీమా సంస్థ నేరుగా ఆసుపత్రికి చెల్లిస్తుంది (క్యాష్‌లెస్‌గా) లేదా మీరు ముందుగా చెల్లించిన బిల్లులను పరిశీలించి మీ ఖాతాకు జమ చేస్తుంది (రీయింబర్స్‌మెంట్ ద్వారా).',
        en: 'Health insurance is a financial agreement that covers medical expenses incurred during hospitalization. Based on policy terms, the insurer either pays the hospital directly (cashless) or reimburses eligible expenses paid upfront by the policyholder.'
      }
    },
    terms: [
      {
        term: { te: 'ప్రీమియం (Premium)', en: 'Premium' },
        desc: {
          te: 'ఆరోగ్య బీమా రక్షణ అమల్లో ఉండేందుకు క్రమం తప్పకుండా (వార్షికంగా లేదా నెలవారీగా) బీమా కంపెనీకి చెల్లించే రుసుము.',
          en: 'The periodic fee paid to the insurance company to keep health coverage active.'
        }
      },
      {
        term: { te: 'హామీ మొత్తం / సమ్ ఇన్సూర్డ్ (Sum Insured)', en: 'Sum Insured' },
        desc: {
          te: 'ఒక పాలసీ సంవత్సరంలో ఆసుపత్రి వైద్య ఖర్చుల కోసం బీమా కంపెనీ చెల్లించగల గరిష్ట పరిమితి మొత్తం.',
          en: 'The maximum limit of medical expenses the insurance company will pay in a policy year.'
        }
      },
      {
        term: { te: 'వ్యక్తిగత ఆరోగ్య బీమా (Individual Health Insurance)', en: 'Individual Health Insurance' },
        desc: {
          te: 'ఒక్క వ్యక్తి ప్రాణారోగ్యానికి మాత్రమే వర్తించే బీమా. హామీ మొత్తం ఆ ఒక్క వ్యక్తికే ప్రత్యేకంగా కేటాయించబడుతుంది.',
          en: 'Covers a single individual with a dedicated sum insured exclusively for that person.'
        }
      },
      {
        term: { te: 'ఫ్యామిలీ ఫ్లోటర్ (Family Floater)', en: 'Family Floater Policy' },
        desc: {
          te: 'ఒకే పాలసీ కింద కుటుంబ సభ్యులందరికీ (భార్య, భర్త, పిల్లలు) రక్షణ లభిస్తుంది. మొత్తం కుటుంబం ఒకే హామీ మొత్తాన్ని ఉమ్మడిగా వాడుకోవచ్చు.',
          en: 'Covers the entire family under a single policy, sharing one common sum insured pool.'
        }
      },
      {
        term: { te: 'నెట్‌వర్క్ ఆసుపత్రి (Network Hospital)', en: 'Network Hospital' },
        desc: {
          te: 'బీమా కంపెనీ లేదా TPA తో ఒప్పందం కుదుర్చుకుని, రోగులకు క్యాష్‌లెస్ సేవలు అందించే ఆసుపత్రి.',
          en: 'A hospital partnered with the insurer/TPA to provide direct cashless hospitalization.'
        }
      },
      {
        term: { te: 'క్యాష్‌లెస్‌ చికిత్స (Cashless Treatment)', en: 'Cashless Treatment' },
        desc: {
          te: 'నెట్‌వర్క్ ఆసుపత్రిలో చేరినప్పుడు అర్హత కలిగిన బిల్లులను బీమా కంపెనీ నేరుగా ఆసుపత్రికే చెల్లించే పద్ధతి.',
          en: 'The insurer settles approved medical bills directly with the empanelled hospital.'
        }
      },
      {
        term: { te: 'రీయింబర్స్‌మెంట్ (Reimbursement)', en: 'Reimbursement' },
        desc: {
          te: 'ఆసుపత్రి బిల్లులను రోగి స్వయంగా చెల్లించి, డిశ్చార్జి అయ్యాక అసలు బిల్లులను కంపెనీకి సమర్పించి డబ్బు తిరిగి పొందే విధానం.',
          en: 'Paying hospital bills upfront and subsequently claiming repayment from the insurer.'
        }
      }
    ],
    note: {
      te: 'ముఖ్య గమనిక: ఆరోగ్య బీమా అనేది ఆసుపత్రిలో చేరినప్పుడు అయ్యే భారీ వైద్య ఖర్చుల భారం నుండి రక్షణ ఇచ్చే ఆర్థిక కవచం మాత్రమే.',
      en: 'Important: Health insurance provides financial protection against sudden hospitalization expenses.'
    }
  },
  govtSchemes: {
    badge: {
      te: 'ప్రభుత్వ పథకాలు',
      en: 'Government Schemes'
    },
    title: {
      te: 'ప్రభుత్వ ఆరోగ్య పథకాలు',
      en: 'Government Health Schemes'
    },
    subtitle: {
      te: 'PM-JAY, వయ వందన (70+) మరియు డా. ఎన్టీఆర్ వైద్య సేవ వివరాలు',
      en: 'PM-JAY, Vay Vandana (70+) and Dr. NTR Vaidya Seva'
    },
    schemesList: [
      {
        id: 'pmjay',
        name: { te: 'ఆయుష్మాన్ భారత్ (PM-JAY)', en: 'Ayushman Bharat (PM-JAY)' },
        authority: { te: 'కేంద్ర ప్రభుత్వ ఆరోగ్య పథకం', en: 'Government of India Health Scheme' },
        whatItIs: {
          te: 'దేశంలోని అర్హులైన అల్పాదాయ మరియు నిరుపేద కుటుంబాలకు కేంద్ర ప్రభుత్వం అందిస్తున్న ఆరోగ్య రక్షణ పథకం.',
          en: 'A flagship national health protection scheme provided by the Government of India for eligible beneficiaries.'
        },
        coverDetails: {
          te: 'అర్హులైన కుటుంబానికి సంవత్సరానికి ₹5,00,000 (₹5 లక్షల) వరకు సెకండరీ మరియు టెర్షియరీ ఆసుపత్రి చికిత్సలకు నగదు రహిత బీమా రక్షణ (ప్రస్తుత నిబంధనల ప్రకారం).',
          en: 'Provides health cover of up to ₹5,00,000 (₹5 Lakhs) per eligible family per year for secondary and tertiary hospitalization (as per current scheme rules).'
        },
        whereApplicable: {
          te: 'దేశవ్యాప్తంగా ఎంప్యానెల్ చేయబడిన ప్రభుత్వ మరియు ప్రైవేట్ నెట్‌వర్క్ ఆసుపత్రులన్నింటిలో క్యాష్‌లెస్‌గా చికిత్స పొందవచ్చు.',
          en: 'Cashless treatment available at applicable empanelled public and private network hospitals across India.'
        },
        verificationNotice: {
          te: 'అర్హత నిర్ధారణ: ఈ పథకానికి మీ కుటుంబానికి అర్హత ఉందో లేదో అధికారిక NHA / PM-JAY పోర్టల్ లేదా నెట్‌వర్క్ ఆసుపత్రిలోని ఆయుష్మాన్ మిత్ర డెస్క్ ద్వారా మాత్రమే పరిశీలించుకోవాలి. గ్రామ్‌అసిస్ట్ అర్హతను నిర్ణయించదు.',
          en: 'Eligibility Notice: Eligibility must be checked through the official PM-JAY / NHA system or hospital Ayushman Mitra helpdesk. GramAssist does NOT determine eligibility.'
        }
      },
      {
        id: 'vay_vandana',
        name: { te: 'ఆయుష్మాన్ వయ వందన (70 ఏళ్లు పైబడిన సీనియర్ సిటిజన్లు)', en: 'Ayushman Vay Vandana (70+ Senior Citizens)' },
        authority: { te: 'PM-JAY సీనియర్ సిటిజన్ విస్తరణ', en: 'PM-JAY Senior Citizen Expansion' },
        whatItIs: {
          te: '70 సంవత్సరాలు మరియు అంతకంటే ఎక్కువ వయస్సు ఉన్న సీనియర్ సిటిజన్ల కోసం కేంద్ర ప్రభుత్వం ప్రారంభించిన ప్రత్యేక విస్తరణ రక్షణ.',
          en: 'A dedicated expansion under PM-JAY for senior citizens aged 70 years and above.'
        },
        coverDetails: {
          te: 'ఈ 70+ నిబంధన కింద అర్హత పొందేందుకు కుటుంబ ఆదాయ పరిమితులతో సంబంధం ఉండదు. అర్హులైన 70 ఏళ్లు పైబడిన వృద్ధులకు ప్రత్యేక ఆయుష్మాన్ కార్డు లభిస్తుంది.',
          en: 'Eligibility is not dependent on household income under this 70+ provision. Eligible senior citizens may receive coverage through a distinct Ayushman card.'
        },
        whereApplicable: {
          te: 'దేశవ్యాప్తంగా PM-JAY నెట్‌వర్క్ ఆసుపత్రులలో నగదు రహిత చికిత్స అందుబాటులో ఉంటుంది.',
          en: 'Provides cashless treatment across empanelled PM-JAY network hospitals nationwide.'
        },
        verificationNotice: {
          te: 'అర్హత నిర్ధారణ: 70 ఏళ్లు పైబడిన వారు ప్రస్తుత నిబంధనల ప్రకారం అర్హత పొందవచ్చు. అర్హత మరియు నమోదును అధికారిక పోర్టల్ ద్వారా మాత్రమే తనిఖీ చేయాలి (గ్రామ్‌అసిస్ట్ అర్హతను ఖరారు చేయదు).',
          en: 'Eligibility Notice: Citizens aged 70+ may be eligible under current expansion rules. Verification must be performed through the official portal. GramAssist does NOT verify eligibility.'
        }
      },
      {
        id: 'ntr_vaidya_seva',
        name: { te: 'డా. ఎన్టీఆర్ వైద్య సేవ (ఆంధ్రప్రదేశ్)', en: 'Dr. NTR Vaidya Seva (Andhra Pradesh)' },
        authority: { te: 'ఆంధ్రప్రదేశ్ రాష్ట్ర ప్రభుత్వ పథకం', en: 'Government of Andhra Pradesh Scheme' },
        whatItIs: {
          te: 'ఆంధ్రప్రదేశ్ రాష్ట్రంలోని అర్హులైన కుటుంబాలకు రాష్ట్ర ప్రభుత్వం అందిస్తున్న ముఖ్యమైన ఆరోగ్య సంరక్షణ పథకం.',
          en: 'Flagship healthcare welfare scheme implemented by the Government of Andhra Pradesh for eligible state residents.'
        },
        coverDetails: {
          te: 'రాష్ట్ర ప్రభుత్వం నిర్దేశించిన నిబంధనలు మరియు ఆమోదిత ప్యాకేజీల ప్రకారం ఎంప్యానెల్డ్ ఆసుపత్రులలో ఉచిత మరియు నగదు రహిత (క్యాష్‌లెస్) చికిత్స లభిస్తుంది.',
          en: 'Eligible Andhra Pradesh beneficiaries can receive cashless treatment through empanelled hospitals according to current government rules and notified packages.'
        },
        whereApplicable: {
          te: 'ఆంధ్రప్రదేశ్‌లోని నెట్‌వర్క్ ఆసుపత్రులతో పాటు హైదరాబాద్, బెంగళూరు, చెన్నైలలోని గుర్తించిన నెట్‌వర్క్ ఆసుపత్రులలో సేవలు అందుబాటులో ఉంటాయి. ఆసుపత్రి రిసెప్షన్ వద్ద ఆరోగ్యమిత్ర సహాయ డెస్క్ ఉంటుంది.',
          en: 'Available at empanelled network hospitals in Andhra Pradesh as well as select network hospitals in Hyderabad, Bengaluru, and Chennai via the hospital Aarogyamithra desk.'
        },
        verificationNotice: {
          te: 'నిబంధనల పరిశీలన: ప్రస్తుత ప్రభుత్వం నోటిఫై చేసిన నిబంధనలు, చికిత్స ప్యాకేజీలు మరియు అర్హత వివరాలను అధికారిక ట్రస్ట్ పోర్టల్ లేదా ఆసుపత్రిలోని ఆరోగ్యమిత్ర వద్ద మాత్రమే నిర్ధారించుకోండి.',
          en: 'Rule Verification: Verify current scheme guidelines, packages, and eligibility requirements strictly through the official Dr. NTR Vaidya Seva Trust channel or hospital Aarogyamithra.'
        }
      }
    ],
    abhaNotice: {
      badge: {
        te: 'ముఖ్య హెచ్చరిక',
        en: 'Important Warning'
      },
      title: {
        te: 'ABHA అనేది ఇన్సూరెన్స్ కాదు! (ABHA is NOT Health Insurance)',
        en: 'ABHA is a Digital Health Account — NOT Health Insurance'
      },
      desc: {
        te: 'ABHA (ఆయుష్మాన్ భారత్ హెల్త్ అకౌంట్) అనేది భారతదేశ డిజిటల్ హెల్త్ ఎకోసిస్టమ్‌లో మీ ఆరోగ్య వివరాలను, టెస్ట్ రిపోర్టులను లింక్ చేయడానికి ఇచ్చే 14 అంకెల ప్రత్యేక గుర్తింపు ఖాతా మాత్రమే. ABHA కార్డు ఉండటం వల్ల ఎలాంటి ఉచిత బీమా లేదా ₹5 లక్షల నగదు రక్షణ లభించదు. ఇది కేవలం డిజిటల్ ఖాతా మాత్రమేనని గమనించండి.',
        en: 'ABHA (Ayushman Bharat Health Account) is a 14-digit digital health ID used within India’s digital health ecosystem to manage and link health records. ABHA is NOT health insurance and does NOT provide ₹5 Lakh cover or free treatment. Do NOT mistake an ABHA account for an insurance policy.'
      }
    }
  },
  beforeBuying: {
    badge: {
      te: 'కొనేముందు జాగ్రత్తలు',
      en: 'Buyer Diligence'
    },
    title: {
      te: 'బీమా తీసుకునే ముందు',
      en: 'Before Buying Insurance'
    },
    subtitle: {
      te: 'పాలసీ ఎంపిక, నిబంధనలు మరియు తనిఖీ చేయాల్సిన 9 ముఖ్య విషయాలు',
      en: 'Essential checks, policy conditions and buyer checklist'
    },
    checksList: [
      {
        num: '1',
        title: { te: 'ప్రీమియం (Premium)', en: 'Premium Cost' },
        desc: {
          te: 'వార్షిక ప్రీమియం ఎంత? వయస్సు పెరిగే కొద్దీ ప్రీమియం ఎంతవరకు పెరుగుతుంది? మీ బడ్జెట్‌కు అనుకూలమేనా అనేది సరిచూసుకోండి.',
          en: 'Check the annual premium amount, renewability terms, and how premiums adjust with age brackets.'
        }
      },
      {
        num: '2',
        title: { te: 'హామీ మొత్తం / కవరేజ్ (Sum Insured)', en: 'Sum Insured / Coverage' },
        desc: {
          te: 'ఆసుపత్రి ఖర్చుల కోసం ఇచ్చే గరిష్ట హామీ మొత్తం మీ కుటుంబ అవసరాలకు సరిపోతుందా లేదా అనేది పరిశీలించండి.',
          en: 'Evaluate whether the chosen sum insured provides adequate financial protection for medical costs.'
        }
      },
      {
        num: '3',
        title: { te: 'నెట్‌వర్క్ ఆసుపత్రులు (Network Hospitals)', en: 'Network Hospital List' },
        desc: {
          te: 'మీ నివాస ప్రాంతంలో మరియు సమీప పట్టణాల్లోని ప్రముఖ ఆసుపత్రులు సదరు బీమా కంపెనీ నెట్‌వర్క్ జాబితాలో ఉన్నాయో లేదో చూసుకోండి.',
          en: 'Verify whether accessible local and nearby multi-speciality hospitals are empanelled on the insurer network.'
        }
      },
      {
        num: '4',
        title: { te: 'వెయిటింగ్ పీరియడ్లు (Waiting Periods)', en: 'Waiting Periods' },
        desc: {
          te: 'పాలసీ తీసుకున్న వెంటనే అన్ని వ్యాధులకు రక్షణ రాదు. సాధారణంగా ప్రారంభ 30 రోజుల గడువు, కొన్ని నిర్దిష్ట వ్యాధులకు 1-2 ఏళ్లు, మరియు గత వ్యాధులకు ప్రస్తుత నిబంధనల ప్రకారం వెయిటింగ్ పీరియడ్ ఉంటుంది.',
          en: 'Coverage for illnesses involves waiting periods: typically an initial 30 days (accidents covered immediately), 1-2 years for specific conditions, and regulatory terms for pre-existing illnesses.'
        }
      },
      {
        num: '5',
        title: { te: 'గత అనారోగ్య వివరాలు నిజాయితీగా చెప్పడం (Pre-existing Disease Disclosure)', en: 'Pre-Existing Disease Disclosure' },
        desc: {
          te: 'బీపీ, షుగర్, గుండె జబ్బులు లేదా గతంలో జరిగిన ఆపరేషన్ల వివరాలను దరఖాస్తులో దాచవద్దు. నిజాయితీగా వివరాలు ఇవ్వకపోతే భవిష్యత్తులో క్లెయిమ్ తిరస్కరించబడుతుంది.',
          en: 'Disclose all existing conditions, surgeries, medications, and habits truthfully. Non-disclosure can lead to claim rejection.'
        }
      },
      {
        num: '6',
        title: { te: 'మినహాయింపులు (Exclusions)', en: 'Policy Exclusions' },
        desc: {
          te: 'పాలసీలో ఏ చికిత్సలకు డబ్బు చెల్లించరో (ఉదాహరణకు: కాస్మెటిక్ సర్జరీలు, అనుమతి లేని ప్రయోగాత్మక చికిత్సలు) క్షుణ్ణంగా చదవండి.',
          en: 'Carefully review exclusions — procedures or expenses that the policy does not cover under any circumstances.'
        }
      },
      {
        num: '7',
        title: { te: 'కో-పేమెంట్ మరియు డిడక్టబుల్ (Co-payment / Deductible)', en: 'Co-payment / Deductible' },
        desc: {
          te: 'ఆసుపత్రి బిల్లులో కొంత శాతం (ఉదాహరణకు 10% లేదా 20%) రోగి స్వయంగా భరించాలనే నిబంధన ఉందేమో తనిఖీ చేయండి (ముఖ్యంగా సీనియర్ సిటిజన్ పాలసీలలో).',
          en: 'Check if you must pay a mandatory percentage of each approved hospital bill out-of-pocket (co-pay).'
        }
      },
      {
        num: '8',
        title: { te: 'రూమ్ రెంట్ పరిమితులు (Room-Rent Sub-limits)', en: 'Room-Rent Sub-Limits' },
        desc: {
          te: 'ఆసుపత్రి గది అద్దెపై రోజువారీ పరిమితి (ఉదా: హామీ మొత్తంలో 1%) ఉంటే, ఆ పరిమితి దాటినప్పుడు మొత్తం బిల్లుపై దామాషా కోత పడే అవకాశం ఉంటుంది.',
          en: 'Verify daily room-rent or ICU capping. Opting for rooms above the sub-limit may trigger proportionate deductions on total bills.'
        }
      },
      {
        num: '9',
        title: { te: 'కస్టమర్ ఇన్ఫర్మేషన్ షీట్ - CIS (Customer Information Sheet)', en: 'Customer Information Sheet (CIS)' },
        desc: {
          te: 'IRDAI నిబంధనల ప్రకారం, పాలసీ తీసుకునే ముందు కంపెనీ సరళమైన భాషలో ఇచ్చే CIS పత్రాన్ని పరిశీలించండి. ఇందులో పాలసీ నిబంధనల సారాంశం స్పష్టంగా ఉంటుంది.',
          en: 'Under regulations, insurers must provide a simplified CIS summarizing coverage, exclusions, waiting periods, and claim limits before purchase.'
        }
      }
    ],
    advisoryNote: {
      te: 'సలహా: గ్రామ్‌అసిస్ట్ ఏ నిర్దిష్ట కంపెనీని లేదా పాలసీని సిఫార్సు చేయదు. అన్ని పాలసీల నిబంధనలు ఒకేలా ఉండవు. పాలసీ తీసుకునే ముందు అధికారిక పాలసీ పత్రాలు మరియు నిబంధనలను స్వయంగా పరిశీలించండి.',
      en: 'Advice: GramAssist does NOT recommend or rank any specific insurer or policy. Terms differ across policies. Always read official policy terms carefully before buying.'
    }
  },
  cashlessReimbursement: {
    badge: {
      te: 'క్లెయిమ్ విధానాలు',
      en: 'Claim Procedures'
    },
    title: {
      te: 'క్యాష్లెస్ / ఖర్చు తిరిగి పొందడం',
      en: 'Cashless & Reimbursement'
    },
    subtitle: {
      te: 'ఆసుపత్రిలో నేరుగా చెల్లింపు లేదా బిల్లులు సమర్పించి డబ్బు పొందడం',
      en: 'Cashless hospital settlement and reimbursement procedures'
    },
    cashlessSection: {
      title: { te: 'క్యాష్‌లెస్ క్లెయిమ్ విధానం (Cashless Hospitalization)', en: 'Cashless Hospitalization Flow' },
      steps: [
        {
          num: '1',
          title: { te: 'నెట్‌వర్క్ ఆసుపత్రికి వెళ్లండి', en: 'Visit a Network Hospital' },
          desc: { te: 'మీ బీమా కంపెనీ లేదా పథకం జాబితాలో ఉన్న ఎంప్యానెల్డ్ ఆసుపత్రికి వెళ్లండి.', en: 'Go to a network hospital partnered with your insurer or applicable scheme.' }
        },
        {
          num: '2',
          title: { te: 'హెల్త్ కార్డు మరియు గుర్తింపు పత్రాలు ఇవ్వండి', en: 'Show Health Card & ID' },
          desc: { te: 'ఆసుపత్రిలోని TPA / ఇన్సూరెన్స్ డెస్క్ వద్ద మీ పాలసీ నంబర్, హెల్త్ కార్డు మరియు గుర్తింపు పత్రాలు సమర్పించండి.', en: 'Provide your policy document/health card and patient ID at the hospital insurance/TPA desk.' }
        },
        {
          num: '3',
          title: { te: 'ప్రీ-ఆథరైజేషన్ దరఖాస్తు', en: 'Pre-Authorization Request' },
          desc: { te: 'డాక్టర్ సూచించిన చికిత్స వివరాలతో ఆసుపత్రి యాజమాన్యం బీమా కంపెనీ / TPA కి అనుమతి కోరుతూ దరఖాస్తు పంపుతుంది.', en: 'The hospital sends the pre-authorization request form to the insurer/TPA for approval.' }
        },
        {
          num: '4',
          title: { te: 'బీమా సంస్థ పరిశీలన & ఆమోదం', en: 'Insurer / TPA Review' },
          desc: { te: 'బీమా సంస్థ లేదా TPA వైద్య నివేదికలను మరియు పాలసీ నిబంధనలను పరిశీలించి ఆమోదం తెలియజేస్తుంది.', en: 'The insurer/TPA reviews medical records against policy terms and issues cashless authorization.' }
        },
        {
          num: '5',
          title: { te: 'అర్హత కలిగిన బిల్లుల చెల్లింపు', en: 'Direct Bill Settlement' },
          desc: { te: 'ఆమోదం పొందిన ఆసుపత్రి ఖర్చులను బీమా కంపెనీ నేరుగా ఆసుపత్రికే చెల్లిస్తుంది.', en: 'Approved eligible expenses are settled directly between the insurer and the hospital.' }
        },
        {
          num: '6',
          title: { te: 'డిశ్చార్జి ప్రక్రియ పూర్తి చేయడం', en: 'Discharge Formalities' },
          desc: { te: 'పాలసీలో కవర్ కాని ఖర్చులను రోగి చెల్లించి డిశ్చార్జి పత్రాలు తీసుకోవాలి.', en: 'Patient settles non-covered items and completes final discharge paperwork.' }
        }
      ],
      warningBox: {
        title: { te: 'ముఖ్య హెచ్చరిక: క్యాష్‌లెస్ అంటే ప్రతీదీ ఉచితం అని కాదు!', en: 'Important: Cashless Does NOT Mean Everything is Free!' },
        desc: { te: 'క్యాష్‌లెస్ సౌకర్యం ఉన్నప్పటికీ పాలసీలో కవర్ కాని ఖర్చులు (నాన్-మెడికల్ వస్తువులు, రిజిస్ట్రేషన్ ఫీజు, ఆహారం, కో-పేమెంట్ లేదా రూమ్ రెంట్ తేడాలు) రోగి స్వయంగా చెల్లించాల్సి ఉంటుంది. క్లెయిమ్ ఆమోదం అనేది పాలసీ నిబంధనలపై ఆధారపడి ఉంటుంది.', en: 'Cashless does NOT mean every hospital expense is automatically free. Non-covered consumables, deductibles, co-pays, and sub-limit excess must still be paid out-of-pocket by the patient. Claim approval is subject to policy terms.' }
      }
    },
    reimbursementSection: {
      title: { te: 'రీయింబర్స్‌మెంట్ విధానం (Reimbursement Claim)', en: 'Reimbursement Claim Flow' },
      intro: {
        te: 'నెట్‌వర్క్ లేని ఆసుపత్రిలో చికిత్స పొందినప్పుడు లేదా అత్యవసర పరిస్థితుల్లో క్యాష్‌లెస్ అనుమతి లభించనప్పుడు ఈ విధానం వర్తిస్తుంది.',
        en: 'Applicable when treated at a non-network hospital or if cashless authorization was not utilized.'
      },
      steps: [
        {
          num: '1',
          title: { te: 'ఆసుపత్రి బిల్లులు చెల్లించండి', en: 'Pay Hospital Bills' },
          desc: { te: 'చికిత్స సమయంలో ఆసుపత్రి బిల్లులను రోగి స్వయంగా చెల్లించాలి.', en: 'Pay hospital expenses out-of-pocket during treatment.' }
        },
        {
          num: '2',
          title: { te: 'కంపెనీకి సమాచారం ఇవ్వండి', en: 'Notify Insurer Promptly' },
          desc: { te: 'ఆసుపత్రిలో చేరిన వెంటనే పాలసీ నిబంధనల ప్రకారం బీమా కంపెనీకి తక్షణ సమాచారం ఇవ్వండి.', en: 'Inform the insurance company about hospitalization within the timeframe required by your policy.' }
        },
        {
          num: '3',
          title: { te: 'అసలు పత్రాలను భద్రపరచుకోండి', en: 'Preserve Original Records' },
          desc: { te: 'ఒరిజినల్ డిశ్చార్జి సమ్మరీ, ఆసుపత్రి బిల్లులు, డాక్టర్ ప్రిస్క్రిప్షన్లు, మందుల బిల్లులు మరియు ల్యాబ్ రిపోర్టులు భద్రపరుచుకోండి.', en: 'Retain original discharge summary, itemized hospital bills, payment receipts, doctor prescriptions, and test reports.' }
        },
        {
          num: '4',
          title: { te: 'అధికారిక క్లెయిమ్ ఫారమ్ సమర్పించండి', en: 'Submit Claim Form' },
          desc: { te: 'కంపెనీ క్లెయిమ్ ఫారమ్‌ను నింపి, అసలు బిల్లులను జత చేసి అధికారిక ప్రక్రియ ద్వారా సమర్పించండి.', en: 'Complete the insurer official claim form and submit it along with original records.' }
        },
        {
          num: '5',
          title: { te: 'రసీదు మరియు రిఫరెన్స్ నంబర్ తీసుకోండి', en: 'Retain Claim Reference' },
          desc: { te: 'క్లెయిమ్ సమర్పించిన తేదీ మరియు క్లెయిమ్ రిఫరెన్స్ నంబర్‌ను భద్రపరుచుకుని స్టేటస్ ట్రాక్ చేయండి.', en: 'Keep the official claim submission acknowledgment and reference tracking number.' }
        },
        {
          num: '6',
          title: { te: 'ఖాతాకు పరిహారం జమ', en: 'Bank Reimbursement' },
          desc: { te: 'పత్రాల పరిశీలన అనంతరం ఆమోదించిన మొత్తం మీ బ్యాంక్ ఖాతాకు నేరుగా జమ చేయబడుతుంది.', en: 'Upon review, eligible approved claim funds are credited directly to your bank account.' }
        }
      ],
      documentNotice: {
        title: { te: 'పత్రాల నిబంధన (డాక్యుమెంట్లు ప్లాన్‌ను బట్టి మారుతాయి)', en: 'Documentation Notice' },
        desc: { te: 'కావాల్సిన పత్రాల జాబితా బీమా కంపెనీ, పాలసీ నిబంధనలు మరియు చికిత్సను బట్టి మారుతుంది. ఏకరీతి స్థిర జాబితా ఏదీ ఉండదు. కంపెనీ అధికారిక క్లెయిమ్ సూచనలను పరిశీలించండి.', en: 'Required documents vary by insurer, policy conditions, and treatment type. There is no universal fixed document checklist. Always check the insurer official claim instructions.' }
      }
    }
  },
  claimHospitalProblems: {
    badge: {
      te: 'సమస్యల పరిష్కారం',
      en: 'Grievance Resolution'
    },
    title: {
      te: 'క్లెయిమ్ / ఆసుపత్రి సమస్య',
      en: 'Claim / Hospital Problem'
    },
    subtitle: {
      te: 'జాప్యం, తిరస్కరణ మరియు ఫిర్యాదుల పరిష్కార క్రమం',
      en: 'Delays, denials, unexpected billing and dispute escalation'
    },
    commonSituations: [
      {
        title: { te: 'క్యాష్‌లెస్ ఆమోదంలో జాప్యం', en: 'Cashless Authorization Delayed' },
        desc: { te: 'ఆసుపత్రి రిక్వెస్ట్ పంపినప్పటికీ బీమా కంపెనీ నుంచి ఆమోదం రావడంలో ఆలస్యం కావడం.', en: 'Prolonged delay from insurer/TPA in issuing cashless authorization.' }
      },
      {
        title: { te: 'క్యాష్‌లెస్ క్లెయిమ్ నిరాకరణ', en: 'Cashless Claim Denied' },
        desc: { te: 'సాంకేతిక లేదా వెయిటింగ్ పీరియడ్ కారణాలు చూపిస్తూ క్యాష్‌లెస్ సదుపాయాన్ని తిరస్కరించడం.', en: 'Cashless facility denied on policy or waiting period grounds.' }
      },
      {
        title: { te: 'రీయింబర్స్‌మెంట్ క్లెయిమ్ ఆలస్యం', en: 'Reimbursement Claim Delayed' },
        desc: { te: 'అన్ని పత్రాలు సమర్పించినప్పటికీ రీయింబర్స్‌మెంట్ సొమ్ము విడుదల కాకపోవడం.', en: 'Delays in processing reimbursement despite complete documentation.' }
      },
      {
        title: { te: 'క్లెయిమ్ తిరస్కరణ (Repudiation)', en: 'Claim Rejected / Repudiated' },
        desc: { te: 'అనారోగ్య వివరాలు దాచారని లేదా షరతులు వర్తించవని చెప్తూ క్లెయిమ్‌ను రద్దు చేయడం.', en: 'Claim repudiated citing non-disclosure or policy exclusion clauses.' }
      },
      {
        title: { te: 'అనుకోని అదనపు బిల్లులు', en: 'Unexpected Hospital Billing' },
        desc: { te: 'క్యాష్‌లెస్ ఆమోదం ఉన్నప్పటికీ ఆసుపత్రి అదనపు నగదు డిపాజిట్ అడగడం.', en: 'Hospital demanding extra cash deposits despite cashless approval.' }
      },
      {
        title: { te: 'క్లెయిమ్ సమాచారం అందకపోవడం', en: 'Difficulty Getting Claim Info' },
        desc: { te: 'క్లెయిమ్ స్టేటస్ గురించి ఆసుపత్రి లేదా TPA స్పష్టమైన సమాధానం ఇవ్వకపోవడం.', en: 'Lack of clear updates or communication from hospital or TPA.' }
      }
    ],
    escalationHierarchy: {
      title: { te: 'ఫిర్యాదుల పరిష్కార క్రమం (Escalation Path)', en: 'Step-by-Step Grievance Escalation Hierarchy' },
      steps: [
        {
          stepNum: '1',
          name: { te: 'ఆసుపత్రి / TPA హెల్ప్‌డెస్క్ (Hospital / TPA Desk)', en: 'Hospital / TPA Helpdesk' },
          desc: { te: 'మొదట ఆసుపత్రిలోని బీమా డెస్క్ వద్ద విచారించండి. ఏదైనా అదనపు వైద్య నివేదిక లేదా డాక్టర్ స్పష్టీకరణ అడిగారా అని తెలుసుకుని వెంటనే సమర్పించండి.', en: 'First check with the hospital TPA desk to see if additional test records or medical queries were raised.' }
        },
        {
          stepNum: '2',
          name: { te: 'బీమా కంపెనీ కస్టమర్ కేర్ (Insurance Company)', en: 'Insurance Company Official Channel' },
          desc: { te: 'సమస్య పరిష్కారం కాకపోతే బీమా కంపెనీ అధికారిక హెల్ప్‌లైన్ లేదా వెబ్‌సైట్ ద్వారా అధికారిక ఫిర్యాదు నమోదు చేయండి. ఫిర్యాదు టోకెన్ నంబర్ భద్రపరుచుకోండి.', en: 'Raise the grievance through the insurer official channel. Retain the complaint token/reference number.' }
        },
        {
          stepNum: '3',
          name: { te: 'కంపెనీ గ్రీవెన్స్ అధికారి (Grievance Redressal Officer - GRO)', en: 'Insurer Grievance Redressal Officer (GRO)' },
          desc: { te: 'కస్టమర్ కేర్ స్పందించకపోతే కంపెనీ నియమించిన గ్రీవెన్స్ అధికారికి రాతపూర్వకంగా ఫిర్యాదు చేయండి. నిబంధనల ప్రకారం 14 రోజుల్లో సమస్యను పరిష్కరించాలి.', en: 'Escalate to the insurer designated GRO. Companies must address complaints within 14 days.' }
        },
        {
          stepNum: '4',
          name: { te: 'IRDAI బీమా భరోసా పోర్టల్ (Bima Bharosa)', en: 'IRDAI Bima Bharosa Portal' },
          desc: { te: 'కంపెనీ 14 రోజుల్లో స్పందించకపోయినా లేదా పరిష్కారం అసంతృప్తిగా ఉన్నా, IRDAI బీమా భరోసా పోర్టల్ (bima-bharosa.irdai.gov.in) లో ఫిర్యాదు చేయండి. లేదా 155255 / 1800 4254 732 కు కాల్ చేయండి.', en: 'If the insurer does not resolve within 14 days or rejects unsatisfactorily, register the complaint on IRDAI Bima Bharosa (bima-bharosa.irdai.gov.in) or call toll-free 155255 / 1800 4254 732.' }
        },
        {
          stepNum: '5',
          name: { te: 'ఇన్సూరెన్స్ అంబుడ్స్‌మన్ (Insurance Ombudsman)', en: 'Insurance Ombudsman (Where Applicable)' },
          desc: { te: 'కంపెనీ తిరస్కరించినా లేదా 30 రోజులు గడిచినా స్పందించకపోతే స్వతంత్ర ఇన్సూరెన్స్ అంబుడ్స్‌మన్‌ను ఆశ్రయించవచ్చు (రూ. 50 లక్షల వరకు పరిహారం, ఉచితం, తిరస్కరణ తేదీ నుండి 1 సంవత్సరంలోపు).', en: 'If the insurer rejects or fails to reply within 30 days, approach the Insurance Ombudsman (free, quasi-judicial, awards up to ₹50 Lakhs, within 1 year of final rejection).' }
        }
      ]
    },
    ombudsmanNote: {
      te: 'ముఖ్య గమనిక: అంబుడ్స్‌మన్‌ను మొదటి దశలోనే నేరుగా ఆశ్రయించలేరు. మొదట బీమా సంస్థ ఫిర్యాదుల విభాగాన్ని ఆశ్రయించి ఉండాలి. ఇది కేవలం మార్గదర్శకత్వం మాత్రమే, న్యాయపరమైన హామీ కాదు.',
      en: 'Note: The Insurance Ombudsman cannot be approached as a direct first step; the insurer grievance mechanism must be utilized first. This is informational guidance, not legal advice.'
    }
  },
  fraudSafety: {
    badge: {
      te: 'భద్రతా హెచ్చరికలు',
      en: 'Safety Warnings'
    },
    title: {
      te: 'మోసం / భద్రత',
      en: 'Fraud & Safety'
    },
    subtitle: {
      te: 'నకిలీ కాల్స్, తప్పుడు క్లెయిమ్ మెసేజ్‌లు మరియు సైబర్ భద్రత',
      en: 'Fake calls, bogus claims, and cybersecurity warnings'
    },
    scamsList: [
      {
        title: { te: 'నకిలీ బీమా మరియు ఏజెంట్ కాల్స్', en: 'Fake Insurance & Agent Calls' },
        desc: { te: 'IRDAI లేదా ప్రభుత్వ శాఖల పేరుతో ఫోన్ చేసి, మీ పాత పాలసీపై బోనస్ వచ్చిందని లేదా పాలసీ రెన్యువల్ చేయాలని చెప్పే కాల్స్‌ను నమ్మవద్దు.', en: 'Scammers calling in the name of IRDAI or government departments promising bonuses or urgent renewals.' }
      },
      {
        title: { te: 'నకిలీ TPA / క్లెయిమ్ సెటిల్‌మెంట్ కాల్స్', en: 'Fake TPA / Claim Settlement Calls' },
        desc: { te: 'మీ ఆసుపత్రి క్లెయిమ్ త్వరగా క్లియర్ కావాలంటే ఫీజు కట్టాలని అడిగితే అది మోసం. నిజమైన TPA ఎప్పుడూ వ్యక్తిగత ఖాతాలకు డబ్బు అడగదు.', en: 'Callers pretending to be TPAs offering expedited claim settlement in exchange for upfront fee deposits.' }
      },
      {
        title: { te: 'నకిలీ రీఫండ్ మెసేజ్‌లు & లింక్‌లు', en: 'Fake Refund SMS & WhatsApp Links' },
        desc: { te: '"మీ మెడికల్ క్లెయిమ్ రీఫండ్ వచ్చింది, వెంటనే ఈ లింక్ క్లిక్ చేయండి" అంటూ వచ్చే ఎస్ఎంఎస్ మరియు వాట్సాప్ లింక్‌లపై క్లిక్ చేయవద్దు.', en: 'Fraudulent SMS/WhatsApp messages with malicious links claiming immediate insurance refund disbursements.' }
      },
      {
        title: { te: 'డబ్బులు వసూలు చేసే నకిలీ ఆయుష్మాన్ ఆపరేటర్లు', en: 'Fake Ayushman Card Operators' },
        desc: { te: 'ఉచిత ప్రభుత్వ ఆయుష్మాన్ కార్డు లేదా ఆరోగ్య కార్డు పేరుతో వేల రూపాయలు వసూలు చేసే అనధికారిక వ్యక్తులను నమ్మకండి.', en: 'Unauthorized individuals charging heavy fees to issue free government health cards.' }
      },
      {
        title: { te: 'నకిలీ వెబ్‌సైట్లు మరియు క్లోన్ యాప్‌లు', en: 'Fake Websites & Clone Apps' },
        desc: { te: 'ప్రముఖ బీమా సంస్థల పేర్లను పోలిన నకిలీ వెబ్‌సైట్లు లేదా యాప్‌ల ద్వారా ప్రీమియంలు చెల్లించవద్దు.', en: 'Clone websites mimicking recognized insurance providers to steal payment credentials.' }
      },
      {
        title: { te: 'ముందస్తు రుసుము అడిగే మోసాలు (Advance Fee Scams)', en: 'Advance Fee Payment Scams' },
        desc: { te: 'లక్షల రూపాయల బీమా సొమ్ము విడుదల చేయడానికి ముందుగా ప్రాసెసింగ్ ఫీజు లేదా టాక్స్ కట్టమంటే అది 100% మోసం.', en: 'Demanding upfront processing charges or tax deposits to release insurance proceeds.' }
      }
    ],
    safetyRules: [
      {
        rule: { te: 'OTP, UPI పిన్ లేదా పాస్‌వర్డ్ ఎవరికీ చెప్పవద్దు', en: 'Never Share OTP, UPI PIN, or Passwords' },
        desc: { te: 'బీమా కంపెనీలు లేదా ప్రభుత్వ శాఖలు ఎప్పుడూ మీ బ్యాంక్ పిన్, పాస్‌వర్డ్ లేదా ఓటీపీని ఫోన్ ద్వారా అడగవు.', en: 'No genuine insurance company or government agency will ever ask for your banking passwords, UPI PINs, or OTPs.' }
      },
      {
        rule: { te: 'తెలియని వ్యక్తులకు నగదు ఇవ్వవద్దు', en: 'Never Pay Unknown Individuals' },
        desc: { te: 'ప్రభుత్వ పథకాల కార్డులు ఇప్పిస్తామని లేదా క్లెయిమ్ ఇప్పిస్తామని చెప్పే తెలియని వ్యక్తులకు ఎలాంటి నగదు చెల్లించవద్దు.', en: 'Do not pay unknown persons promising government health cards or expedited claim benefits.' }
      },
      {
        rule: { te: 'అనుమానాస్పద లింక్‌లు, QR కోడ్‌లు తెరవవద్దు', en: 'Avoid Suspicious Links & QR Codes' },
        desc: { te: 'ఫోన్‌కు వచ్చే అనుమానాస్పద లింక్‌లను క్లిక్ చేయవద్దు, QR కోడ్‌లను స్కాన్ చేయవద్దు.', en: 'Never click on unverified SMS links or scan QR codes sent by unknown senders.' }
      },
      {
        rule: { te: 'అధికారిక మార్గాల్లో మాత్రమే నిర్ధారించుకోండి', en: 'Verify Through Official Channels Only' },
        desc: { te: 'ఏదైనా సమాచారాన్ని అధికారిక ప్రభుత్వ వెబ్‌సైట్లు లేదా కంపెనీ ధ్రువీకరించిన హెల్ప్‌లైన్ ద్వారా మాత్రమే సరిచూసుకోండి.', en: 'Verify scheme and policy details strictly via official government portals or verified insurer helplines.' }
      }
    ],
    irdaiNotice: {
      te: 'ముఖ్య విషయం: IRDAI లేదా బీమా భరోసా ఎవరికీ ఫోన్లు చేసి క్లెయిమ్ డబ్బులు పంచవు లేదా ఫీజులు అడగవు.',
      en: 'Fact: IRDAI and Bima Bharosa NEVER call policyholders to disburse claim funds or demand processing fees.'
    },
    emergencyHelpline: {
      title: { te: 'ఆర్థిక మోసం జరిగితే వెంటనే చేయవలసిన పనులు', en: 'In Case Financial Fraud Occurred — Immediate Actions' },
      bankAction: { te: 'బ్యాంకును సంప్రదించండి: మోసం జరిగిన వెంటనే మీ సంబంధిత బ్యాంకుకు తెలిపి ఖాతా మరియు కార్డులను బ్లాక్ చేయించండి.', en: 'Contact Your Bank: Immediately notify your bank to freeze compromised accounts and block cards.' },
      cyberCrime: {
        number: '1930',
        portal: 'cybercrime.gov.in',
        desc: { te: 'నేషనల్ సైబర్ క్రైమ్ హెల్ప్‌లైన్ 1930 కు వెంటనే కాల్ చేయండి లేదా cybercrime.gov.in లో ఫిర్యాదు నమోదు చేయండి.', en: 'Immediately call National Cyber Crime Helpline 1930 or lodge a complaint on cybercrime.gov.in.' }
      }
    }
  }
};

export const CROP_INSURANCE_DATA = {
  id: 'crop_insurance',
  navTitle: {
    te: 'పంట బీమా',
    en: 'Crop Insurance'
  },
  heroVoiceSupporting: {
    te: 'పంట బీమా గురించి మీకు ఏ సందేహం ఉన్నా ఇక్కడ తెలుసుకోండి',
    en: 'Find answers and guidance regarding crop insurance here'
  },
  headingQuestion: {
    te: 'మీకు ఏ మార్గదర్శకత్వం కావాలి?',
    en: 'What guidance do you need?'
  },
  backToAllTopics: {
    te: 'అన్ని అంశాలు',
    en: 'All Topics'
  },
  options: [
    {
      id: 'basics',
      title: {
        te: 'పంట బీమా ప్రాథమిక పరిజ్ఞానం',
        en: 'Crop Insurance Basics'
      },
      subtitle: {
        te: 'రక్షణ పరిధి, పాలసీ నిబంధనలు మరియు ముఖ్య విషయాలు',
        en: 'Protection scope, scheme terms and core concepts'
      },
      icon: 'Wheat'
    },
    {
      id: 'pmfby_ap_premium',
      title: {
        te: 'PMFBY, ఏపీ నిబంధనలు & ప్రీమియం',
        en: 'PMFBY, AP Rules & Premium'
      },
      subtitle: {
        te: 'గరిష్ట ప్రీమియం వాటా మరియు ప్రభుత్వ రాయితీ',
        en: 'Maximum farmer contribution and government subsidy'
      },
      icon: 'Coins'
    },
    {
      id: 'eligibility_enrollment',
      title: {
        te: 'అర్హత మరియు నమోదు విధానం',
        en: 'Eligibility & Enrollment'
      },
      subtitle: {
        te: 'రైతు కేటగిరీలు, సాగు రుజువులు మరియు నమోదు మార్గాలు',
        en: 'Farmer categories, cultivation proof and enrollment channels'
      },
      icon: 'CheckCircle2'
    },
    {
      id: 'covered_losses_reporting',
      title: {
        te: 'పంట నష్ట పరిహారం & నష్టం నమోదు',
        en: 'What Is Covered & Crop Loss Reporting'
      },
      subtitle: {
        te: 'కవర్ అయ్యే నష్టాలు మరియు 72 గంటల నివేదన గడువు',
        en: 'Covered loss stages and reporting procedure'
      },
      icon: 'Sprout'
    },
    {
      id: 'claim_assessment_problems',
      title: {
        te: 'క్లెయిమ్ అంచనా, చెల్లింపు & సమస్యలు',
        en: 'Claim Assessment, Payment & Problems'
      },
      subtitle: {
        te: 'నష్ట నిర్ధారణ, బ్యాంక్ జమ మరియు పరిష్కార మార్గాలు',
        en: 'Yield assessment, bank credit and grievance channels'
      },
      icon: 'AlertTriangle'
    },
    {
      id: 'fraud_safety',
      title: {
        te: 'మోసం / భద్రత',
        en: 'Fraud & Safety'
      },
      subtitle: {
        te: 'నకిలీ ఏజెంట్లు, తప్పుడు కాల్స్ మరియు సైబర్ భద్రత',
        en: 'Fake agents, scam calls and fraud warnings'
      },
      icon: 'ShieldAlert'
    }
  ],
  basics: {
    badge: {
      te: 'ప్రాథమిక పరిజ్ఞానం',
      en: 'Foundational Knowledge'
    },
    title: {
      te: 'పంట బీమా ప్రాథమిక పరిజ్ఞానం',
      en: 'Crop Insurance Basics'
    },
    subtitle: {
      te: 'ప్రకృతి విపత్తుల వల్ల పంట నష్టపోయినప్పుడు రైతుకు లభించే ఆర్థిక రక్షణ',
      en: 'Financial protection against crop losses from notified natural risks'
    },
    whatIsIt: {
      title: {
        te: 'పంట బీమా అంటే ఏమిటి?',
        en: 'What is Crop Insurance?'
      },
      desc: {
        te: 'పంట బీమా అనేది నోటిఫై చేసిన సహజ విపత్తులు మరియు ప్రతికూల వాతావరణ పరిస్థితుల వల్ల సాగు చేసిన పంటలకు నష్టం వాటిల్లినప్పుడు రైతులకు ఆర్థిక రక్షణ కల్పించే ప్రభుత్వ రక్షణ ఒప్పందం. పంటలు, ప్రాంతాలు, నష్ట రకాలు మరియు అమలు వివరాలు ప్రస్తుత రాష్ట్ర మరియు సీజన్ నోటిఫికేషన్‌పై ఆధారపడి ఉంటాయి.',
        en: 'Crop insurance provides financial protection when insured crops suffer losses from notified natural risks and adverse conditions under the applicable scheme and State/season notification rules.'
      }
    },
    pmfbyFramework: {
      title: {
        te: 'PMFBY ప్రధాన జాతీయ పథకం',
        en: 'PMFBY — Main National Scheme'
      },
      desc: {
        te: 'ప్రధాన మంత్రి ఫసల్ బీమా యోజన (PMFBY) భారతదేశంలో అమలవుతున్న ప్రధాన జాతీయ పంట బీమా పథకం. ఆంధ్రప్రదేశ్ ప్రస్తుతం నోటిఫై చేసిన పంటలు మరియు ప్రాంతాల కోసం PMFBY మరియు వాతావరణ ఆధారిత పంట బీమా పథకాన్ని అమలు చేస్తోంది.',
        en: 'PMFBY is the main national crop-insurance scheme in India. Andhra Pradesh currently implements PMFBY and applicable weather-based crop insurance for notified crops and areas.'
      }
    },
    terms: [
      {
        term: { te: 'బీమా పొందిన రైతు (Insured Farmer)', en: 'Insured Farmer' },
        desc: {
          te: 'నోటిఫై చేసిన పంటను సాగు చేస్తూ, నిబంధనల ప్రకారం గడువులోగా పంట బీమా చేయించుకున్న రైతు.',
          en: 'A cultivating farmer enrolled under the applicable crop insurance scheme within the notified deadline.'
        }
      },
      {
        term: { te: 'హామీ మొత్తం / సమ్ ఇన్సూర్డ్ (Sum Insured)', en: 'Sum Insured' },
        desc: {
          te: 'ఒక హెక్టారుకు లేదా ఎకరానికి ప్రభుత్వం నిర్ణయించిన గరిష్ట బీమా రక్షణ పరిహార పరిమితి.',
          en: 'The predetermined per-hectare financial coverage limit fixed by the State Level Coordination Committee.'
        }
      },
      {
        term: { te: 'నోటిఫై చేసిన పంట (Notified Crop)', en: 'Notified Crop' },
        desc: {
          te: 'సదరు సీజన్‌లో ఆ ప్రాంతంలో బీమా రక్షణ కల్పించేందుకు ప్రభుత్వం అధికారికంగా గెజిట్‌లో ప్రకటించిన పంట.',
          en: 'A crop officially notified by the State Government for insurance coverage in a specific season.'
        }
      },
      {
        term: { te: 'నోటిఫై చేసిన బీమా యూనిట్ / ప్రాంతం (Notified Insurance Unit / Area)', en: 'Notified Insurance Unit / Area' },
        desc: {
          te: 'పంట నష్టాన్ని శాస్త్రీయంగా అంచనా వేసేందుకు ప్రభుత్వం నిర్ణయించిన ప్రాథమిక భౌగోళిక విభాగం.',
          en: 'The defined geographical boundary designated by the government for yield assessment.'
        }
      }
    ],
    note: {
      te: 'ముఖ్య గమనిక: పంట బీమా అనేది అన్ని పంటలకు, అన్ని ప్రాంతాలకు ఒకేలా వర్తించదు. మీ ప్రాంతంలో మీ పంట నోటిఫై అయిందో లేదో ప్రస్తుత సీజన్ నోటిఫికేషన్ ద్వారా తెలుసుకోవాలి.',
      en: 'Important: Crop insurance coverage depends on whether the specific crop and area are notified under the current season notification.'
    }
  },
  pmfbyApPremium: {
    badge: {
      te: 'ప్రీమియం నిబంధనలు',
      en: 'Premium Guidelines'
    },
    title: {
      te: 'PMFBY, ఏపీ నిబంధనలు & ప్రీమియం',
      en: 'PMFBY, AP Rules & Premium'
    },
    subtitle: {
      te: 'రైతు చెల్లించాల్సిన గరిష్ట ప్రీమియం వాటా మరియు ప్రభుత్వ రాయితీ',
      en: 'Maximum farmer premium contribution and government subsidy'
    },
    capsIntro: {
      title: {
        te: 'ప్రామాణిక PMFBY రైతు గరిష్ట ప్రీమియం పరిమితులు',
        en: 'Standard PMFBY Maximum Farmer Share'
      },
      desc: {
        te: 'ప్రామాణిక PMFBY నిబంధనల ప్రకారం రైతులు చెల్లించాల్సిన గరిష్ట ప్రీమియం వాటా పరిమితం చేయబడింది. మిగిలిన అర్హత గల ప్రీమియం మొత్తాన్ని ప్రభుత్వం రాయితీగా భరిస్తుంది.',
        en: 'Under the standard PMFBY framework, the maximum farmer premium contribution is capped. The remaining eligible premium is subsidized by the government.'
      }
    },
    capsList: [
      {
        season: { te: 'ఖరీఫ్ ఆహార & నూనెగింజల పంటలు (Kharif Foodgrains & Oilseeds)', en: 'Kharif Foodgrains & Oilseeds' },
        cap: '2%',
        desc: {
          te: 'హామీ మొత్తంలో గరిష్టంగా 2% మాత్రమే రైతు వాటా (2% of Sum Insured).',
          en: 'Maximum 2% of the sum insured payable by the farmer.'
        }
      },
      {
        season: { te: 'రబీ ఆహార & నూనెగింజల పంటలు (Rabi Foodgrains & Oilseeds)', en: 'Rabi Foodgrains & Oilseeds' },
        cap: '1.5%',
        desc: {
          te: 'హామీ మొత్తంలో గరిష్టంగా 1.5% మాత్రమే రైతు వాటా (1.5% of Sum Insured).',
          en: 'Maximum 1.5% of the sum insured payable by the farmer.'
        }
      },
      {
        season: { te: 'వార్షిక వాణిజ్య & ఉద్యానవన పంటలు (Commercial / Horticultural)', en: 'Annual Commercial / Horticultural Crops' },
        cap: '5%',
        desc: {
          te: 'హామీ మొత్తంలో గరిష్టంగా 5% మాత్రమే రైతు వాటా (5% of Sum Insured).',
          en: 'Maximum 5% of the sum insured payable by the farmer.'
        }
      }
    ],
    apStatus: {
      title: {
        te: 'ఆంధ్రప్రదేశ్ ప్రస్తుత నిబంధనలు (Andhra Pradesh Context)',
        en: 'Andhra Pradesh Current Framework'
      },
      desc: {
        te: 'ఆంధ్రప్రదేశ్‌లో గతంలో అమలు చేసిన 100% ఉచిత పంట బీమా విధానం ప్రస్తుత సాధారణ నిబంధనగా పరిగణించరాదు. రాష్ట్రంలో అమలవుతున్న ప్రస్తుత సీజన్ నోటిఫికేషన్ ప్రకారం రైతులు తమ వర్తించే వాటాను చెల్లించాల్సి ఉంటుంది. ఖచ్చితమైన ప్రీమియం పంట, ప్రాంతం, సీజన్ మరియు హామీ మొత్తంపై ఆధారపడి ఉంటుంది.',
        en: 'In Andhra Pradesh, the previous 100% farmer-premium-subsidy/free approach should not be presented as the current general rule. Farmers pay their applicable share according to the current State/season notification. The actual premium depends on the notified crop, area, season, and sum insured.'
      }
    },
    advisory: {
      te: 'గమనిక: గ్రామ్‌అసిస్ట్ ఏ రైతు ప్రీమియం మొత్తాన్ని నేరుగా లెక్కించదు. ప్రస్తుత సీజన్ అధికారిక నోటిఫికేషన్ లేదా మీ స్థానిక వ్యవసాయ కార్యాలయం వద్ద మీ పంటకు వర్తించే ఖచ్చితమైన ప్రీమియంను సరిచూసుకోండి.',
      en: 'Note: GramAssist does not calculate individual premiums. Check the current State/season notification or local agriculture office for actual applicable premium rates.'
    }
  },
  eligibilityEnrollment: {
    badge: {
      te: 'అర్హత & నమోదు',
      en: 'Eligibility & Enrollment'
    },
    title: {
      te: 'అర్హత మరియు నమోదు విధానం',
      en: 'Eligibility & Enrollment'
    },
    subtitle: {
      te: 'సాగుదారు అర్హత షరతులు మరియు నమోదు చేసుకునే అధికారిక మార్గాలు',
      en: 'Cultivator eligibility criteria and official enrollment channels'
    },
    criteriaTitle: {
      te: 'ప్రాథమిక అర్హత నిబంధనలు',
      en: 'General Eligibility Conditions'
    },
    criteriaList: [
      {
        num: '1',
        title: { te: 'నోటిఫై చేసిన పంట అయి ఉండాలి', en: 'Notified Crop' },
        desc: {
          te: 'మీరు సాగు చేస్తున్న పంట ఆ సీజన్‌లో మీ ప్రాంతానికి బీమా కింద ప్రభుత్వం నోటిఫై చేసి ఉండాలి.',
          en: 'The crop must be officially notified for insurance in that area for the season.'
        }
      },
      {
        num: '2',
        title: { te: 'సాగుదారు హక్కు / బీమా ఆసక్తి ఉండాలి', en: 'Insurable Interest' },
        desc: {
          te: 'భూమిపై చట్టబద్ధమైన సాగు హక్కు లేదా వాస్తవంగా పంట సాగు చేస్తున్న రుజువు ఉండాలి.',
          en: 'The cultivator must have legitimate insurable interest in the cultivated crop.'
        }
      },
      {
        num: '3',
        title: { te: 'నోటిఫై చేసిన బీమా ప్రాంతంలో ఉండాలి', en: 'Within Notified Area' },
        desc: {
          te: 'సాగు చేస్తున్న భూమి నోటిఫై చేసిన బీమా యూనిట్ పరిధిలోకి వచ్చి ఉండాలి.',
          en: 'The land/crop must fall within the notified insurance unit/area.'
        }
      },
      {
        num: '4',
        title: { te: 'సీజన్ గడువులోగా నమోదు పూర్తి కావాలి', en: 'Enrollment Deadline' },
        desc: {
          te: 'ప్రభుత్వం ప్రకటించిన కట్-ఆఫ్ తేదీ దాటక ముందే బీమా నమోదు ప్రక్రియ పూర్తి కావాలి.',
          en: 'Enrollment must be completed before the notified seasonal cut-off deadline.'
        }
      }
    ],
    farmerTypes: {
      loanee: {
        title: { te: 'రుణ రైతు & నాన్-రుణ రైతు (Loanee & Non-Loanee Farmers)', en: 'Loanee & Non-Loanee Farmers' },
        desc: {
          te: 'పంట రుణం లేదా కిసాన్ క్రెడిట్ కార్డ్ (KCC) ఉన్న రైతులు మరియు రుణం తీసుకోని రైతులు కూడా PMFBY నిబంధనల ప్రకారం అర్హత పొందవచ్చు. రుణం లేని రైతులు నోటిఫై చేసిన ప్రాంతాల్లో స్వచ్ఛందంగా నమోదు చేసుకోవచ్చు.',
          en: 'Loanee and non-loanee farmers may be covered according to applicable PMFBY and State/season rules. Non-loanee farmers can voluntarily enroll where notified.'
        }
      },
      tenants: {
        title: { te: 'కౌలు & వాటా రైతులు (Tenant & Sharecropper Farmers)', en: 'Tenant & Sharecropper Cultivators' },
        desc: {
          te: 'వర్తించే రాష్ట్ర నిబంధనలు అనుమతించిన చోట మరియు సాగు రుజువులు అందుబాటులో ఉన్నప్పుడు కౌలు మరియు వాటా రైతులు కూడా అర్హత పొందవచ్చు. ఆంధ్రప్రదేశ్‌లో కౌలు రైతులకు CCRC (క్రాప్ కల్టివేటర్ రైట్స్ కార్డ్) లేదా ఇతర ఆమోదిత సాగు పత్రం అవసరమైన ఆధారంగా ఉపయోగపడుతుంది. అయితే కేవలం CCRC ఉండటం వల్ల స్వయంచాలకంగా బీమా రక్షణ గ్యారెంటీ కాదు.',
          en: 'Tenant and sharecropper farmers may be eligible where permitted by applicable State rules and where required cultivation evidence is available. In Andhra Pradesh, a CCRC or approved tenure record may be relevant evidence, but a CCRC by itself does not automatically guarantee insurance coverage.'
        }
      }
    },
    channelsSection: {
      title: { te: 'నమోదు చేసుకునే అధికారిక మార్గాలు', en: 'Official Enrollment Channels' },
      channels: [
        { te: 'బ్యాంకులు / ప్రాథమిక వ్యవసాయ సహకార సంఘాలు (PACS)', en: 'Banks / Primary Agricultural Credit Societies (PACS)' },
        { te: 'కామన్ సర్వీస్ సెంటర్లు (CSC) / అధీకృత కేంద్రాలు', en: 'Common Service Centres (CSCs) / Authorized Portals' },
        { te: 'రాష్ట్ర వ్యవసాయ శాఖ / రైతు సేవా కేంద్రాలు (RBK)', en: 'State Agriculture Department / Local Agriculture Staff' },
        { te: 'అధికారిక జాతీయ పోర్టల్ (NCIP - pmfby.gov.in)', en: 'National Crop Insurance Portal (pmfby.gov.in)' }
      ]
    },
    ePantaNotice: {
      title: { te: 'ఈ-పంట / ఈ-క్రాప్ నిబంధన (Important e-Panta Clarification)', en: 'e-Panta / e-Crop Clarification' },
      desc: {
        te: 'ఆంధ్రప్రదేశ్‌లో ఈ-పంట / ఈ-క్రాప్ నమోదు సాగుకు సంబంధించిన ముఖ్యమైన ప్రభుత్వ రికార్డుగా పనిచేస్తుంది. కానీ కేవలం పంటను నమోదు చేసినంత మాత్రాన రైతుకు స్వయంచాలకంగా బీమా అయినట్లు కాదు. నిబంధనల ప్రకారం బీమా ప్రీమియం మరియు నమోదు ప్రక్రియ పూర్తవ్వాలి. కట్-ఆఫ్ గడువు తేదీలు సీజన్‌ను బట్టి మారుతాయి.',
        en: 'e-Panta/e-Crop records can support crop-related records, but recording a crop does not by itself mean that the farmer is automatically insured. Enrollment and premium formalities must be fulfilled before the seasonal cut-off deadline.'
      }
    }
  },
  coveredLossesReporting: {
    badge: {
      te: 'నష్ట పరిహారం & నివేదన',
      en: 'Loss Coverage & Reporting'
    },
    title: {
      te: 'పంట నష్ట పరిహారం & నష్టం నమోదు',
      en: 'What Is Covered & Crop Loss Reporting'
    },
    subtitle: {
      te: 'కవర్ అయ్యే నష్టాలు, పరిమితులు మరియు 72 గంటల నివేదన మార్గదర్శకాలు',
      en: 'Covered natural risks, limitations and reporting procedure'
    },
    coveredStages: [
      {
        stage: { te: '1. విత్తనం వేయలేకపోవడం (Prevented / Failed Sowing)', en: '1. Prevented / Failed Sowing' },
        desc: {
          te: 'తీవ్ర వర్షాభావం లేదా ప్రతికూల వాతావరణ పరిస్థితుల వల్ల నోటిఫై చేసిన ప్రాంతంలో విత్తనం వేయలేకపోయినప్పుడు లేదా మొలక రాని సందర్భాలలో (నిబంధనల ప్రకారం వర్తించే చోట).',
          en: 'When adverse seasonal weather prevents sowing/planting in notified areas, subject to applicable PMFBY provisions.'
        }
      },
      {
        stage: { te: '2. ఎదుగుదల దశలో పంట నష్టం (Standing Crop Losses)', en: '2. Standing Crop Losses' },
        desc: {
          te: 'కరువు, వరదలు, ముంపు, తుఫానులు, వడగండ్లు, తెగుళ్లు మరియు అంటువ్యాధులు వంటి నివారించలేని సహజ విపత్తుల వల్ల దిగుబడి తగ్గినప్పుడు.',
          en: 'Yield losses during the growing season caused by non-preventable natural risks such as drought, floods, inundation, cyclones, hailstorms, and notified pests.'
        }
      },
      {
        stage: { te: '3. స్థానికీకరించిన విపత్తులు (Localized Calamities)', en: '3. Localized Calamities' },
        desc: {
          te: 'వడగండ్ల వాన, కొండచరియలు విరిగిపడటం, క్లౌడ్‌బర్స్ట్ (మేఘ విస్ఫోటనం), పిడుగుపాటు లేదా ఆకస్మిక ముంపు వల్ల నిర్దిష్ట పొలాలకు మాత్రమే నష్టం జరిగినప్పుడు.',
          en: 'Losses affecting isolated farms caused by notified perils such as hailstorm, landslide, inundation, cloudburst, or natural fire.'
        }
      },
      {
        stage: { te: '4. కోత అనంతర నష్టం (Post-Harvest Losses)', en: '4. Post-Harvest Losses' },
        desc: {
          te: 'కోత కోసిన తర్వాత పొలంలో ఆరబెట్టిన స్థితిలో ఉన్న పంటలకు అకాల తుఫాను లేదా అకాల వర్షాల వల్ల నష్టం వాటిల్లినప్పుడు. వర్తించే PMFBY నిబంధనల ప్రకారం ఇది కోత తర్వాత గరిష్టంగా 14 రోజుల వరకు వర్తించవచ్చు.',
          en: 'Losses caused by unseasonal or cyclonic rains to harvested crops left in cut-and-spread condition in the field for drying. In applicable PMFBY situations, post-harvest coverage can extend up to 14 days for specified harvested crops and conditions.'
        }
      }
    ],
    reportingSection: {
      title: { te: 'పంట నష్టం నివేదన విధానం (Crop Loss Reporting Procedure)', en: 'Crop Loss Reporting Guidelines' },
      guideline: {
        te: 'స్థానికీకరించిన విపత్తులు (Localized Calamities) మరియు కోత అనంతర నష్టాల (Post-Harvest Losses) సందర్భంలో నష్టం జరిగిన వెంటనే, సాధారణంగా ఆపరేషనల్ మార్గదర్శకాల ప్రకారం 72 గంటలలోపు అధికారికంగా తెలియజేయాలి.',
        en: 'For applicable localized calamity and specified post-harvest losses, report the damage as soon as possible and within the applicable PMFBY reporting deadline, commonly 72 hours under the operational guidelines.'
      },
      contacts: [
        { te: 'గ్రామ వ్యవసాయ సహాయకుడు (VAA) లేదా రైతు సేవా కేంద్రం (RBK)', en: 'Local Agriculture / Village RBK Staff' },
        { te: 'సంబంధిత బీమా కంపెనీ టోల్-ఫ్రీ హెల్ప్‌లైన్', en: 'Concerned Insurance Company Helpline' },
        { te: 'బీమా చేయించిన బ్యాంకు బ్రాంచ్ / నమోదు కేంద్రం', en: 'Bank Branch / Enrolment Channel' },
        { te: 'అధికారిక క్రాప్ ఇన్సూరెన్స్ యాప్ లేదా కిసాన్ హెల్ప్‌లైన్ 14447', en: 'Official Crop Insurance App or PMFBY Helpline 14447' }
      ],
      evidenceNotice: {
        te: 'సాక్ష్యాల భద్రత: నష్టపోయిన పొలం ఫోటోలు, వీడియోలు తీసి భద్రపరుచుకోండి. అధికారుల సర్వే సమయంలో ఇవి ఉపయోగపడతాయి. అయితే ఇది ఫిర్యాదు దాఖలు మాత్రమేనని, క్లెయిమ్ ఆమోదానికి అధికారిక విచారణ అవసరమని గమనించండి.',
        en: 'Preserve Evidence: Take photos and videos of the damaged field as evidence for surveying officials. Note that intimation alone does not constitute claim approval.'
      }
    },
    exclusionsNotice: {
      te: 'మినహాయింపులు (Exclusions): బీమా కేవలం నోటిఫై చేసిన సహజ విపత్తులకు మాత్రమే వర్తిస్తుంది. యుద్ధం, అణు విపత్తులు, ఉద్దేశపూర్వక నష్టం, పశువుల మేత లేదా నివారించదగిన కారణాల వల్ల జరిగిన నష్టాలకు పరిహారం రాదు.',
      en: 'Exclusions: Insurance covers only notified natural risks and conditions. Losses caused by excluded, preventable, or non-covered causes (such as theft, stray cattle grazing, or malicious damage) are not eligible.'
    }
  },
  claimAssessmentProblems: {
    badge: {
      te: 'క్లెయిమ్ & సమస్యలు',
      en: 'Assessment & Problems'
    },
    title: {
      te: 'క్లెయిమ్ అంచనా, చెల్లింపు & సమస్యలు',
      en: 'Claim Assessment, Payment & Problems'
    },
    subtitle: {
      te: 'నష్ట నిర్ధారణ పద్ధతులు, బ్యాంక్ జమ మరియు పరిష్కార మార్గాలు',
      en: 'Yield assessment, bank credit and grievance channels'
    },
    processFlow: {
      title: { te: 'క్లెయిమ్ పరిష్కార క్రమం (Claim Resolution Flow)', en: 'Claim Resolution Flow' },
      flowText: {
        te: 'బీమా పొందిన రైతు → పంట నష్టం సంభవించడం → వర్తించే నష్టం నివేదన → సర్వే మరియు నష్ట నిర్ధారణ → పరిహార లెక్కింపు → బ్యాంక్ ఖాతాకు జమ',
        en: 'Insured Farmer → Crop Loss Occurs → Report Applicable Loss → Verification & Assessment → Claim Calculation → Payment to Bank Account'
      }
    },
    assessmentMethods: [
      {
        title: { te: 'విస్తృత స్థాయి పంట నష్టం (Area-based Yield Assessment)', en: 'Widespread Area-based Assessment' },
        desc: {
          te: 'గ్రామం లేదా మండల స్థాయిలో విస్తృతంగా సంభవించిన నష్టాలకు నోటిఫై చేసిన విస్తీర్ణం మరియు దిగుబడి ఆధారంగా లెక్కిస్తారు. దీని కోసం పంట కోత ప్రయోగాలు (CCE) మరియు వర్తించే చోట రిమోట్ సెన్సింగ్, YES-TECH వంటి సాంకేతికతలను ఉపయోగిస్తారు.',
          en: 'Some widespread crop losses are assessed using notified-area and yield data, including Crop Cutting Experiments (CCEs) and technology (such as YES-TECH) where applicable.'
        }
      },
      {
        title: { te: 'స్థానిక విపత్తుల నష్టం (Individual Field Assessment)', en: 'Localized Loss Assessment' },
        desc: {
          te: 'వడగండ్లు, కొండచరియలు లేదా ఆకస్మిక ముంపు వల్ల జరిగిన నష్టాలను ప్రభావితమైన నిర్దిష్ట పొలం వద్ద వ్యవసాయ, బీమా సర్వే బృందాలు విడివిడిగా అంచనా వేస్తాయి.',
          en: 'Localized and specified post-harvest losses are assessed separately at the affected farm/field level according to the applicable procedure.'
        }
      }
    ],
    payoutNotice: {
      title: { te: 'పరిహారం చెల్లింపు (Payment Disbursement)', en: 'Claim Payment' },
      desc: {
        te: 'అధికారికంగా ఆమోదించబడిన క్లెయిమ్ మొత్తం వర్తించే ఇన్సూరెన్స్ లేదా రాష్ట్ర చెల్లింపు వ్యవస్థ ద్వారా నేరుగా రైతు బ్యాంక్ ఖాతాకు జమ అవుతుంది. చెల్లింపు సమయం సర్వే నివేదికలు మరియు ప్రభుత్వ ప్రక్రియలపై ఆధారపడి ఉంటుంది.',
        en: 'Approved claim amounts are paid to the farmer’s bank account through the applicable insurance/State payment system. Timelines depend on yield data compilation and verification.'
      }
    },
    grievanceHierarchy: {
      title: { te: 'సమస్యలు ఎదురైతే ఏమి చేయాలి? (Where to Contact for Issues)', en: 'Where to Contact for Issues' },
      firstContact: {
        title: { te: 'మొదటి దశ (First Contact)', en: 'First Contact' },
        desc: {
          te: 'పరిహారం ఆలస్యమైనా లేదా నమోదులో లోపాలు ఉంటే మొదట మీ సంబంధిత బీమా కంపెనీ, నమోదు చేసిన బ్యాంకు బ్రాంచ్ లేదా స్థానిక వ్యవసాయ / రైతు సేవా కేంద్రం (RBK) అధికారులను సంప్రదించండి.',
          en: 'For claim delays or enrollment errors, first approach the concerned insurance company, bank branch, or local Agriculture/RBK office.'
        }
      },
      pmfbyHelpline: {
        title: { te: 'PMFBY కిసాన్ హెల్ప్‌లైన్: 14447', en: 'PMFBY Grievance Helpline: 14447' },
        desc: {
          te: 'సమస్య పరిష్కారం కాకపోతే జాతీయ PMFBY మరియు కృషి రక్షక్ హెల్ప్‌లైన్ 14447 కు కాల్ చేసి ఫిర్యాదు నమోదు చేయవచ్చు.',
          en: 'If unresolved, dial the unified PMFBY / Krishi Rakshak grievance helpline at 14447.'
        }
      },
      apHelpline: {
        title: { te: 'ఆంధ్రప్రదేశ్ వ్యవసాయ కాల్ సెంటర్: 155251', en: 'AP Agriculture Call Centre: 155251' },
        desc: {
          te: 'ఆంధ్రప్రదేశ్‌లోని రైతులు వ్యవసాయ మరియు సాగు సలహాల కోసం ఇంటిగ్రేటెడ్ కాల్ సెంటర్ 155251 ను కూడా సంప్రదించవచ్చు. (గమనిక: 1902 అనేది సాధారణ ప్రజా సమస్యల స్పందన వేదిక మాత్రమే).',
          en: 'Farmers in AP can also contact the Integrated Agriculture Call Centre at 155251 for guidance. (Note: 1902 is general AP citizen grievance redressal, not a dedicated crop insurance line).'
        }
      }
    }
  },
  fraudSafety: {
    badge: {
      te: 'భద్రతా హెచ్చరికలు',
      en: 'Safety Warnings'
    },
    title: {
      te: 'మోసం / భద్రత',
      en: 'Fraud & Safety'
    },
    subtitle: {
      te: 'నకిలీ ఏజెంట్లు, తప్పుడు కాల్స్ మరియు సైబర్ మోసాల నుండి రక్షణ',
      en: 'Fake agents, scam calls and cybersecurity protection'
    },
    scamsList: [
      {
        title: { te: 'డబ్బులు అడిగే నకిలీ సర్వే ఏజెంట్లు', en: 'Fake Survey Agents Demanding Cash' },
        desc: { te: 'మీ పొలానికి ఎక్కువ పరిహారం ఇప్పిస్తామని లేదా నష్టాన్ని రికార్డు చేయడానికి డబ్బులు అడిగే గుర్తుతెలియని వ్యక్తులకు నగదు ఇవ్వవద్దు.', en: 'Never pay cash to unauthorized individuals promising inflated loss estimates or demanding inspection fees.' }
      },
      {
        title: { te: 'క్లెయిమ్ రిలీజ్ కోసం ఫీజు అడిగే నకిలీ కాల్స్', en: 'Advance Fee Claim Settlement Calls' },
        desc: { te: 'లక్షల రూపాయల పంట పరిహారం మంజూరైందని, ముందుగా ప్రాసెసింగ్ ఫీజు లేదా టాక్స్ కట్టాలని చెప్పే మోసగాళ్ల మాటలు నమ్మకండి.', en: 'Fraudulent callers claiming a crop settlement is approved but requires advance processing fee deposits.' }
      },
      {
        title: { te: 'నకిలీ క్లెయిమ్ లింక్‌లు & వాట్సాప్ మెసేజ్‌లు', en: 'Fake Compensation Links & Phishing SMS' },
        desc: { te: '"మీ ఖాతాలో పంట బీమా జమ కావడానికి ఈ లింక్ క్లిక్ చేయండి" అంటూ వచ్చే అనుమానాస్పద లింక్‌లు లేదా QR కోడ్‌లను తెరవవద్దు.', en: 'Do not click on unverified SMS or WhatsApp links pretending to release crop insurance compensation.' }
      },
      {
        title: { te: 'నకిలీ యాప్‌లు మరియు వెబ్‌సైట్లు', en: 'Clone Websites & Fake Apps' },
        desc: { te: 'అధికారిక PMFBY పోర్టల్ (pmfby.gov.in) కాకుండా ఇతర నకిలీ సైట్లలో మీ బ్యాంక్ వివరాలు నమోదు చేయవద్దు.', en: 'Never enter banking credentials on unverified third-party clone websites mimicking PMFBY.' }
      }
    ],
    safetyRules: [
      {
        rule: { te: 'OTP, UPI పిన్ లేదా పాస్‌వర్డ్ ఎవరికీ చెప్పవద్దు', en: 'Never Share OTP, UPI PIN, or Passwords' },
        desc: { te: 'ఏ ప్రభుత్వ అధికారి లేదా బీమా సంస్థ కూడా మీ బ్యాంక్ పాస్‌వర్డ్, యూపీఐ పిన్ లేదా ఓటీపీని ఫోన్ ద్వారా అడగరు.', en: 'No genuine government officer or insurer will ever ask for your banking passwords, UPI PINs, or OTPs.' }
      },
      {
        rule: { te: 'తెలియని వ్యక్తులకు నగదు చెల్లించవద్దు', en: 'Never Pay Unknown Individuals' },
        desc: { te: 'క్లెయిమ్ త్వరగా ఇప్పిస్తామని లేదా పరిహారం పెంచుతామని చెప్పే ఎవరికీ ఎలాంటి రుసుము చెల్లించవద్దు.', en: 'Never pay an unknown person claiming they can release claims, increase compensation, or speed up payouts.' }
      },
      {
        rule: { te: 'అధికారిక మార్గాల్లో మాత్రమే సరిచూసుకోండి', en: 'Verify via Official PMFBY Channels' },
        desc: { te: 'ఏదైనా సమాచారాన్ని అధికారిక pmfby.gov.in పోర్టల్ లేదా కిసాన్ హెల్ప్‌లైన్ 14447 ద్వారా మాత్రమే నిర్ధారించుకోండి.', en: 'Verify crop insurance status strictly through official PMFBY or State Agriculture department channels.' }
      }
    ],
    cyberFraud: {
      title: { te: 'ఆర్థిక మోసం జరిగితే వెంటనే చేయవలసిన పనులు', en: 'In Case Financial Fraud Occurred — Immediate Actions' },
      bankAction: { te: 'బ్యాంకును సంప్రదించండి: మోసం జరిగిన వెంటనే మీ బ్యాంకుకు తెలిపి ఖాతా మరియు కార్డులను బ్లాక్ చేయించండి.', en: 'Contact Your Bank: Immediately notify your bank to freeze compromised accounts and block cards.' },
      cyberCrimeAction: {
        number: '1930',
        portal: 'cybercrime.gov.in',
        desc: { te: 'తక్షణమే నేషనల్ సైబర్ క్రైమ్ హెల్ప్‌లైన్ 1930 కు కాల్ చేయండి లేదా cybercrime.gov.in లో ఫిర్యాదు నమోదు చేయండి.', en: 'Call the National Cyber Crime Helpline 1930 immediately or lodge a complaint on cybercrime.gov.in.' }
      }
    }
  }
};

// Helper function to get flow data by type
export function getInsuranceData(type) {
  switch (type) {
    case 'life':
      return LIFE_INSURANCE_DATA;
    case 'health':
      return HEALTH_INSURANCE_DATA;
    case 'crop':
      return CROP_INSURANCE_DATA;
    default:
      return null;
  }
}
