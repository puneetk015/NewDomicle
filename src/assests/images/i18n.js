// src/i18n.js
import de from './assets/i18n/de.json';
import en from './assets/i18n/en.json';

const translations = {de, en};

let currentLanguage = 'en'; // Default language

export const setLanguage = lang => {
  currentLanguage = lang;
};

export const t = key => {
  return translations[currentLanguage][key] || key;
};
