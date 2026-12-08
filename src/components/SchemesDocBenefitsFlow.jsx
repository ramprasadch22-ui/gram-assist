import React, { useState } from 'react';
import {
  ArrowLeft,
  Home,
  FileText,
  Search,
  ChevronRight,
  Gift,
  Info,
  CheckCircle2,
  ShieldCheck,
  MapPin,
  ExternalLink
} from 'lucide-react';
import VoiceButton from './VoiceButton';
import Toast from './Toast';
import LanguageSelector from './LanguageSelector';
import { useLanguage } from '../context/LanguageContext';
import { getPrototypeSchemes } from '../data/prototypeSchemes';
import '../styles/SchemesDocBenefitsFlow.css';

export default function SchemesDocBenefitsFlow({ onBack, onHome, initialSchemeId }) {
  const { language, t } = useLanguage();

  // If selectedSchemeId is null, show list & search view.
  // If selectedSchemeId is set, show standard scheme details view.
  const [selectedSchemeId, setSelectedSchemeId] = useState(initialSchemeId || null);
  const [searchQuery, setSearchQuery] = useState('');
  const [toastMessage, setToastMessage] = useState('');

  const handleVoiceClick = () => {
    setToastMessage(t('voiceComingSoon'));
  };

  const handleBack = () => {
    if (selectedSchemeId) {
      setSelectedSchemeId(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      onBack();
    }
  };

  const schemesList = getPrototypeSchemes(language);

  // Filter schemes by name, category, or search aliases
  const filteredSchemes = schemesList.filter((scheme) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;

    const matchName = scheme.name.toLowerCase().includes(q);
    const matchCategory = scheme.category.toLowerCase().includes(q);
    const matchAliases = scheme.aliases?.some((alias) =>
      alias.toLowerCase().includes(q)
    );

    return matchName || matchCategory || matchAliases;
  });

  const activeScheme = selectedSchemeId
    ? schemesList.find((s) => s.id === selectedSchemeId) || null
    : null;

  return (
    <div className="schemes-doc-wrapper">
      {/* Top Navigation Header */}
      <header className="schemes-doc-header">
        <div className="schemes-doc-header-inner">
          <div className="header-left-group">
            <button
              type="button"
              className="nav-icon-btn"
              onClick={handleBack}
              aria-label={`${t('back')} / Back`}
            >
              <ArrowLeft size={24} />
            </button>
            <h1 className="nav-title">{t('schemeDocsBenefitsTitle')}</h1>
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

      {/* Main Container */}
      <main className="schemes-doc-container">
        {/* VIEW 1: Scheme Search & List */}
        {!activeScheme ? (
          <>
            {/* Hero Section */}
            <section className="schemes-doc-hero" aria-labelledby="doc-heading">
              <div className="schemes-doc-hero-icon" aria-hidden="true">
                <FileText size={36} strokeWidth={2.3} />
              </div>

              <h2 id="doc-heading" className="schemes-doc-heading">
                {t('schemeDocsBenefitsTitle')}
              </h2>

              <p className="schemes-doc-question">
                {t('docBenefitsQuestion')}
              </p>

              {/* Voice Interaction Placeholder */}
              <div className="schemes-doc-voice-wrapper">
                <VoiceButton
                  onClick={handleVoiceClick}
                  label={t('speak')}
                  supportingText={t('docBenefitsVoiceSupporting')}
                  showTapCue={false}
                />
              </div>
            </section>

            {/* Search Box */}
            <section className="schemes-search-section" aria-label={t('search')}>
              <div className="schemes-search-bar">
                <Search size={22} className="schemes-search-icon" aria-hidden="true" />
                <input
                  type="text"
                  className="schemes-search-input"
                  placeholder={t('searchSchemePlaceholder')}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  aria-label={t('searchSchemePlaceholder')}
                />
              </div>
            </section>

            {/* Scheme List Section */}
            <section className="schemes-list-section" aria-label={language === 'te' ? 'ప్రధాన పథకాలు' : 'Key Schemes'}>
              <h3 className="schemes-list-title">
                {language === 'te' ? 'ప్రధాన పథకాలు' : 'Key Schemes'}
              </h3>

              <div className="schemes-items-grid" role="list">
                {filteredSchemes.length > 0 ? (
                  filteredSchemes.map((scheme) => (
                    <div key={scheme.id} role="listitem">
                      <button
                        type="button"
                        className="scheme-row-card"
                        onClick={() => {
                          setSelectedSchemeId(scheme.id);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        aria-label={`${scheme.name} - ${scheme.category}`}
                      >
                        <div className="scheme-row-info">
                          <span className="scheme-row-name">{scheme.name}</span>
                          <span className="scheme-row-category">{scheme.category}</span>
                        </div>
                        <div className="scheme-row-arrow" aria-hidden="true">
                          <ChevronRight size={24} strokeWidth={2.4} />
                        </div>
                      </button>
                    </div>
                  ))
                ) : (
                  <div className="no-schemes-box">
                    <span>{t('noSchemesFound')}</span>
                  </div>
                )}
              </div>
            </section>
          </>
        ) : (
          /* VIEW 2: Common Reusable Scheme Details View */
          <div className="scheme-detail-box">
            {/* Scheme Title & Category Badge */}
            <div className="scheme-detail-header-block">
              <span className="scheme-detail-badge">{activeScheme.category}</span>
              <h2 className="scheme-detail-title">{activeScheme.name}</h2>
            </div>

            {/* What is it? (Description & Target Group) */}
            <section className="detail-section-block" aria-labelledby="about-scheme-heading">
              <h3 id="about-scheme-heading" className="detail-section-heading">
                <Info size={22} className="detail-bullet-icon" aria-hidden="true" />
                <span>{language === 'te' ? 'ℹ️ పథకం గురించి' : 'ℹ️ About the Scheme'}</span>
              </h3>
              <div className="info-text-box">
                <p className="info-text-main">{activeScheme.description}</p>
                {activeScheme.targetGroup && (
                  <p className="info-text-target">
                    <strong>{language === 'te' ? 'ఎవరి కోసం: ' : 'Who is it for: '}</strong>
                    {activeScheme.targetGroup}
                  </p>
                )}
              </div>
            </section>

            {/* Main Benefit */}
            <section className="detail-section-block" aria-labelledby="benefit-heading">
              <h3 id="benefit-heading" className="detail-section-heading">
                <Gift size={22} className="detail-bullet-icon" aria-hidden="true" />
                <span>{language === 'te' ? '🎁 ముఖ్య ప్రయోజనం' : '🎁 Main Benefit'}</span>
              </h3>
              <div className="info-text-box">
                <p className="info-text-main">{activeScheme.mainBenefit}</p>
              </div>
            </section>

            {/* Basic Eligibility */}
            {activeScheme.basicEligibility && activeScheme.basicEligibility.length > 0 && (
              <section className="detail-section-block" aria-labelledby="eligibility-heading">
                <h3 id="eligibility-heading" className="detail-section-heading">
                  <ShieldCheck size={22} className="detail-bullet-icon" aria-hidden="true" />
                  <span>{language === 'te' ? '✅ ప్రాథమిక అర్హతలు' : '✅ Basic Eligibility'}</span>
                </h3>
                <ul className="detail-list">
                  {activeScheme.basicEligibility.map((item, idx) => (
                    <li key={idx} className="detail-list-item">
                      <CheckCircle2 size={18} className="detail-bullet-icon" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Basic Required Documents */}
            {activeScheme.basicDocuments && activeScheme.basicDocuments.length > 0 && (
              <section className="detail-section-block" aria-labelledby="documents-heading">
                <h3 id="documents-heading" className="detail-section-heading">
                  <FileText size={22} className="detail-bullet-icon" aria-hidden="true" />
                  <span>{language === 'te' ? '📄 అవసరమైన ప్రాథమిక పత్రాలు' : '📄 Basic Required Documents'}</span>
                </h3>
                <ul className="detail-list">
                  {activeScheme.basicDocuments.map((doc, idx) => (
                    <li key={idx} className="detail-list-item">
                      <CheckCircle2 size={18} className="detail-bullet-icon" aria-hidden="true" />
                      <span>{doc}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Where to Apply */}
            {activeScheme.whereToApply && (
              <section className="detail-section-block" aria-labelledby="apply-heading">
                <h3 id="apply-heading" className="detail-section-heading">
                  <MapPin size={22} className="detail-bullet-icon" aria-hidden="true" />
                  <span>{language === 'te' ? '📍 ఎక్కడ దరఖాస్తు చేయాలి?' : '📍 Where to Apply?'}</span>
                </h3>
                <div className="info-text-box">
                  <p className="info-text-main">{activeScheme.whereToApply}</p>
                </div>
              </section>
            )}

            {/* Official Source Link */}
            {activeScheme.officialSource && (
              <div className="source-placeholder-footer">
                <span>
                  {language === 'te' ? 'అధికారిక వెబ్‌సైట్: ' : 'Official Website: '}
                  {activeScheme.officialSource.startsWith('http') ? (
                    <a
                      href={activeScheme.officialSource}
                      target="_blank"
                      rel="noreferrer"
                      className="official-portal-link"
                    >
                      {activeScheme.officialSource} <ExternalLink size={14} />
                    </a>
                  ) : (
                    activeScheme.officialSource
                  )}
                </span>
              </div>
            )}

            <button
              type="button"
              className="btn-secondary"
              style={{ marginTop: '20px', alignSelf: 'flex-start' }}
              onClick={() => {
                setSelectedSchemeId(null);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            >
              {language === 'te' ? '← అన్ని పథకాల జాబితా' : '← Back to All Schemes'}
            </button>
          </div>
        )}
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

      {/* Feedback Toast */}
      <Toast message={toastMessage} onClose={() => setToastMessage('')} />
    </div>
  );
}
