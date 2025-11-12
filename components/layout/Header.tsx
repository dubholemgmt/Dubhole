import React from 'react';
import { useLanguage } from '../../context/LanguageContext';

export const Header: React.FC = () => {
  const { t } = useLanguage();
  return (
    <header className="bg-brand-surface p-4 border-b border-brand-secondary sticky top-0 z-10">
      <h1 className="text-xl font-bold text-brand-text-light">{t('headerTitle')}</h1>
    </header>
  );
};
