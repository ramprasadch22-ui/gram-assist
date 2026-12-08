import React, { useState } from 'react';
import {
  ArrowLeft,
  Home,
  Building2,
  Search,
  FileText,
  MapPin,
  CheckCircle2,
  ListOrdered,
  Info,
  ChevronRight
} from 'lucide-react';
import VoiceButton from './VoiceButton';
import Toast from './Toast';
import LanguageSelector from './LanguageSelector';
import { useLanguage } from '../context/LanguageContext';
import { getPrototypeBanks, getBankingData } from '../data/bankingPrototype';
import '../styles/BankingFlows.css';

export default function NewAccountFlow({ onBack, onHome }) {
  const { language, t } = useLanguage();
  // view: 'menu' | 'open_account' | 'which_account' | 'documents' | 'where_how'
  const [view, setView] = useState('menu');
  const [selectedBank, setSelectedBank] = useState('');
  const [bankSearch, setBankSearch] = useState('');
  const [selectedAccountTypeId, setSelectedAccountTypeId] = useState(null);
  const [toastMessage, setToastMessage] = useState('');

  const data = getBankingData(language).newAccount;
  const banks = getPrototypeBanks(language);
  const selectedAccountType = data.accountTypes.find((act) => act.id === selectedAccountTypeId);

  const handleVoiceClick = () => {
    setToastMessage(t('voice.toast', 'వాయిస్ సహాయం త్వరలో అందుబాటులోకి వస్తుంది.'));
  };

  const handleBack = () => {
    if (view !== 'menu') {
      setView('menu');
      setSelectedAccountTypeId(null);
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
            <h1 className="nav-title">{language === 'te' ? 'కొత్త అకౌంట్' : 'New Account'}</h1>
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
                <Building2 size={36} strokeWidth={2.3} />
              </div>
              <h2 className="banking-flow-heading">{language === 'te' ? 'కొత్త అకౌంట్' : 'New Account'}</h2>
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
                      {opt.id === 'open_account' && <Building2 size={26} strokeWidth={2.2} />}
                      {opt.id === 'which_account' && <Search size={26} strokeWidth={2.2} />}
                      {opt.id === 'documents_needed' && <FileText size={26} strokeWidth={2.2} />}
                      {opt.id === 'where_how' && <MapPin size={26} strokeWidth={2.2} />}
                    </div>
                    <span className="banking-flow-card-title">{opt.title}</span>
                    <span className="banking-flow-card-subtitle">{opt.subtitle}</span>
                  </button>
                </div>
              ))}
            </div>
          </>
        )}

        {/* Option 1: Open Account -> Bank selection & instructions */}
        {view === 'open_account' && (
          <div className="banking-detail-box">
            <div className="banking-detail-header-block">
              <span className="banking-detail-badge">{language === 'te' ? 'ఖాతా ప్రారంభం' : 'Account Opening'}</span>
              <h2 className="banking-detail-title">{language === 'te' ? 'కొత్త అకౌంట్ తెరవాలి' : 'Open a New Account'}</h2>
            </div>

            {/* Bank Selector */}
            <div className="selector-box">
              <label className="selector-label" htmlFor="bank-search">
                {language === 'te' ? 'మీరు ఏ బ్యాంకులో అకౌంట్ తెరవాలనుకుంటున్నారు?' : 'Which bank do you want to open an account in?'}
              </label>
              <div className="selector-search-bar">
                <Search size={20} className="selector-search-icon" aria-hidden="true" />
                <input
                  id="bank-search"
                  type="text"
                  className="selector-search-input"
                  placeholder={language === 'te' ? 'బ్యాంక్ పేరు టైప్ చేయండి...' : 'Type bank name...'}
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
                  className={`selector-chip-btn ${selectedBank === 'other' ? 'selected' : ''}`}
                  onClick={() => setSelectedBank('other')}
                >
                  {language === 'te' ? 'ఇతర బ్యాంకు' : 'Other Bank'}
                </button>
                <button
                  type="button"
                  className={`selector-chip-btn ${selectedBank === 'dont_know' ? 'selected' : ''}`}
                  onClick={() => setSelectedBank('dont_know')}
                >
                  {language === 'te' ? 'ఏ బ్యాంకులో తెరవాలో తెలియదు' : 'Not sure which bank'}
                </button>
              </div>
            </div>

            {/* Guidance Content */}
            <section className="flow-content-block">
              <h3 className="flow-block-title">
                <FileText size={22} color="var(--primary-color)" />
                <span>{language === 'te' ? '📄 సాధారణంగా అవసరమయ్యే పత్రాలు' : '📄 Commonly Required Documents'}</span>
              </h3>
              <ul className="flow-ordered-list">
                {data.defaultGeneralGuidance.documents.map((doc, idx) => (
                  <li key={idx} className="flow-ordered-item">
                    <CheckCircle2 size={18} color="var(--primary-color)" />
                    <span>{doc}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="flow-content-block">
              <h3 className="flow-block-title">
                <ListOrdered size={22} color="var(--primary-color)" />
                <span>{language === 'te' ? '📋 సాధారణ ప్రక్రియ' : '📋 General Process'}</span>
              </h3>
              <ol className="flow-ordered-list">
                {data.defaultGeneralGuidance.steps.map((step, idx) => (
                  <li key={idx} className="flow-ordered-item">
                    <span className="flow-number-badge">{idx + 1}</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </section>

            <section className="flow-content-block">
              <h3 className="flow-block-title">
                <MapPin size={22} color="var(--primary-color)" />
                <span>{language === 'te' ? '📍 ఎక్కడ తెరవాలి?' : '📍 Where to Open?'}</span>
              </h3>
              <p className="flow-text-card">{data.defaultGeneralGuidance.where}</p>
            </section>

            <section className="flow-content-block">
              <h3 className="flow-block-title">
                <Info size={22} color="var(--primary-color)" />
                <span>{language === 'te' ? 'ℹ️ ముఖ్యమైన సమాచారం' : 'ℹ️ Important Information'}</span>
              </h3>
              <p className="flow-text-card">{data.defaultGeneralGuidance.importantInfo}</p>
            </section>

            <div className="banking-disclaimer-box">
              {t('banking.disclaimer', 'గమనిక: ప్రస్తుతం చూపిస్తున్న సమాచారం నమూనా మాత్రమే. అధికారిక వివరాలు తరువాత ధృవీకరించబడతాయి.')}
            </div>
          </div>
        )}

        {/* Option 2: Which account suits me? */}
        {view === 'which_account' && (
          <div className="banking-detail-box">
            <div className="banking-detail-header-block">
              <span className="banking-detail-badge">{language === 'te' ? 'ఖాతా రకాలు' : 'Account Types'}</span>
              <h2 className="banking-detail-title">{language === 'te' ? 'ఏ అకౌంట్ నాకు సరిపోతుంది?' : 'Which Account Suits Me?'}</h2>
            </div>

            <div className="selector-chips-grid">
              {data.accountTypes.map((act) => (
                <button
                  key={act.id}
                  type="button"
                  className={`selector-chip-btn ${selectedAccountTypeId === act.id ? 'selected' : ''}`}
                  onClick={() => setSelectedAccountTypeId(act.id)}
                >
                  {act.title}
                </button>
              ))}
            </div>

            {selectedAccountType ? (
              <>
                <section className="flow-content-block">
                  <h3 className="flow-block-title">{language === 'te' ? 'ఉద్దేశం (Purpose)' : 'Purpose'}</h3>
                  <p className="flow-text-card">{selectedAccountType.purpose}</p>
                </section>
                <section className="flow-content-block">
                  <h3 className="flow-block-title">{language === 'te' ? 'ప్రధాన లక్షణాలు (Basic Features)' : 'Basic Features'}</h3>
                  <p className="flow-text-card">{selectedAccountType.features}</p>
                </section>
                <section className="flow-content-block">
                  <h3 className="flow-block-title">{language === 'te' ? 'ఎవరికి అనుకూలం (Who Commonly Uses)' : 'Who Commonly Uses'}</h3>
                  <p className="flow-text-card">{selectedAccountType.whoUses}</p>
                </section>
              </>
            ) : (
              <p className="flow-text-card">
                {language === 'te'
                  ? 'పై ఎంపికలలో ఒకదాన్ని ఎంచుకోండి, తద్వారా ఆ ఖాతా వివరాలను తెలుసుకోవచ్చు.'
                  : 'Select one of the options above to view details for that account.'}
              </p>
            )}

            <div className="banking-disclaimer-box">
              {t('banking.disclaimer', 'గమనిక: ప్రస్తుతం చూపిస్తున్న సమాచారం నమూనా మాత్రమే. అధికారిక వివరాలు తరువాత ధృవీకరించబడతాయి.')}
            </div>
          </div>
        )}

        {/* Option 3: Documents needed */}
        {view === 'documents_needed' && (
          <div className="banking-detail-box">
            <div className="banking-detail-header-block">
              <span className="banking-detail-badge">{language === 'te' ? 'పత్రాలు' : 'Documents'}</span>
              <h2 className="banking-detail-title">{language === 'te' ? 'కావాల్సిన పత్రాలు' : 'Required Documents'}</h2>
            </div>

            <section className="flow-content-block">
              <ul className="flow-ordered-list">
                {data.defaultGeneralGuidance.documents.map((doc, idx) => (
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

        {/* Option 4: Where and how to open */}
        {view === 'where_how' && (
          <div className="banking-detail-box">
            <div className="banking-detail-header-block">
              <span className="banking-detail-badge">{language === 'te' ? 'మార్గదర్శకత్వం' : 'Guidance'}</span>
              <h2 className="banking-detail-title">{language === 'te' ? 'ఎక్కడ / ఎలా తెరవాలి?' : 'Where / How to Open?'}</h2>
            </div>

            <section className="flow-content-block">
              <p className="flow-text-card">{data.defaultGeneralGuidance.where}</p>
            </section>

            <section className="flow-content-block">
              <h3 className="flow-block-title">
                <ListOrdered size={22} color="var(--primary-color)" />
                <span>{language === 'te' ? '📋 ప్రక్రియ' : '📋 Process'}</span>
              </h3>
              <ol className="flow-ordered-list">
                {data.defaultGeneralGuidance.steps.map((step, idx) => (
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
      </main>

      <Toast message={toastMessage} onClose={() => setToastMessage('')} />
    </div>
  );
}
