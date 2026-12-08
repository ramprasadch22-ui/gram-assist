import React, { useState } from 'react';
import {
  ArrowLeft,
  Home,
  Coins,
  Building2,
  Users,
  CreditCard,
  AlertTriangle,
  ListOrdered,
  CheckCircle2,
  Info,
  Lock,
  ArrowRight
} from 'lucide-react';
import VoiceButton from './VoiceButton';
import Toast from './Toast';
import LanguageSelector from './LanguageSelector';
import { useLanguage } from '../context/LanguageContext';
import { getBankingData } from '../data/bankingPrototype';
import '../styles/BankingFlows.css';

export default function DepositWithdrawalFlow({ onBack, onHome, onNavigate }) {
  const { language, t } = useLanguage();
  // view: 'menu' | 'branch_deposit' | 'branch_withdraw' | 'bank_mitra_bc' | 'cdm_deposit' | 'atm_withdraw' | 'cash_problems'
  const [view, setView] = useState('menu');
  const [toastMessage, setToastMessage] = useState('');

  const data = getBankingData(language).depositWithdrawal;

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

  const handleOpenAtm = () => {
    if (onNavigate) {
      onNavigate('banking_atm_card');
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
            <h1 className="nav-title">{language === 'te' ? 'డబ్బు వేయడం / తీయడం' : 'Deposit / Withdrawal'}</h1>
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
                <Coins size={36} strokeWidth={2.3} />
              </div>
              <h2 className="banking-flow-heading">{language === 'te' ? 'డబ్బు వేయడం / తీయడం' : 'Deposit / Withdrawal'}</h2>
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
                      {opt.id === 'branch_deposit' && <Building2 size={26} strokeWidth={2.2} />}
                      {opt.id === 'branch_withdraw' && <Coins size={26} strokeWidth={2.2} />}
                      {opt.id === 'bank_mitra_bc' && <Users size={26} strokeWidth={2.2} />}
                      {opt.id === 'cdm_deposit' && <CreditCard size={26} strokeWidth={2.2} />}
                      {opt.id === 'atm_withdraw' && <Coins size={26} strokeWidth={2.2} />}
                      {opt.id === 'cash_problems' && <AlertTriangle size={26} strokeWidth={2.2} />}
                    </div>
                    <span className="banking-flow-card-title">{opt.title}</span>
                    <span className="banking-flow-card-subtitle">{opt.subtitle}</span>
                  </button>
                </div>
              ))}
            </div>
          </>
        )}

        {/* 1. Branch Deposit */}
        {view === 'branch_deposit' && (
          <div className="banking-detail-box">
            <div className="banking-detail-header-block">
              <span className="banking-detail-badge">{language === 'te' ? 'నగదు జమ' : 'Cash Deposit'}</span>
              <h2 className="banking-detail-title">{language === 'te' ? 'బ్యాంకు శాఖలో నగదు జమ చేయడం' : 'Deposit Cash at Bank Branch'}</h2>
            </div>

            <section className="flow-content-block">
              <h3 className="flow-block-title">
                <Info size={22} color="var(--primary-color)" />
                <span>{language === 'te' ? 'వివరణ' : 'What it means'}</span>
              </h3>
              <p className="flow-text-card">{data.branchDeposit.explanation}</p>
            </section>

            <section className="flow-content-block">
              <h3 className="flow-block-title">
                <ListOrdered size={22} color="var(--primary-color)" />
                <span>{language === 'te' ? 'డిపాజిట్ చేసే విధానం' : 'How to Deposit'}</span>
              </h3>
              <ol className="flow-ordered-list">
                {data.branchDeposit.steps.map((st, idx) => (
                  <li key={idx} className="flow-ordered-item">
                    <span className="flow-number-badge">{idx + 1}</span>
                    <span>{st}</span>
                  </li>
                ))}
              </ol>
            </section>

            <section className="flow-content-block">
              <h3 className="flow-block-title">
                <CheckCircle2 size={22} color="var(--primary-color)" />
                <span>{language === 'te' ? 'సాధారణంగా అవసరమయ్యే వివరాలు' : 'Information Normally Needed'}</span>
              </h3>
              <ul className="flow-ordered-list">
                {data.branchDeposit.neededInfo.map((info, idx) => (
                  <li key={idx} className="flow-ordered-item">
                    <span className="flow-number-badge" style={{ backgroundColor: '#0284c7' }}>✓</span>
                    <span>{info}</span>
                  </li>
                ))}
              </ul>
            </section>

            <div className="flow-text-card">
              <strong>{language === 'te' ? 'పాస్‌బుక్ సూచన: ' : 'Passbook Note: '}</strong>
              {data.branchDeposit.passbookNote}
            </div>

            <div className="flow-text-card">
              <strong>{language === 'te' ? 'ఇతర బ్రాంచ్ సదుపాయం: ' : 'Other Branch Deposit: '}</strong>
              {data.branchDeposit.otherBranchWarning}
            </div>

            <div className="flow-text-card">
              <strong>{language === 'te' ? 'వేరే వ్యక్తి జమ చేయడం: ' : 'Third-Party Deposit: '}</strong>
              {data.branchDeposit.thirdPartyNote}
            </div>

            <div className="flow-urgent-alert" style={{ backgroundColor: '#eff6ff', borderColor: '#bfdbfe' }}>
              <Info size={24} color="#1d4ed8" />
              <p style={{ color: '#1e40af', fontWeight: '600', margin: 0, fontSize: '15px', lineHeight: 1.45 }}>
                {data.branchDeposit.largeDepositWarning}
              </p>
            </div>

            <div className="flow-text-card" style={{ borderColor: '#86efac', backgroundColor: '#f0fdf4' }}>
              <strong>{language === 'te' ? 'రసీదు & నిర్ధారణ: ' : 'Receipt & Verification: '}</strong>
              {data.branchDeposit.verification}
            </div>

            <div className="banking-disclaimer-box">
              {t('banking.disclaimer', 'గమనిక: ప్రస్తుతం చూపిస్తున్న సమాచారం నమూనా మాత్రమే. అధికారిక వివరాలు తరువాత ధృవీకరించబడతాయి.')}
            </div>
          </div>
        )}

        {/* 2. Branch Withdraw */}
        {view === 'branch_withdraw' && (
          <div className="banking-detail-box">
            <div className="banking-detail-header-block">
              <span className="banking-detail-badge">{language === 'te' ? 'నగదు విత్‌డ్రా' : 'Cash Withdrawal'}</span>
              <h2 className="banking-detail-title">{language === 'te' ? 'బ్యాంకు శాఖలో నగదు విత్‌డ్రా చేయడం' : 'Withdraw Cash at Bank Branch'}</h2>
            </div>

            <section className="flow-content-block">
              <h3 className="flow-block-title">
                <Info size={22} color="var(--primary-color)" />
                <span>{language === 'te' ? 'వివరణ' : 'What it means'}</span>
              </h3>
              <p className="flow-text-card">{data.branchWithdraw.explanation}</p>
            </section>

            <section className="flow-content-block">
              <h3 className="flow-block-title">
                <ListOrdered size={22} color="var(--primary-color)" />
                <span>{language === 'te' ? 'అనుమతించబడిన పద్ధతులు' : 'Permitted Withdrawal Methods'}</span>
              </h3>
              <ol className="flow-ordered-list">
                {data.branchWithdraw.methods.map((method, idx) => (
                  <li key={idx} className="flow-ordered-item">
                    <span className="flow-number-badge">{idx + 1}</span>
                    <span>{method}</span>
                  </li>
                ))}
              </ol>
            </section>

            <div className="flow-text-card">
              <strong>{language === 'te' ? 'తీసుకెళ్లాల్సినవి: ' : 'What to Carry: '}</strong>
              {data.branchWithdraw.whatToCarry}
            </div>

            <div className="flow-text-card">
              <strong>{language === 'te' ? 'హాజరు నిబంధన: ' : 'Account Holder Presence: '}</strong>
              {data.branchWithdraw.presenceNote}
            </div>

            <div className="flow-text-card" style={{ borderColor: '#86efac', backgroundColor: '#f0fdf4' }}>
              <strong>{language === 'te' ? 'ముఖ్య భద్రతా సూచన: ' : 'After Withdrawal Safety: '}</strong>
              {data.branchWithdraw.afterWithdrawal}
            </div>

            <div className="banking-disclaimer-box">
              {t('banking.disclaimer', 'గమనిక: ప్రస్తుతం చూపిస్తున్న సమాచారం నమూనా మాత్రమే. అధికారిక వివరాలు తరువాత ధృవీకరించబడతాయి.')}
            </div>
          </div>
        )}

        {/* 3. Bank Mitra / BC Point */}
        {view === 'bank_mitra_bc' && (
          <div className="banking-detail-box">
            <div className="banking-detail-header-block">
              <span className="banking-detail-badge">{language === 'te' ? 'గ్రామీణ బ్యాంకింగ్' : 'Rural Banking'}</span>
              <h2 className="banking-detail-title">{language === 'te' ? 'బ్యాంక్ మిత్ర / BC పాయింట్' : 'Bank Mitra / BC Point'}</h2>
            </div>

            <section className="flow-content-block">
              <h3 className="flow-block-title">
                <Info size={22} color="var(--primary-color)" />
                <span>{language === 'te' ? 'వివరణ' : 'What it means'}</span>
              </h3>
              <p className="flow-text-card">{data.bankMitraBc.explanation}</p>
            </section>

            <section className="flow-content-block">
              <h3 className="flow-block-title">
                <Building2 size={22} color="var(--primary-color)" />
                <span>{language === 'te' ? 'అందుబాటులో ఉండే సేవలు' : 'Available Services'}</span>
              </h3>
              <p className="flow-text-card">{data.bankMitraBc.services}</p>
            </section>

            <div className="flow-text-card" style={{ borderColor: '#bfdbfe', backgroundColor: '#eff6ff' }}>
              <strong>{language === 'te' ? 'AePS (ఆధార్ బ్యాంకింగ్) సేవలు: ' : 'AePS Services: '}</strong>
              {data.bankMitraBc.aepsNote}
            </div>

            <section className="flow-content-block">
              <h3 className="flow-block-title">
                <Lock size={22} color="var(--primary-color)" />
                <span>{language === 'te' ? 'ముఖ్యమైన భద్రతా సూచనలు' : 'Essential Safety Precautions'}</span>
              </h3>
              <ul className="flow-ordered-list">
                {data.bankMitraBc.safetyTips.map((tip, idx) => (
                  <li key={idx} className="flow-ordered-item">
                    <span className="flow-number-badge" style={{ backgroundColor: '#0284c7' }}>✓</span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </section>

            <div className="banking-disclaimer-box">
              {t('banking.disclaimer', 'గమనిక: ప్రస్తుతం చూపిస్తున్న సమాచారం నమూనా మాత్రమే. అధికారిక వివరాలు తరువాత ధృవీకరించబడతాయి.')}
            </div>
          </div>
        )}

        {/* 4. Cash Deposit Machine (CDM) */}
        {view === 'cdm_deposit' && (
          <div className="banking-detail-box">
            <div className="banking-detail-header-block">
              <span className="banking-detail-badge">{language === 'te' ? 'మెషిన్ డిపాజిట్' : 'Machine Deposit'}</span>
              <h2 className="banking-detail-title">{language === 'te' ? 'క్యాష్ డిపాజిట్ మెషిన్ (CDM)' : 'Cash Deposit Machine (CDM)'}</h2>
            </div>

            <section className="flow-content-block">
              <h3 className="flow-block-title">
                <Info size={22} color="var(--primary-color)" />
                <span>{language === 'te' ? 'వివరణ' : 'What it means'}</span>
              </h3>
              <p className="flow-text-card">{data.cdmDeposit.explanation}</p>
            </section>

            <section className="flow-content-block">
              <h3 className="flow-block-title">
                <ListOrdered size={22} color="var(--primary-color)" />
                <span>{language === 'te' ? 'డిపాజిట్ చేసే విధానం' : 'Deposit Process'}</span>
              </h3>
              <ol className="flow-ordered-list">
                {data.cdmDeposit.steps.map((st, idx) => (
                  <li key={idx} className="flow-ordered-item">
                    <span className="flow-number-badge">{idx + 1}</span>
                    <span>{st}</span>
                  </li>
                ))}
              </ol>
            </section>

            <div className="flow-text-card">
              <strong>{language === 'te' ? 'కార్డు / కార్డ్‌లెస్ సదుపాయం: ' : 'Card / Cardless Availability: '}</strong>
              {data.cdmDeposit.cardlessNote}
            </div>

            <div className="flow-text-card">
              <strong>{language === 'te' ? 'నోట్లు & పరిమితులు: ' : 'Denominations & Limits: '}</strong>
              {data.cdmDeposit.limitsChargesNote}
            </div>

            {/* CDM Failure Guidance */}
            <section className="flow-content-block">
              <h3 className="flow-block-title">
                <AlertTriangle size={22} color="#b91c1c" />
                <span>{data.cdmDeposit.cdmFailure.title}</span>
              </h3>
              <ol className="flow-ordered-list">
                {data.cdmDeposit.cdmFailure.steps.map((step, idx) => (
                  <li key={idx} className="flow-ordered-item">
                    <span className="flow-number-badge" style={{ backgroundColor: '#dc2626' }}>{idx + 1}</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
              <div className="flow-urgent-alert">
                <p className="flow-urgent-alert-text">{data.cdmDeposit.cdmFailure.warning}</p>
              </div>
            </section>

            <div className="banking-disclaimer-box">
              {t('banking.disclaimer', 'గమనిక: ప్రస్తుతం చూపిస్తున్న సమాచారం నమూనా మాత్రమే. అధికారిక వివరాలు తరువాత ధృవీకరించబడతాయి.')}
            </div>
          </div>
        )}

        {/* 5. ATM Cash Withdrawal */}
        {view === 'atm_withdraw' && (
          <div className="banking-detail-box">
            <div className="banking-detail-header-block">
              <span className="banking-detail-badge">{language === 'te' ? 'ATM విత్‌డ్రా' : 'ATM Withdrawal'}</span>
              <h2 className="banking-detail-title">{language === 'te' ? 'ATM నగదు విత్‌డ్రా' : 'ATM Cash Withdrawal'}</h2>
            </div>

            <section className="flow-content-block">
              <h3 className="flow-block-title">
                <Info size={22} color="var(--primary-color)" />
                <span>{language === 'te' ? 'వివరణ' : 'Overview'}</span>
              </h3>
              <p className="flow-text-card">{data.atmWithdraw.explanation}</p>
            </section>

            <section className="flow-content-block">
              <div className="flow-text-card" style={{ borderColor: '#93c5fd', backgroundColor: '#eff6ff', fontSize: '16px' }}>
                <p style={{ margin: '0 0 16px 0', lineHeight: 1.5 }}>
                  {data.atmWithdraw.guidance}
                </p>
                <button
                  type="button"
                  className="selector-chip-btn selected"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '12px 20px', fontSize: '16px' }}
                  onClick={handleOpenAtm}
                >
                  <span>{data.atmWithdraw.actionLabel}</span>
                  <ArrowRight size={18} />
                </button>
              </div>
            </section>

            <div className="banking-disclaimer-box">
              {t('banking.disclaimer', 'గమనిక: ప్రస్తుతం చూపిస్తున్న సమాచారం నమూనా మాత్రమే. అధికారిక వివరాలు తరువాత ధృవీకరించబడతాయి.')}
            </div>
          </div>
        )}

        {/* 6. Cash Deposit / Withdrawal Problem */}
        {view === 'cash_problems' && (
          <div className="banking-detail-box">
            <div className="banking-detail-header-block">
              <span className="banking-detail-badge">{language === 'te' ? 'సమస్యల పరిష్కారం' : 'Problem Resolution'}</span>
              <h2 className="banking-detail-title">{language === 'te' ? 'నగదు జమ / విత్‌డ్రాయల్ సమస్యలు' : 'Cash Deposit / Withdrawal Problem'}</h2>
            </div>

            <section className="flow-content-block">
              <h3 className="flow-block-title">
                <AlertTriangle size={22} color="#b45309" />
                <span>{language === 'te' ? 'సాధారణ సమస్యలు & పరిష్కారాలు' : 'Common Issues & Actions'}</span>
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {data.cashProblems.scenarios.map((sc) => (
                  <div key={sc.id} className="flow-text-card" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '700', color: 'var(--text-main)', fontSize: '16px' }}>
                      <AlertTriangle size={18} color="#dc2626" />
                      <span>{sc.title}</span>
                    </div>
                    <p style={{ margin: 0, fontSize: '15px', color: 'var(--text-supporting)', lineHeight: 1.45 }}>
                      {sc.action}
                    </p>
                    {sc.id === 'atm_problem' && (
                      <button
                        type="button"
                        className="selector-chip-btn"
                        style={{ alignSelf: 'flex-start', marginTop: '4px', fontSize: '14px', padding: '6px 14px' }}
                        onClick={handleOpenAtm}
                      >
                        {language === 'te' ? 'ATM / డెబిట్ కార్డ్ విభాగానికి వెళ్లండి →' : 'Go to ATM / Debit Card section →'}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </section>

            {/* Grievance Escalation */}
            <section className="flow-content-block">
              <h3 className="flow-block-title">
                <ListOrdered size={22} color="var(--primary-color)" />
                <span>{data.cashProblems.grievance.title}</span>
              </h3>
              <ol className="flow-ordered-list">
                {data.cashProblems.grievance.steps.map((st, idx) => (
                  <li key={idx} className="flow-ordered-item">
                    <span className="flow-number-badge">{idx + 1}</span>
                    <span>{st}</span>
                  </li>
                ))}
              </ol>
              <div className="banking-disclaimer-box" style={{ fontWeight: '700', fontSize: '16px' }}>
                {data.cashProblems.grievance.helpline}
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
