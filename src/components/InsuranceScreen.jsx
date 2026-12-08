import React, { useState } from 'react';
import {
  ArrowLeft,
  Home,
  ShieldCheck,
  Users,
  HeartPulse,
  Wheat
} from 'lucide-react';
import VoiceButton from './VoiceButton';
import Toast from './Toast';
import LanguageSelector from './LanguageSelector';
import { useLanguage } from '../context/LanguageContext';
import '../styles/CategoryScreen.css';

export default function InsuranceScreen({ onBack, onHome, onNavigate }) {
  const { t } = useLanguage();
  const [toastMessage, setToastMessage] = useState('');

  const insuranceOptions = [
    {
      id: 'life_insurance',
      title: t('lifeInsuranceTitle'),
      subtitle: t('lifeInsuranceSubtitle'),
      icon: Users
    },
    {
      id: 'health_insurance',
      title: t('healthInsuranceTitle'),
      subtitle: t('healthInsuranceSubtitle'),
      icon: HeartPulse
    },
    {
      id: 'crop_insurance',
      title: t('cropInsuranceTitle'),
      subtitle: t('cropInsuranceSubtitle'),
      icon: Wheat
    }
  ];

  const handleVoiceClick = () => {
    setToastMessage(t('voiceComingSoon'));
  };

  const handleCardClick = (item) => {
    if (onNavigate) {
      if (item.id === 'life_insurance') {
        onNavigate('insurance_life');
        return;
      }
      if (item.id === 'health_insurance') {
        onNavigate('insurance_health');
        return;
      }
      if (item.id === 'crop_insurance') {
        onNavigate('insurance_crop');
        return;
      }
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
              aria-label={`${t('back')} / Back to Home`}
            >
              <ArrowLeft size={24} />
            </button>
            <h1 className="nav-title">{t('insurance')}</h1>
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

      {/* Main Insurance Content */}
      <main className="category-main-container">
        {/* Category Hero Section */}
        <section className="category-hero-section" aria-labelledby="insurance-heading">
          <div className="category-hero-icon-wrapper" aria-hidden="true">
            <ShieldCheck size={36} className="category-hero-icon" />
          </div>

          <h2 id="insurance-heading" className="category-heading">
            {t('insurance')}
          </h2>

          <p className="category-question-text">
            {t('whatDoYouNeed')}
          </p>

          {/* Voice Interaction Area */}
          <div className="category-voice-wrapper">
            <VoiceButton
              onClick={handleVoiceClick}
              label={t('speak')}
              supportingText={t('insuranceVoiceSupporting')}
              showTapCue={false}
            />
          </div>
        </section>

        {/* 3 Insurance Options Grid */}
        <section className="category-options-section" aria-label={t('insurance')}>
          <div className="category-grid-1col" role="list">
            {insuranceOptions.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.id} className="category-grid-item" role="listitem">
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
