// src/contexts/LanguageContext.js
import React, {createContext, useContext, useState} from 'react';
import {
  setLanguage as updateLanguage,
  t as translate,
  getCurrentLanguage as getLang,
} from '../assests/language/i18n';

const LanguageContext = createContext();

export const LanguageProvider = ({children}) => {
  const [language, setLanguage] = useState(getLang());

  const changeLanguage = lang => {
    setLanguage(lang);
    updateLanguage(lang);
  };

  return (
    <LanguageContext.Provider value={{language, changeLanguage, t: translate}}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
