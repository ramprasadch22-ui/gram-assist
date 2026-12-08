import React, { useState } from 'react';
import {
  ArrowLeft,
  Home,
  IdCard,
  Search,
  CheckCircle2,
  ListOrdered,
  AlertTriangle,
  Info
} from 'lucide-react';
import VoiceButton from './VoiceButton';
import Toast from './Toast';
import LanguageSelector from './LanguageSelector';
import { useLanguage } from '../context/LanguageContext';
import { getPrototypeBanks, getBankingData } from '../data/bankingPrototype';
import '../styles/BankingFlows.css';

export default function KycFlow({ onBack, onHome }) {
  const { language, t } = useLanguage();
  // view: 'menu' | 'what_is_kyc' | 'kyc_documents' | 'kyc_update' | 'kyc_problem' | 'problem_detail'
  const [view, setView] = useState('menu');
  const [selectedBank, setSelectedBank] = useState('');
  const [bankSearch, setBankSearch] = useState('');
  const [selectedProblemId, setSelectedProblemId] = useState(null);
  const [toastMessage, setToastMessage] = useState('');

  const data = getBankingData(language).kyc;
  const banks = getPrototypeBanks(language);
  const selectedProblem = data.problems.find((p) => p.id === selectedProblemId);

  const handleVoiceClick = () => {
    setToastMessage(t('voice.toast', 'వాయిస్ సహాయం త్వరలో అందుబాటులోకి వస్తుంది.'));
  };

  const handleBack = () => {
    if (view === 'problem_detail') {
      setView('kyc_problem');
      setSelectedProblemId(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (view !== 'menu') {
      setView('menu');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      onBack();
    }
  };

  const filteredBanks = banks.filter((b) => {
    const q = bankSearch.trim().toLowerCase();
    if (!q) return true;
    return b.name.toLowerCase().includes(q) || (b.name_te && b.name_te.toLowerCase().includes(q));
  });

  return (
    <div className="banking-flow-wrapper">
      <header className="banking-flow-header">
        <div className="banking-flow-header-inner">
          <div className="header-left-group">
            <button type="button" className="nav-icon-btn" onClick={handleBack} aria-label={t('nav.back', 'వెనుకకు / Back')}>
              <ArrowLeft size={24} />
            </button>
            <h1 className="nav-title">KYC</h1>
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
                <IdCard size={36} strokeWidth={2.3} />
              </div>
              <h2 className="banking-flow-heading">KYC</h2>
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
                      <IdCard size={26} strokeWidth={2.2} />
                    </div>
                    <span className="banking-flow-card-title">{opt.title}</span>
                    <span className="banking-flow-card-subtitle">{opt.subtitle}</span>
                  </button>
                </div>
              ))}
            </div>
          </>
        )}

        {/* 1. What is KYC? */}
        {view === 'what_is_kyc' && (
          <div className="banking-detail-box">
            <div className="banking-detail-header-block">
              <span className="banking-detail-badge">{language === 'te' ? 'పరిచయం' : 'Introduction'}</span>
              <h2 className="banking-detail-title">{language === 'te' ? 'KYC అంటే ఏమిటి?' : 'What is KYC?'}</h2>
            </div>

            <section className="flow-content-block">
              <h3 className="flow-block-title">{language === 'te' ? 'వివరణ' : 'Explanation'}</h3>
              <p className="flow-text-card">{data.whatIsKyc.explanation}</p>
            </section>

            <section className="flow-content-block">
              <h3 className="flow-block-title">{language === 'te' ? 'ఎందుకు అవసరం?' : 'Why is it needed?'}</h3>
              <p className="flow-text-card">{data.whatIsKyc.whyNeeded}</p>
            </section>

            <div className="banking-disclaimer-box">
              {t('banking.disclaimer', 'గమనిక: ప్రస్తుతం చూపిస్తున్న సమాచారం నమూనా మాత్రమే. అధికారిక వివరాలు తరువాత ధృవీకరించబడతాయి.')}
            </div>
          </div>
        )}

        {/* 2. KYC Documents */}
        {view === 'kyc_documents' && (
          <div className="banking-detail-box">
            <div className="banking-detail-header-block">
              <span className="banking-detail-badge">{language === 'te' ? 'పత్రాలు' : 'Documents'}</span>
              <h2 className="banking-detail-title">{language === 'te' ? 'ఏ పత్రాలు కావాలి?' : 'Which documents are required?'}</h2>
            </div>

            <section className="flow-content-block">
              <ul className="flow-ordered-list">
                {data.documents.map((doc, idx) => (
                  <li key={idx} className="flow-ordered-item">
                    <CheckCircle2 size={18} color="var(--primary-color)" />
                    <span>{doc}</span>
                  </li>
                ))}
              </ul>
            </section>

            <div className="banking-disclaimer-box">
              {t('banking.disclaimer', 'గమనిక: ప్రస్తుతం చూపిస్తున్న సమాచారం నమూనా మాత్రమే. అధికారిక వివరాలు తరువాత ధృవీకరించబడతాయి.')}
            </div>
          </div>
        )}

        {/* 3. KYC Update */}
        {view === 'kyc_update' && (
          <div className="banking-detail-box">
            <div className="banking-detail-header-block">
              <span className="banking-detail-badge">{language === 'te' ? 'నవీకరణ' : 'Update'}</span>
              <h2 className="banking-detail-title">{language === 'te' ? 'KYC ఎలా update చేయాలి?' : 'How to update KYC?'}</h2>
            </div>

            {/* Bank Selector */}
            <div className="selector-box">
              <label className="selector-label" htmlFor="kyc-bank-search">
                {language === 'te' ? 'మీరు ఏ బ్యాంకు ఉపయోగిస్తున్నారు?' : 'Which bank do you use?'}
              </label>
              <div className="selector-search-bar">
                <Search size={20} className="selector-search-icon" aria-hidden="true" />
                <input
                  id="kyc-bank-search"
                  type="text"
                  className="selector-search-input"
                  placeholder={language === 'te' ? 'బ్యాంక్ పేరు వెతకండి...' : 'Search bank name...'}
                  value={bankSearch}
                  onChange={(e) => setBankSearch(e.target.value)}
                />
              </div>

              <div className="selector-chips-grid">
                {filteredBanks.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    className={`selector-chip-btn ${selectedBank === b.id ? 'selected' : ''}`}
                    onClick={() => setSelectedBank(b.id)}
                  >
                    {b.name}
                  </button>
                ))}
                <button
                  type="button"
                  className={`selector-chip-btn ${selectedBank === 'general' ? 'selected' : ''}`}
                  onClick={() => setSelectedBank('general')}
                >
                  {language === 'te' ? 'సాధారణ సమాచారం కావాలి' : 'Need general guidance'}
                </button>
              </div>
              <p style={{ fontSize: '13.5px', color: 'var(--text-supporting)', marginTop: '10px', lineHeight: '1.45' }}>
                {language === 'te'
                  ? 'గమనిక: డిజిటల్ మరియు నాన్-బ్రాంచ్ రీ-KYC సదుపాయాలు ఒక్కో బ్యాంకును బట్టి వేర్వేరుగా ఉంటాయి. సాధారణ మార్గదర్శకత్వం అర్థం చేసుకోవడానికి మీ బ్యాంకును ఎంచుకోండి; మీ బ్యాంకులో ప్రస్తుతం అందుబాటులో ఉన్న నిర్దిష్ట ఛానెల్‌ను మీ బ్యాంకుతో నిర్ధారించుకోండి.'
                  : 'Note: Digital and non-branch Re-KYC options differ by bank. Select your bank to understand general guidance; confirm the currently available channels directly with your bank.'}
              </p>
            </div>

            <section className="flow-content-block">
              <h3 className="flow-block-title">{language === 'te' ? 'ఎక్కడ అప్‌డేట్ చేయాలి?' : 'Where to update?'}</h3>
              <p className="flow-text-card">{data.updateProcess.where}</p>
            </section>

            <section className="flow-content-block">
              <h3 className="flow-block-title">
                <ListOrdered size={22} color="var(--primary-color)" />
                <span>{language === 'te' ? '📋 ప్రక్రియ' : '📋 Process'}</span>
              </h3>
              <ol className="flow-ordered-list">
                {data.updateProcess.steps.map((step, idx) => (
                  <li key={idx} className="flow-ordered-item">
                    <span className="flow-number-badge">{idx + 1}</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </section>

            <div className="banking-disclaimer-box">
              {t('banking.disclaimer', 'గమనిక: ప్రస్తుతం చూపిస్తున్న సమాచారం నమూనా మాత్రమే. అధికారిక వివరాలు తరువాత ధృవీకరించబడతాయి.')}
            </div>
          </div>
        )}

        {/* 4. KYC Problem */}
        {view === 'kyc_problem' && (
          <div className="banking-detail-box">
            <div className="banking-detail-header-block">
              <span className="banking-detail-badge">{language === 'te' ? 'సమస్యల పరిష్కారం' : 'Problem Resolution'}</span>
              <h2 className="banking-detail-title">{language === 'te' ? 'KYC సమస్య ఉంది' : 'Facing a KYC Problem'}</h2>
            </div>

            <div className="selector-chips-grid">
              {data.problems.map((prob) => (
                <button
                  key={prob.id}
                  type="button"
                  className="selector-chip-btn"
                  onClick={() => {
                    setSelectedProblemId(prob.id);
                    setView('problem_detail');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                >
                  {prob.title}
                </button>
              ))}
            </div>

            <div className="banking-disclaimer-box">
              {t('banking.disclaimer', 'గమనిక: ప్రస్తుతం చూపిస్తున్న సమాచారం నమూనా మాత్రమే. అధికారిక వివరాలు తరువాత ధృవీకరించబడతాయి.')}
            </div>
          </div>
        )}

        {/* Problem Detail */}
        {view === 'problem_detail' && selectedProblem && (
          <div className="banking-detail-box">
            <div className="banking-detail-header-block">
              <span className="banking-detail-badge">{language === 'te' ? 'మార్గదర్శకత్వం' : 'Guidance'}</span>
              <h2 className="banking-detail-title">{selectedProblem.title}</h2>
            </div>

            <section className="flow-content-block">
              <h3 className="flow-block-title">{language === 'te' ? 'సమస్య వివరణ' : 'Issue Description'}</h3>
              <p className="flow-text-card">{selectedProblem.issue}</p>
            </section>

            <section className="flow-content-block">
              <h3 className="flow-block-title">
                <ListOrdered size={22} color="var(--primary-color)" />
                <span>{language === 'te' ? 'ఏమి చేయాలి?' : 'What should you do?'}</span>
              </h3>
              <ol className="flow-ordered-list">
                {selectedProblem.steps.map((st, idx) => (
                  <li key={idx} className="flow-ordered-item">
                    <span className="flow-number-badge">{idx + 1}</span>
                    <span>{st}</span>
                  </li>
                ))}
              </ol>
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
