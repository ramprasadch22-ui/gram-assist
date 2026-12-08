import React, { useState } from 'react';
import {
  ArrowLeft,
  Home,
  Shield,
  Layers,
  Search,
  Settings,
  FileText,
  AlertTriangle,
  ShieldAlert,
  CheckCircle2,
  Info,
  Clock,
  PhoneCall,
  ExternalLink,
  Users,
  AlertCircle
} from 'lucide-react';
import VoiceButton from './VoiceButton';
import Toast from './Toast';
import LanguageSelector from './LanguageSelector';
import { useLanguage } from '../context/LanguageContext';
import { LIFE_INSURANCE_DATA } from '../data/insurancePrototype';
import '../styles/BankingFlows.css';
import '../styles/InsuranceFlows.css';

export default function LifeInsuranceFlow({ onBack, onHome }) {
  const { language, t, resolveText } = useLanguage();

  // view: 'hub' | 'basics' | 'types' | 'before_you_buy' | 'policy_maintenance' | 'claim_after_death' | 'claim_complaint_problem' | 'insurance_fraud_safety'
  const [view, setView] = useState('hub');
  const [selectedTypeTab, setSelectedTypeTab] = useState('term_insurance');
  const [toastMessage, setToastMessage] = useState('');

  const data = LIFE_INSURANCE_DATA;

  const handleVoiceClick = () => {
    setToastMessage(t('voiceComingSoon', 'వాయిస్ సహాయం త్వరలో అందుబాటులోకి వస్తుంది.'));
  };

  const handleBack = () => {
    if (view !== 'hub') {
      setView('hub');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      onBack();
    }
  };

  const navigateTo = (targetView) => {
    setView(targetView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const getOptionIcon = (id) => {
    switch (id) {
      case 'basics':
        return <Shield size={26} strokeWidth={2.2} />;
      case 'types':
        return <Layers size={26} strokeWidth={2.2} />;
      case 'before_you_buy':
        return <Search size={26} strokeWidth={2.2} />;
      case 'policy_maintenance':
        return <Settings size={26} strokeWidth={2.2} />;
      case 'claim_after_death':
        return <FileText size={26} strokeWidth={2.2} />;
      case 'claim_complaint_problem':
        return <AlertTriangle size={26} strokeWidth={2.2} />;
      case 'insurance_fraud_safety':
        return <ShieldAlert size={26} strokeWidth={2.2} />;
      default:
        return <Info size={26} strokeWidth={2.2} />;
    }
  };

  return (
    <div className="banking-flow-wrapper">
      {/* Top Header */}
      <header className="banking-flow-header">
        <div className="banking-flow-header-inner">
          <div className="header-left-group">
            <button
              type="button"
              className="nav-icon-btn"
              onClick={handleBack}
              aria-label={t('nav.back', 'వెనుకకు / Back')}
            >
              <ArrowLeft size={24} />
            </button>
            <h1 className="nav-title">
              {language === 'te' ? 'జీవిత బీమా' : 'Life Insurance'}
            </h1>
          </div>
          <div className="header-right-group">
            <LanguageSelector />
            <button
              type="button"
              className="nav-icon-btn"
              onClick={onHome}
              aria-label={t('nav.home', 'హోమ్ / Home')}
            >
              <Home size={24} />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="banking-flow-container">
        {/* ================================================================= */}
        {/* 1. Hub / 7-Card Grid View                                         */}
        {/* ================================================================= */}
        {view === 'hub' && (
          <>
            <section className="banking-flow-hero">
              <div
                className="banking-flow-hero-icon"
                aria-hidden="true"
                style={{ backgroundColor: 'var(--primary-light)', borderColor: 'var(--primary-border)' }}
              >
                <Users size={36} strokeWidth={2.3} color="var(--primary-color)" />
              </div>
              <h2 className="banking-flow-heading">
                {language === 'te' ? 'జీవిత బీమా' : 'Life Insurance'}
              </h2>
              <p className="banking-flow-question">
                {language === 'te' ? 'మీకు ఏ మార్గదర్శకత్వం కావాలి?' : 'What guidance do you need?'}
              </p>

              <div className="banking-flow-voice-wrapper">
                <VoiceButton
                  onClick={handleVoiceClick}
                  label={t('voice.speak', 'మాట్లాడండి')}
                  supportingText={resolveText(data.heroVoiceSupporting)}
                  showTapCue={false}
                />
              </div>
            </section>

            {/* 7 Hub Options Grid */}
            <div className="insurance-hub-grid" role="list">
              {data.options.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className="insurance-card"
                  onClick={() => navigateTo(opt.id)}
                  aria-label={`${resolveText(opt.title)} - ${resolveText(opt.subtitle)}`}
                >
                  <div className="insurance-card-icon" aria-hidden="true">
                    {getOptionIcon(opt.id)}
                  </div>
                  <h3 className="insurance-card-title">{resolveText(opt.title)}</h3>
                  <p className="insurance-card-subtitle">{resolveText(opt.subtitle)}</p>
                </button>
              ))}
            </div>
          </>
        )}

        {/* ================================================================= */}
        {/* 2. Topic 1: Life Insurance Basics                                 */}
        {/* ================================================================= */}
        {view === 'basics' && (
          <div className="insurance-detail-box">
            <button
              type="button"
              className="flow-back-pill"
              onClick={() => navigateTo('hub')}
            >
              <ArrowLeft size={16} /> {language === 'te' ? 'అన్ని అంశాలు' : 'All Topics'}
            </button>

            <header className="insurance-detail-header">
              <span className="insurance-detail-badge">
                <Shield size={16} /> {resolveText(data.basics.badge)}
              </span>
              <h2 className="insurance-detail-title">{resolveText(data.basics.title)}</h2>
              <p className="insurance-detail-subtitle">{resolveText(data.basics.subtitle)}</p>
            </header>

            {/* What is Life Insurance */}
            <div className="insurance-guidance-box">
              <h3 className="insurance-guidance-title">
                <Info size={20} /> {resolveText(data.basics.whatIsIt.title)}
              </h3>
              <p className="insurance-guidance-text">
                {resolveText(data.basics.whatIsIt.desc)}
              </p>
            </div>

            {/* Core Principles */}
            <div className="insurance-info-section">
              <h3 className="insurance-section-heading">
                <CheckCircle2 size={20} color="var(--primary-color)" />
                {language === 'te' ? 'జీవిత బీమా ఎందుకు అవసరం?' : 'Why is Life Insurance Essential?'}
              </h3>
              <div className="banking-grid-2">
                {data.basics.corePrinciples.map((item, idx) => (
                  <div key={idx} className="banking-info-card">
                    <h4 style={{ margin: '0 0 6px 0', fontSize: '16px', fontWeight: 700, color: 'var(--text-main)' }}>
                      {resolveText(item.title)}
                    </h4>
                    <p style={{ margin: 0, fontSize: '14px', color: 'var(--text-supporting)', lineHeight: 1.5 }}>
                      {resolveText(item.desc)}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Glossary of Terms */}
            <div className="insurance-info-section">
              <h3 className="insurance-section-heading">
                <FileText size={20} color="var(--primary-color)" />
                {language === 'te' ? 'ముఖ్యమైన పదాల అర్థాలు (Glossary)' : 'Key Terms You Must Know'}
              </h3>
              <ul className="insurance-bullet-list">
                {data.basics.terms.map((tItem, idx) => (
                  <li key={idx} className="insurance-bullet-item" style={{ flexDirection: 'column', gap: '4px', paddingBottom: '10px', borderBottom: '1px solid var(--border-soft)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <CheckCircle2 size={16} color="var(--primary-color)" />
                      <strong style={{ fontSize: '15px', color: 'var(--text-main)' }}>
                        {resolveText(tItem.term)}
                      </strong>
                    </div>
                    <p style={{ margin: '0 0 0 24px', fontSize: '14px', color: 'var(--text-supporting)', lineHeight: 1.5 }}>
                      {resolveText(tItem.desc)}
                    </p>
                  </li>
                ))}
              </ul>
            </div>

            {/* Alert note */}
            <div className="insurance-guidance-box amber">
              <h4 className="insurance-guidance-title">
                <AlertCircle size={20} /> {language === 'te' ? 'ముఖ్య గమనిక' : 'Important Note'}
              </h4>
              <p className="insurance-guidance-text">
                {resolveText(data.basics.alert)}
              </p>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* 3. Topic 2: Types of Life Insurance                               */}
        {/* ================================================================= */}
        {view === 'types' && (
          <div className="insurance-detail-box">
            <button
              type="button"
              className="flow-back-pill"
              onClick={() => navigateTo('hub')}
            >
              <ArrowLeft size={16} /> {language === 'te' ? 'అన్ని అంశాలు' : 'All Topics'}
            </button>

            <header className="insurance-detail-header">
              <span className="insurance-detail-badge">
                <Layers size={16} /> {resolveText(data.types.badge)}
              </span>
              <h2 className="insurance-detail-title">{resolveText(data.types.title)}</h2>
              <p className="insurance-detail-subtitle">{resolveText(data.types.subtitle)}</p>
            </header>

            {/* Quick selector tabs */}
            <div className="banking-subtabs" role="tablist">
              {data.types.categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={selectedTypeTab === cat.id}
                  className={`banking-subtab-btn ${selectedTypeTab === cat.id ? 'active' : ''}`}
                  onClick={() => setSelectedTypeTab(cat.id)}
                >
                  {cat.id === 'pmjjby' ? 'PMJJBY' : cat.id === 'rpli' ? 'RPLI' : resolveText(cat.name).split('(')[0].trim()}
                </button>
              ))}
            </div>

            {/* Active category details */}
            {(() => {
              const cat = data.types.categories.find(c => c.id === selectedTypeTab) || data.types.categories[0];
              return (
                <div className="insurance-info-section" style={{ gap: '16px' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <h3 style={{ margin: 0, fontSize: '20px', fontWeight: 700, color: 'var(--text-main)' }}>
                        {resolveText(cat.name)}
                      </h3>
                      <span className="insurance-detail-badge" style={{ margin: 0, fontSize: '13px' }}>
                        {resolveText(cat.categoryType)}
                      </span>
                    </div>
                    <p style={{ margin: 0, fontSize: '15px', color: 'var(--text-supporting)' }}>
                      {resolveText(cat.whatItIs)}
                    </p>
                  </div>

                  <div className="banking-grid-2">
                    <div className="banking-info-card">
                      <div className="insurance-field-label">
                        {language === 'te' ? 'మరణిస్తే లభించే పరిహారం (Death Benefit)' : 'Payout on Death'}
                      </div>
                      <p className="insurance-field-value">{resolveText(cat.deathPayout)}</p>
                    </div>

                    <div className="banking-info-card">
                      <div className="insurance-field-label">
                        {language === 'te' ? 'జీవించి ఉంటే లభించేది (Survival / Maturity)' : 'Survival / Maturity Benefit'}
                      </div>
                      <p className="insurance-field-value">{resolveText(cat.survivalPayout)}</p>
                    </div>

                    <div className="banking-info-card">
                      <div className="insurance-field-label">
                        {language === 'te' ? 'ప్రీమియం ఖర్చు స్థాయి' : 'Premium Cost'}
                      </div>
                      <p className="insurance-field-value">{resolveText(cat.premiumCost)}</p>
                    </div>

                    <div className="banking-info-card">
                      <div className="insurance-field-label">
                        {language === 'te' ? 'ఎవరికి అనుకూలం?' : 'Who It Is For'}
                      </div>
                      <p className="insurance-field-value">{resolveText(cat.whoItIsFor)}</p>
                    </div>
                  </div>

                  {cat.specialRule && (
                    <div className="insurance-guidance-box amber">
                      <h4 className="insurance-guidance-title">
                        <AlertTriangle size={18} /> {language === 'te' ? 'ప్రత్యేక నిబంధన' : 'Important Scheme Rule'}
                      </h4>
                      <p className="insurance-guidance-text">
                        {resolveText(cat.specialRule)}
                      </p>
                    </div>
                  )}
                </div>
              );
            })()}

            {/* Comparison Advice */}
            <div className="insurance-guidance-box blue">
              <h4 className="insurance-guidance-title">
                <Info size={18} /> {language === 'te' ? 'గ్రామీణ పౌరులకు సలహా' : 'Guidance for Citizens'}
              </h4>
              <p className="insurance-guidance-text">
                {resolveText(data.types.note)}
              </p>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* 4. Topic 3: Before You Buy                                        */}
        {/* ================================================================= */}
        {view === 'before_you_buy' && (
          <div className="insurance-detail-box">
            <button
              type="button"
              className="flow-back-pill"
              onClick={() => navigateTo('hub')}
            >
              <ArrowLeft size={16} /> {language === 'te' ? 'అన్ని అంశాలు' : 'All Topics'}
            </button>

            <header className="insurance-detail-header">
              <span className="insurance-detail-badge">
                <Search size={16} /> {resolveText(data.beforeYouBuy.badge)}
              </span>
              <h2 className="insurance-detail-title">{resolveText(data.beforeYouBuy.title)}</h2>
              <p className="insurance-detail-subtitle">{resolveText(data.beforeYouBuy.subtitle)}</p>
            </header>

            {/* Checklist */}
            <div className="insurance-info-section">
              <h3 className="insurance-section-heading">
                <CheckCircle2 size={20} color="var(--primary-color)" />
                {language === 'te' ? 'పాలసీ కొనేముందు తప్పక తనిఖీ చేయాల్సిన 6 విషయాలు' : '6 Crucial Checks Before Buying a Policy'}
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {data.beforeYouBuy.checklist.map((chk, idx) => (
                  <div key={idx} className="banking-step-card">
                    <div className="banking-step-number">{idx + 1}</div>
                    <div className="banking-step-text">
                      <h4 className="banking-step-title">{resolveText(chk.title)}</h4>
                      <p className="banking-step-desc">{resolveText(chk.desc)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Document Notice */}
            <div className="insurance-guidance-box blue">
              <h4 className="insurance-guidance-title">
                <FileText size={18} /> {resolveText(data.beforeYouBuy.documentsNote.title)}
              </h4>
              <p className="insurance-guidance-text">
                {resolveText(data.beforeYouBuy.documentsNote.desc)}
              </p>
            </div>

            {/* Typical Documents Breakdown */}
            <div className="insurance-info-section">
              <h3 className="insurance-section-heading">
                <FileText size={20} color="var(--primary-color)" />
                {language === 'te' ? 'సాధారణంగా అడిగే పత్రాలు' : 'Typically Required Documents'}
              </h3>
              <div className="banking-grid-2">
                {data.beforeYouBuy.typicalDocs.map((doc, idx) => (
                  <div key={idx} className="banking-info-card">
                    <div className="insurance-field-label">{resolveText(doc.category)}</div>
                    <p className="insurance-field-value">{resolveText(doc.items)}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* 5. Topic 4: Policy Maintenance                                    */}
        {/* ================================================================= */}
        {view === 'policy_maintenance' && (
          <div className="insurance-detail-box">
            <button
              type="button"
              className="flow-back-pill"
              onClick={() => navigateTo('hub')}
            >
              <ArrowLeft size={16} /> {language === 'te' ? 'అన్ని అంశాలు' : 'All Topics'}
            </button>

            <header className="insurance-detail-header">
              <span className="insurance-detail-badge">
                <Settings size={16} /> {resolveText(data.policyMaintenance.badge)}
              </span>
              <h2 className="insurance-detail-title">{resolveText(data.policyMaintenance.title)}</h2>
              <p className="insurance-detail-subtitle">{resolveText(data.policyMaintenance.subtitle)}</p>
            </header>

            {/* Maintenance sections */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {data.policyMaintenance.sections.map((sec) => (
                <div key={sec.id} className="banking-info-card" style={{ padding: '18px' }}>
                  <h3 style={{ margin: '0 0 8px 0', fontSize: '18px', fontWeight: 700, color: 'var(--primary-color)' }}>
                    {resolveText(sec.title)}
                  </h3>
                  <p style={{ margin: '0 0 10px 0', fontSize: '15px', color: 'var(--text-main)', lineHeight: 1.55 }}>
                    {resolveText(sec.desc)}
                  </p>
                  {sec.highlight && (
                    <div className="insurance-guidance-box amber" style={{ padding: '10px 14px', marginTop: '6px' }}>
                      <p style={{ margin: 0, fontSize: '14px', fontWeight: 600 }}>
                        {resolveText(sec.highlight)}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* 6. Topic 5: Claim After Death                                     */}
        {/* ================================================================= */}
        {view === 'claim_after_death' && (
          <div className="insurance-detail-box">
            <button
              type="button"
              className="flow-back-pill"
              onClick={() => navigateTo('hub')}
            >
              <ArrowLeft size={16} /> {language === 'te' ? 'అన్ని అంశాలు' : 'All Topics'}
            </button>

            <header className="insurance-detail-header">
              <span className="insurance-detail-badge">
                <FileText size={16} /> {resolveText(data.claimAfterDeath.badge)}
              </span>
              <h2 className="insurance-detail-title">{resolveText(data.claimAfterDeath.title)}</h2>
              <p className="insurance-detail-subtitle">{resolveText(data.claimAfterDeath.subtitle)}</p>
            </header>

            {/* 4 Step procedure */}
            <div className="insurance-info-section">
              <h3 className="insurance-section-heading">
                <CheckCircle2 size={20} color="var(--primary-color)" />
                {language === 'te' ? 'క్లెయిమ్ దాఖలు చేసే 4 దశలు' : '4-Step Claim Process for Nominee'}
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {data.claimAfterDeath.steps.map((st) => (
                  <div key={st.stepNumber} className="banking-step-card">
                    <div className="banking-step-number">{st.stepNumber}</div>
                    <div className="banking-step-text">
                      <h4 className="banking-step-title">{resolveText(st.title)}</h4>
                      <p className="banking-step-desc">{resolveText(st.desc)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Documents Section */}
            <div className="insurance-info-section">
              <h3 className="insurance-section-heading">
                <FileText size={20} color="var(--primary-color)" />
                {resolveText(data.claimAfterDeath.documentsSection.title)}
              </h3>

              {/* Natural death */}
              <div className="banking-info-card" style={{ marginBottom: '12px' }}>
                <h4 style={{ margin: '0 0 10px 0', fontSize: '16px', fontWeight: 700, color: 'var(--text-main)' }}>
                  {resolveText(data.claimAfterDeath.documentsSection.naturalDeath.title)}
                </h4>
                <ul className="insurance-bullet-list">
                  {data.claimAfterDeath.documentsSection.naturalDeath.docs.map((d, idx) => (
                    <li key={idx} className="insurance-bullet-item">
                      <CheckCircle2 size={16} color="var(--primary-color)" className="insurance-bullet-icon" />
                      <span>{resolveText(d)}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Accidental death */}
              <div className="banking-info-card" style={{ borderColor: '#fde68a', backgroundColor: '#fffdfa' }}>
                <h4 style={{ margin: '0 0 10px 0', fontSize: '16px', fontWeight: 700, color: '#b45309' }}>
                  {resolveText(data.claimAfterDeath.documentsSection.accidentalDeath.title)}
                </h4>
                <ul className="insurance-bullet-list">
                  {data.claimAfterDeath.documentsSection.accidentalDeath.docs.map((d, idx) => (
                    <li key={idx} className="insurance-bullet-item">
                      <AlertTriangle size={16} color="#d97706" className="insurance-bullet-icon" />
                      <span>{resolveText(d)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Regulatory TAT */}
            <div className="insurance-info-section">
              <h3 className="insurance-section-heading">
                <Clock size={20} color="var(--primary-color)" />
                {resolveText(data.claimAfterDeath.timelines.title)}
              </h3>
              <div className="banking-grid-2">
                <div className="banking-info-card">
                  <div className="insurance-field-label">
                    {resolveText(data.claimAfterDeath.timelines.normalClaim.title)}
                  </div>
                  <p className="insurance-field-value">
                    {resolveText(data.claimAfterDeath.timelines.normalClaim.desc)}
                  </p>
                </div>
                <div className="banking-info-card">
                  <div className="insurance-field-label">
                    {resolveText(data.claimAfterDeath.timelines.investigationClaim.title)}
                  </div>
                  <p className="insurance-field-value">
                    {resolveText(data.claimAfterDeath.timelines.investigationClaim.desc)}
                  </p>
                </div>
              </div>
              <div className="insurance-guidance-box blue" style={{ padding: '10px 14px' }}>
                <p style={{ margin: 0, fontSize: '13px', color: '#1e40af' }}>
                  {resolveText(data.claimAfterDeath.timelines.disclaimer)}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* 7. Topic 6: Claim / Complaint Problem                             */}
        {/* ================================================================= */}
        {view === 'claim_complaint_problem' && (
          <div className="insurance-detail-box">
            <button
              type="button"
              className="flow-back-pill"
              onClick={() => navigateTo('hub')}
            >
              <ArrowLeft size={16} /> {language === 'te' ? 'అన్ని అంశాలు' : 'All Topics'}
            </button>

            <header className="insurance-detail-header">
              <span className="insurance-detail-badge">
                <AlertTriangle size={16} /> {resolveText(data.claimProblems.badge)}
              </span>
              <h2 className="insurance-detail-title">{resolveText(data.claimProblems.title)}</h2>
              <p className="insurance-detail-subtitle">{resolveText(data.claimProblems.subtitle)}</p>
            </header>

            {/* Common issues */}
            <div className="insurance-info-section">
              <h3 className="insurance-section-heading">
                <AlertCircle size={20} color="#d97706" />
                {language === 'te' ? 'ఎదురయ్యే ప్రధాన సమస్యలు' : 'Common Grievances'}
              </h3>
              <div className="banking-grid-2">
                {data.claimProblems.commonIssues.map((iss, idx) => (
                  <div key={idx} className="banking-info-card">
                    <h4 style={{ margin: '0 0 6px 0', fontSize: '16px', fontWeight: 700, color: '#b45309' }}>
                      {resolveText(iss.title)}
                    </h4>
                    <p style={{ margin: 0, fontSize: '14px', color: 'var(--text-supporting)', lineHeight: 1.5 }}>
                      {resolveText(iss.desc)}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* 3-Level Escalation */}
            <div className="insurance-info-section">
              <h3 className="insurance-section-heading">
                <CheckCircle2 size={20} color="var(--primary-color)" />
                {language === 'te' ? 'ఫిర్యాదుల పరిష్కార 3 స్థాయిలు' : '3-Level Grievance Escalation Hierarchy'}
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {data.claimProblems.levels.map((lvl) => (
                  <div key={lvl.level} className="banking-step-card" style={{ alignItems: 'flex-start' }}>
                    <div className="banking-step-number" style={{ marginTop: '2px' }}>{lvl.level}</div>
                    <div className="banking-step-text" style={{ width: '100%' }}>
                      <h4 className="banking-step-title">{resolveText(lvl.name)}</h4>
                      <p className="banking-step-desc" style={{ marginBottom: lvl.rules ? '10px' : 0 }}>
                        {resolveText(lvl.desc)}
                      </p>
                      {lvl.rules && (
                        <div style={{ backgroundColor: '#f8fafc', padding: '10px 14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-soft)' }}>
                          <ul className="insurance-bullet-list" style={{ gap: '6px' }}>
                            {lvl.rules.map((r, rIdx) => (
                              <li key={rIdx} className="insurance-bullet-item" style={{ fontSize: '13px' }}>
                                <CheckCircle2 size={14} color="var(--primary-color)" className="insurance-bullet-icon" />
                                <span>{resolveText(r)}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* 8. Topic 7: Insurance Fraud Safety                                */}
        {/* ================================================================= */}
        {view === 'insurance_fraud_safety' && (
          <div className="insurance-detail-box">
            <button
              type="button"
              className="flow-back-pill"
              onClick={() => navigateTo('hub')}
            >
              <ArrowLeft size={16} /> {language === 'te' ? 'అన్ని అంశాలు' : 'All Topics'}
            </button>

            <header className="insurance-detail-header">
              <span className="insurance-detail-badge" style={{ backgroundColor: '#fee2e2', borderColor: '#fca5a5', color: '#dc2626' }}>
                <ShieldAlert size={16} /> {resolveText(data.insuranceFraudSafety.badge)}
              </span>
              <h2 className="insurance-detail-title" style={{ color: '#b91c1c' }}>
                {resolveText(data.insuranceFraudSafety.title)}
              </h2>
              <p className="insurance-detail-subtitle">{resolveText(data.insuranceFraudSafety.subtitle)}</p>
            </header>

            {/* Common Scams */}
            <div className="insurance-info-section">
              <h3 className="insurance-section-heading" style={{ color: '#dc2626' }}>
                <AlertTriangle size={20} color="#dc2626" />
                {language === 'te' ? 'జాగ్రత్త పడాల్సిన ప్రధాన మోసాలు' : 'Scams to Watch Out For'}
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {data.insuranceFraudSafety.scams.map((scam, idx) => (
                  <div key={idx} className="banking-info-card" style={{ borderColor: '#fecaca', backgroundColor: '#fffbfb' }}>
                    <h4 style={{ margin: '0 0 6px 0', fontSize: '16px', fontWeight: 700, color: '#dc2626' }}>
                      {resolveText(scam.title)}
                    </h4>
                    <p style={{ margin: 0, fontSize: '14px', color: 'var(--text-main)', lineHeight: 1.5 }}>
                      {resolveText(scam.warning)}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Golden Rules */}
            <div className="insurance-info-section">
              <h3 className="insurance-section-heading">
                <Shield size={20} color="var(--primary-color)" />
                {language === 'te' ? 'సురక్షిత నియమాలు (Golden Rules)' : 'Golden Safety Rules'}
              </h3>
              <div className="banking-grid-2">
                {data.insuranceFraudSafety.goldenRules.map((gr, idx) => (
                  <div key={idx} className="banking-info-card">
                    <h4 style={{ margin: '0 0 6px 0', fontSize: '15px', fontWeight: 700, color: 'var(--text-main)' }}>
                      {resolveText(gr.rule)}
                    </h4>
                    <p style={{ margin: 0, fontSize: '14px', color: 'var(--text-supporting)', lineHeight: 1.5 }}>
                      {resolveText(gr.desc)}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Emergency Contacts */}
            <div className="insurance-info-section">
              <h3 className="insurance-section-heading">
                <PhoneCall size={20} color="#dc2626" />
                {resolveText(data.insuranceFraudSafety.emergencyContacts.title)}
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {data.insuranceFraudSafety.emergencyContacts.actions.map((act, idx) => (
                  <div key={idx} className="banking-info-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
                    <div>
                      <h4 style={{ margin: '0 0 4px 0', fontSize: '16px', fontWeight: 700, color: 'var(--text-main)' }}>
                        {resolveText(act.target)}
                      </h4>
                      <p style={{ margin: 0, fontSize: '13px', color: 'var(--text-supporting)' }}>
                        {resolveText(act.desc)}
                      </p>
                    </div>
                    <div style={{ padding: '6px 14px', backgroundColor: '#fef2f2', border: '1.5px solid #fecaca', borderRadius: 'var(--radius-full)', color: '#dc2626', fontWeight: 700, fontSize: '15px' }}>
                      {typeof act.contact === 'string' ? act.contact : resolveText(act.contact)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Toast Notification */}
      {toastMessage && (
        <Toast
          message={toastMessage}
          onClose={() => setToastMessage('')}
        />
      )}
    </div>
  );
}
