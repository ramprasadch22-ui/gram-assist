import React from 'react';
import { Globe } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function LanguageSelector({ language: propLanguage, setLanguage: propSetLanguage }) {
  const context = useLanguage();
  const language = propLanguage || context.language;
  const setLanguage = propSetLanguage || context.setLanguage;

  return (
    <div className="language-selector" role="region" aria-label="Language selection">
      <Globe size={18} className="lang-icon" aria-hidden="true" />
      <button
        type="button"
        className={`lang-btn ${language === 'te' ? 'active' : ''}`}
        onClick={() => setLanguage('te')}
        aria-pressed={language === 'te'}
      >
        తెలుగు
      </button>
      <span className="lang-divider">|</span>
      <button
        type="button"
        className={`lang-btn ${language === 'en' ? 'active' : ''}`}
        onClick={() => setLanguage('en')}
        aria-pressed={language === 'en'}
      >
        English
      </button>
    </div>
  );
}
