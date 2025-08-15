import React, { useEffect } from 'react';
import { useTranslation } from '@/hooks/useTranslation';

interface RTLProviderProps {
  children: React.ReactNode;
}

export const RTLProvider: React.FC<RTLProviderProps> = ({ children }) => {
  const { isRTL, currentLanguage } = useTranslation();

  useEffect(() => {
    // Update document direction and language
    document.documentElement.dir = isRTL ? 'rtl' : 'ltr';
    document.documentElement.lang = currentLanguage.code;
    
    // Add RTL class to body for additional styling
    if (isRTL) {
      document.body.classList.add('rtl');
    } else {
      document.body.classList.remove('rtl');
    }
    
    return () => {
      document.body.classList.remove('rtl');
    };
  }, [isRTL, currentLanguage]);

  return <>{children}</>;
};