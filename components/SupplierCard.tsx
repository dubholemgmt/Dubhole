import React from 'react';
import { Supplier } from '../types';

interface SupplierCardProps {
  supplier: Supplier;
  onClick: () => void;
}

export const SupplierCard: React.FC<SupplierCardProps> = ({ supplier, onClick }) => {
  return (
    <div 
      className="bg-brand-secondary/50 rounded-lg overflow-hidden cursor-pointer transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-brand-primary/20"
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyPress={(e) => (e.key === 'Enter' || e.key === ' ') && onClick()}
    >
      <img src={supplier.imageUrl} alt={supplier.name} className="w-full h-40 object-cover" />
      <div className="p-4">
        <h3 className="font-bold text-lg text-brand-text-light truncate">{supplier.name}</h3>
        <p className="text-sm text-brand-primary font-semibold">{supplier.serviceType}</p>
        <p className="text-sm text-brand-text-dark mt-1">{supplier.location}</p>
        <p className="text-xs text-brand-text-dark mt-2 h-10 overflow-hidden text-ellipsis">{supplier.summary}</p>
      </div>
    </div>
  );
};
