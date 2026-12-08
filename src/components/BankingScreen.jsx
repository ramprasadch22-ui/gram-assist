import React, { useState } from 'react';
import {
  ArrowLeft,
  Home,
  Building2,
  IdCard,
  CreditCard,
  Coins,
  Smartphone,
  AlertTriangle
} from 'lucide-react';
import VoiceButton from './VoiceButton';
import Toast from './Toast';
import LanguageSelector from './LanguageSelector';
import { useLanguage } from '../context/LanguageContext';
import '../styles/BankingScreen.css';

export default function BankingScreen({ onBack, onHome, onNavigate }) {
  const { t } = useLanguage();
  const [toastMessage, setToastMessage] = useState('');

  const bankingOptions = [
    {
      id: 'new_account',
      title: t('bankingNewAccount'),
      icon: Building2
    },
    {
      id: 'kyc',
      title: t('bankingKyc'),
      icon: IdCard
    },
    {
      id: 'atm_card',
      title: t('bankingAtmCard'),
      icon: CreditCard
    },
    {
      id: 'deposit_withdrawal',
      title: t('bankingDepositWithdrawal'),
      icon: Coins
    },
    {
      id: 'upi_phone',
      title: t('bankingUpiPhone'),
      icon: Smartphone
    },
    {
      id: 'fraud_problem',
      title: t('bankingFraudProblem'),
      icon: AlertTriangle
    }
  ];

  const handleVoiceClick = () => {
    setToastMessage(t('voiceComingSoon'));
  };

  const handleTopicClick = (topic) => {
    if (onNavigate) {
      if (topic.id === 'new_account') {
        onNavigate('banking_new_account');
        return;
      }
      if (topic.id === 'kyc') {
        onNavigate('banking_kyc');
        return;
      }
      if (topic.id === 'atm_card') {
        onNavigate('banking_atm_card');
        return;
      }
      if (topic.id === 'deposit_withdrawal') {
        onNavigate('banking_deposit_withdrawal');
        return;
      }
      if (topic.id === 'upi_phone') {
        onNavigate('banking_upi_phone');
        return;
      }
      if (topic.id === 'fraud_problem') {
        onNavigate('banking_fraud_problem');
        return;
      }
    }
    setToastMessage(t('sectionComingSoon'));
  };

  return (
    <div className="banking-page-wrapper">
      {/* Top Navigation Header */}
      <header className="banking-nav-header">
        <div className="banking-nav-inner">
          <div className="nav-left-group">
            <button
              type="button"
              className="nav-icon-btn"
              onClick={onBack}
              aria-label={`${t('back')} / Back to Home`}
            >
              <ArrowLeft size={24} />
            </button>
            <h1 className="nav-title">{t('banking')}</h1>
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

      {/* Main Banking Content */}
      <main className="banking-main-container">
        {/* Banking Hero Section */}
        <section className="banking-hero-section" aria-labelledby="banking-heading">
          <div className="banking-hero-icon-wrapper" aria-hidden="true">
            <Building2 size={36} className="banking-hero-icon" />
          </div>

          <h2 id="banking-heading" className="banking-category-heading">
            {t('banking')}
          </h2>

          <p className="banking-question-text">
            {t('whatDoYouNeed')}
          </p>

          {/* Voice Interaction Area */}
          <div className="banking-voice-wrapper">
            <VoiceButton
              onClick={handleVoiceClick}
              label={t('speak')}
              supportingText={t('bankingVoiceSupporting')}
              showTapCue={false}
            />
          </div>
        </section>

        {/* Six Banking Cards Grid */}
        <section className="banking-options-section" aria-label={t('banking')}>
          <div className="banking-grid" role="list">
            {bankingOptions.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.id} role="listitem">
                  <button
                    type="button"
                    className="banking-card"
                    onClick={() => handleTopicClick(item)}
                    aria-label={item.title}
                  >
                    <div className="banking-card-icon-circle" aria-hidden="true">
                      <Icon size={30} strokeWidth={2.2} />
                    </div>
                    <span className="banking-card-title">{item.title}</span>
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* Trust & Guidance Footer */}
      <footer className="site-footer">
        <p className="footer-note">
          {t('footerNote')}
        </p>
        <p className="footer-disclaimer">
          {t('footerDisclaimer')}
        </p>
      </footer>

      {/* Floating Notification Toast */}
      <Toast message={toastMessage} onClose={() => setToastMessage('')} />
    </div>
  );
}
