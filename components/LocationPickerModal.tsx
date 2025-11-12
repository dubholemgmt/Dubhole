import React, { useState } from 'react';
import { Modal } from './ui/Modal';
import { GeoLocation } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { Button } from './ui/Button';
import { Spinner } from './ui/Spinner';

interface LocationPickerModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSendLocation: (location: GeoLocation) => void;
}

export const LocationPickerModal: React.FC<LocationPickerModalProps> = ({ isOpen, onClose, onSendLocation }) => {
    const { t } = useLanguage();
    const [searchQuery, setSearchQuery] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    
    const handleSendCurrentLocation = () => {
        setIsLoading(true);
        setError('');
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const location: GeoLocation = {
                    latitude: position.coords.latitude,
                    longitude: position.coords.longitude,
                };
                onSendLocation(location);
                setIsLoading(false);
                onClose();
            },
            (err) => {
                console.error("Geolocation error:", err);
                setError("Could not get your location. Please enable permissions.");
                setIsLoading(false);
            }
        );
    };

    const handleSearchAndSend = () => {
        // This is a placeholder for a real map search integration.
        // For this demo, we'll send a hardcoded location for Berlin.
        if (searchQuery.trim() === '') return;
        
        const berlinLocation: GeoLocation = {
            latitude: 52.5200,
            longitude: 13.4050,
        };
        onSendLocation(berlinLocation);
        onClose();
    };


    return (
        <Modal isOpen={isOpen} onClose={onClose} title={t('shareLocation')}>
            <div className="space-y-4">
                <Button onClick={handleSendCurrentLocation} isLoading={isLoading} disabled={isLoading} >
                    {t('sendCurrentLocation')}
                </Button>

                {error && <p className="text-sm text-red-400 text-center">{error}</p>}

                <div className="relative flex items-center">
                    <div className="flex-grow border-t border-brand-secondary"></div>
                    <span className="flex-shrink mx-4 text-brand-text-dark text-sm">{t('orSearchLocation')}</span>
                    <div className="flex-grow border-t border-brand-secondary"></div>
                </div>

                <div className="flex gap-2">
                     <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder={t('locationSearchPlaceholder')}
                        className="flex-grow bg-brand-secondary border border-brand-secondary/50 rounded-lg p-2 focus:ring-2 focus:ring-brand-primary focus:outline-none"
                    />
                    <Button onClick={handleSearchAndSend} disabled={!searchQuery.trim()}>
                        {t('sendLocation')}
                    </Button>
                </div>
                 <div className="flex justify-end gap-2 pt-4">
                    <button onClick={onClose} className="bg-brand-secondary hover:bg-brand-secondary/70 text-brand-text-light font-bold py-2 px-4 rounded-lg transition-colors duration-200">
                        {t('cancel')}
                    </button>
                </div>
            </div>
        </Modal>
    );
};