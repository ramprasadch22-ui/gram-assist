import React, { useState } from 'react';
import {
  ArrowLeft,
  Home,
  AlertTriangle,
  DollarSign,
  Smartphone,
  PhoneCall,
  ShieldAlert,
  Building2,
  ListOrdered,
  Info,
  CheckCircle2,
  Lock,
  ExternalLink
} from 'lucide-react';
import VoiceButton from './VoiceButton';
import Toast from './Toast';
import LanguageSelector from './LanguageSelector';
import { useLanguage } from '../context/LanguageContext';
import { getBankingData } from '../data/bankingPrototype';
import '../styles/BankingFlows.css';

export default function FraudProblemsFlow({ onBack, onHome, onNavigate }) {
  const { language, t } = useLanguage();
  // view: 'menu' | 6 research topics
  const [view, setView] = useState('menu');
  const [toastMessage, setToastMessage] = useState('');

  const data = getBankingData(language).fraudProblems;

  const handleVoiceClick = () => {
    setToastMessage(t('voice.toast', 'వాయిస్ సహాయం త్వరలో అందుబాటులోకి వస్తుంది.'));
  };

  const handleBack = () => {
    if (view !== 'menu') {
      setView('menu');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      onBack();
    }
  };

  const getOptionIcon = (id) => {
    switch (id) {
      case 'fraud_act_now':
        return <AlertTriangle size={26} strokeWidth={2.2} />;
      case 'unauthorized_transaction':
        return <DollarSign size={26} strokeWidth={2.2} />;
      case 'upi_scam':
        return <Smartphone size={26} strokeWidth={2.2} />;
      case 'fake_calls_messages_apps':
        return <PhoneCall size={26} strokeWidth={2.2} />;
      case 'report_fraud':
        return <ShieldAlert size={26} strokeWidth={2.2} />;
      case 'complaint_not_solved':
        return <Building2 size={26} strokeWidth={2.2} />;
      default:
        return <AlertTriangle size={26} strokeWidth={2.2} />;
    }
  };

  return (
    <div className="banking-flow-wrapper">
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
              {language === 'te' ? 'మోసం / సమస్య' : 'Fraud / Issues'}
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

      <main className="banking-flow-container">
        {/* Hub / Menu View */}
        {view === 'menu' && (
          <>
            <section className="banking-flow-hero">
              <div
                className="banking-flow-hero-icon"
                aria-hidden="true"
                style={{ backgroundColor: '#fee2e2', borderColor: '#fca5a5' }}
              >
                <AlertTriangle size={36} strokeWidth={2.3} color="#dc2626" />
              </div>
              <h2 className="banking-flow-heading" style={{ color: '#b91c1c' }}>
                {language === 'te' ? 'మోసం / సమస్య' : 'Fraud / Issues'}
              </h2>
              <p className="banking-flow-question">
                {t('common.what_do_you_want', 'మీకు ఏం కావాలి?')}
              </p>

              <div className="banking-flow-voice-wrapper">
                <VoiceButton
                  onClick={handleVoiceClick}
                  label={t('voice.speak', 'మాట్లాడండి')}
                  supportingText={data.heroVoiceSupporting}
                  showTapCue={false}
                />
              </div>
            </section>

            {/* Quick Emergency Protocol Cue */}
            <div
              className="flow-urgent-alert"
              style={{ backgroundColor: '#fef2f2', borderColor: '#fca5a5', cursor: 'pointer' }}
              onClick={() => {
                setView('fraud_act_now');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  setView('fraud_act_now');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }
              }}
            >
              <ShieldAlert size={26} color="#dc2626" />
              <div>
                <p className="flow-urgent-alert-text" style={{ fontSize: '16px' }}>
                  {data.fraudActNow.corePrinciple}
                </p>
                <p style={{ margin: '4px 0 0 0', fontSize: '13px', color: '#991b1b', fontWeight: 500 }}>
                  {language === 'te' ? 'తక్షణ చర్యల కోసం ఇక్కడ నొక్కండి →' : 'Tap here for immediate action →'}
                </p>
              </div>
            </div>

            <div className="banking-flow-grid" role="list">
              {data.options.map((opt) => (
                <div key={opt.id} role="listitem">
                  <button
                    type="button"
                    className="banking-flow-card"
                    onClick={() => {
                      setView(opt.id);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                  >
                    <div
                      className="banking-flow-card-icon"
                      aria-hidden="true"
                      style={{ backgroundColor: '#fee2e2', borderColor: '#fca5a5', color: '#dc2626' }}
                    >
                      {getOptionIcon(opt.id)}
                    </div>
                    <span className="banking-flow-card-title">{opt.title}</span>
                    <span className="banking-flow-card-subtitle">{opt.subtitle}</span>
                  </button>
                </div>
              ))}
            </div>

            <div className="banking-disclaimer-box">
              {t('banking.disclaimer', 'గమనిక: ప్రస్తుతం చూపిస్తున్న సమాచారం నమూనా మాత్రమే. అధికారిక వివరాలు తరువాత ధృవీకరించబడతాయి.')}
            </div>
          </>
        )}

        {/* 1. Fraud Happened? Act Now */}
        {view === 'fraud_act_now' && (
          <div className="banking-detail-box">
            <div className="banking-detail-header-block">
              <span
                className="banking-detail-badge"
                style={{ backgroundColor: '#fee2e2', color: '#b91c1c', borderColor: '#fca5a5' }}
              >
                {data.fraudActNow.badge}
              </span>
              <h2 className="banking-detail-title" style={{ color: '#b91c1c' }}>
                {data.fraudActNow.title}
              </h2>
            </div>

            <div className="flow-urgent-alert" style={{ backgroundColor: '#fef2f2', borderColor: '#fca5a5' }}>
              <ShieldAlert size={26} color="#dc2626" />
              <p className="flow-urgent-alert-text">{data.fraudActNow.corePrinciple}</p>
            </div>

            {/* STOP Section */}
            <section className="flow-content-block">
              <h3 className="flow-block-title" style={{ color: '#b91c1c' }}>
                <AlertTriangle size={22} color="#dc2626" />
                <span>{data.fraudActNow.stopTitle}</span>
              </h3>
              <ul className="flow-ordered-list">
                {data.fraudActNow.stopItems.map((item, idx) => (
                  <li
                    key={idx}
                    className="flow-ordered-item"
                    style={{ backgroundColor: '#fff5f5', borderColor: '#fed7d7' }}
                  >
                    <span className="flow-number-badge" style={{ backgroundColor: '#dc2626' }}>✕</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* PROTECT Section */}
            <section className="flow-content-block">
              <h3 className="flow-block-title">
                <CheckCircle2 size={22} color="var(--primary-color)" />
                <span>{data.fraudActNow.protectTitle}</span>
              </h3>
              <ol className="flow-ordered-list">
                {data.fraudActNow.protectSteps.map((step, idx) => (
                  <li key={idx} className="flow-ordered-item">
                    <span className="flow-number-badge">{idx + 1}</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </section>

            {/* REPORT Section */}
            <section className="flow-content-block">
              <h3 className="flow-block-title">
                <ShieldAlert size={22} color="#1d4ed8" />
                <span style={{ color: '#1d4ed8' }}>{data.fraudActNow.reportTitle}</span>
              </h3>
              <p style={{ margin: '0 0 8px 0', fontSize: '15px', color: 'var(--text-supporting)' }}>
                {data.fraudActNow.reportCondition}
              </p>
              <div
                className="flow-text-card"
                style={{
                  backgroundColor: '#eff6ff',
                  borderColor: '#bfdbfe',
                  fontWeight: 700,
                  fontSize: '18px',
                  color: '#1e40af',
                  textAlign: 'center'
                }}
              >
                {data.fraudActNow.reportPath}
              </div>
              <ul className="flow-ordered-list" style={{ marginTop: '10px' }}>
                {data.fraudActNow.reportDetails.map((det, idx) => (
                  <li key={idx} className="flow-ordered-item" style={{ backgroundColor: '#eff6ff', borderColor: '#bfdbfe' }}>
                    <span className="flow-number-badge" style={{ backgroundColor: '#1d4ed8' }}>!</span>
                    <span>{det}</span>
                  </li>
                ))}
              </ul>
              <div
                className="flow-text-card"
                style={{ backgroundColor: '#f0fdf4', borderColor: '#bbf7d0', marginTop: '10px', textAlign: 'center' }}
              >
                <strong style={{ color: '#15803d', fontSize: '16px' }}>{data.fraudActNow.helplineText}</strong>
              </div>
            </section>

            {/* PRESERVE Section */}
            <section className="flow-content-block">
              <h3 className="flow-block-title">
                <ListOrdered size={22} color="var(--primary-color)" />
                <span>{data.fraudActNow.preserveTitle}</span>
              </h3>
              <ul className="flow-ordered-list">
                {data.fraudActNow.preserveItems.map((item, idx) => (
                  <li key={idx} className="flow-ordered-item">
                    <span className="flow-number-badge" style={{ backgroundColor: '#0284c7' }}>✓</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            <div className="flow-urgent-alert">
              <AlertTriangle size={24} color="#b91c1c" />
              <p className="flow-urgent-alert-text">{data.fraudActNow.warning}</p>
            </div>

            <div className="banking-disclaimer-box">
              {t('banking.disclaimer', 'గమనిక: ప్రస్తుతం చూపిస్తున్న సమాచారం నమూనా మాత్రమే. అధికారిక వివరాలు తరువాత ధృవీకరించబడతాయి.')}
            </div>
          </div>
        )}

        {/* 2. Unauthorized Transaction */}
        {view === 'unauthorized_transaction' && (
          <div className="banking-detail-box">
            <div className="banking-detail-header-block">
              <span className="banking-detail-badge">{data.unauthorizedTransaction.badge}</span>
              <h2 className="banking-detail-title">{data.unauthorizedTransaction.title}</h2>
            </div>

            <div className="flow-text-card" style={{ backgroundColor: '#f8fafc', fontWeight: 600, fontSize: '17px' }}>
              {data.unauthorizedTransaction.question}
            </div>

            <section className="flow-content-block">
              <h3 className="flow-block-title">
                <ListOrdered size={22} color="var(--primary-color)" />
                <span>{data.unauthorizedTransaction.stepsTitle}</span>
              </h3>
              <ol className="flow-ordered-list">
                {data.unauthorizedTransaction.steps.map((st, idx) => (
                  <li key={idx} className="flow-ordered-item">
                    <span className="flow-number-badge">{idx + 1}</span>
                    <span>{st}</span>
                  </li>
                ))}
              </ol>
            </section>

            <section className="flow-content-block">
              <h3 className="flow-block-title">
                <Info size={22} color="#1d4ed8" />
                <span>{data.unauthorizedTransaction.rbiGuidanceTitle}</span>
              </h3>
              <p className="flow-text-card" style={{ backgroundColor: '#eff6ff', borderColor: '#bfdbfe', color: '#1e40af' }}>
                {data.unauthorizedTransaction.rbiGuidance}
              </p>
            </section>

            <div className="flow-text-card" style={{ backgroundColor: '#f8fafc' }}>
              <strong>{language === 'te' ? 'ATM / కార్డ్ లావాదేవీ: ' : 'ATM / Card Transaction: '}</strong>
              <span>{data.unauthorizedTransaction.atmCardNote}</span>
            </div>

            <div className="flow-urgent-alert">
              <AlertTriangle size={24} color="#b91c1c" />
              <p className="flow-urgent-alert-text">{data.unauthorizedTransaction.warning}</p>
            </div>

            <div className="banking-disclaimer-box">
              {t('banking.disclaimer', 'గమనిక: ప్రస్తుతం చూపిస్తున్న సమాచారం నమూనా మాత్రమే. అధికారిక వివరాలు తరువాత ధృవీకరించబడతాయి.')}
            </div>
          </div>
        )}

        {/* 3. UPI Scam */}
        {view === 'upi_scam' && (
          <div className="banking-detail-box">
            <div className="banking-detail-header-block">
              <span className="banking-detail-badge">{data.upiScam.badge}</span>
              <h2 className="banking-detail-title">{data.upiScam.title}</h2>
            </div>

            <section className="flow-content-block">
              <h3 className="flow-block-title" style={{ color: '#b91c1c' }}>
                <AlertTriangle size={22} color="#dc2626" />
                <span>{data.upiScam.goldenWarningsTitle}</span>
              </h3>
              <ul className="flow-ordered-list">
                {data.upiScam.goldenWarnings.map((warn, idx) => (
                  <li
                    key={idx}
                    className="flow-ordered-item"
                    style={{ backgroundColor: '#fff5f5', borderColor: '#fed7d7' }}
                  >
                    <span className="flow-number-badge" style={{ backgroundColor: '#dc2626' }}>!</span>
                    <span>{warn}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="flow-content-block">
              <h3 className="flow-block-title">
                <Info size={22} color="var(--primary-color)" />
                <span>{data.upiScam.commonExamplesTitle}</span>
              </h3>
              <ul className="flow-ordered-list">
                {data.upiScam.commonExamples.map((ex, idx) => (
                  <li key={idx} className="flow-ordered-item">
                    <span className="flow-number-badge" style={{ backgroundColor: '#d97706' }}>•</span>
                    <span>{ex}</span>
                  </li>
                ))}
              </ul>
            </section>

            <div className="flow-urgent-alert" style={{ backgroundColor: '#fef2f2', borderColor: '#fca5a5' }}>
              <ShieldAlert size={26} color="#dc2626" />
              <p className="flow-urgent-alert-text" style={{ fontSize: '15px' }}>
                {data.upiScam.actionIfLost}
              </p>
            </div>

            <div className="flow-text-card" style={{ backgroundColor: '#f0fdf4', borderColor: '#bbf7d0' }}>
              <span>{data.upiScam.warning}</span>
            </div>

            <div className="banking-disclaimer-box">
              {t('banking.disclaimer', 'గమనిక: ప్రస్తుతం చూపిస్తున్న సమాచారం నమూనా మాత్రమే. అధికారిక వివరాలు తరువాత ధృవీకరించబడతాయి.')}
            </div>
          </div>
        )}

        {/* 4. Fake Calls, Messages & Apps */}
        {view === 'fake_calls_messages_apps' && (
          <div className="banking-detail-box">
            <div className="banking-detail-header-block">
              <span className="banking-detail-badge">{data.fakeCallsMessagesApps.badge}</span>
              <h2 className="banking-detail-title">{data.fakeCallsMessagesApps.title}</h2>
            </div>

            {/* Fake Customer Care */}
            <section className="flow-content-block">
              <h3 className="flow-block-title">
                <PhoneCall size={22} color="var(--primary-color)" />
                <span>{data.fakeCallsMessagesApps.fakeCustomerCareTitle}</span>
              </h3>
              <p className="flow-text-card" style={{ backgroundColor: '#fff5f5', borderColor: '#fed7d7', color: '#b91c1c', fontWeight: 600 }}>
                {data.fakeCallsMessagesApps.fakeCustomerCareWarning}
              </p>
              <p className="flow-text-card" style={{ marginTop: '8px' }}>
                {data.fakeCallsMessagesApps.fakeCustomerCareAdvice}
              </p>
            </section>

            {/* Fake KYC / Account Threats */}
            <section className="flow-content-block">
              <h3 className="flow-block-title">
                <AlertTriangle size={22} color="var(--primary-color)" />
                <span>{data.fakeCallsMessagesApps.fakeMessagesTitle}</span>
              </h3>
              <ul className="flow-ordered-list">
                {data.fakeCallsMessagesApps.fakeMessagesExamples.map((ex, idx) => (
                  <li key={idx} className="flow-ordered-item">
                    <span className="flow-number-badge" style={{ backgroundColor: '#d97706' }}>!</span>
                    <span>{ex}</span>
                  </li>
                ))}
              </ul>
              <p className="flow-text-card" style={{ marginTop: '8px', backgroundColor: '#f0fdf4', borderColor: '#bbf7d0' }}>
                {data.fakeCallsMessagesApps.fakeMessagesAction}
              </p>
            </section>

            {/* Remote App Scams */}
            <section className="flow-content-block">
              <h3 className="flow-block-title">
                <Smartphone size={22} color="#dc2626" />
                <span style={{ color: '#b91c1c' }}>{data.fakeCallsMessagesApps.remoteAppTitle}</span>
              </h3>
              <p className="flow-text-card" style={{ backgroundColor: '#fef2f2', borderColor: '#fca5a5', color: '#b91c1c', fontWeight: 600 }}>
                {data.fakeCallsMessagesApps.remoteAppWarning}
              </p>
              <h4 style={{ margin: '14px 0 8px 0', fontSize: '16px', color: 'var(--text-main)', fontWeight: 700 }}>
                {data.fakeCallsMessagesApps.remoteAppIfInstalledTitle}
              </h4>
              <ol className="flow-ordered-list">
                {data.fakeCallsMessagesApps.remoteAppIfInstalled.map((step, idx) => (
                  <li key={idx} className="flow-ordered-item">
                    <span className="flow-number-badge">{idx + 1}</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </section>

            {/* Dangerous APKs */}
            <section className="flow-content-block">
              <h3 className="flow-block-title">
                <Lock size={22} color="var(--primary-color)" />
                <span>{data.fakeCallsMessagesApps.apkWarningTitle}</span>
              </h3>
              <p className="flow-text-card" style={{ backgroundColor: '#fff5f5', borderColor: '#fed7d7' }}>
                {data.fakeCallsMessagesApps.apkWarning}
              </p>
            </section>

            <div className="flow-urgent-alert">
              <AlertTriangle size={24} color="#b91c1c" />
              <p className="flow-urgent-alert-text">{data.fakeCallsMessagesApps.credentialWarning}</p>
            </div>

            <div className="banking-disclaimer-box">
              {t('banking.disclaimer', 'గమనిక: ప్రస్తుతం చూపిస్తున్న సమాచారం నమూనా మాత్రమే. అధికారిక వివరాలు తరువాత ధృవీకరించబడతాయి.')}
            </div>
          </div>
        )}

        {/* 5. Report Fraud */}
        {view === 'report_fraud' && (
          <div className="banking-detail-box">
            <div className="banking-detail-header-block">
              <span className="banking-detail-badge">{data.reportFraud.badge}</span>
              <h2 className="banking-detail-title">{data.reportFraud.title}</h2>
            </div>

            {/* Situation A: Money Was Lost */}
            <section className="flow-content-block">
              <h3 className="flow-block-title" style={{ color: '#b91c1c' }}>
                <ShieldAlert size={22} color="#dc2626" />
                <span>{data.reportFraud.situationATitle}</span>
              </h3>
              <div
                className="flow-text-card"
                style={{
                  backgroundColor: '#eff6ff',
                  borderColor: '#bfdbfe',
                  fontWeight: 700,
                  fontSize: '18px',
                  color: '#1e40af',
                  textAlign: 'center'
                }}
              >
                {data.reportFraud.situationAPath}
              </div>
              <ol className="flow-ordered-list" style={{ marginTop: '10px' }}>
                {data.reportFraud.situationASteps.map((st, idx) => (
                  <li key={idx} className="flow-ordered-item">
                    <span className="flow-number-badge">{idx + 1}</span>
                    <span>{st}</span>
                  </li>
                ))}
              </ol>

              {/* Official Portal External Link */}
              <a
                href={data.reportFraud.cyberPortalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flow-text-card"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  color: '#1d4ed8',
                  textDecoration: 'none',
                  fontWeight: 600,
                  borderColor: '#bfdbfe',
                  backgroundColor: '#eff6ff',
                  marginTop: '10px'
                }}
              >
                <span>{data.reportFraud.cyberPortalLabel}</span>
                <ExternalLink size={18} />
              </a>
            </section>

            {/* Situation B: Suspicious Communication Only */}
            <section className="flow-content-block">
              <h3 className="flow-block-title" style={{ color: '#15803d' }}>
                <CheckCircle2 size={22} color="#15803d" />
                <span>{data.reportFraud.situationBTitle}</span>
              </h3>
              <div
                className="flow-text-card"
                style={{
                  backgroundColor: '#f0fdf4',
                  borderColor: '#bbf7d0',
                  fontWeight: 700,
                  fontSize: '18px',
                  color: '#15803d',
                  textAlign: 'center'
                }}
              >
                {data.reportFraud.situationBPath}
              </div>
              <p className="flow-text-card" style={{ marginTop: '10px' }}>
                {data.reportFraud.situationBExplanation}
              </p>

              {/* Sanchar Saathi Portal Link */}
              <a
                href={data.reportFraud.sancharSaathiUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flow-text-card"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  color: '#15803d',
                  textDecoration: 'none',
                  fontWeight: 600,
                  borderColor: '#bbf7d0',
                  backgroundColor: '#f0fdf4',
                  marginTop: '10px'
                }}
              >
                <span>{data.reportFraud.sancharSaathiLabel}</span>
                <ExternalLink size={18} />
              </a>
            </section>

            <div className="flow-urgent-alert" style={{ backgroundColor: '#fffbeb', borderColor: '#fde68a' }}>
              <AlertTriangle size={24} color="#b45309" />
              <p className="flow-urgent-alert-text" style={{ color: '#92400e', fontSize: '15px' }}>
                {data.reportFraud.importantDistinction}
              </p>
            </div>

            <div className="banking-disclaimer-box">
              {t('banking.disclaimer', 'గమనిక: ప్రస్తుతం చూపిస్తున్న సమాచారం నమూనా మాత్రమే. అధికారిక వివరాలు తరువాత ధృవీకరించబడతాయి.')}
            </div>
          </div>
        )}

        {/* 6. Complaint Not Solved */}
        {view === 'complaint_not_solved' && (
          <div className="banking-detail-box">
            <div className="banking-detail-header-block">
              <span className="banking-detail-badge">{data.complaintNotSolved.badge}</span>
              <h2 className="banking-detail-title">{data.complaintNotSolved.title}</h2>
            </div>

            <section className="flow-content-block">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {data.complaintNotSolved.steps.map((step, idx) => (
                  <div key={idx} className="flow-text-card">
                    <strong style={{ color: 'var(--primary-color)', fontSize: '16px', display: 'block', marginBottom: '4px' }}>
                      {step.title}
                    </strong>
                    <span style={{ fontSize: '15px', color: 'var(--text-main)', lineHeight: 1.45 }}>
                      {step.desc}
                    </span>
                  </div>
                ))}
              </div>

              {/* RBI CMS External Link */}
              <a
                href={data.complaintNotSolved.rbiCmsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flow-text-card"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  color: '#1d4ed8',
                  textDecoration: 'none',
                  fontWeight: 600,
                  borderColor: '#bfdbfe',
                  backgroundColor: '#eff6ff',
                  marginTop: '12px'
                }}
              >
                <span>{data.complaintNotSolved.rbiCmsLabel}</span>
                <ExternalLink size={18} />
              </a>
            </section>

            {/* Helpline Banner */}
            <div className="flow-text-card" style={{ borderColor: '#86efac', backgroundColor: '#f0fdf4' }}>
              <strong style={{ color: '#15803d', fontSize: '16px', display: 'block', marginBottom: '4px' }}>
                {data.complaintNotSolved.helplineBanner.title}
              </strong>
              <span style={{ color: '#166534', fontSize: '15px', lineHeight: 1.45 }}>
                {data.complaintNotSolved.helplineBanner.desc}
              </span>
            </div>

            <div className="flow-urgent-alert" style={{ backgroundColor: '#eff6ff', borderColor: '#bfdbfe' }}>
              <Info size={24} color="#1d4ed8" />
              <p style={{ color: '#1e40af', fontWeight: '600', margin: 0, fontSize: '15px', lineHeight: 1.45 }}>
                {data.complaintNotSolved.warning}
              </p>
            </div>

            <div className="banking-disclaimer-box">
              {t('banking.disclaimer', 'గమనిక: ప్రస్తుతం చూపిస్తున్న సమాచారం నమూనా మాత్రమే. అధికారిక వివరాలు తరువాత ధృవీకరించబడతాయి.')}
            </div>
          </div>
        )}
      </main>

      <Toast message={toastMessage} onClose={() => setToastMessage('')} />
    </div>
  );
}
