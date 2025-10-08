// src/i18n.js
import de from '../i18n/de.json';
import en from '../i18n/en.json';

const translations = {de, en};

let currentLanguage = 'en';

export const setLanguage = lang => {
  currentLanguage = lang;
};

export const getCurrentLanguage = () => {
  return currentLanguage;
};

export const t = key => {
  return translations[currentLanguage][key] || key;
};
