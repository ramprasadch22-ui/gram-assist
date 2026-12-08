import React, { useState } from 'react';
import {
  ArrowLeft,
  Home,
  HeartPulse,
  Landmark,
  Search,
  CreditCard,
  AlertTriangle,
  ShieldAlert,
  CheckCircle2,
  Info,
  Clock,
  PhoneCall,
  Shield,
  AlertCircle,
  FileText
} from 'lucide-react';
import VoiceButton from './VoiceButton';
import Toast from './Toast';
import LanguageSelector from './LanguageSelector';
import { useLanguage } from '../context/LanguageContext';
import { HEALTH_INSURANCE_DATA } from '../data/insurancePrototype';
import '../styles/BankingFlows.css';
import '../styles/InsuranceFlows.css';

export default function HealthInsuranceFlow({ onBack, onHome }) {
  const { t, resolveText } = useLanguage();

  // view: 'hub' | 'basics' | 'govt_schemes' | 'before_buying' | 'cashless_reimbursement' | 'claim_hospital_problems' | 'fraud_safety'
  const [view, setView] = useState('hub');
  const [toastMessage, setToastMessage] = useState('');

  const data = HEALTH_INSURANCE_DATA;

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
        return <HeartPulse size={26} strokeWidth={2.2} />;
      case 'govt_schemes':
        return <Landmark size={26} strokeWidth={2.2} />;
      case 'before_buying':
        return <Search size={26} strokeWidth={2.2} />;
      case 'cashless_reimbursement':
        return <CreditCard size={26} strokeWidth={2.2} />;
      case 'claim_hospital_problems':
        return <AlertTriangle size={26} strokeWidth={2.2} />;
      case 'fraud_safety':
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
              aria-label={resolveText(data.backToAllTopics)}
            >
              <ArrowLeft size={24} />
            </button>
            <h1 className="nav-title">
              {resolveText(data.navTitle)}
            </h1>
          </div>
          <div className="header-right-group">
            <LanguageSelector />
            <button
              type="button"
              className="nav-icon-btn"
              onClick={onHome}
              aria-label="Home"
            >
              <Home size={24} />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="banking-flow-container">
        {/* ================================================================= */}
        {/* 1. Hub / 6-Card Grid View                                         */}
        {/* ================================================================= */}
        {view === 'hub' && (
          <>
            <section className="banking-flow-hero">
              <div
                className="banking-flow-hero-icon"
                aria-hidden="true"
                style={{ backgroundColor: 'var(--primary-light)', borderColor: 'var(--primary-border)' }}
              >
                <HeartPulse size={36} strokeWidth={2.3} color="var(--primary-color)" />
              </div>
              <h2 className="banking-flow-heading">
                {resolveText(data.navTitle)}
              </h2>
              <p className="banking-flow-question">
                {resolveText(data.headingQuestion)}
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

            {/* 6 Hub Options Grid */}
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
        {/* 2. Topic 1: Health Insurance Basics                               */}
        {/* ================================================================= */}
        {view === 'basics' && (
          <div className="insurance-detail-box">
            <button
              type="button"
              className="flow-back-pill"
              onClick={() => navigateTo('hub')}
            >
              <ArrowLeft size={16} /> {resolveText(data.backToAllTopics)}
            </button>

            <header className="insurance-detail-header">
              <span className="insurance-detail-badge">
                <HeartPulse size={16} /> {resolveText(data.basics.badge)}
              </span>
              <h2 className="insurance-detail-title">{resolveText(data.basics.title)}</h2>
              <p className="insurance-detail-subtitle">{resolveText(data.basics.subtitle)}</p>
            </header>

            {/* What is Health Insurance */}
            <div className="insurance-guidance-box">
              <h3 className="insurance-guidance-title">
                <Info size={20} /> {resolveText(data.basics.whatIsIt.title)}
              </h3>
              <p className="insurance-guidance-text">
                {resolveText(data.basics.whatIsIt.desc)}
              </p>
            </div>

            {/* Terms Glossary */}
            <div className="insurance-info-section">
              <h3 className="insurance-section-heading">
                <CheckCircle2 size={20} color="var(--primary-color)" />
                {resolveText(data.basics.title)}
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

            {/* Advisory Note */}
            <div className="insurance-guidance-box amber">
              <h4 className="insurance-guidance-title">
                <AlertCircle size={20} /> {resolveText(data.basics.badge)}
              </h4>
              <p className="insurance-guidance-text">
                {resolveText(data.basics.note)}
              </p>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* 3. Topic 2: Government Health Schemes                             */}
        {/* ================================================================= */}
        {view === 'govt_schemes' && (
          <div className="insurance-detail-box">
            <button
              type="button"
              className="flow-back-pill"
              onClick={() => navigateTo('hub')}
            >
              <ArrowLeft size={16} /> {resolveText(data.backToAllTopics)}
            </button>

            <header className="insurance-detail-header">
              <span className="insurance-detail-badge">
                <Landmark size={16} /> {resolveText(data.govtSchemes.badge)}
              </span>
              <h2 className="insurance-detail-title">{resolveText(data.govtSchemes.title)}</h2>
              <p className="insurance-detail-subtitle">{resolveText(data.govtSchemes.subtitle)}</p>
            </header>

            {/* Government Schemes List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {data.govtSchemes.schemesList.map((scheme) => (
                <div key={scheme.id} className="banking-info-card" style={{ padding: '18px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' }}>
                    <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 700, color: 'var(--primary-color)' }}>
                      {resolveText(scheme.name)}
                    </h3>
                    <span className="insurance-detail-badge" style={{ margin: 0, fontSize: '12px' }}>
                      {resolveText(scheme.authority)}
                    </span>
                  </div>

                  <p style={{ margin: '0 0 10px 0', fontSize: '14px', color: 'var(--text-main)', lineHeight: 1.5 }}>
                    {resolveText(scheme.whatItIs)}
                  </p>

                  <div className="banking-grid-2" style={{ marginBottom: '10px' }}>
                    <div style={{ backgroundColor: '#ffffff', padding: '10px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-soft)' }}>
                      <span className="insurance-field-label">Coverage</span>
                      <p className="insurance-field-value" style={{ fontSize: '14px' }}>
                        {resolveText(scheme.coverDetails)}
                      </p>
                    </div>
                    <div style={{ backgroundColor: '#ffffff', padding: '10px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-soft)' }}>
                      <span className="insurance-field-label">Where Applicable</span>
                      <p className="insurance-field-value" style={{ fontSize: '14px' }}>
                        {resolveText(scheme.whereApplicable)}
                      </p>
                    </div>
                  </div>

                  <div className="insurance-guidance-box blue" style={{ padding: '10px 14px' }}>
                    <p style={{ margin: 0, fontSize: '13px', color: '#1e40af' }}>
                      {resolveText(scheme.verificationNotice)}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Prominent ABHA Warning Notice */}
            <div className="insurance-guidance-box amber" style={{ borderColor: '#f59e0b', backgroundColor: '#fffbeb' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                <AlertTriangle size={22} color="#b45309" />
                <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 700, color: '#b45309' }}>
                  {resolveText(data.govtSchemes.abhaNotice.title)}
                </h3>
              </div>
              <p className="insurance-guidance-text" style={{ color: '#92400e', fontSize: '14px', lineHeight: 1.6 }}>
                {resolveText(data.govtSchemes.abhaNotice.desc)}
              </p>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* 4. Topic 3: Before Buying Insurance                               */}
        {/* ================================================================= */}
        {view === 'before_buying' && (
          <div className="insurance-detail-box">
            <button
              type="button"
              className="flow-back-pill"
              onClick={() => navigateTo('hub')}
            >
              <ArrowLeft size={16} /> {resolveText(data.backToAllTopics)}
            </button>

            <header className="insurance-detail-header">
              <span className="insurance-detail-badge">
                <Search size={16} /> {resolveText(data.beforeBuying.badge)}
              </span>
              <h2 className="insurance-detail-title">{resolveText(data.beforeBuying.title)}</h2>
              <p className="insurance-detail-subtitle">{resolveText(data.beforeBuying.subtitle)}</p>
            </header>

            {/* 9-Point Checklist */}
            <div className="insurance-info-section">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {data.beforeBuying.checksList.map((chk) => (
                  <div key={chk.num} className="banking-step-card">
                    <div className="banking-step-number">{chk.num}</div>
                    <div className="banking-step-text">
                      <h4 className="banking-step-title">{resolveText(chk.title)}</h4>
                      <p className="banking-step-desc">{resolveText(chk.desc)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Neutral Advisory Notice */}
            <div className="insurance-guidance-box blue">
              <h4 className="insurance-guidance-title">
                <Info size={18} /> {resolveText(data.beforeBuying.badge)}
              </h4>
              <p className="insurance-guidance-text">
                {resolveText(data.beforeBuying.advisoryNote)}
              </p>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* 5. Topic 4: Cashless & Reimbursement                              */}
        {/* ================================================================= */}
        {view === 'cashless_reimbursement' && (
          <div className="insurance-detail-box">
            <button
              type="button"
              className="flow-back-pill"
              onClick={() => navigateTo('hub')}
            >
              <ArrowLeft size={16} /> {resolveText(data.backToAllTopics)}
            </button>

            <header className="insurance-detail-header">
              <span className="insurance-detail-badge">
                <CreditCard size={16} /> {resolveText(data.cashlessReimbursement.badge)}
              </span>
              <h2 className="insurance-detail-title">{resolveText(data.cashlessReimbursement.title)}</h2>
              <p className="insurance-detail-subtitle">{resolveText(data.cashlessReimbursement.subtitle)}</p>
            </header>

            {/* Cashless Section */}
            <div className="insurance-info-section">
              <h3 className="insurance-section-heading">
                <CheckCircle2 size={20} color="var(--primary-color)" />
                {resolveText(data.cashlessReimbursement.cashlessSection.title)}
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {data.cashlessReimbursement.cashlessSection.steps.map((st) => (
                  <div key={st.num} className="banking-step-card">
                    <div className="banking-step-number">{st.num}</div>
                    <div className="banking-step-text">
                      <h4 className="banking-step-title">{resolveText(st.title)}</h4>
                      <p className="banking-step-desc">{resolveText(st.desc)}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Warning Box */}
              <div className="insurance-guidance-box amber" style={{ marginTop: '8px' }}>
                <h4 className="insurance-guidance-title">
                  <AlertTriangle size={18} />
                  {resolveText(data.cashlessReimbursement.cashlessSection.warningBox.title)}
                </h4>
                <p className="insurance-guidance-text">
                  {resolveText(data.cashlessReimbursement.cashlessSection.warningBox.desc)}
                </p>
              </div>
            </div>

            {/* Reimbursement Section */}
            <div className="insurance-info-section" style={{ marginTop: '12px' }}>
              <h3 className="insurance-section-heading">
                <FileText size={20} color="var(--primary-color)" />
                {resolveText(data.cashlessReimbursement.reimbursementSection.title)}
              </h3>
              <p style={{ margin: '0 0 10px 0', fontSize: '14px', color: 'var(--text-supporting)' }}>
                {resolveText(data.cashlessReimbursement.reimbursementSection.intro)}
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {data.cashlessReimbursement.reimbursementSection.steps.map((st) => (
                  <div key={st.num} className="banking-step-card">
                    <div className="banking-step-number">{st.num}</div>
                    <div className="banking-step-text">
                      <h4 className="banking-step-title">{resolveText(st.title)}</h4>
                      <p className="banking-step-desc">{resolveText(st.desc)}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Variable Document Notice */}
              <div className="insurance-guidance-box blue" style={{ marginTop: '8px' }}>
                <h4 className="insurance-guidance-title">
                  <Info size={18} />
                  {resolveText(data.cashlessReimbursement.reimbursementSection.documentNotice.title)}
                </h4>
                <p className="insurance-guidance-text">
                  {resolveText(data.cashlessReimbursement.reimbursementSection.documentNotice.desc)}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* 6. Topic 5: Claim / Hospital Problem                              */}
        {/* ================================================================= */}
        {view === 'claim_hospital_problems' && (
          <div className="insurance-detail-box">
            <button
              type="button"
              className="flow-back-pill"
              onClick={() => navigateTo('hub')}
            >
              <ArrowLeft size={16} /> {resolveText(data.backToAllTopics)}
            </button>

            <header className="insurance-detail-header">
              <span className="insurance-detail-badge">
                <AlertTriangle size={16} /> {resolveText(data.claimHospitalProblems.badge)}
              </span>
              <h2 className="insurance-detail-title">{resolveText(data.claimHospitalProblems.title)}</h2>
              <p className="insurance-detail-subtitle">{resolveText(data.claimHospitalProblems.subtitle)}</p>
            </header>

            {/* Common Situations */}
            <div className="insurance-info-section">
              <h3 className="insurance-section-heading">
                <AlertCircle size={20} color="#d97706" />
                {resolveText(data.claimHospitalProblems.title)}
              </h3>
              <div className="banking-grid-2">
                {data.claimHospitalProblems.commonSituations.map((sit, idx) => (
                  <div key={idx} className="banking-info-card">
                    <h4 style={{ margin: '0 0 6px 0', fontSize: '15px', fontWeight: 700, color: '#b45309' }}>
                      {resolveText(sit.title)}
                    </h4>
                    <p style={{ margin: 0, fontSize: '14px', color: 'var(--text-supporting)', lineHeight: 1.5 }}>
                      {resolveText(sit.desc)}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Escalation Hierarchy */}
            <div className="insurance-info-section">
              <h3 className="insurance-section-heading">
                <CheckCircle2 size={20} color="var(--primary-color)" />
                {resolveText(data.claimHospitalProblems.escalationHierarchy.title)}
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {data.claimHospitalProblems.escalationHierarchy.steps.map((st) => (
                  <div key={st.stepNum} className="banking-step-card">
                    <div className="banking-step-number">{st.stepNum}</div>
                    <div className="banking-step-text">
                      <h4 className="banking-step-title">{resolveText(st.name)}</h4>
                      <p className="banking-step-desc">{resolveText(st.desc)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Ombudsman Advisory Note */}
            <div className="insurance-guidance-box amber">
              <h4 className="insurance-guidance-title">
                <AlertCircle size={18} /> {resolveText(data.claimHospitalProblems.badge)}
              </h4>
              <p className="insurance-guidance-text">
                {resolveText(data.claimHospitalProblems.ombudsmanNote)}
              </p>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* 7. Topic 6: Fraud & Safety                                        */}
        {/* ================================================================= */}
        {view === 'fraud_safety' && (
          <div className="insurance-detail-box">
            <button
              type="button"
              className="flow-back-pill"
              onClick={() => navigateTo('hub')}
            >
              <ArrowLeft size={16} /> {resolveText(data.backToAllTopics)}
            </button>

            <header className="insurance-detail-header">
              <span className="insurance-detail-badge" style={{ backgroundColor: '#fee2e2', borderColor: '#fca5a5', color: '#dc2626' }}>
                <ShieldAlert size={16} /> {resolveText(data.fraudSafety.badge)}
              </span>
              <h2 className="insurance-detail-title" style={{ color: '#b91c1c' }}>
                {resolveText(data.fraudSafety.title)}
              </h2>
              <p className="insurance-detail-subtitle">{resolveText(data.fraudSafety.subtitle)}</p>
            </header>

            {/* Common Scams */}
            <div className="insurance-info-section">
              <h3 className="insurance-section-heading" style={{ color: '#dc2626' }}>
                <AlertTriangle size={20} color="#dc2626" />
                {resolveText(data.fraudSafety.title)}
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {data.fraudSafety.scamsList.map((scam, idx) => (
                  <div key={idx} className="banking-info-card" style={{ borderColor: '#fecaca', backgroundColor: '#fffbfb' }}>
                    <h4 style={{ margin: '0 0 4px 0', fontSize: '15px', fontWeight: 700, color: '#dc2626' }}>
                      {resolveText(scam.title)}
                    </h4>
                    <p style={{ margin: 0, fontSize: '14px', color: 'var(--text-main)', lineHeight: 1.5 }}>
                      {resolveText(scam.desc)}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Safety Rules */}
            <div className="insurance-info-section">
              <h3 className="insurance-section-heading">
                <Shield size={20} color="var(--primary-color)" />
                {resolveText(data.fraudSafety.badge)}
              </h3>
              <div className="banking-grid-2">
                {data.fraudSafety.safetyRules.map((rItem, idx) => (
                  <div key={idx} className="banking-info-card">
                    <h4 style={{ margin: '0 0 6px 0', fontSize: '15px', fontWeight: 700, color: 'var(--text-main)' }}>
                      {resolveText(rItem.rule)}
                    </h4>
                    <p style={{ margin: 0, fontSize: '14px', color: 'var(--text-supporting)', lineHeight: 1.5 }}>
                      {resolveText(rItem.desc)}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* IRDAI Notice */}
            <div className="insurance-guidance-box amber">
              <h4 className="insurance-guidance-title">
                <Info size={18} /> {resolveText(data.fraudSafety.badge)}
              </h4>
              <p className="insurance-guidance-text">
                {resolveText(data.fraudSafety.irdaiNotice)}
              </p>
            </div>

            {/* Emergency Action & Helpline */}
            <div className="insurance-info-section">
              <h3 className="insurance-section-heading">
                <PhoneCall size={20} color="#dc2626" />
                {resolveText(data.fraudSafety.emergencyHelpline.title)}
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div className="banking-info-card" style={{ padding: '14px 16px' }}>
                  <p style={{ margin: 0, fontSize: '14px', color: 'var(--text-main)', lineHeight: 1.5 }}>
                    {resolveText(data.fraudSafety.emergencyHelpline.bankAction)}
                  </p>
                </div>
                <div className="banking-info-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
                  <div>
                    <h4 style={{ margin: '0 0 4px 0', fontSize: '16px', fontWeight: 700, color: 'var(--text-main)' }}>
                      National Cyber Crime Helpline & Portal
                    </h4>
                    <p style={{ margin: 0, fontSize: '13px', color: 'var(--text-supporting)' }}>
                      {resolveText(data.fraudSafety.emergencyHelpline.cyberCrime.desc)}
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <span style={{ padding: '6px 14px', backgroundColor: '#fef2f2', border: '1.5px solid #fecaca', borderRadius: 'var(--radius-full)', color: '#dc2626', fontWeight: 700, fontSize: '15px' }}>
                      {data.fraudSafety.emergencyHelpline.cyberCrime.number}
                    </span>
                    <span style={{ padding: '6px 14px', backgroundColor: '#f0fdf4', border: '1.5px solid #bbf7d0', borderRadius: 'var(--radius-full)', color: '#166534', fontWeight: 700, fontSize: '14px' }}>
                      {data.fraudSafety.emergencyHelpline.cyberCrime.portal}
                    </span>
                  </div>
                </div>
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
