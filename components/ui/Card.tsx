import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

export const Card: React.FC<CardProps> = ({ children, className = '' }) => {
  return (
    <div
      className={`bg-brand-surface border border-brand-secondary rounded-lg p-4 sm:p-6 ${className}`}
    >
      {children}
    </div>
  );
};

interface CardHeaderProps {
    children: React.ReactNode;
    className?: string;
}

export const CardHeader: React.FC<CardHeaderProps> = ({ children, className = '' }) => {
    return <h2 className={`text-lg sm:text-xl font-bold text-brand-text-light mb-4 ${className}`}>{children}</h2>
}

interface CardContentProps {
    children: React.ReactNode;
    className?: string;
}

export const CardContent: React.FC<CardContentProps> = ({ children, className = '' }) => {
    return <div className={`text-brand-text-dark ${className}`}>{children}</div>
}
