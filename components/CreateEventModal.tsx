import React, { useState } from 'react';
import { Modal } from './ui/Modal';
import { Button } from './ui/Button';
import { Event } from '../types';
import { useLanguage } from '../context/LanguageContext';

interface CreateEventModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (eventData: Omit<Event, 'id' | 'expenses'>) => void;
}

export const CreateEventModal: React.FC<CreateEventModalProps> = ({ isOpen, onClose, onSave }) => {
    const { t } = useLanguage();
    const [name, setName] = useState('');
    const [date, setDate] = useState('');
    const [location, setLocation] = useState('');
    const [revenue, setRevenue] = useState('');
    const [budget, setBudget] = useState('');
    const [ticketingLink, setTicketingLink] = useState('');
    const [description, setDescription] = useState('');

    const isFormValid = name && date && location && budget && revenue;

    const handleSubmit = () => {
        if (!isFormValid) return;
        
        onSave({
            name,
            date,
            location,
            revenue: parseFloat(revenue),
            budget: parseFloat(budget),
            ticketingLink,
            description,
        });
        // Reset form and close
        setName('');
        setDate('');
        setLocation('');
        setRevenue('');
        setBudget('');
        setTicketingLink('');
        setDescription('');
        onClose();
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={t('createNewEvent')}>
            <div className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-brand-text-dark mb-1">{t('eventName')}</label>
                    <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full bg-brand-secondary border border-brand-secondary/50 rounded-lg p-2 focus:ring-2 focus:ring-brand-primary focus:outline-none" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-brand-text-dark mb-1">{t('date')}</label>
                        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full bg-brand-secondary border border-brand-secondary/50 rounded-lg p-2 focus:ring-2 focus:ring-brand-primary focus:outline-none" />
                    </div>
                     <div>
                        <label className="block text-sm font-medium text-brand-text-dark mb-1">{t('location')}</label>
                        <input type="text" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="e.g., Berlin, DE" className="w-full bg-brand-secondary border border-brand-secondary/50 rounded-lg p-2 focus:ring-2 focus:ring-brand-primary focus:outline-none" />
                    </div>
                </div>
                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-brand-text-dark mb-1">{t('revenue')}</label>
                        <input type="number" value={revenue} onChange={(e) => setRevenue(e.target.value)} placeholder="75000" className="w-full bg-brand-secondary border border-brand-secondary/50 rounded-lg p-2 focus:ring-2 focus:ring-brand-primary focus:outline-none" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-brand-text-dark mb-1">{t('budget')}</label>
                        <input type="number" value={budget} onChange={(e) => setBudget(e.target.value)} placeholder="50000" className="w-full bg-brand-secondary border border-brand-secondary/50 rounded-lg p-2 focus:ring-2 focus:ring-brand-primary focus:outline-none" />
                    </div>
                </div>
                <div>
                    <label className="block text-sm font-medium text-brand-text-dark mb-1">{t('ticketingLinkOptional')}</label>
                    <input type="url" value={ticketingLink} onChange={(e) => setTicketingLink(e.target.value)} placeholder="https://your-ticket-site.com" className="w-full bg-brand-secondary border border-brand-secondary/50 rounded-lg p-2 focus:ring-2 focus:ring-brand-primary focus:outline-none" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-brand-text-dark mb-1">{t('descriptionOptional')}</label>
                    <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} className="w-full bg-brand-secondary border border-brand-secondary/50 rounded-lg p-2 focus:ring-2 focus:ring-brand-primary focus:outline-none"></textarea>
                </div>
                <div className="flex justify-end gap-2 pt-4">
                    <button onClick={onClose} className="bg-brand-secondary hover:bg-brand-secondary/70 text-brand-text-light font-bold py-2 px-4 rounded-lg transition-colors duration-200">
                        {t('cancel')}
                    </button>
                    <Button onClick={handleSubmit} disabled={!isFormValid}>
                        {t('saveEvent')}
                    </Button>
                </div>
            </div>
        </Modal>
    );
};