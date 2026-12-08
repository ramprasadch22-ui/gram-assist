import React, { useState } from 'react';
import {
  ArrowLeft,
  Home,
  FileEdit,
  Search,
  ChevronRight,
  MapPin,
  ListOrdered,
  Info,
  AlertTriangle
} from 'lucide-react';
import VoiceButton from './VoiceButton';
import Toast from './Toast';
import LanguageSelector from './LanguageSelector';
import { useLanguage } from '../context/LanguageContext';
import { getSchemesApplicationProblems } from '../data/schemesApplicationProblems';
import '../styles/SchemesAppProblemsFlow.css';

export default function SchemesAppProblemsFlow({ onBack, onHome }) {
  const { language, t } = useLanguage();

  // Navigation states within this flow:
  // view: 'list' | 'hub' | 'application' | 'problems_menu' | 'problem_detail'
  const [view, setView] = useState('list');
  const [selectedSchemeId, setSelectedSchemeId] = useState(null);
  const [selectedProblemKey, setSelectedProblemKey] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [toastMessage, setToastMessage] = useState('');

  const handleVoiceClick = () => {
    setToastMessage(t('voiceComingSoon'));
  };

  // Structured multi-level back navigation
  const handleBack = () => {
    if (view === 'problem_detail') {
      setView('problems_menu');
      setSelectedProblemKey(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (view === 'problems_menu' || view === 'application') {
      setView('hub');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (view === 'hub') {
      setView('list');
      setSelectedSchemeId(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      onBack();
    }
  };

  // Dynamic header title depending on the current view
  const getHeaderTitle = () => {
    if (view === 'application') return t('howToApplyTitle');
    if (view === 'problems_menu' || view === 'problem_detail') return t('problemsGuideTitle');
    return t('appProblemsTitle');
  };

  const schemesList = getSchemesApplicationProblems(language);

  // Filter schemes by name, category, and aliases (Telugu & English)
  const filteredSchemes = schemesList.filter((scheme) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;

    const matchName = scheme.name.toLowerCase().includes(q);
    const matchCategory = scheme.category.toLowerCase().includes(q);
    const matchAliases = scheme.aliases.some((alias) =>
      alias.toLowerCase().includes(q)
    );

    return matchName || matchCategory || matchAliases;
  });

  const activeScheme = selectedSchemeId
    ? schemesList.find((s) => s.id === selectedSchemeId) || null
    : null;

  const currentProblemData =
    activeScheme && selectedProblemKey
      ? activeScheme.problems[selectedProblemKey]
      : null;

  return (
    <div className="schemes-app-wrapper">
      {/* Top Navigation Header */}
      <header className="schemes-app-header">
        <div className="schemes-app-header-inner">
          <div className="header-left-group">
            <button
              type="button"
              className="nav-icon-btn"
              onClick={handleBack}
              aria-label={`${t('back')} / Back`}
            >
              <ArrowLeft size={24} />
            </button>
            <h1 className="nav-title">{getHeaderTitle()}</h1>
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
      <main className="schemes-app-container">
        {/* VIEW 1: Search + Scheme List */}
        {view === 'list' && (
          <>
            {/* Hero Section */}
            <section className="schemes-app-hero" aria-labelledby="app-heading">
              <div className="schemes-app-hero-icon" aria-hidden="true">
                <FileEdit size={36} strokeWidth={2.3} />
              </div>

              <h2 id="app-heading" className="schemes-app-heading">
                {t('appProblemsHeading')}
              </h2>

              <p className="schemes-app-question">
                {t('docBenefitsQuestion')}
              </p>

              {/* Voice Interaction Placeholder */}
              <div className="schemes-app-voice-wrapper">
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

            {/* Main Schemes List */}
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
                          setView('hub');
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
        )}

        {/* VIEW 2: Scheme Choice Hub (Application vs Problems) */}
        {view === 'hub' && activeScheme && (
          <div className="hub-card-box">
            <span className="hub-scheme-badge">{activeScheme.category}</span>
            <h2 className="hub-scheme-title">{activeScheme.name}</h2>
            <p className="hub-question-title">{t('whatDoYouNeed')}</p>

            <div className="hub-options-grid">
              {/* Option 1: Application Process */}
              <button
                type="button"
                className="hub-action-card"
                onClick={() => {
                  setView('application');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                aria-label={t('howToApplyTitle')}
              >
                <div className="hub-action-icon-circle" aria-hidden="true">
                  <FileEdit size={28} strokeWidth={2.2} />
                </div>
                <div className="hub-action-text-group">
                  <span className="hub-action-title">📝 {t('howToApplyTitle')}</span>
                  <span className="hub-action-subtitle">
                    {language === 'te' ? 'ఎలా దరఖాస్తు చేయాలి?' : 'How to apply?'}
                  </span>
                </div>
                <ChevronRight size={24} className="scheme-row-arrow" aria-hidden="true" />
              </button>

              {/* Option 2: Problem Guidance */}
              <button
                type="button"
                className="hub-action-card"
                onClick={() => {
                  setView('problems_menu');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                aria-label={language === 'te' ? 'సమస్య ఉంది? - దరఖాస్తు లేదా ప్రయోజనం సమస్యలు' : 'Have an issue? - Application or benefit issues'}
              >
                <div className="hub-action-icon-circle" aria-hidden="true">
                  <AlertTriangle size={28} strokeWidth={2.2} />
                </div>
                <div className="hub-action-text-group">
                  <span className="hub-action-title">
                    ⚠️ {language === 'te' ? 'సమస్య ఉంది?' : 'Have an Issue?'}
                  </span>
                  <span className="hub-action-subtitle">
                    {language === 'te' ? 'దరఖాస్తు / ప్రయోజనం సమస్యలు' : 'Application / benefit issues'}
                  </span>
                </div>
                <ChevronRight size={24} className="scheme-row-arrow" aria-hidden="true" />
              </button>
            </div>

            <button
              type="button"
              className="btn-secondary"
              style={{ marginTop: '20px', alignSelf: 'flex-start' }}
              onClick={() => {
                setView('list');
                setSelectedSchemeId(null);
              }}
            >
              {t('backToAppProblemsList')}
            </button>
          </div>
        )}

        {/* VIEW 3: Application Flow */}
        {view === 'application' && activeScheme && (
          <div className="detail-card-box">
            <div className="detail-header-group">
              <span className="detail-subheading">{t('howToApplyTitle')}</span>
              <h2 className="detail-scheme-name">{activeScheme.name}</h2>
            </div>

            {/* Where to apply */}
            <section className="content-block" aria-labelledby="where-heading">
              <h3 id="where-heading" className="content-block-title">
                <MapPin size={22} color="var(--primary-color)" aria-hidden="true" />
                <span>📍 {t('whereToApply')}</span>
              </h3>
              <p className="info-text-card">{activeScheme.application.where}</p>
            </section>

            {/* How to apply steps */}
            <section className="content-block" aria-labelledby="steps-heading">
              <h3 id="steps-heading" className="content-block-title">
                <ListOrdered size={22} color="var(--primary-color)" aria-hidden="true" />
                <span>📋 {t('applicationSteps')}</span>
              </h3>
              <ol className="step-ordered-list">
                {activeScheme.application.steps.map((step, idx) => (
                  <li key={idx} className="step-ordered-item">
                    <span className="step-number-badge">{idx + 1}</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </section>

            {/* Important Information */}
            <section className="content-block" aria-labelledby="important-heading">
              <h3 id="important-heading" className="content-block-title">
                <Info size={22} color="var(--primary-color)" aria-hidden="true" />
                <span>ℹ️ {t('importantAppInfo')}</span>
              </h3>
              <p className="info-text-card">{activeScheme.application.information}</p>
            </section>

            {/* Prototype Disclaimer */}
            <div className="prototype-disclaimer-box">
              {t('prototypeNotice')}
            </div>

            {/* Official Source Placeholder */}
            <div className="source-footer-box">
              <span>{activeScheme.sourcePlaceholder}</span>
            </div>

            <button
              type="button"
              className="btn-secondary"
              style={{ marginTop: '20px', alignSelf: 'flex-start' }}
              onClick={() => setView('hub')}
            >
              {t('backToSchemeHub')}
            </button>
          </div>
        )}

        {/* VIEW 4: Problems Choice Menu */}
        {view === 'problems_menu' && activeScheme && (
          <div className="detail-card-box">
            <div className="detail-header-group">
              <span className="detail-subheading">{activeScheme.name}</span>
              <h2 className="detail-scheme-name">
                {language === 'te' ? 'మీ సమస్య ఏమిటి?' : 'What is your issue?'}
              </h2>
            </div>

            <div className="problems-grid" role="list">
              {activeScheme.problems &&
                Object.entries(activeScheme.problems).map(([problemKey, problemData]) => {
                  const defaultIcon =
                    problemKey === 'pending'
                      ? '⏳'
                      : problemKey === 'rejected'
                      ? '❌'
                      : problemKey === 'benefit_not_received'
                      ? '💰'
                      : '❓';
                  const displayIcon = problemData.icon || defaultIcon;

                  return (
                    <div key={problemKey} role="listitem">
                      <button
                        type="button"
                        className="problem-option-btn"
                        onClick={() => {
                          setSelectedProblemKey(problemKey);
                          setView('problem_detail');
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        aria-label={problemData.title}
                      >
                        <span className="problem-option-label">
                          <span>{displayIcon}</span>
                          <span>{problemData.title}</span>
                        </span>
                        <ChevronRight size={22} className="scheme-row-arrow" aria-hidden="true" />
                      </button>
                    </div>
                  );
                })}
            </div>

            <button
              type="button"
              className="btn-secondary"
              style={{ marginTop: '20px', alignSelf: 'flex-start' }}
              onClick={() => setView('hub')}
            >
              {t('backToSchemeHub')}
            </button>
          </div>
        )}

        {/* VIEW 5: Problem Detail Guidance */}
        {view === 'problem_detail' && activeScheme && currentProblemData && (
          <div className="detail-card-box">
            <div className="detail-header-group">
              <span className="detail-subheading">{activeScheme.name}</span>
              <h2 className="detail-scheme-name">{currentProblemData.title}</h2>
            </div>

            {/* Issue Explanation */}
            <section className="content-block" aria-labelledby="issue-heading">
              <h3 id="issue-heading" className="content-block-title">
                <AlertTriangle size={22} color="var(--primary-color)" aria-hidden="true" />
                <span>{language === 'te' ? 'సమస్య' : 'Problem / Issue'}</span>
              </h3>
              <p className="info-text-card">{currentProblemData.issue}</p>
            </section>

            {/* What to do steps */}
            <section className="content-block" aria-labelledby="action-heading">
              <h3 id="action-heading" className="content-block-title">
                <ListOrdered size={22} color="var(--primary-color)" aria-hidden="true" />
                <span>{language === 'te' ? 'ఏమి చేయాలి?' : 'What to Do?'}</span>
              </h3>
              <ol className="step-ordered-list">
                {(currentProblemData.steps || currentProblemData.whatToDo || []).map((step, idx) => (
                  <li key={idx} className="step-ordered-item">
                    <span className="step-number-badge">{idx + 1}</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </section>

            {/* Important Info / Official Guidance */}
            <section className="content-block" aria-labelledby="prob-info-heading">
              <h3 id="prob-info-heading" className="content-block-title">
                <Info size={22} color="var(--primary-color)" aria-hidden="true" />
                <span>ℹ️ {t('importantAppInfo')}</span>
              </h3>
              <p className="info-text-card">{currentProblemData.information || currentProblemData.officialHelp}</p>
            </section>

            {/* Prototype Disclaimer */}
            <div className="prototype-disclaimer-box">
              {t('prototypeNotice')}
            </div>

            {/* Source Placeholder */}
            <div className="source-footer-box">
              <span>{activeScheme.sourcePlaceholder}</span>
            </div>

            <button
              type="button"
              className="btn-secondary"
              style={{ marginTop: '20px', alignSelf: 'flex-start' }}
              onClick={() => setView('problems_menu')}
            >
              {language === 'te' ? '← అన్ని సమస్యల జాబితా' : '← All Problems List'}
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
