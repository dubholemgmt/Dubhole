import React, { useState, useEffect } from 'react';
import { findSuppliers } from '../services/geminiService';
import { Card, CardHeader, CardContent } from './ui/Card';
import { Button } from './ui/Button';
import { Spinner } from './ui/Spinner';
import { GeoLocation, Supplier } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { SupplierCard } from './SupplierCard';
import { SupplierDetailModal } from './SupplierDetailModal';

export const Marketplace: React.FC = () => {
  const { t } = useLanguage();
  const [query, setQuery] = useState('');
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [location, setLocation] = useState<GeoLocation | null>(null);
  const [locationError, setLocationError] = useState('');
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
        setLocationError('');
      },
      () => {
        setLocationError(t('locationError'));
      }
    );
  }, [t]);

  const handleSearch = async () => {
    if (!query) return;
    setIsLoading(true);
    setError('');
    setSuppliers([]);
    setHasSearched(true);
    try {
      const results = await findSuppliers(query, location);
      setSuppliers(results);
    } catch (e) {
      setError(t('error'));
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  return (
    <>
      <div className="space-y-6">
        <Card>
          <CardHeader>{t('findSuppliersAndVenues')}</CardHeader>
          <CardContent>
            {locationError && <p className="text-yellow-400 mb-2 text-sm">{locationError}</p>}
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder={t('searchPlaceholder')}
                className="flex-grow bg-brand-secondary border border-brand-secondary/50 rounded-lg p-2 focus:ring-2 focus:ring-brand-primary focus:outline-none"
              />
              <Button onClick={handleSearch} isLoading={isLoading}>{t('search')}</Button>
            </div>
          </CardContent>
        </Card>

        {isLoading && <div className="flex justify-center mt-8"><Spinner /></div>}
        {error && <p className="text-red-400 mt-4 text-center">{error}</p>}
        
        {!isLoading && suppliers.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {suppliers.map((supplier) => (
              <SupplierCard 
                key={supplier.id} 
                supplier={supplier} 
                onClick={() => setSelectedSupplier(supplier)} 
              />
            ))}
          </div>
        )}
        
        {!isLoading && !error && suppliers.length === 0 && hasSearched && (
             <p className="text-center text-brand-text-dark py-8">{t('noResults')}</p>
        )}
      </div>

      <SupplierDetailModal 
        supplier={selectedSupplier}
        onClose={() => setSelectedSupplier(null)}
      />
    </>
  );
};
