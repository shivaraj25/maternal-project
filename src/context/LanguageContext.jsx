import React, { createContext, useContext, useState, useEffect } from 'react';
import translations from '../data/translations';

export const LanguageContext = createContext();

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState(() => {
    return localStorage.getItem('mrms_language') || 'en';
  });

  useEffect(() => {
    localStorage.setItem('mrms_language', language);
  }, [language]);

  const t = (key) => {
    return (translations[language] && translations[language][key]) || translations.en[key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
