import { useTranslation as useI18nextTranslation } from 'react-i18next';
import { supportedLanguages } from '@/i18n/config';

export const useTranslation = () => {
  const { t, i18n } = useI18nextTranslation();
  
  const currentLanguage = supportedLanguages.find(lang => lang.code === i18n.language) || supportedLanguages[0];
  const isRTL = currentLanguage.dir === 'rtl';
  
  // Helper function for formatted translations
  const tf = (key: string, options?: any) => {
    return t(key, options);
  };
  
  // Helper for pluralization
  const tp = (key: string, count: number, options?: any) => {
    return t(key, { count, ...options });
  };
  
  // Helper for date formatting based on locale
  const formatDate = (date: Date | string, options?: Intl.DateTimeFormatOptions) => {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    const locale = getLocaleFromLanguage(i18n.language);
    
    const defaultOptions: Intl.DateTimeFormatOptions = {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      ...options,
    };
    
    return new Intl.DateTimeFormat(locale, defaultOptions).format(dateObj);
  };
  
  // Helper for number formatting based on locale
  const formatNumber = (number: number, options?: Intl.NumberFormatOptions) => {
    const locale = getLocaleFromLanguage(i18n.language);
    return new Intl.NumberFormat(locale, options).format(number);
  };
  
  // Helper for currency formatting
  const formatCurrency = (amount: number, currency = 'INR') => {
    const locale = getLocaleFromLanguage(i18n.language);
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
    }).format(amount);
  };
  
  return {
    t,
    tf,
    tp,
    i18n,
    currentLanguage,
    isRTL,
    formatDate,
    formatNumber,
    formatCurrency,
  };
};

// Helper function to map language codes to locales
const getLocaleFromLanguage = (languageCode: string): string => {
  const localeMap: Record<string, string> = {
    'en': 'en-US',
    'tr': 'tr-TR',
    'ar': 'ar-SA',
    'bn': 'bn-BD',
  };
  
  return localeMap[languageCode] || 'en-US';
};