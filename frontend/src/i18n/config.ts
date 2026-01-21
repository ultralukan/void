import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import WebApp from '@twa-dev/sdk';

import translationRU from './locales/ru/translation.json';
import translationEN from './locales/en/translation.json';

const resources = {
    ru: { translation: translationRU },
    en: { translation: translationEN }
};

i18n
    .use(initReactI18next)
    .init({
        resources,
        lng: WebApp.initDataUnsafe.user?.language_code === 'en' ? 'en' : 'ru',
        fallbackLng: 'ru',
        interpolation: {
            escapeValue: false
        }
    });

export default i18n;
