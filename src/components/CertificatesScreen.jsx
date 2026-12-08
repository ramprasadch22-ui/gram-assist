import React, { useState } from 'react';
import {
  ArrowLeft,
  Home,
  FileText,
  Banknote,
  Award,
  MapPin,
  Baby,
  Users
} from 'lucide-react';
import VoiceButton from './VoiceButton';
import Toast from './Toast';
import LanguageSelector from './LanguageSelector';
import { useLanguage } from '../context/LanguageContext';
import '../styles/CategoryScreen.css';

export default function CertificatesScreen({ onBack, onHome, onNavigate }) {
  const { t } = useLanguage();
  const [toastMessage, setToastMessage] = useState('');

  const certificateOptions = [
    {
      id: 'income_certificate',
      title: t('incomeCertTitle'),
      subtitle: t('incomeCertSubtitle'),
      icon: Banknote,
      route: 'certificate_income'
    },
    {
      id: 'caste_certificate',
      title: t('casteCertTitle'),
      subtitle: t('casteCertSubtitle'),
      icon: Award,
      route: 'certificate_caste'
    },
    {
      id: 'residence_certificate',
      title: t('residenceCertTitle'),
      subtitle: t('residenceCertSubtitle'),
      icon: MapPin,
      route: 'certificate_residence'
    },
    {
      id: 'birth_certificate',
      title: t('birthCertTitle'),
      subtitle: t('birthCertSubtitle'),
      icon: Baby,
      route: 'certificate_birth'
    },
    {
      id: 'death_certificate',
      title: t('deathCertTitle'),
      subtitle: t('deathCertSubtitle'),
      icon: FileText,
      route: 'certificate_death'
    },
    {
      id: 'family_member_certificate',
      title: t('familyMemberCertTitle'),
      subtitle: t('familyMemberCertSubtitle'),
      icon: Users,
      route: 'certificate_family_member'
    }
  ];

  const handleVoiceClick = () => {
    setToastMessage(t('voiceComingSoon', 'వాయిస్ సహాయం త్వరలో అందుబాటులోకి వస్తుంది.'));
  };

  const handleCardClick = (item) => {
    if (!onNavigate || !item) return;
    onNavigate(item.route);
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
            <h1 className="nav-title">{t('certificates')}</h1>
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

      {/* Main Certificates Content */}
      <main className="category-main-container">
        {/* Category Hero Section */}
        <section className="category-hero-section" aria-labelledby="certificates-heading">
          <div className="category-hero-icon-wrapper" aria-hidden="true">
            <FileText size={36} className="category-hero-icon" />
          </div>

          <h2 id="certificates-heading" className="category-heading">
            {t('certificates')}
          </h2>

          <p className="category-question-text">
            {t('whatDoYouNeed')}
          </p>

          {/* Voice Interaction Area */}
          <div className="category-voice-wrapper">
            <VoiceButton
              onClick={handleVoiceClick}
              label={t('voice.speak', 'మాట్లాడండి')}
              supportingText={t('certificatesVoiceSupporting', 'సర్టిఫికెట్ల వివరాల కోసం మాతో మాట్లాడండి')}
              showTapCue={false}
            />
          </div>
        </section>

        {/* 6 Certificates Options Grid */}
        <section className="category-options-section" aria-label={t('certificates')}>
          <div className="category-grid-1col" role="list">
            {certificateOptions.map((item) => {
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
