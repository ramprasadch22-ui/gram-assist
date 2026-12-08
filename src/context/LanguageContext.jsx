import React, { createContext, useContext, useState, useEffect } from 'react';
import { TRANSLATIONS } from '../i18n/translations';

const LanguageContext = createContext();

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(() => {
    try {
      const saved = localStorage.getItem('gramassist_language');
      return saved === 'en' ? 'en' : 'te';
    } catch (e) {
      return 'te';
    }
  });

  const setLanguage = (lang) => {
    setLanguageState(lang);
    try {
      localStorage.setItem('gramassist_language', lang);
    } catch (e) {
      // ignore local storage errors
    }
  };

  const t = (key, fallback = '') => {
    const langDict = TRANSLATIONS[language] || TRANSLATIONS.te;
    if (langDict && langDict[key] !== undefined) {
      return langDict[key];
    }
    const fallbackDict = TRANSLATIONS.te;
    if (fallbackDict && fallbackDict[key] !== undefined) {
      return fallbackDict[key];
    }
    return fallback || key;
  };

  // Helper to resolve an object like { te: '...', en: '...' }
  const resolveText = (textObj, fallback = '') => {
    if (!textObj) return fallback;
    if (typeof textObj === 'string') return textObj;
    return textObj[language] || textObj.te || textObj.en || fallback;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, resolveText }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    // Graceful fallback if used outside provider
    return {
      language: 'te',
      setLanguage: () => {},
      t: (key, fallback = '') => fallback || key,
      resolveText: (obj, fallback = '') => (typeof obj === 'string' ? obj : obj?.te || fallback)
    };
  }
  return context;
}
