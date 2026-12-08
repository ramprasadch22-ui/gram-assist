import React, { useState } from 'react';
import {
  ArrowLeft,
  Home,
  Search,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  RotateCcw,
  Sparkles
} from 'lucide-react';
import { AP_DISTRICTS } from '../data/districts';
import { matchSchemes } from '../utils/schemeMatcher';
import Toast from './Toast';
import LanguageSelector from './LanguageSelector';
import { useLanguage } from '../context/LanguageContext';
import '../styles/SchemeSearchFlow.css';

export default function SchemeSearchFlow({ onBack, onHome, onNavigate }) {
  const { language, t } = useLanguage();

  // Step 0: Intro screen
  // Step 1..8: The 8 basic questions
  // Step 9: Completion / Ready screen
  const [currentStep, setCurrentStep] = useState(0);

  // Profile data contract
  const [profile, setProfile] = useState({
    age: '',
    gender: '',
    residenceType: '',
    district: '',
    socialCategory: '',
    householdIncome: '',
    occupation: '',
    occupationOther: '',
    specialConditions: [],
    specialConditionsOther: ''
  });

  const [validationError, setValidationError] = useState('');
  const [districtSearch, setDistrictSearch] = useState('');
  const [toastMessage, setToastMessage] = useState('');

  // Total basic questions count
  const TOTAL_QUESTIONS = 8;

  // Options configuration (Bilingual)
  const genderOptions = [
    { id: 'male', label: language === 'te' ? 'పురుషుడు' : 'Male' },
    { id: 'female', label: language === 'te' ? 'మహిళ' : 'Female' },
    { id: 'other', label: language === 'te' ? 'ఇతర' : 'Other' },
    { id: 'prefer_not_to_say', label: language === 'te' ? 'చెప్పదలచుకోలేదు' : 'Prefer not to say' }
  ];

  const residenceOptions = [
    { id: 'rural', label: language === 'te' ? 'గ్రామీణ ప్రాంతం' : 'Rural area' },
    { id: 'urban', label: language === 'te' ? 'పట్టణ ప్రాంతం' : 'Urban area' }
  ];

  const socialCategoryOptions = [
    { id: 'sc', label: 'SC' },
    { id: 'st', label: 'ST' },
    { id: 'bc', label: 'BC' },
    { id: 'oc', label: 'OC' },
    { id: 'unknown', label: language === 'te' ? 'తెలియదు' : "Don't know" },
    { id: 'prefer_not_to_say', label: language === 'te' ? 'చెప్పదలచుకోలేదు' : 'Prefer not to say' }
  ];

  const incomeOptions = [
    { id: 'below_1lakh', label: language === 'te' ? '₹1 లక్ష లోపు' : 'Below ₹1 Lakh' },
    { id: '1_to_2lakh', label: language === 'te' ? '₹1–2 లక్షలు' : '₹1–2 Lakhs' },
    { id: '2_to_3lakh', label: language === 'te' ? '₹2–3 లక్షలు' : '₹2–3 Lakhs' },
    { id: '3_to_5lakh', label: language === 'te' ? '₹3–5 లక్షలు' : '₹3–5 Lakhs' },
    { id: 'above_5lakh', label: language === 'te' ? '₹5 లక్షల కంటే ఎక్కువ' : 'Above ₹5 Lakhs' },
    { id: 'unknown', label: language === 'te' ? 'తెలియదు' : "Don't know" },
    { id: 'prefer_not_to_say', label: language === 'te' ? 'చెప్పదలచుకోలేదు' : 'Prefer not to say' }
  ];

  const occupationOptions = [
    { id: 'farmer', label: language === 'te' ? 'రైతు' : 'Farmer' },
    { id: 'agri_labour', label: language === 'te' ? 'వ్యవసాయ కూలీ' : 'Agricultural Labourer' },
    { id: 'small_business', label: language === 'te' ? 'చిన్న వ్యాపారం / స్వయం ఉపాధి' : 'Small Business / Self Employed' },
    { id: 'employee', label: language === 'te' ? 'ఉద్యోగం' : 'Employed / Job' },
    { id: 'student', label: language === 'te' ? 'విద్యార్థి' : 'Student' },
    { id: 'homemaker', label: language === 'te' ? 'గృహిణి' : 'Homemaker' },
    { id: 'senior_not_working', label: language === 'te' ? 'వృద్ధుడు / ప్రస్తుతం పని చేయడం లేదు' : 'Senior / Not working' },
    { id: 'other', label: language === 'te' ? 'ఇతర' : 'Other' }
  ];

  const specialConditionOptions = [
    { id: 'disability', label: language === 'te' ? 'వైకల్యం ఉంది' : 'Person with Disability' },
    { id: 'widow', label: language === 'te' ? 'వితంతువు' : 'Widow' },
    { id: 'single_woman', label: language === 'te' ? 'ఒంటరి మహిళ' : 'Single Woman' },
    { id: 'student', label: language === 'te' ? 'విద్యార్థి' : 'Student' },
    { id: 'none', label: language === 'te' ? 'లేదు' : 'None' },
    { id: 'other', label: language === 'te' ? 'ఇతర' : 'Other' }
  ];

  // Age validation
  const validateAge = () => {
    const ageNum = parseInt(profile.age, 10);
    if (!profile.age || isNaN(ageNum)) {
      setValidationError(language === 'te' ? 'వయస్సు నమోదు చేయండి' : 'Please enter your age');
      return false;
    }
    if (ageNum < 1 || ageNum > 120) {
      setValidationError(language === 'te' ? 'దయచేసి సరైన వయస్సు (1–120) నమోదు చేయండి' : 'Please enter a valid age (1–120)');
      return false;
    }
    setValidationError('');
    return true;
  };

  const handleNext = () => {
    setValidationError('');

    // Step 1: Age validation
    if (currentStep === 1) {
      if (!validateAge()) return;
    }

    // Step 2: Gender validation
    if (currentStep === 2 && !profile.gender) {
      setValidationError(language === 'te' ? 'దయచేసి ఒక ఎంపికను ఎంచుకోండి' : 'Please select an option');
      return;
    }

    // Step 3: Residence validation
    if (currentStep === 3 && !profile.residenceType) {
      setValidationError(language === 'te' ? 'దయచేసి ఒక ఎంపికను ఎంచుకోండి' : 'Please select an option');
      return;
    }

    // Step 4: District validation
    if (currentStep === 4 && !profile.district) {
      setValidationError(language === 'te' ? 'దయచేసి మీ జిల్లాను ఎంచుకోండి' : 'Please select your district');
      return;
    }

    // Step 5: Social Category validation
    if (currentStep === 5 && !profile.socialCategory) {
      setValidationError(language === 'te' ? 'దయచేసి ఒక ఎంపికను ఎంచుకోండి' : 'Please select an option');
      return;
    }

    // Step 6: Income validation
    if (currentStep === 6 && !profile.householdIncome) {
      setValidationError(language === 'te' ? 'దయచేసి ఒక ఎంపికను ఎంచుకోండి' : 'Please select an option');
      return;
    }

    // Step 7: Occupation validation
    if (currentStep === 7) {
      if (!profile.occupation) {
        setValidationError(language === 'te' ? 'దయచేసి మీ వృత్తిని ఎంచుకోండి' : 'Please select your occupation');
        return;
      }
      if (profile.occupation === 'other' && !profile.occupationOther.trim()) {
        setValidationError(language === 'te' ? 'దయచేసి మీ వృత్తి వివరాలను రాయండి' : 'Please specify your occupation');
        return;
      }
    }

    // Step 8: Special Conditions validation
    if (currentStep === 8) {
      if (profile.specialConditions.length === 0) {
        setValidationError(language === 'te' ? 'దయచేసి కనీసం ఒక ఎంపికను ఎంచుకోండి' : 'Please select at least one option');
        return;
      }
      if (
        profile.specialConditions.includes('other') &&
        !profile.specialConditionsOther.trim()
      ) {
        setValidationError(language === 'te' ? 'దయచేసి మీ పరిస్థితి వివరాలను రాయండి' : 'Please specify your condition');
        return;
      }
    }

    // Advance step
    if (currentStep < 9) {
      setCurrentStep((prev) => prev + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handlePrev = () => {
    setValidationError('');
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      onBack();
    }
  };

  const handleToggleSpecialCondition = (id) => {
    setValidationError('');
    setProfile((prev) => {
      let updated = [...prev.specialConditions];

      if (id === 'none') {
        return {
          ...prev,
          specialConditions: ['none'],
          specialConditionsOther: ''
        };
      }

      // If selecting something other than none, remove 'none'
      updated = updated.filter((item) => item !== 'none');

      if (updated.includes(id)) {
        updated = updated.filter((item) => item !== id);
        return {
          ...prev,
          specialConditions: updated,
          specialConditionsOther: id === 'other' ? '' : prev.specialConditionsOther
        };
      } else {
        updated.push(id);
        return { ...prev, specialConditions: updated };
      }
    });
  };

  // Filter districts based on search
  const filteredDistricts = AP_DISTRICTS.filter((d) => {
    const q = districtSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      d.name_te.toLowerCase().includes(q) ||
      d.name_en.toLowerCase().includes(q)
    );
  });

  return (
    <div className="scheme-search-wrapper">
      {/* Top Header */}
      <header className="scheme-search-header">
        <div className="scheme-search-header-inner">
          <div className="header-left-group">
            <button
              type="button"
              className="nav-icon-btn"
              onClick={handlePrev}
              aria-label={`${t('back')} / Back`}
            >
              <ArrowLeft size={24} />
            </button>
            <h1 className="nav-title">{t('schemeSearchTitle')}</h1>
          </div>

          <div className="header-right-group">
            <LanguageSelector />
            <button
              type="button"
              className="nav-icon-btn"
              onClick={onHome}
              aria-label={`${t('home')} / Home Screen`}
            >
              <Home size={24} />
            </button>
          </div>
        </div>
      </header>

      {/* Main Flow Container */}
      <main className="scheme-search-container">
        {/* Step 0: Introduction Screen */}
        {currentStep === 0 && (
          <div className="flow-card-box intro-content">
            <div className="intro-icon-circle" aria-hidden="true">
              <Search size={38} strokeWidth={2.4} />
            </div>

            <h2 className="intro-title">{t('schemeSearchTitle')}</h2>

            <p className="intro-desc">
              {language === 'te'
                ? 'మీకు సరైన ప్రభుత్వ పథకాలను గుర్తించడానికి కొన్ని ప్రాథమిక వివరాలు అడుగుతాము.'
                : 'We will ask a few basic questions to help identify suitable government schemes for you.'}
            </p>

            <button
              type="button"
              className="btn-primary"
              onClick={() => setCurrentStep(1)}
            >
              {language === 'te' ? 'ప్రారంభిద్దాం' : 'Get Started'}
              <ChevronRight size={22} />
            </button>
          </div>
        )}

        {/* Steps 1..8: Structured Details Questions */}
        {currentStep >= 1 && currentStep <= TOTAL_QUESTIONS && (
          <div className="flow-card-box">
            {/* Step & Progress Header */}
            <div className="step-header">
              <div className="step-meta-row">
                <span className="step-pill">
                  {language === 'te'
                    ? `దశ ${currentStep} / ${TOTAL_QUESTIONS}`
                    : `Step ${currentStep} of ${TOTAL_QUESTIONS}`}
                </span>
              </div>
              <div className="progress-track" aria-hidden="true">
                <div
                  className="progress-fill"
                  style={{ width: `${(currentStep / TOTAL_QUESTIONS) * 100}%` }}
                />
              </div>
            </div>

            {/* Validation Message */}
            {validationError && (
              <div className="validation-error" role="alert">
                <AlertCircle size={18} />
                <span>{validationError}</span>
              </div>
            )}

            {/* QUESTION 1: AGE */}
            {currentStep === 1 && (
              <>
                <h2 className="question-heading">{t('qAge')}</h2>
                <div className="age-input-group">
                  <input
                    type="number"
                    min="1"
                    max="120"
                    className="age-input"
                    placeholder="25"
                    value={profile.age}
                    onChange={(e) => {
                      setValidationError('');
                      setProfile({ ...profile, age: e.target.value });
                    }}
                    autoFocus
                    aria-label={t('qAge')}
                  />
                  <p className="question-hint">
                    {language === 'te' ? 'వయస్సును సంవత్సరాలలో నమోదు చేయండి' : 'Enter age in completed years'}
                  </p>
                </div>
              </>
            )}

            {/* QUESTION 2: GENDER */}
            {currentStep === 2 && (
              <>
                <h2 className="question-heading">{t('qGender')}</h2>
                <div className="options-grid" role="radiogroup">
                  {genderOptions.map((opt) => {
                    const isSelected = profile.gender === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        className={`option-btn ${isSelected ? 'selected' : ''}`}
                        onClick={() => {
                          setValidationError('');
                          setProfile({ ...profile, gender: opt.id });
                        }}
                      >
                        <span>{opt.label}</span>
                        <div className="option-check-circle">
                          {isSelected && <Check size={16} strokeWidth={3} />}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {/* QUESTION 3: RESIDENCE TYPE */}
            {currentStep === 3 && (
              <>
                <h2 className="question-heading">{t('qResidence')}</h2>
                <div className="options-grid" role="radiogroup">
                  {residenceOptions.map((opt) => {
                    const isSelected = profile.residenceType === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        className={`option-btn ${isSelected ? 'selected' : ''}`}
                        onClick={() => {
                          setValidationError('');
                          setProfile({ ...profile, residenceType: opt.id });
                        }}
                      >
                        <span>{opt.label}</span>
                        <div className="option-check-circle">
                          {isSelected && <Check size={16} strokeWidth={3} />}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {/* QUESTION 4: DISTRICT */}
            {currentStep === 4 && (
              <>
                <h2 className="question-heading">{t('qDistrict')}</h2>
                <p className="question-hint">
                  {language === 'te' ? 'ఆంధ్రప్రదేశ్ జిల్లాల జాబితా' : 'List of Andhra Pradesh districts'}
                </p>

                <div className="district-search-box">
                  <Search size={20} className="district-search-icon" />
                  <input
                    type="text"
                    className="district-search-input"
                    placeholder={
                      language === 'te'
                        ? 'జిల్లా పేరు వెతకండి (ఉదా: గుంటూరు)...'
                        : 'Search district name (e.g. Guntur)...'
                    }
                    value={districtSearch}
                    onChange={(e) => setDistrictSearch(e.target.value)}
                    aria-label={t('selectDistrict')}
                  />
                </div>

                <div className="district-list-scroll" role="listbox">
                  {filteredDistricts.map((dist) => {
                    const isSelected = profile.district === dist.id;
                    return (
                      <button
                        key={dist.id}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        className={`district-item-btn ${isSelected ? 'selected' : ''}`}
                        onClick={() => {
                          setValidationError('');
                          setProfile({ ...profile, district: dist.id });
                        }}
                      >
                        <span>{language === 'te' ? dist.name_te : dist.name_en}</span>
                        <span className="district-subtext">
                          {language === 'te' ? dist.name_en : dist.name_te}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {/* QUESTION 5: SOCIAL CATEGORY */}
            {currentStep === 5 && (
              <>
                <h2 className="question-heading">{t('qSocialCategory')}</h2>
                <p className="question-hint">
                  {language === 'te'
                    ? 'వర్గం ఆధారిత పథకాలను గుర్తించడానికి ఉపయోగపడుతుంది'
                    : 'Helps identify category-specific welfare schemes'}
                </p>
                <div className="options-grid" role="radiogroup">
                  {socialCategoryOptions.map((opt) => {
                    const isSelected = profile.socialCategory === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        className={`option-btn ${isSelected ? 'selected' : ''}`}
                        onClick={() => {
                          setValidationError('');
                          setProfile({ ...profile, socialCategory: opt.id });
                        }}
                      >
                        <span>{opt.label}</span>
                        <div className="option-check-circle">
                          {isSelected && <Check size={16} strokeWidth={3} />}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {/* QUESTION 6: HOUSEHOLD INCOME */}
            {currentStep === 6 && (
              <>
                <h2 className="question-heading">{t('qIncome')}</h2>
                <p className="question-hint">
                  {language === 'te' ? 'సుమారుగా చెప్పవచ్చు' : 'Approximate estimate is sufficient'}
                </p>
                <div className="options-grid" role="radiogroup">
                  {incomeOptions.map((opt) => {
                    const isSelected = profile.householdIncome === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        className={`option-btn ${isSelected ? 'selected' : ''}`}
                        onClick={() => {
                          setValidationError('');
                          setProfile({ ...profile, householdIncome: opt.id });
                        }}
                      >
                        <span>{opt.label}</span>
                        <div className="option-check-circle">
                          {isSelected && <Check size={16} strokeWidth={3} />}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {/* QUESTION 7: OCCUPATION */}
            {currentStep === 7 && (
              <>
                <h2 className="question-heading">{t('qOccupation')}</h2>
                <div className="options-grid" role="radiogroup">
                  {occupationOptions.map((opt) => {
                    const isSelected = profile.occupation === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        className={`option-btn ${isSelected ? 'selected' : ''}`}
                        onClick={() => {
                          setValidationError('');
                          setProfile({ ...profile, occupation: opt.id });
                        }}
                      >
                        <span>{opt.label}</span>
                        <div className="option-check-circle">
                          {isSelected && <Check size={16} strokeWidth={3} />}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {profile.occupation === 'other' && (
                  <div className="other-input-container">
                    <label htmlFor="occ-other" className="question-hint">
                      {language === 'te' ? 'మీ వృత్తి లేదా ప్రస్తుత స్థితిని రాయండి:' : 'Please specify your occupation:'}
                    </label>
                    <input
                      id="occ-other"
                      type="text"
                      className="other-text-input"
                      placeholder={language === 'te' ? 'మీ వృత్తి...' : 'Your occupation...'}
                      value={profile.occupationOther}
                      onChange={(e) =>
                        setProfile({ ...profile, occupationOther: e.target.value })
                      }
                    />
                  </div>
                )}
              </>
            )}

            {/* QUESTION 8: SPECIAL CONDITIONS */}
            {currentStep === 8 && (
              <>
                <h2 className="question-heading">{t('qConditions')}</h2>
                <p className="question-hint">
                  {language === 'te' ? 'ఒకటి కంటే ఎక్కువ ఎంచుకోవచ్చు' : 'You can select multiple options'}
                </p>
                <div className="options-grid">
                  {specialConditionOptions.map((opt) => {
                    const isSelected = profile.specialConditions.includes(opt.id);
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={isSelected}
                        className={`option-btn multi ${isSelected ? 'selected' : ''}`}
                        onClick={() => handleToggleSpecialCondition(opt.id)}
                      >
                        <span>{opt.label}</span>
                        <div className="option-check-circle">
                          {isSelected && <Check size={16} strokeWidth={3} />}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {profile.specialConditions.includes('other') && (
                  <div className="other-input-container">
                    <label htmlFor="cond-other" className="question-hint">
                      {language === 'te' ? 'మీ పరిస్థితి వివరాలు రాయండి:' : 'Please specify your condition:'}
                    </label>
                    <input
                      id="cond-other"
                      type="text"
                      className="other-text-input"
                      placeholder={language === 'te' ? 'పరిస్థితి...' : 'Condition...'}
                      value={profile.specialConditionsOther}
                      onChange={(e) =>
                        setProfile({ ...profile, specialConditionsOther: e.target.value })
                      }
                    />
                  </div>
                )}
              </>
            )}

            {/* Navigation buttons: Prev / Next */}
            <div className="flow-action-bar">
              <button
                type="button"
                className="btn-secondary"
                onClick={handlePrev}
              >
                <ChevronLeft size={20} />
                {t('previous')}
              </button>

              <button
                type="button"
                className="btn-primary"
                onClick={handleNext}
              >
                {t('next')}
                <ChevronRight size={20} />
              </button>
            </div>
          </div>
        )}

        {/* Step 9: Matched Results Screen */}
        {currentStep === 9 && (() => {
          const matches = matchSchemes(profile, language);

          return (
            <div className="flow-card-box completed-card">
              <div className="completed-icon-circle" aria-hidden="true">
                <Sparkles size={40} strokeWidth={2.4} />
              </div>

              <h2 className="completed-title">
                {language === 'te' ? 'మీ వివరాలకు సరిపోలే సూచనా పథకాలు' : 'Suggested Schemes Based On Your Profile'}
              </h2>

              <p className="completed-desc">
                {language === 'te'
                  ? 'గమనిక: ఇది కేవలం ప్రాథమిక సూచన మాత్రమే. అంతిమ అర్హతను సచివాలయ అధికారులు నిర్ధారిస్తారు.'
                  : 'Note: This is an indicative suggestion only. Official eligibility is verified by local authorities.'}
              </p>

              <div className="matched-schemes-list">
                {matches.map((item) => (
                  <div key={item.id} className="matched-scheme-card">
                    <div className="matched-scheme-header">
                      <div>
                        <span className="matched-scheme-category-badge">{item.category}</span>
                        <h3 className="matched-scheme-title">{item.name}</h3>
                      </div>
                    </div>

                    {item.description && (
                      <p className="matched-scheme-desc">{item.description}</p>
                    )}
                    <p className="matched-scheme-note">{item.relevanceNote}</p>
                    <p className="matched-scheme-guidance">{item.verificationNote}</p>

                    <div className="matched-card-actions">
                      <button
                        type="button"
                        className="btn-primary"
                        onClick={() => {
                          if (onNavigate) {
                            onNavigate('scheme_documents_benefits', { schemeId: item.id });
                          } else {
                            setToastMessage(language === 'te' ? 'పథకాల పేజీకి వెళ్లండి.' : 'Navigate to Schemes page.');
                          }
                        }}
                      >
                        {language === 'te' ? 'పథకం వివరాలు చూడండి' : 'View Scheme Details'}
                        <ChevronRight size={20} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="match-footer-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => {
                    setCurrentStep(1);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                >
                  <RotateCcw size={18} />
                  {language === 'te' ? 'మళ్లీ తనిఖీ చేయండి' : 'Start Over'}
                </button>

                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => {
                    if (onNavigate) {
                      onNavigate('scheme_documents_benefits');
                    }
                  }}
                >
                  {language === 'te' ? 'అన్ని పథకాలు చూడండి' : 'Browse All Schemes'}
                </button>
              </div>
            </div>
          );
        })()}
      </main>

      {/* Trust & Boundary Footer */}
      <footer className="site-footer">
        <p className="footer-note">
          {t('footerNote')}
        </p>
        <p className="footer-disclaimer">
          {t('footerDisclaimer')}
        </p>
      </footer>

      <Toast message={toastMessage} onClose={() => setToastMessage('')} />
    </div>
  );
}
