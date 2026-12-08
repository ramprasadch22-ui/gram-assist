import React, { useState } from 'react';
import {
  ArrowLeft,
  Home,
  CreditCard,
  ListOrdered,
  AlertTriangle,
  Lock,
  DollarSign,
  XCircle,
  Info,
  ShieldAlert,
  CheckCircle2
} from 'lucide-react';
import VoiceButton from './VoiceButton';
import Toast from './Toast';
import LanguageSelector from './LanguageSelector';
import { useLanguage } from '../context/LanguageContext';
import { getBankingData } from '../data/bankingPrototype';
import '../styles/BankingFlows.css';

export default function AtmDebitCardFlow({ onBack, onHome }) {
  const { language, t } = useLanguage();
  // view: 'menu' | 'new_card' | 'pin_info' | 'card_lost' | 'cash_not_dispensed' | 'card_retained' | 'card_not_working' | 'unauthorized_safety'
  const [view, setView] = useState('menu');
  const [toastMessage, setToastMessage] = useState('');

  const data = getBankingData(language).atmDebitCard;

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

  return (
    <div className="banking-flow-wrapper">
      <header className="banking-flow-header">
        <div className="banking-flow-header-inner">
          <div className="header-left-group">
            <button type="button" className="nav-icon-btn" onClick={handleBack} aria-label={t('nav.back', 'వెనుకకు / Back')}>
              <ArrowLeft size={24} />
            </button>
            <h1 className="nav-title">{language === 'te' ? 'ATM / డెబిట్ కార్డ్' : 'ATM / Debit Card'}</h1>
          </div>
          <div className="header-right-group">
            <LanguageSelector />
            <button type="button" className="nav-icon-btn" onClick={onHome} aria-label={t('nav.home', 'హోమ్ / Home')}>
              <Home size={24} />
            </button>
          </div>
        </div>
      </header>

      <main className="banking-flow-container">
        {view === 'menu' && (
          <>
            <section className="banking-flow-hero">
              <div className="banking-flow-hero-icon" aria-hidden="true">
                <CreditCard size={36} strokeWidth={2.3} />
              </div>
              <h2 className="banking-flow-heading">{language === 'te' ? 'ATM / డెబిట్ కార్డ్' : 'ATM / Debit Card'}</h2>
              <p className="banking-flow-question">{t('common.what_do_you_want', 'మీకు ఏం కావాలి?')}</p>

              <div className="banking-flow-voice-wrapper">
                <VoiceButton
                  onClick={handleVoiceClick}
                  label={t('voice.speak', 'మాట్లాడండి')}
                  supportingText={data.heroVoiceSupporting}
                  showTapCue={false}
                />
              </div>
            </section>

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
                      {opt.id === 'new_card' && <CreditCard size={26} strokeWidth={2.2} />}
                      {opt.id === 'pin_info' && <span style={{ fontSize: '20px', fontWeight: 'bold' }}>123</span>}
                      {opt.id === 'card_lost' && <Lock size={26} strokeWidth={2.2} />}
                      {opt.id === 'cash_not_dispensed' && <DollarSign size={26} strokeWidth={2.2} />}
                      {opt.id === 'card_retained' && <CreditCard size={26} strokeWidth={2.2} />}
                      {opt.id === 'card_not_working' && <XCircle size={26} strokeWidth={2.2} />}
                      {opt.id === 'unauthorized_safety' && <ShieldAlert size={26} strokeWidth={2.2} />}
                    </div>
                    <span className="banking-flow-card-title">{opt.title}</span>
                    <span className="banking-flow-card-subtitle">{opt.subtitle}</span>
                  </button>
                </div>
              ))}
            </div>
          </>
        )}

        {/* 1. New Card */}
        {view === 'new_card' && (
          <div className="banking-detail-box">
            <div className="banking-detail-header-block">
              <span className="banking-detail-badge">{language === 'te' ? 'కార్డ్ దరఖాస్తు' : 'Card Application'}</span>
              <h2 className="banking-detail-title">{language === 'te' ? 'కొత్త కార్డ్ కావాలి' : 'Need a New Card'}</h2>
            </div>

            <section className="flow-content-block">
              <h3 className="flow-block-title">
                <Info size={22} color="var(--primary-color)" />
                <span>{language === 'te' ? 'వివరణ' : 'What it means'}</span>
              </h3>
              <p className="flow-text-card">{data.newCardGuidance.explanation}</p>
            </section>

            <section className="flow-content-block">
              <h3 className="flow-block-title">
                <ListOrdered size={22} color="var(--primary-color)" />
                <span>{language === 'te' ? 'దరఖాస్తు విధానం' : 'Where / How to Apply'}</span>
              </h3>
              <p className="flow-text-card">{data.newCardGuidance.whatToDo}</p>
              <ol className="flow-ordered-list">
                {data.newCardGuidance.channels.map((ch, idx) => (
                  <li key={idx} className="flow-ordered-item">
                    <span className="flow-number-badge">{idx + 1}</span>
                    <span>{ch}</span>
                  </li>
                ))}
              </ol>
            </section>

            <div className="flow-text-card" style={{ borderColor: '#93c5fd', backgroundColor: '#eff6ff' }}>
              <strong>{language === 'te' ? 'ముఖ్య గమనిక: ' : 'Important: '}</strong>
              {data.newCardGuidance.importantNote}
            </div>

            <div className="banking-disclaimer-box">
              {t('banking.disclaimer', 'గమనిక: ప్రస్తుతం చూపిస్తున్న సమాచారం నమూనా మాత్రమే. అధికారిక వివరాలు తరువాత ధృవీకరించబడతాయి.')}
            </div>
          </div>
        )}

        {/* 2. PIN / PIN Reset */}
        {view === 'pin_info' && (
          <div className="banking-detail-box">
            <div className="banking-detail-header-block">
              <span className="banking-detail-badge">{language === 'te' ? 'భద్రతా PIN' : 'Security PIN'}</span>
              <h2 className="banking-detail-title">{language === 'te' ? 'PIN / PIN మార్చాలి' : 'PIN / PIN Reset'}</h2>
            </div>

            <section className="flow-content-block">
              <h3 className="flow-block-title">
                <Info size={22} color="var(--primary-color)" />
                <span>{language === 'te' ? 'PIN అంటే ఏమిటి?' : 'What is PIN?'}</span>
              </h3>
              <p className="flow-text-card">{data.pinGuidance.explanation}</p>
            </section>

            <section className="flow-content-block">
              <h3 className="flow-block-title">
                <ListOrdered size={22} color="var(--primary-color)" />
                <span>{language === 'te' ? 'PIN రీసెట్ లేదా మార్పు' : 'PIN Generation & Reset Options'}</span>
              </h3>
              <p className="flow-text-card">{data.pinGuidance.whatToDo}</p>
              <ol className="flow-ordered-list">
                {data.pinGuidance.options.map((opt, idx) => (
                  <li key={idx} className="flow-ordered-item">
                    <span className="flow-number-badge">{idx + 1}</span>
                    <span>{opt}</span>
                  </li>
                ))}
              </ol>
              <p className="flow-text-card" style={{ fontStyle: 'italic', fontSize: '15px' }}>
                {data.pinGuidance.optionsNote}
              </p>
            </section>

            <section className="flow-content-block">
              <h3 className="flow-block-title">
                <AlertTriangle size={22} color="#b45309" />
                <span>{language === 'te' ? 'తప్పు PIN ప్రయత్నాలు' : 'Wrong PIN Attempts'}</span>
              </h3>
              <p className="flow-text-card">{data.pinGuidance.wrongPinWarning}</p>
            </section>

            <div className="flow-urgent-alert">
              <Lock size={24} color="#b91c1c" />
              <p className="flow-urgent-alert-text">{data.pinGuidance.criticalSafety}</p>
            </div>

            <div className="banking-disclaimer-box">
              {t('banking.disclaimer', 'గమనిక: ప్రస్తుతం చూపిస్తున్న సమాచారం నమూనా మాత్రమే. అధికారిక వివరాలు తరువాత ధృవీకరించబడతాయి.')}
            </div>
          </div>
        )}

        {/* 3. Lost or Stolen Card */}
        {view === 'card_lost' && (
          <div className="banking-detail-box">
            <div className="banking-detail-header-block">
              <span className="banking-detail-badge">{language === 'te' ? 'అత్యవసరం' : 'Urgent'}</span>
              <h2 className="banking-detail-title">{language === 'te' ? 'కార్డ్ పోయింది / దొంగిలించబడింది' : 'Lost or Stolen Card'}</h2>
            </div>

            <div className="flow-urgent-alert">
              <AlertTriangle size={24} color="#b91c1c" />
              <p className="flow-urgent-alert-text">{data.cardLostGuidance.urgentAction}</p>
            </div>

            <section className="flow-content-block">
              <h3 className="flow-block-title">
                <ListOrdered size={22} color="var(--primary-color)" />
                <span>{language === 'te' ? 'వెంటనే చేయవలసిన 3 పనులు' : 'Immediate 3 Steps'}</span>
              </h3>
              <ol className="flow-ordered-list">
                {data.cardLostGuidance.steps.map((st, idx) => (
                  <li key={idx} className="flow-ordered-item">
                    <span className="flow-number-badge">{idx + 1}</span>
                    <span>{st}</span>
                  </li>
                ))}
              </ol>
            </section>

            <div className="flow-text-card" style={{ borderColor: '#f59e0b', backgroundColor: '#fffbeb' }}>
              <strong>{language === 'te' ? 'ముఖ్య గమనిక: ' : 'Warning: '}</strong>
              {data.cardLostGuidance.contactWarning}
            </div>

            <div className="banking-disclaimer-box">
              {t('banking.disclaimer', 'గమనిక: ప్రస్తుతం చూపిస్తున్న సమాచారం నమూనా మాత్రమే. అధికారిక వివరాలు తరువాత ధృవీకరించబడతాయి.')}
            </div>
          </div>
        )}

        {/* 4. Cash Not Dispensed / ATM Dispute */}
        {view === 'cash_not_dispensed' && (
          <div className="banking-detail-box">
            <div className="banking-detail-header-block">
              <span className="banking-detail-badge">{language === 'te' ? 'ATM లావాదేవీ సమస్య' : 'ATM Transaction Issue'}</span>
              <h2 className="banking-detail-title">{language === 'te' ? 'ATMలో డబ్బు రాలేదు / తక్కువగా వచ్చింది' : 'Cash Not Dispensed / ATM Dispute'}</h2>
            </div>

            {/* Scenario A */}
            <section className="flow-content-block">
              <h3 className="flow-block-title">
                <AlertTriangle size={22} color="#b91c1c" />
                <span>{data.cashNotDispensedGuidance.scenarioA.title}</span>
              </h3>
              <p className="flow-text-card">{data.cashNotDispensedGuidance.scenarioA.action}</p>
              <div className="flow-urgent-alert" style={{ backgroundColor: '#eff6ff', borderColor: '#bfdbfe' }}>
                <CheckCircle2 size={24} color="#1d4ed8" />
                <div>
                  <p style={{ color: '#1e40af', fontWeight: '700', margin: '0 0 6px 0', fontSize: '16px' }}>
                    {data.cashNotDispensedGuidance.scenarioA.rbiRule}
                  </p>
                  <p style={{ color: '#1e3a8a', fontWeight: '600', margin: 0, fontSize: '15px' }}>
                    {data.cashNotDispensedGuidance.scenarioA.compensation}
                  </p>
                </div>
              </div>
            </section>

            {/* Scenario B */}
            <section className="flow-content-block">
              <h3 className="flow-block-title">
                <DollarSign size={22} color="var(--primary-color)" />
                <span>{data.cashNotDispensedGuidance.scenarioB.title}</span>
              </h3>
              <p className="flow-text-card">{data.cashNotDispensedGuidance.scenarioB.action}</p>
            </section>

            {/* Details to keep */}
            <section className="flow-content-block">
              <h3 className="flow-block-title">
                <ListOrdered size={22} color="var(--primary-color)" />
                <span>{data.cashNotDispensedGuidance.detailsToKeep.title}</span>
              </h3>
              <ol className="flow-ordered-list">
                {data.cashNotDispensedGuidance.detailsToKeep.items.map((it, idx) => (
                  <li key={idx} className="flow-ordered-item">
                    <span className="flow-number-badge">{idx + 1}</span>
                    <span>{it}</span>
                  </li>
                ))}
              </ol>
            </section>

            <div className="banking-disclaimer-box">
              {t('banking.disclaimer', 'గమనిక: ప్రస్తుతం చూపిస్తున్న సమాచారం నమూనా మాత్రమే. అధికారిక వివరాలు తరువాత ధృవీకరించబడతాయి.')}
            </div>
          </div>
        )}

        {/* 5. Card Retained by ATM */}
        {view === 'card_retained' && (
          <div className="banking-detail-box">
            <div className="banking-detail-header-block">
              <span className="banking-detail-badge">{language === 'te' ? 'ATM సమస్య' : 'ATM Issue'}</span>
              <h2 className="banking-detail-title">{language === 'te' ? 'ATMలో కార్డ్ ఇరుక్కుంది' : 'Card Retained by ATM'}</h2>
            </div>

            <section className="flow-content-block">
              <p className="flow-text-card">{data.cardRetainedGuidance.explanation}</p>
            </section>

            <section className="flow-content-block">
              <h3 className="flow-block-title">
                <ListOrdered size={22} color="var(--primary-color)" />
                <span>{language === 'te' ? 'చేయవలసిన పనులు' : 'What to do'}</span>
              </h3>
              <ol className="flow-ordered-list">
                {data.cardRetainedGuidance.steps.map((st, idx) => (
                  <li key={idx} className="flow-ordered-item">
                    <span className="flow-number-badge">{idx + 1}</span>
                    <span>{st}</span>
                  </li>
                ))}
              </ol>
            </section>

            <div className="flow-urgent-alert">
              <AlertTriangle size={24} color="#b91c1c" />
              <p className="flow-urgent-alert-text">{data.cardRetainedGuidance.warning}</p>
            </div>

            <div className="banking-disclaimer-box">
              {t('banking.disclaimer', 'గమనిక: ప్రస్తుతం చూపిస్తున్న సమాచారం నమూనా మాత్రమే. అధికారిక వివరాలు తరువాత ధృవీకరించబడతాయి.')}
            </div>
          </div>
        )}

        {/* 6. Card Not Working */}
        {view === 'card_not_working' && (
          <div className="banking-detail-box">
            <div className="banking-detail-header-block">
              <span className="banking-detail-badge">{language === 'te' ? 'సాంకేతిక సమస్య' : 'Technical Issue'}</span>
              <h2 className="banking-detail-title">{language === 'te' ? 'కార్డ్ పనిచేయడం లేదు' : 'Card Not Working'}</h2>
            </div>

            <section className="flow-content-block">
              <h3 className="flow-block-title">
                <AlertTriangle size={22} color="#b45309" />
                <span>{language === 'te' ? 'సాధారణ కారణాలు' : 'Common Reasons'}</span>
              </h3>
              <p className="flow-text-card">{data.cardNotWorkingGuidance.explanation}</p>
              <ul className="flow-ordered-list">
                {data.cardNotWorkingGuidance.possibleReasons.map((rs, idx) => (
                  <li key={idx} className="flow-ordered-item">
                    <span className="flow-number-badge" style={{ backgroundColor: '#64748b' }}>•</span>
                    <span>{rs}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="flow-content-block">
              <h3 className="flow-block-title">
                <CheckCircle2 size={22} color="var(--primary-color)" />
                <span>{language === 'te' ? 'పరిష్కార మార్గాలు' : 'Resolution Steps'}</span>
              </h3>
              <p className="flow-text-card">{data.cardNotWorkingGuidance.action}</p>
            </section>

            <section className="flow-content-block">
              <h3 className="flow-block-title">
                <Info size={22} color="var(--primary-color)" />
                <span>{data.cardNotWorkingGuidance.usageControls.title}</span>
              </h3>
              <p className="flow-text-card">{data.cardNotWorkingGuidance.usageControls.explanation}</p>
              <ol className="flow-ordered-list">
                {data.cardNotWorkingGuidance.usageControls.categories.map((cat, idx) => (
                  <li key={idx} className="flow-ordered-item">
                    <span className="flow-number-badge">{idx + 1}</span>
                    <span>{cat}</span>
                  </li>
                ))}
              </ol>
              <p className="flow-text-card" style={{ fontStyle: 'italic', fontSize: '15px' }}>
                {data.cardNotWorkingGuidance.usageControls.note}
              </p>
            </section>

            <div className="banking-disclaimer-box">
              {t('banking.disclaimer', 'గమనిక: ప్రస్తుతం చూపిస్తున్న సమాచారం నమూనా మాత్రమే. అధికారిక వివరాలు తరువాత ధృవీకరించబడతాయి.')}
            </div>
          </div>
        )}

        {/* 7. Unauthorized Transaction / Safety */}
        {view === 'unauthorized_safety' && (
          <div className="banking-detail-box">
            <div className="banking-detail-header-block">
              <span className="banking-detail-badge">{language === 'te' ? 'రక్షణ & భద్రత' : 'Protection & Safety'}</span>
              <h2 className="banking-detail-title">{language === 'te' ? 'అనుమతి లేని లావాదేవీ / భద్రత' : 'Unauthorized Transaction / Safety'}</h2>
            </div>

            {/* Unauthorized Transaction */}
            <section className="flow-content-block">
              <h3 className="flow-block-title">
                <AlertTriangle size={22} color="#b91c1c" />
                <span>{data.unauthorizedSafetyGuidance.unauthorized.title}</span>
              </h3>
              <div className="flow-urgent-alert">
                <p className="flow-urgent-alert-text">{data.unauthorizedSafetyGuidance.unauthorized.action}</p>
              </div>
              <ol className="flow-ordered-list">
                {data.unauthorizedSafetyGuidance.unauthorized.steps.map((st, idx) => (
                  <li key={idx} className="flow-ordered-item">
                    <span className="flow-number-badge">{idx + 1}</span>
                    <span>{st}</span>
                  </li>
                ))}
              </ol>
            </section>

            {/* Essential ATM Safety */}
            <section className="flow-content-block">
              <h3 className="flow-block-title">
                <Lock size={22} color="var(--primary-color)" />
                <span>{data.unauthorizedSafetyGuidance.atmSafety.title}</span>
              </h3>
              <ul className="flow-ordered-list">
                {data.unauthorizedSafetyGuidance.atmSafety.tips.map((tip, idx) => (
                  <li key={idx} className="flow-ordered-item">
                    <span className="flow-number-badge" style={{ backgroundColor: '#0284c7' }}>✓</span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* Grievance & Escalation */}
            <section className="flow-content-block">
              <h3 className="flow-block-title">
                <ListOrdered size={22} color="var(--primary-color)" />
                <span>{data.unauthorizedSafetyGuidance.grievance.title}</span>
              </h3>
              <ol className="flow-ordered-list">
                {data.unauthorizedSafetyGuidance.grievance.steps.map((step, idx) => (
                  <li key={idx} className="flow-ordered-item">
                    <span className="flow-number-badge">{idx + 1}</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
              <div className="banking-disclaimer-box" style={{ fontWeight: '700', fontSize: '16px' }}>
                {data.unauthorizedSafetyGuidance.grievance.helpline}
              </div>
            </section>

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
