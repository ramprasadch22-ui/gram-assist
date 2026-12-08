import React, { useState } from 'react';
import {
  ArrowLeft,
  Home,
  Wheat,
  Coins,
  CheckCircle2,
  Sprout,
  AlertTriangle,
  ShieldAlert,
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
import { CROP_INSURANCE_DATA } from '../data/insurancePrototype';
import '../styles/BankingFlows.css';
import '../styles/InsuranceFlows.css';

export default function CropInsuranceFlow({ onBack, onHome }) {
  const { t, resolveText } = useLanguage();

  // view: 'hub' | 'basics' | 'pmfby_ap_premium' | 'eligibility_enrollment' | 'covered_losses_reporting' | 'claim_assessment_problems' | 'fraud_safety'
  const [view, setView] = useState('hub');
  const [toastMessage, setToastMessage] = useState('');

  const data = CROP_INSURANCE_DATA;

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
        return <Wheat size={26} strokeWidth={2.2} />;
      case 'pmfby_ap_premium':
        return <Coins size={26} strokeWidth={2.2} />;
      case 'eligibility_enrollment':
        return <CheckCircle2 size={26} strokeWidth={2.2} />;
      case 'covered_losses_reporting':
        return <Sprout size={26} strokeWidth={2.2} />;
      case 'claim_assessment_problems':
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
                <Wheat size={36} strokeWidth={2.3} color="var(--primary-color)" />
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
        {/* 2. Topic 1: Crop Insurance Basics                                 */}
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
                <Wheat size={16} /> {resolveText(data.basics.badge)}
              </span>
              <h2 className="insurance-detail-title">{resolveText(data.basics.title)}</h2>
              <p className="insurance-detail-subtitle">{resolveText(data.basics.subtitle)}</p>
            </header>

            {/* What is Crop Insurance */}
            <div className="insurance-guidance-box">
              <h3 className="insurance-guidance-title">
                <Info size={20} /> {resolveText(data.basics.whatIsIt.title)}
              </h3>
              <p className="insurance-guidance-text">
                {resolveText(data.basics.whatIsIt.desc)}
              </p>
            </div>

            {/* PMFBY Framework */}
            <div className="banking-info-card" style={{ padding: '16px' }}>
              <h3 style={{ margin: '0 0 6px 0', fontSize: '17px', fontWeight: 700, color: 'var(--primary-color)' }}>
                {resolveText(data.basics.pmfbyFramework.title)}
              </h3>
              <p style={{ margin: 0, fontSize: '14px', color: 'var(--text-main)', lineHeight: 1.55 }}>
                {resolveText(data.basics.pmfbyFramework.desc)}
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
        {/* 3. Topic 2: PMFBY, AP Rules & Premium                             */}
        {/* ================================================================= */}
        {view === 'pmfby_ap_premium' && (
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
                <Coins size={16} /> {resolveText(data.pmfbyApPremium.badge)}
              </span>
              <h2 className="insurance-detail-title">{resolveText(data.pmfbyApPremium.title)}</h2>
              <p className="insurance-detail-subtitle">{resolveText(data.pmfbyApPremium.subtitle)}</p>
            </header>

            {/* Intro */}
            <div className="banking-info-card" style={{ padding: '16px' }}>
              <h3 style={{ margin: '0 0 6px 0', fontSize: '17px', fontWeight: 700, color: 'var(--text-main)' }}>
                {resolveText(data.pmfbyApPremium.capsIntro.title)}
              </h3>
              <p style={{ margin: 0, fontSize: '14px', color: 'var(--text-supporting)', lineHeight: 1.55 }}>
                {resolveText(data.pmfbyApPremium.capsIntro.desc)}
              </p>
            </div>

            {/* Premium Caps Cards */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {data.pmfbyApPremium.capsList.map((item, idx) => (
                <div key={idx} className="banking-info-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', padding: '14px 18px' }}>
                  <div>
                    <h4 style={{ margin: '0 0 4px 0', fontSize: '16px', fontWeight: 700, color: 'var(--text-main)' }}>
                      {resolveText(item.season)}
                    </h4>
                    <p style={{ margin: 0, fontSize: '13px', color: 'var(--text-supporting)' }}>
                      {resolveText(item.desc)}
                    </p>
                  </div>
                  <div style={{ padding: '6px 14px', backgroundColor: '#f0fdf4', border: '1.5px solid #86efac', borderRadius: 'var(--radius-full)', color: '#166534', fontWeight: 700, fontSize: '18px' }}>
                    {item.cap}
                  </div>
                </div>
              ))}
            </div>

            {/* AP Context Card */}
            <div className="insurance-guidance-box blue">
              <h4 className="insurance-guidance-title">
                <Info size={18} /> {resolveText(data.pmfbyApPremium.apStatus.title)}
              </h4>
              <p className="insurance-guidance-text">
                {resolveText(data.pmfbyApPremium.apStatus.desc)}
              </p>
            </div>

            {/* Advisory Note */}
            <div className="insurance-guidance-box amber">
              <h4 className="insurance-guidance-title">
                <AlertCircle size={18} /> {resolveText(data.pmfbyApPremium.badge)}
              </h4>
              <p className="insurance-guidance-text">
                {resolveText(data.pmfbyApPremium.advisory)}
              </p>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* 4. Topic 3: Eligibility & Enrollment                              */}
        {/* ================================================================= */}
        {view === 'eligibility_enrollment' && (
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
                <CheckCircle2 size={16} /> {resolveText(data.eligibilityEnrollment.badge)}
              </span>
              <h2 className="insurance-detail-title">{resolveText(data.eligibilityEnrollment.title)}</h2>
              <p className="insurance-detail-subtitle">{resolveText(data.eligibilityEnrollment.subtitle)}</p>
            </header>

            {/* 4 Criteria Step Cards */}
            <div className="insurance-info-section">
              <h3 className="insurance-section-heading">
                <CheckCircle2 size={20} color="var(--primary-color)" />
                {resolveText(data.eligibilityEnrollment.criteriaTitle)}
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {data.eligibilityEnrollment.criteriaList.map((crit) => (
                  <div key={crit.num} className="banking-step-card">
                    <div className="banking-step-number">{crit.num}</div>
                    <div className="banking-step-text">
                      <h4 className="banking-step-title">{resolveText(crit.title)}</h4>
                      <p className="banking-step-desc">{resolveText(crit.desc)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Farmer Categories */}
            <div className="banking-grid-2">
              <div className="banking-info-card">
                <h4 style={{ margin: '0 0 6px 0', fontSize: '16px', fontWeight: 700, color: 'var(--primary-color)' }}>
                  {resolveText(data.eligibilityEnrollment.farmerTypes.loanee.title)}
                </h4>
                <p style={{ margin: 0, fontSize: '14px', color: 'var(--text-main)', lineHeight: 1.5 }}>
                  {resolveText(data.eligibilityEnrollment.farmerTypes.loanee.desc)}
                </p>
              </div>
              <div className="banking-info-card">
                <h4 style={{ margin: '0 0 6px 0', fontSize: '16px', fontWeight: 700, color: 'var(--primary-color)' }}>
                  {resolveText(data.eligibilityEnrollment.farmerTypes.tenants.title)}
                </h4>
                <p style={{ margin: 0, fontSize: '14px', color: 'var(--text-main)', lineHeight: 1.5 }}>
                  {resolveText(data.eligibilityEnrollment.farmerTypes.tenants.desc)}
                </p>
              </div>
            </div>

            {/* Enrollment Channels */}
            <div className="insurance-info-section">
              <h3 className="insurance-section-heading">
                <FileText size={20} color="var(--primary-color)" />
                {resolveText(data.eligibilityEnrollment.channelsSection.title)}
              </h3>
              <ul className="insurance-bullet-list">
                {data.eligibilityEnrollment.channelsSection.channels.map((ch, idx) => (
                  <li key={idx} className="insurance-bullet-item">
                    <CheckCircle2 size={16} color="var(--primary-color)" className="insurance-bullet-icon" />
                    <span>{resolveText(ch)}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* e-Panta Clarification */}
            <div className="insurance-guidance-box amber">
              <h4 className="insurance-guidance-title">
                <AlertCircle size={18} /> {resolveText(data.eligibilityEnrollment.ePantaNotice.title)}
              </h4>
              <p className="insurance-guidance-text">
                {resolveText(data.eligibilityEnrollment.ePantaNotice.desc)}
              </p>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* 5. Topic 4: What Is Covered & Crop Loss Reporting                 */}
        {/* ================================================================= */}
        {view === 'covered_losses_reporting' && (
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
                <Sprout size={16} /> {resolveText(data.coveredLossesReporting.badge)}
              </span>
              <h2 className="insurance-detail-title">{resolveText(data.coveredLossesReporting.title)}</h2>
              <p className="insurance-detail-subtitle">{resolveText(data.coveredLossesReporting.subtitle)}</p>
            </header>

            {/* 4 Loss Stages */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {data.coveredLossesReporting.coveredStages.map((stg, idx) => (
                <div key={idx} className="banking-info-card" style={{ padding: '16px' }}>
                  <h4 style={{ margin: '0 0 6px 0', fontSize: '16px', fontWeight: 700, color: 'var(--primary-color)' }}>
                    {resolveText(stg.stage)}
                  </h4>
                  <p style={{ margin: 0, fontSize: '14px', color: 'var(--text-main)', lineHeight: 1.55 }}>
                    {resolveText(stg.desc)}
                  </p>
                </div>
              ))}
            </div>

            {/* Reporting Guidelines */}
            <div className="insurance-guidance-box blue">
              <h4 className="insurance-guidance-title">
                <Clock size={18} /> {resolveText(data.coveredLossesReporting.reportingSection.title)}
              </h4>
              <p className="insurance-guidance-text" style={{ fontWeight: 600, marginBottom: '8px' }}>
                {resolveText(data.coveredLossesReporting.reportingSection.guideline)}
              </p>
              <ul className="insurance-bullet-list" style={{ marginTop: '8px' }}>
                {data.coveredLossesReporting.reportingSection.contacts.map((cItem, idx) => (
                  <li key={idx} className="insurance-bullet-item">
                    <CheckCircle2 size={16} color="#1d4ed8" className="insurance-bullet-icon" />
                    <span style={{ color: '#1e3a8a', fontSize: '14px' }}>{resolveText(cItem)}</span>
                  </li>
                ))}
              </ul>
              <div style={{ backgroundColor: '#ffffff', padding: '10px 14px', borderRadius: 'var(--radius-sm)', marginTop: '10px', border: '1px solid #bfdbfe' }}>
                <p style={{ margin: 0, fontSize: '13px', color: '#1e40af' }}>
                  {resolveText(data.coveredLossesReporting.reportingSection.evidenceNotice)}
                </p>
              </div>
            </div>

            {/* Exclusions Notice */}
            <div className="insurance-guidance-box amber">
              <h4 className="insurance-guidance-title">
                <AlertCircle size={18} /> {resolveText(data.coveredLossesReporting.badge)}
              </h4>
              <p className="insurance-guidance-text">
                {resolveText(data.coveredLossesReporting.exclusionsNotice)}
              </p>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* 6. Topic 5: Claim Assessment, Payment & Problems                  */}
        {/* ================================================================= */}
        {view === 'claim_assessment_problems' && (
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
                <AlertTriangle size={16} /> {resolveText(data.claimAssessmentProblems.badge)}
              </span>
              <h2 className="insurance-detail-title">{resolveText(data.claimAssessmentProblems.title)}</h2>
              <p className="insurance-detail-subtitle">{resolveText(data.claimAssessmentProblems.subtitle)}</p>
            </header>

            {/* Process Flow */}
            <div className="banking-info-card" style={{ padding: '16px', backgroundColor: '#f0fdf4', borderColor: '#86efac' }}>
              <h4 style={{ margin: '0 0 6px 0', fontSize: '15px', fontWeight: 700, color: '#166534' }}>
                {resolveText(data.claimAssessmentProblems.processFlow.title)}
              </h4>
              <p style={{ margin: 0, fontSize: '14px', color: '#14532d', lineHeight: 1.6, fontWeight: 600 }}>
                {resolveText(data.claimAssessmentProblems.processFlow.flowText)}
              </p>
            </div>

            {/* Assessment Methods */}
            <div className="insurance-info-section">
              <div className="banking-grid-2">
                {data.claimAssessmentProblems.assessmentMethods.map((m, idx) => (
                  <div key={idx} className="banking-info-card">
                    <h4 style={{ margin: '0 0 6px 0', fontSize: '16px', fontWeight: 700, color: 'var(--primary-color)' }}>
                      {resolveText(m.title)}
                    </h4>
                    <p style={{ margin: 0, fontSize: '14px', color: 'var(--text-main)', lineHeight: 1.55 }}>
                      {resolveText(m.desc)}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Payout Notice */}
            <div className="banking-info-card" style={{ padding: '16px' }}>
              <h4 style={{ margin: '0 0 6px 0', fontSize: '16px', fontWeight: 700, color: 'var(--text-main)' }}>
                {resolveText(data.claimAssessmentProblems.payoutNotice.title)}
              </h4>
              <p style={{ margin: 0, fontSize: '14px', color: 'var(--text-supporting)', lineHeight: 1.55 }}>
                {resolveText(data.claimAssessmentProblems.payoutNotice.desc)}
              </p>
            </div>

            {/* Grievance Hierarchy */}
            <div className="insurance-info-section">
              <h3 className="insurance-section-heading">
                <PhoneCall size={20} color="var(--primary-color)" />
                {resolveText(data.claimAssessmentProblems.grievanceHierarchy.title)}
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div className="banking-info-card" style={{ padding: '14px 16px' }}>
                  <h4 style={{ margin: '0 0 4px 0', fontSize: '15px', fontWeight: 700, color: 'var(--text-main)' }}>
                    {resolveText(data.claimAssessmentProblems.grievanceHierarchy.firstContact.title)}
                  </h4>
                  <p style={{ margin: 0, fontSize: '13px', color: 'var(--text-supporting)' }}>
                    {resolveText(data.claimAssessmentProblems.grievanceHierarchy.firstContact.desc)}
                  </p>
                </div>

                <div className="banking-info-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
                  <div>
                    <h4 style={{ margin: '0 0 4px 0', fontSize: '16px', fontWeight: 700, color: 'var(--text-main)' }}>
                      {resolveText(data.claimAssessmentProblems.grievanceHierarchy.pmfbyHelpline.title)}
                    </h4>
                    <p style={{ margin: 0, fontSize: '13px', color: 'var(--text-supporting)' }}>
                      {resolveText(data.claimAssessmentProblems.grievanceHierarchy.pmfbyHelpline.desc)}
                    </p>
                  </div>
                  <span style={{ padding: '6px 14px', backgroundColor: '#f0fdf4', border: '1.5px solid #86efac', borderRadius: 'var(--radius-full)', color: '#166534', fontWeight: 700, fontSize: '16px' }}>
                    14447
                  </span>
                </div>

                <div className="banking-info-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
                  <div>
                    <h4 style={{ margin: '0 0 4px 0', fontSize: '16px', fontWeight: 700, color: 'var(--text-main)' }}>
                      {resolveText(data.claimAssessmentProblems.grievanceHierarchy.apHelpline.title)}
                    </h4>
                    <p style={{ margin: 0, fontSize: '13px', color: 'var(--text-supporting)' }}>
                      {resolveText(data.claimAssessmentProblems.grievanceHierarchy.apHelpline.desc)}
                    </p>
                  </div>
                  <span style={{ padding: '6px 14px', backgroundColor: '#eff6ff', border: '1.5px solid #bfdbfe', borderRadius: 'var(--radius-full)', color: '#1e40af', fontWeight: 700, fontSize: '16px' }}>
                    155251
                  </span>
                </div>
              </div>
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

            {/* Emergency Action & Helpline */}
            <div className="insurance-info-section">
              <h3 className="insurance-section-heading">
                <PhoneCall size={20} color="#dc2626" />
                {resolveText(data.fraudSafety.cyberFraud.title)}
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div className="banking-info-card" style={{ padding: '14px 16px' }}>
                  <p style={{ margin: 0, fontSize: '14px', color: 'var(--text-main)', lineHeight: 1.5 }}>
                    {resolveText(data.fraudSafety.cyberFraud.bankAction)}
                  </p>
                </div>
                <div className="banking-info-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
                  <div>
                    <h4 style={{ margin: '0 0 4px 0', fontSize: '16px', fontWeight: 700, color: 'var(--text-main)' }}>
                      National Cyber Crime Helpline & Portal
                    </h4>
                    <p style={{ margin: 0, fontSize: '13px', color: 'var(--text-supporting)' }}>
                      {resolveText(data.fraudSafety.cyberFraud.cyberCrimeAction.desc)}
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <span style={{ padding: '6px 14px', backgroundColor: '#fef2f2', border: '1.5px solid #fecaca', borderRadius: 'var(--radius-full)', color: '#dc2626', fontWeight: 700, fontSize: '15px' }}>
                      {data.fraudSafety.cyberFraud.cyberCrimeAction.number}
                    </span>
                    <span style={{ padding: '6px 14px', backgroundColor: '#f0fdf4', border: '1.5px solid #bbf7d0', borderRadius: 'var(--radius-full)', color: '#166534', fontWeight: 700, fontSize: '14px' }}>
                      {data.fraudSafety.cyberFraud.cyberCrimeAction.portal}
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
