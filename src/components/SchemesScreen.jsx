import React, { useState } from 'react';
import {
  ArrowLeft,
  Home,
  Landmark,
  Search,
  FileText,
  FileEdit
} from 'lucide-react';
import VoiceButton from './VoiceButton';
import Toast from './Toast';
import LanguageSelector from './LanguageSelector';
import { useLanguage } from '../context/LanguageContext';
import '../styles/CategoryScreen.css';

export default function SchemesScreen({ onBack, onHome, onNavigate }) {
  const { t } = useLanguage();
  const [toastMessage, setToastMessage] = useState('');

  const schemeOptions = [
    {
      id: 'scheme_search',
      title: t('schemeSearchTitle'),
      subtitle: t('schemeSearchSubtitle'),
      icon: Search
    },
    {
      id: 'documents_benefits',
      title: t('schemeDocsBenefitsTitle'),
      subtitle: t('schemeDocsBenefitsSubtitle'),
      icon: FileText
    },
    {
      id: 'application_issues',
      title: t('schemeAppIssuesTitle'),
      subtitle: t('schemeAppIssuesSubtitle'),
      icon: FileEdit,
      wide: true
    }
  ];

  const handleVoiceClick = () => {
    setToastMessage(t('voiceComingSoon'));
  };

  const handleCardClick = (item) => {
    if (item.id === 'scheme_search' && onNavigate) {
      onNavigate('scheme_search');
      return;
    }
    if (item.id === 'documents_benefits' && onNavigate) {
      onNavigate('scheme_documents_benefits');
      return;
    }
    if (item.id === 'application_issues' && onNavigate) {
      onNavigate('scheme_application_problems');
      return;
    }
    setToastMessage(t('serviceComingSoon'));
  };

  return (
    <div className="category-page-wrapper">
      {/* Top Navigation Header */}
      <header className="category-nav-header">
        <div className="category-nav-inner">
          <div className="nav-left-group">
            <button
              type="button"
              className="nav-icon-btn"
              onClick={onBack}
              aria-label={`${t('back')} / Back`}
            >
              <ArrowLeft size={24} />
            </button>
            <h1 className="nav-title">{t('schemes')}</h1>
          </div>

          <div className="header-right-group">
            <LanguageSelector />
            <button
              type="button"
              className="nav-icon-btn"
              onClick={onHome}
              aria-label={`${t('home')} / Home`}
            >
              <Home size={24} />
            </button>
          </div>
        </div>
      </header>

      {/* Main Schemes Content */}
      <main className="category-main-container">
        {/* Category Hero Section */}
        <section className="category-hero-section" aria-labelledby="schemes-heading">
          <div className="category-hero-icon-wrapper" aria-hidden="true">
            <Landmark size={36} className="category-hero-icon" />
          </div>

          <h2 id="schemes-heading" className="category-heading">
            {t('schemes')}
          </h2>

          <p className="category-question-text">
            {t('whatDoYouNeed')}
          </p>

          {/* Voice Interaction Area */}
          <div className="category-voice-wrapper">
            <VoiceButton
              onClick={handleVoiceClick}
              label={t('speak')}
              supportingText={t('schemesVoiceSupporting')}
              showTapCue={false}
            />
          </div>
        </section>

        {/* 3 Schemes Options Grid */}
        <section className="category-options-section" aria-label={t('schemes')}>
          <div className="category-grid-2col" role="list">
            {schemeOptions.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.id}
                  className={`category-grid-item ${item.wide ? 'category-grid-item-wide' : ''}`}
                  role="listitem"
                >
                  <button
                    type="button"
                    className="category-card"
                    onClick={() => handleCardClick(item)}
                    aria-label={`${item.title} - ${item.subtitle}`}
                  >
                    <div className="category-card-icon-circle" aria-hidden="true">
                      <Icon size={30} strokeWidth={2.2} />
                    </div>
                    <div className="category-card-content">
                      <span className="category-card-title">{item.title}</span>
                      <span className="category-card-subtitle">{item.subtitle}</span>
                    </div>
                  </button>
                </div>
              );
            })}
          </div>
        </section>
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

      {/* Floating Accessible Feedback Toast */}
      <Toast message={toastMessage} onClose={() => setToastMessage('')} />
    </div>
  );
}
