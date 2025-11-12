import React from 'react';
import { Modal } from './ui/Modal';
import { Supplier } from '../types';
import { useLanguage } from '../context/LanguageContext';

interface SupplierDetailModalProps {
  supplier: Supplier | null;
  onClose: () => void;
}

export const SupplierDetailModal: React.FC<SupplierDetailModalProps> = ({ supplier, onClose }) => {
  const { t } = useLanguage();
  if (!supplier) return null;

  return (
    <Modal isOpen={!!supplier} onClose={onClose} title={t('supplierDetails')}>
      <div className="space-y-6 max-h-[80vh] overflow-y-auto pr-2">
        <div className="flex flex-col sm:flex-row items-start gap-6">
            <img src={supplier.imageUrl} alt={supplier.name} className="w-full sm:w-1/3 h-auto object-cover rounded-lg" />
            <div className="flex-1">
                <h2 className="text-2xl font-bold text-brand-text-light">{supplier.name}</h2>
                <p className="text-md text-brand-primary font-semibold">{supplier.serviceType}</p>
                <p className="text-md text-brand-text-dark mt-1">{supplier.location}</p>
                <p className="text-brand-text-dark mt-4">{supplier.details.description}</p>
            </div>
        </div>
        
        {supplier.details.specifications && supplier.details.specifications.length > 0 && (
            <div>
                <h3 className="text-xl font-semibold text-brand-text-light border-b border-brand-secondary pb-2 mb-3">{t('specifications')}</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2">
                    {supplier.details.specifications.map((spec, index) => (
                        <div key={index} className="flex justify-between border-b border-brand-secondary/50 py-1">
                            <span className="text-brand-text-dark">{spec.name}</span>
                            <span className="font-semibold text-brand-text-light text-right">{spec.value}</span>
                        </div>
                    ))}
                </div>
            </div>
        )}
        
        {supplier.details.images && supplier.details.images.length > 0 && (
            <div>
                <h3 className="text-xl font-semibold text-brand-text-light border-b border-brand-secondary pb-2 mb-3">{t('gallery')}</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {supplier.details.images.map((img, index) => (
                        <a href={img} target="_blank" rel="noopener noreferrer" key={index}>
                          <img src={img} alt={`${supplier.name} gallery image ${index + 1}`} className="w-full h-auto object-cover rounded-lg transition-transform hover:scale-105" />
                        </a>
                    ))}
                </div>
            </div>
        )}
      </div>
    </Modal>
  );
};
