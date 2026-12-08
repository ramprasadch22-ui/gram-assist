import React, { useState } from 'react';
import {
  ArrowLeft,
  Home,
  Smartphone,
  CheckCircle2,
  ListOrdered,
  AlertTriangle,
  Info,
  Lock,
  Coins,
  ArrowRight,
  ShieldAlert,
  Building2
} from 'lucide-react';
import VoiceButton from './VoiceButton';
import Toast from './Toast';
import LanguageSelector from './LanguageSelector';
import { useLanguage } from '../context/LanguageContext';
import { getBankingData } from '../data/bankingPrototype';
import '../styles/BankingFlows.css';

export default function UpiPhoneBankingFlow({ onBack, onHome, onNavigate }) {
  const { language, t } = useLanguage();
  // view: 'menu' | 11 topic IDs
  const [view, setView] = useState('menu');
  const [toastMessage, setToastMessage] = useState('');

  const data = getBankingData(language).upiPhoneBanking;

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
      case 'upi_basics':
        return <Smartphone size={26} strokeWidth={2.2} />;
      case 'setup_upi':
        return <CheckCircle2 size={26} strokeWidth={2.2} />;
      case 'send_money':
        return <ArrowRight size={26} strokeWidth={2.2} />;
      case 'receive_money':
        return <Coins size={26} strokeWidth={2.2} />;
      case 'upi_pin_qr_safety':
        return <Lock size={26} strokeWidth={2.2} />;
      case 'payment_failed_pending':
        return <AlertTriangle size={26} strokeWidth={2.2} />;
      case 'debited_not_received':
        return <Coins size={26} strokeWidth={2.2} />;
      case 'wrong_payment':
        return <AlertTriangle size={26} strokeWidth={2.2} />;
      case 'phone_mobile_banking':
        return <Smartphone size={26} strokeWidth={2.2} />;
      case 'fraud_emergency':
        return <ShieldAlert size={26} strokeWidth={2.2} />;
      case 'complaint_help':
        return <Building2 size={26} strokeWidth={2.2} />;
      default:
        return <Smartphone size={26} strokeWidth={2.2} />;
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
              {language === 'te' ? 'UPI / ఫోన్ బ్యాంకింగ్' : 'UPI / Phone Banking'}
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
              <div className="banking-flow-hero-icon" aria-hidden="true">
                <Smartphone size={36} strokeWidth={2.3} />
              </div>
              <h2 className="banking-flow-heading">
                {language === 'te' ? 'UPI / ఫోన్ బ్యాంకింగ్' : 'UPI / Phone Banking'}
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

            {/* Advisory Information Callout */}
            {data.advisory && (
              <div className="flow-text-card" style={{ backgroundColor: '#f0fdf4', borderColor: '#bbf7d0' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                  <Info size={20} color="#15803d" />
                  <strong style={{ color: '#166534', fontSize: '16px' }}>{data.advisory.title}</strong>
                </div>
                <p style={{ margin: '0 0 6px 0', fontSize: '15px', color: '#166534', lineHeight: 1.45 }}>
                  {data.advisory.limitsText}
                </p>
                <p style={{ margin: 0, fontSize: '15px', color: '#166534', lineHeight: 1.45 }}>
                  {data.advisory.chargesText}
                </p>
              </div>
            )}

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
                    <div className="banking-flow-card-icon" aria-hidden="true">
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

        {/* 1. UPI Basics */}
        {view === 'upi_basics' && (
          <div className="banking-detail-box">
            <div className="banking-detail-header-block">
              <span className="banking-detail-badge">{data.upiBasics.badge}</span>
              <h2 className="banking-detail-title">{data.upiBasics.title}</h2>
            </div>

            <section className="flow-content-block">
              <h3 className="flow-block-title">
                <Info size={22} color="var(--primary-color)" />
                <span>{language === 'te' ? 'UPI అంటే ఏమిటి?' : 'What is UPI?'}</span>
              </h3>
              <p className="flow-text-card">{data.upiBasics.meaning}</p>
            </section>

            <section className="flow-content-block">
              <h3 className="flow-block-title">
                <CheckCircle2 size={22} color="var(--primary-color)" />
                <span>{language === 'te' ? 'UPI ID / VPA అంటే ఏమిటి?' : 'What is UPI ID / VPA?'}</span>
              </h3>
              <p className="flow-text-card">{data.upiBasics.vpaConcept}</p>
            </section>

            <section className="flow-content-block">
              <h3 className="flow-block-title">
                <Smartphone size={22} color="var(--primary-color)" />
                <span>{language === 'te' ? 'ఏ యాప్ అయినా పని చేస్తుందా?' : 'Does Any App Work?'}</span>
              </h3>
              <p className="flow-text-card">{data.upiBasics.interoperability}</p>
            </section>

            <section className="flow-content-block">
              <h3 className="flow-block-title">
                <ListOrdered size={22} color="var(--primary-color)" />
                <span>{data.upiBasics.featuresTitle}</span>
              </h3>
              <ul className="flow-ordered-list">
                {data.upiBasics.features.map((feat, idx) => (
                  <li key={idx} className="flow-ordered-item">
                    <span className="flow-number-badge" style={{ backgroundColor: '#0284c7' }}>✓</span>
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </section>

            <div className="flow-urgent-alert" style={{ backgroundColor: '#eff6ff', borderColor: '#bfdbfe' }}>
              <Info size={24} color="#1d4ed8" />
              <p style={{ color: '#1e40af', fontWeight: '600', margin: 0, fontSize: '15px', lineHeight: 1.45 }}>
                {data.upiBasics.warning}
              </p>
            </div>

            <div className="banking-disclaimer-box">
              {t('banking.disclaimer', 'గమనిక: ప్రస్తుతం చూపిస్తున్న సమాచారం నమూనా మాత్రమే. అధికారిక వివరాలు తరువాత ధృవీకరించబడతాయి.')}
            </div>
          </div>
        )}

        {/* 2. Set Up UPI */}
        {view === 'setup_upi' && (
          <div className="banking-detail-box">
            <div className="banking-detail-header-block">
              <span className="banking-detail-badge">{data.setupUpi.badge}</span>
              <h2 className="banking-detail-title">{data.setupUpi.title}</h2>
            </div>

            <section className="flow-content-block">
              <h3 className="flow-block-title">
                <CheckCircle2 size={22} color="var(--primary-color)" />
                <span>{data.setupUpi.prerequisitesTitle}</span>
              </h3>
              <ul className="flow-ordered-list">
                {data.setupUpi.prerequisites.map((pre, idx) => (
                  <li key={idx} className="flow-ordered-item">
                    <span className="flow-number-badge" style={{ backgroundColor: '#0284c7' }}>✓</span>
                    <span>{pre}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="flow-content-block">
              <h3 className="flow-block-title">
                <ListOrdered size={22} color="var(--primary-color)" />
                <span>{data.setupUpi.setupStepsTitle}</span>
              </h3>
              <ol className="flow-ordered-list">
                {data.setupUpi.setupSteps.map((step, idx) => (
                  <li key={idx} className="flow-ordered-item">
                    <span className="flow-number-badge">{idx + 1}</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </section>

            <div className="flow-text-card" style={{ backgroundColor: '#f0fdf4', borderColor: '#bbf7d0' }}>
              <strong>{data.setupUpi.featurePhoneTitle} </strong>
              <span>{data.setupUpi.featurePhoneNote}</span>
            </div>

            <div className="flow-urgent-alert">
              <AlertTriangle size={24} color="#b91c1c" />
              <p className="flow-urgent-alert-text">{data.setupUpi.warning}</p>
            </div>

            <div className="banking-disclaimer-box">
              {t('banking.disclaimer', 'గమనిక: ప్రస్తుతం చూపిస్తున్న సమాచారం నమూనా మాత్రమే. అధికారిక వివరాలు తరువాత ధృవీకరించబడతాయి.')}
            </div>
          </div>
        )}

        {/* 3. Send Money */}
        {view === 'send_money' && (
          <div className="banking-detail-box">
            <div className="banking-detail-header-block">
              <span className="banking-detail-badge">{data.sendMoney.badge}</span>
              <h2 className="banking-detail-title">{data.sendMoney.title}</h2>
            </div>

            <section className="flow-content-block">
              <h3 className="flow-block-title">
                <ListOrdered size={22} color="var(--primary-color)" />
                <span>{data.sendMoney.stepsTitle}</span>
              </h3>
              <ol className="flow-ordered-list">
                {data.sendMoney.steps.map((st, idx) => (
                  <li key={idx} className="flow-ordered-item">
                    <span className="flow-number-badge">{idx + 1}</span>
                    <span>{st}</span>
                  </li>
                ))}
              </ol>
            </section>

            <div className="flow-text-card">
              <strong>{data.sendMoney.limitsTitle} </strong>
              <span>{data.sendMoney.limitsNote}</span>
            </div>

            <div className="flow-urgent-alert">
              <AlertTriangle size={24} color="#b91c1c" />
              <p className="flow-urgent-alert-text">{data.sendMoney.warning}</p>
            </div>

            <div className="banking-disclaimer-box">
              {t('banking.disclaimer', 'గమనిక: ప్రస్తుతం చూపిస్తున్న సమాచారం నమూనా మాత్రమే. అధికారిక వివరాలు తరువాత ధృవీకరించబడతాయి.')}
            </div>
          </div>
        )}

        {/* 4. Receive Money Safely */}
        {view === 'receive_money' && (
          <div className="banking-detail-box">
            <div className="banking-detail-header-block">
              <span className="banking-detail-badge">{data.receiveMoney.badge}</span>
              <h2 className="banking-detail-title">{data.receiveMoney.title}</h2>
            </div>

            <div className="flow-urgent-alert">
              <AlertTriangle size={24} color="#b91c1c" />
              <p className="flow-urgent-alert-text">{data.receiveMoney.goldenRule}</p>
            </div>

            <section className="flow-content-block">
              <h3 className="flow-block-title">
                <CheckCircle2 size={22} color="var(--primary-color)" />
                <span>{data.receiveMoney.howToReceiveTitle}</span>
              </h3>
              <ul className="flow-ordered-list">
                {data.receiveMoney.howToReceive.map((item, idx) => (
                  <li key={idx} className="flow-ordered-item">
                    <span className="flow-number-badge" style={{ backgroundColor: '#0284c7' }}>✓</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="flow-content-block">
              <h3 className="flow-block-title">
                <AlertTriangle size={22} color="#b91c1c" />
                <span style={{ color: '#b91c1c' }}>{data.receiveMoney.scamWarningsTitle}</span>
              </h3>
              <ul className="flow-ordered-list">
                {data.receiveMoney.scamWarnings.map((warn, idx) => (
                  <li key={idx} className="flow-ordered-item" style={{ backgroundColor: '#fff5f5', borderColor: '#fed7d7' }}>
                    <span className="flow-number-badge" style={{ backgroundColor: '#dc2626' }}>!</span>
                    <span>{warn}</span>
                  </li>
                ))}
              </ul>
            </section>

            <div className="flow-text-card" style={{ backgroundColor: '#f0fdf4', borderColor: '#bbf7d0' }}>
              <span>{data.receiveMoney.warning}</span>
            </div>

            <div className="banking-disclaimer-box">
              {t('banking.disclaimer', 'గమనిక: ప్రస్తుతం చూపిస్తున్న సమాచారం నమూనా మాత్రమే. అధికారిక వివరాలు తరువాత ధృవీకరించబడతాయి.')}
            </div>
          </div>
        )}

        {/* 5. UPI PIN & QR Safety */}
        {view === 'upi_pin_qr_safety' && (
          <div className="banking-detail-box">
            <div className="banking-detail-header-block">
              <span className="banking-detail-badge">{data.upiPinQrSafety.badge}</span>
              <h2 className="banking-detail-title">{data.upiPinQrSafety.title}</h2>
            </div>

            <section className="flow-content-block">
              <h3 className="flow-block-title">
                <Lock size={22} color="var(--primary-color)" />
                <span>{data.upiPinQrSafety.pinComparisonTitle}</span>
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {data.upiPinQrSafety.pins.map((pin, idx) => (
                  <div key={idx} className="flow-text-card">
                    <strong style={{ color: 'var(--primary-color)' }}>{pin.name}: </strong>
                    <span>{pin.desc}</span>
                  </div>
                ))}
              </div>
            </section>

            <section className="flow-content-block">
              <h3 className="flow-block-title">
                <AlertTriangle size={22} color="var(--primary-color)" />
                <span>{data.upiPinQrSafety.qrSafetyTitle}</span>
              </h3>
              <ul className="flow-ordered-list">
                {data.upiPinQrSafety.qrSafety.map((rule, idx) => (
                  <li key={idx} className="flow-ordered-item">
                    <span className="flow-number-badge" style={{ backgroundColor: '#d97706' }}>!</span>
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="flow-content-block">
              <h3 className="flow-block-title">
                <Info size={22} color="var(--primary-color)" />
                <span>{data.upiPinQrSafety.collectRequestTitle}</span>
              </h3>
              <p className="flow-text-card">{data.upiPinQrSafety.collectRequest}</p>
            </section>

            <div className="flow-urgent-alert">
              <AlertTriangle size={24} color="#b91c1c" />
              <p className="flow-urgent-alert-text">{data.upiPinQrSafety.warning}</p>
            </div>

            <div className="banking-disclaimer-box">
              {t('banking.disclaimer', 'గమనిక: ప్రస్తుతం చూపిస్తున్న సమాచారం నమూనా మాత్రమే. అధికారిక వివరాలు తరువాత ధృవీకరించబడతాయి.')}
            </div>
          </div>
        )}

        {/* 6. Payment Failed / Pending */}
        {view === 'payment_failed_pending' && (
          <div className="banking-detail-box">
            <div className="banking-detail-header-block">
              <span className="banking-detail-badge">{data.paymentFailedPending.badge}</span>
              <h2 className="banking-detail-title">{data.paymentFailedPending.title}</h2>
            </div>

            <section className="flow-content-block">
              <h3 className="flow-block-title">
                <Info size={22} color="var(--primary-color)" />
                <span>{data.paymentFailedPending.differenceTitle}</span>
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {data.paymentFailedPending.differences.map((diff, idx) => (
                  <div key={idx} className="flow-text-card">
                    <strong style={{ color: diff.status.includes('Failed') ? '#dc2626' : '#d97706' }}>
                      {diff.status}:{' '}
                    </strong>
                    <span>{diff.explanation}</span>
                  </div>
                ))}
              </div>
            </section>

            <section className="flow-content-block">
              <h3 className="flow-block-title">
                <ListOrdered size={22} color="var(--primary-color)" />
                <span>{data.paymentFailedPending.whatToDoTitle}</span>
              </h3>
              <ol className="flow-ordered-list">
                {data.paymentFailedPending.steps.map((st, idx) => (
                  <li key={idx} className="flow-ordered-item">
                    <span className="flow-number-badge">{idx + 1}</span>
                    <span>{st}</span>
                  </li>
                ))}
              </ol>
            </section>

            <div className="flow-urgent-alert" style={{ backgroundColor: '#eff6ff', borderColor: '#bfdbfe' }}>
              <Info size={24} color="#1d4ed8" />
              <p style={{ color: '#1e40af', fontWeight: '600', margin: 0, fontSize: '15px', lineHeight: 1.45 }}>
                {data.paymentFailedPending.warning}
              </p>
            </div>

            <div className="banking-disclaimer-box">
              {t('banking.disclaimer', 'గమనిక: ప్రస్తుతం చూపిస్తున్న సమాచారం నమూనా మాత్రమే. అధికారిక వివరాలు తరువాత ధృవీకరించబడతాయి.')}
            </div>
          </div>
        )}

        {/* 7. Money Debited, Not Received */}
        {view === 'debited_not_received' && (
          <div className="banking-detail-box">
            <div className="banking-detail-header-block">
              <span className="banking-detail-badge">{data.debitedNotReceived.badge}</span>
              <h2 className="banking-detail-title">{data.debitedNotReceived.title}</h2>
            </div>

            <section className="flow-content-block">
              <p className="flow-text-card">{data.debitedNotReceived.scenario}</p>
            </section>

            <section className="flow-content-block">
              <h3 className="flow-block-title">
                <Building2 size={22} color="var(--primary-color)" />
                <span>{data.debitedNotReceived.tatTitle}</span>
              </h3>
              <ul className="flow-ordered-list">
                {data.debitedNotReceived.tatRules.map((rule, idx) => (
                  <li key={idx} className="flow-ordered-item" style={{ backgroundColor: '#eff6ff', borderColor: '#bfdbfe' }}>
                    <span className="flow-number-badge" style={{ backgroundColor: '#1d4ed8' }}>₹</span>
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="flow-content-block">
              <h3 className="flow-block-title">
                <ListOrdered size={22} color="var(--primary-color)" />
                <span>{data.debitedNotReceived.actionTitle}</span>
              </h3>
              <ol className="flow-ordered-list">
                {data.debitedNotReceived.actionSteps.map((st, idx) => (
                  <li key={idx} className="flow-ordered-item">
                    <span className="flow-number-badge">{idx + 1}</span>
                    <span>{st}</span>
                  </li>
                ))}
              </ol>
            </section>

            <div className="flow-urgent-alert">
              <AlertTriangle size={24} color="#b91c1c" />
              <p className="flow-urgent-alert-text">{data.debitedNotReceived.warning}</p>
            </div>

            <div className="banking-disclaimer-box">
              {t('banking.disclaimer', 'గమనిక: ప్రస్తుతం చూపిస్తున్న సమాచారం నమూనా మాత్రమే. అధికారిక వివరాలు తరువాత ధృవీకరించబడతాయి.')}
            </div>
          </div>
        )}

        {/* 8. Wrong Payment */}
        {view === 'wrong_payment' && (
          <div className="banking-detail-box">
            <div className="banking-detail-header-block">
              <span className="banking-detail-badge">{data.wrongPayment.badge}</span>
              <h2 className="banking-detail-title">{data.wrongPayment.title}</h2>
            </div>

            <section className="flow-content-block">
              <h3 className="flow-block-title">
                <Info size={22} color="#b91c1c" />
                <span style={{ color: '#b91c1c' }}>{data.wrongPayment.realityTitle}</span>
              </h3>
              <p className="flow-text-card" style={{ backgroundColor: '#fef2f2', borderColor: '#fecaca' }}>
                {data.wrongPayment.reality}
              </p>
            </section>

            <section className="flow-content-block">
              <h3 className="flow-block-title">
                <ListOrdered size={22} color="var(--primary-color)" />
                <span>{data.wrongPayment.stepsTitle}</span>
              </h3>
              <ol className="flow-ordered-list">
                {data.wrongPayment.steps.map((st, idx) => (
                  <li key={idx} className="flow-ordered-item">
                    <span className="flow-number-badge">{idx + 1}</span>
                    <span>{st}</span>
                  </li>
                ))}
              </ol>
            </section>

            <div className="flow-urgent-alert">
              <AlertTriangle size={24} color="#b91c1c" />
              <p className="flow-urgent-alert-text">{data.wrongPayment.warning}</p>
            </div>

            <div className="banking-disclaimer-box">
              {t('banking.disclaimer', 'గమనిక: ప్రస్తుతం చూపిస్తున్న సమాచారం నమూనా మాత్రమే. అధికారిక వివరాలు తరువాత ధృవీకరించబడతాయి.')}
            </div>
          </div>
        )}

        {/* 9. Phone & Mobile Banking */}
        {view === 'phone_mobile_banking' && (
          <div className="banking-detail-box">
            <div className="banking-detail-header-block">
              <span className="banking-detail-badge">{data.phoneMobileBanking.badge}</span>
              <h2 className="banking-detail-title">{data.phoneMobileBanking.title}</h2>
            </div>

            <section className="flow-content-block">
              <h3 className="flow-block-title">
                <Smartphone size={22} color="var(--primary-color)" />
                <span>{data.phoneMobileBanking.channelsTitle}</span>
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {data.phoneMobileBanking.channels.map((ch, idx) => (
                  <div key={idx} className="flow-text-card">
                    <strong style={{ color: 'var(--primary-color)' }}>{ch.type}: </strong>
                    <span>{ch.desc}</span>
                  </div>
                ))}
              </div>
            </section>

            <section className="flow-content-block">
              <h3 className="flow-block-title">
                <ShieldAlert size={22} color="#b91c1c" />
                <span style={{ color: '#b91c1c' }}>{data.phoneMobileBanking.securityTitle}</span>
              </h3>
              <ul className="flow-ordered-list">
                {data.phoneMobileBanking.securityRules.map((rule, idx) => (
                  <li key={idx} className="flow-ordered-item" style={{ backgroundColor: '#fff5f5', borderColor: '#fed7d7' }}>
                    <span className="flow-number-badge" style={{ backgroundColor: '#dc2626' }}>!</span>
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
            </section>

            <div className="flow-urgent-alert" style={{ backgroundColor: '#eff6ff', borderColor: '#bfdbfe' }}>
              <Info size={24} color="#1d4ed8" />
              <p style={{ color: '#1e40af', fontWeight: '600', margin: 0, fontSize: '15px', lineHeight: 1.45 }}>
                {data.phoneMobileBanking.warning}
              </p>
            </div>

            <div className="banking-disclaimer-box">
              {t('banking.disclaimer', 'గమనిక: ప్రస్తుతం చూపిస్తున్న సమాచారం నమూనా మాత్రమే. అధికారిక వివరాలు తరువాత ధృవీకరించబడతాయి.')}
            </div>
          </div>
        )}

        {/* 10. Fraud / Emergency Help */}
        {view === 'fraud_emergency' && (
          <div className="banking-detail-box">
            <div className="banking-detail-header-block">
              <span className="banking-detail-badge" style={{ backgroundColor: '#fee2e2', color: '#b91c1c', borderColor: '#fca5a5' }}>
                {data.fraudEmergency.badge}
              </span>
              <h2 className="banking-detail-title">{data.fraudEmergency.title}</h2>
            </div>

            <div className="flow-urgent-alert">
              <ShieldAlert size={26} color="#b91c1c" />
              <p className="flow-urgent-alert-text">
                {language === 'te'
                  ? 'జాతీయ సైబర్ ఫైనాన్షియల్ ఫ్రాడ్ హెల్ప్‌లైన్: 1930 | అధికారిక పోర్టల్: cybercrime.gov.in'
                  : 'National Cyber Financial Fraud Helpline: 1930 | Official Portal: cybercrime.gov.in'}
              </p>
            </div>

            <section className="flow-content-block">
              <h3 className="flow-block-title">
                <ListOrdered size={22} color="var(--primary-color)" />
                <span>{data.fraudEmergency.goldenHourTitle}</span>
              </h3>
              <ol className="flow-ordered-list">
                {data.fraudEmergency.steps.map((st, idx) => (
                  <li key={idx} className="flow-ordered-item">
                    <span className="flow-number-badge">{idx + 1}</span>
                    <span>{st}</span>
                  </li>
                ))}
              </ol>
            </section>

            <div className="flow-text-card" style={{ backgroundColor: '#fffbeb', borderColor: '#fde68a' }}>
              <strong style={{ color: '#b45309' }}>
                {language === 'te' ? 'ముఖ్యమైన స్పష్టత: ' : 'Important Clarification: '}
              </strong>
              <span style={{ color: '#92400e' }}>{data.fraudEmergency.importantClarification}</span>
            </div>

            <div className="flow-urgent-alert">
              <AlertTriangle size={24} color="#b91c1c" />
              <p className="flow-urgent-alert-text">{data.fraudEmergency.warning}</p>
            </div>

            <div className="banking-disclaimer-box">
              {t('banking.disclaimer', 'గమనిక: ప్రస్తుతం చూపిస్తున్న సమాచారం నమూనా మాత్రమే. అధికారిక వివరాలు తరువాత ధృవీకరించబడతాయి.')}
            </div>
          </div>
        )}

        {/* 11. Complaint / Help */}
        {view === 'complaint_help' && (
          <div className="banking-detail-box">
            <div className="banking-detail-header-block">
              <span className="banking-detail-badge">{data.complaintHelp.badge}</span>
              <h2 className="banking-detail-title">{data.complaintHelp.title}</h2>
            </div>

            <section className="flow-content-block">
              <h3 className="flow-block-title">
                <ListOrdered size={22} color="var(--primary-color)" />
                <span>{data.complaintHelp.escalationTitle}</span>
              </h3>
              <ol className="flow-ordered-list">
                {data.complaintHelp.steps.map((st, idx) => (
                  <li key={idx} className="flow-ordered-item">
                    <span className="flow-number-badge">{idx + 1}</span>
                    <span>{st}</span>
                  </li>
                ))}
              </ol>
            </section>

            <div className="flow-text-card" style={{ borderColor: '#86efac', backgroundColor: '#f0fdf4' }}>
              <strong style={{ color: '#15803d' }}>
                {language === 'te' ? 'RBI సహాయ కేంద్రం: ' : 'RBI Contact Centre: '}
              </strong>
              <span style={{ color: '#166534', fontWeight: 600 }}>{data.complaintHelp.helpline}</span>
            </div>

            <div className="flow-urgent-alert" style={{ backgroundColor: '#eff6ff', borderColor: '#bfdbfe' }}>
              <Info size={24} color="#1d4ed8" />
              <p style={{ color: '#1e40af', fontWeight: '600', margin: 0, fontSize: '15px', lineHeight: 1.45 }}>
                {data.complaintHelp.warning}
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
