// Generic, Broad Scheme Matcher Utility for GramAssist Find Scheme Flow
// Evaluates demographic profile from the 8 basic questions declaratively against scheme.matchingRules.
// IMPORTANT: NEVER claims definite eligibility ("You are definitely eligible").
// Broadly filters: "Based on the information provided, this scheme may be relevant to you."

import { SCHEMES_CATALOG } from '../data/prototypeSchemes.js';

/**
 * Evaluates whether a scheme's matchingRules are compatible with the user's profile.
 * Only evaluates a rule when that rule is explicitly defined in matchingRules.
 */
function evaluateSchemeRules(scheme, profile) {
  const rules = scheme.matchingRules;

  // If a scheme has no rules specified, it is treated as a universal/general scheme
  if (!rules || typeof rules !== 'object' || Object.keys(rules).length === 0) {
    return true;
  }

  const ageNum = parseInt(profile?.age, 10);
  const hasValidAge = !isNaN(ageNum);
  const userGender = profile?.gender || '';
  const userResidence = profile?.residenceType || '';
  const userDistrict = profile?.district || '';
  const userSocial = profile?.socialCategory || '';
  const userOccupation = profile?.occupation || '';
  const occupationOther = (profile?.occupationOther || '').toLowerCase();
  const userSpecialConditions = Array.isArray(profile?.specialConditions)
    ? profile.specialConditions.filter((c) => c !== 'none')
    : [];

  // 1. GENDER FILTER: Only filter if rule is defined and user selected a specific gender
  if (rules.gender) {
    const allowedGenders = Array.isArray(rules.gender) ? rules.gender : [rules.gender];
    if (userGender && userGender !== 'prefer_not_to_say' && userGender !== 'other') {
      if (!allowedGenders.includes(userGender)) {
        return false;
      }
    }
  }

  // 2. RESIDENCE FILTER: Only filter if rule is defined
  if (rules.residence) {
    const allowedResidence = Array.isArray(rules.residence) ? rules.residence : [rules.residence];
    if (userResidence && !allowedResidence.includes(userResidence)) {
      return false;
    }
  }

  // 3. DISTRICT FILTER: Only filter if rule is defined
  if (rules.districts) {
    const allowedDistricts = Array.isArray(rules.districts) ? rules.districts : [rules.districts];
    if (userDistrict && !allowedDistricts.includes(userDistrict)) {
      return false;
    }
  }

  // 4. SOCIAL CATEGORY FILTER: Only filter if rule is defined
  if (rules.socialCategory) {
    const allowedSocial = Array.isArray(rules.socialCategory) ? rules.socialCategory : [rules.socialCategory];
    if (userSocial && userSocial !== 'other' && !allowedSocial.includes(userSocial)) {
      return false;
    }
  }

  // 5. MAX INCOME FILTER: Only filter if rule is defined and user indicates higher income
  const maxIncome = rules.maxIncome || rules.incomeMax;
  if (typeof maxIncome === 'number') {
    const incomeUpperBounds = {
      below_50k: 50000,
      below_1lakh: 100000,
      '1_to_2lakh': 200000,
      '2_to_3lakh': 300000,
      '3_to_5lakh': 500000,
      above_5lakh: 1000000
    };
    const userIncomeBound = incomeUpperBounds[profile?.householdIncome];
    if (typeof userIncomeBound === 'number' && userIncomeBound > maxIncome) {
      return false;
    }
  }

  // 6. MAX AGE FILTER: Only filter if rule is defined
  if (typeof rules.maxAge === 'number' && hasValidAge) {
    if (ageNum > rules.maxAge) {
      return false;
    }
  }

  // 7. TARGET CRITERIA: minAge, occupations, specialConditions
  const hasMinAgeRule = typeof rules.minAge === 'number';
  const hasOccupationsRule = Array.isArray(rules.occupations) && rules.occupations.length > 0;
  const hasSpecialConditionsRule = Array.isArray(rules.specialConditions) && rules.specialConditions.length > 0;

  // If no specific target criteria are set, scheme passes
  if (!hasMinAgeRule && !hasOccupationsRule && !hasSpecialConditionsRule) {
    return true;
  }

  // Check special conditions match
  const matchesSpecialCondition =
    hasSpecialConditionsRule &&
    userSpecialConditions.some((cond) => rules.specialConditions.includes(cond));

  if (matchesSpecialCondition) {
    return true;
  }

  // Check occupation match (including keywords in occupationOther)
  const matchesOccupation =
    hasOccupationsRule &&
    (rules.occupations.includes(userOccupation) ||
      (userOccupation === 'other' &&
        rules.occupations.some(
          (occ) =>
            occupationOther.includes(occ.toLowerCase()) ||
            (occ === 'weaver' && (occupationOther.includes('చేనేత') || occupationOther.includes('weaver'))) ||
            (occ === 'fisherman' && (occupationOther.includes('మత్స్య') || occupationOther.includes('fish')))
        )));

  // Check minAge match
  const matchesMinAge = hasMinAgeRule && hasValidAge && ageNum >= rules.minAge;

  // When a multi-track welfare scheme defines both minAge and specialConditions (or occupations):
  // Meeting any of the qualifying tracks makes the user a candidate
  if (hasMinAgeRule && (hasSpecialConditionsRule || hasOccupationsRule)) {
    return matchesMinAge || matchesSpecialCondition || matchesOccupation;
  }

  // When scheme specifies occupation rule
  if (hasOccupationsRule) {
    if (hasMinAgeRule) {
      return matchesOccupation && (!hasValidAge || ageNum >= rules.minAge);
    }
    return matchesOccupation;
  }

  // When scheme specifies only minAge
  if (hasMinAgeRule) {
    return !hasValidAge || ageNum >= rules.minAge;
  }

  // When scheme specifies only specialConditions
  if (hasSpecialConditionsRule) {
    return matchesSpecialCondition;
  }

  return true;
}

export function matchSchemes(profile, language = 'te', options = { allowFallback: true }) {
  const isTe = language === 'te';
  const allowFallback = options?.allowFallback !== false;
  const isScholarships = options?.category === 'scholarships' || profile?.targetCategory === 'scholarships';
  const userEducation = profile?.educationLevel || '';
  const matches = [];

  for (const scheme of SCHEMES_CATALOG) {
    if (isScholarships) {
      const isStudentScheme =
        scheme.id === 'post_matric_scholarship' ||
        scheme.id === 'thalliki_vandanam' ||
        scheme.id === 'nmmss' ||
        scheme.matchingRules?.occupations?.includes('student') ||
        scheme.matchingRules?.specialConditions?.includes('student');

      if (!isStudentScheme) {
        continue;
      }

      if (userEducation === 'school' && scheme.id === 'post_matric_scholarship') {
        continue;
      }

      if (userEducation === 'college' && scheme.id === 'nmmss') {
        continue;
      }
    }

    if (evaluateSchemeRules(scheme, profile)) {
      matches.push({
        id: scheme.id,
        name: scheme.name[language] || scheme.name.en,
        category: scheme.category[language] || scheme.category.en,
        description: scheme.description[language] || scheme.description.en,
        mainBenefit: scheme.mainBenefit[language] || scheme.mainBenefit.en,
        relevanceNote: isTe
          ? 'మీరు అందించిన వివరాల ఆధారంగా ఈ పథకం మీకు సంబంధించినది కావచ్చు.'
          : 'Based on the information provided, this scheme may be relevant to you.',
        verificationNote: isTe
          ? 'అంతిమ అర్హతను సంబంధిత అధికారులు ధృవీకరిస్తారు.'
          : 'Final eligibility is verified by the concerned authority.'
      });
    }
  }

  // If scholarship search for intermediate students, ensure post_matric and thalliki_vandanam are prioritized
  if (isScholarships && userEducation === 'intermediate' && matches.length > 1) {
    matches.sort((a, b) => {
      const order = { post_matric_scholarship: 1, thalliki_vandanam: 2, nmmss: 3 };
      return (order[a.id] || 99) - (order[b.id] || 99);
    });
  }

  // Fallback: If no scheme matched and fallback is allowed, provide the first broad general scheme in catalog
  if (allowFallback && matches.length === 0 && SCHEMES_CATALOG.length > 0) {
    const generalScheme =
      SCHEMES_CATALOG.find((s) => !s.matchingRules || Object.keys(s.matchingRules).length === 0) ||
      SCHEMES_CATALOG[0];

    matches.push({
      id: generalScheme.id,
      name: generalScheme.name[language] || generalScheme.name.en,
      category: generalScheme.category[language] || generalScheme.category.en,
      description: generalScheme.description[language] || generalScheme.description.en,
      mainBenefit: generalScheme.mainBenefit[language] || generalScheme.mainBenefit.en,
      relevanceNote: isTe
        ? 'మీరు అందించిన వివరాల ఆధారంగా ఈ పథకం మీకు సంబంధించినది కావచ్చు.'
        : 'Based on the information provided, this scheme may be relevant to you.',
      verificationNote: isTe
        ? 'అంతిమ అర్హతను సంబంధిత అధికారులు ధృవీకరిస్తారు.'
        : 'Final eligibility is verified by the concerned authority.'
    });
  }

  return matches;
}
