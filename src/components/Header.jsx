import React from 'react';
import { Volume2 } from 'lucide-react';
import LanguageSelector from './LanguageSelector';
import { useLanguage } from '../context/LanguageContext';

export default function Header({ language: propLanguage, setLanguage: propSetLanguage }) {
  const context = useLanguage();
  const language = propLanguage || context.language;
  const setLanguage = propSetLanguage || context.setLanguage;

  return (
    <header className="site-header">
      <div className="header-inner">
        <div className="brand-group">
          <div className="brand-icon-wrapper" aria-hidden="true">
            <Volume2 className="brand-icon" size={26} />
          </div>
          <div>
            <h1 className="brand-title">GramAssist</h1>
            <span className="brand-tagline">
              {language === 'te' ? 'మీకు కావలసిన సమాచారం సులభంగా' : 'Rural Digital Assistant'}
            </span>
          </div>
        </div>

        <LanguageSelector language={language} setLanguage={setLanguage} />
      </div>
    </header>
  );
}
