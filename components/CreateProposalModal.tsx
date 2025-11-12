import React, { useState, useEffect } from 'react';
import { Modal } from './ui/Modal';
import { Button } from './ui/Button';
import { Event, Proposal, PaymentInstallment, PaymentStatus } from '../types';
import { useLanguage } from '../context/LanguageContext';

interface CreateProposalModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (proposalData: Omit<Proposal, 'id' | 'status'>) => void;
  events: Event[];
}

export const CreateProposalModal: React.FC<CreateProposalModalProps> = ({ isOpen, onClose, onSave, events }) => {
    const { t } = useLanguage();
    const [recipient, setRecipient] = useState('');
    const [eventId, setEventId] = useState('');
    const [offer, setOffer] = useState('');
    const [message, setMessage] = useState('');
    const [advanceDeposit, setAdvanceDeposit] = useState('');
    const [paymentSchedule, setPaymentSchedule] = useState<Omit<PaymentInstallment, 'status'>[]>([]);

    useEffect(() => {
        if (isOpen) {
            // Reset form on open
            setRecipient('');
            setEventId('');
            setOffer('');
            setMessage('');
            setAdvanceDeposit('');
            // Default to two 50% payments
            setPaymentSchedule([
                { id: Date.now(), dueDate: '', percentage: 50 },
                { id: Date.now() + 1, dueDate: '', percentage: 50 },
            ]);
        }
    }, [isOpen]);

    // Automatically adjust payment schedule percentages based on offer and deposit
    useEffect(() => {
        const totalOffer = parseFloat(offer) || 0;
        const deposit = parseFloat(advanceDeposit) || 0;

        if (totalOffer <= 0 || paymentSchedule.length === 0) {
            return;
        }

        const remainingAmount = totalOffer - deposit;
        if (remainingAmount < 0) {
            return; // Deposit can't be more than the offer
        }
        
        const remainingPercentageOfTotal = (remainingAmount / totalOffer) * 100;
        const numInstallments = paymentSchedule.length;
        const percentagePerInstallment = remainingPercentageOfTotal / numInstallments;
        
        const newSchedule = paymentSchedule.map(p => ({
            ...p,
            percentage: parseFloat(percentagePerInstallment.toFixed(2))
        }));

        const sumOfNewPercentages = newSchedule.reduce((sum, p) => sum + p.percentage, 0);
        const roundingError = remainingPercentageOfTotal - sumOfNewPercentages;

        if (newSchedule.length > 0 && Math.abs(roundingError) > 0.001) {
            const lastInstallment = newSchedule[newSchedule.length - 1];
            lastInstallment.percentage = parseFloat((lastInstallment.percentage + roundingError).toFixed(2));
        }
        
        // Prevent infinite loops by checking for actual changes in percentages
        if (JSON.stringify(newSchedule.map(p => p.percentage)) !== JSON.stringify(paymentSchedule.map(p => p.percentage))) {
            setPaymentSchedule(newSchedule);
        }
        
    }, [offer, advanceDeposit, paymentSchedule.length]);


    const offerNum = parseFloat(offer) || 0;
    const depositNum = parseFloat(advanceDeposit) || 0;
    const advancePercentage = offerNum > 0 ? (depositNum / offerNum) * 100 : 0;
    const schedulePercentage = paymentSchedule.reduce((sum, p) => sum + (Number(p.percentage) || 0), 0);
    const totalPercentage = advancePercentage + schedulePercentage;
    const isFormValid = recipient && eventId && offer && Math.round(totalPercentage) === 100;
    const remainingAmount = offerNum - depositNum;

    const handleScheduleChange = (id: number, field: 'dueDate' | 'percentage', value: string) => {
        setPaymentSchedule(prev => prev.map(p => p.id === id ? { ...p, [field]: value } : p));
    };

    const addInstallment = () => {
        setPaymentSchedule(prev => [...prev, { id: Date.now(), dueDate: '', percentage: 0 }]);
    };

    const removeInstallment = (id: number) => {
        setPaymentSchedule(prev => prev.filter(p => p.id !== id));
    };

    const handleSubmit = () => {
        if (!isFormValid) return;
        
        const selectedEvent = events.find(e => e.id === parseInt(eventId));
        if (!selectedEvent) return;

        const finalSchedule: PaymentInstallment[] = paymentSchedule.map(p => ({
            ...p,
            percentage: Number(p.percentage),
            status: PaymentStatus.Pending
        }));

        onSave({
            recipient,
            eventId: parseInt(eventId),
            eventName: selectedEvent.name,
            offer: parseFloat(offer),
            message,
            advanceDeposit: parseFloat(advanceDeposit) || 0,
            paymentSchedule: finalSchedule,
        });
        onClose();
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={t('createNewProposal')}>
            <div className="space-y-4 max-h-[80vh] overflow-y-auto pr-2">
                <div>
                    <label className="block text-sm font-medium text-brand-text-dark mb-1">{t('recipient')}</label>
                    <input type="text" value={recipient} onChange={(e) => setRecipient(e.target.value)} placeholder="e.g., DJ Nova" className="w-full bg-brand-secondary border border-brand-secondary/50 rounded-lg p-2 focus:ring-2 focus:ring-brand-primary focus:outline-none" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-brand-text-dark mb-1">{t('event')}</label>
                        <select value={eventId} onChange={(e) => setEventId(e.target.value)} className="w-full bg-brand-secondary border border-brand-secondary/50 rounded-lg p-2 focus:ring-2 focus:ring-brand-primary focus:outline-none appearance-none bg-no-repeat bg-right pr-8" style={{backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%23A8A8B3' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`, backgroundPosition: 'right 0.5rem center', backgroundSize: '1.5em 1.5em'}}>
                            <option value="">{t('selectAnEvent')}</option>
                            {events.map(event => (
                                <option key={event.id} value={event.id}>{event.name}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-brand-text-dark mb-1">{t('totalOffer')}</label>
                        <input type="number" value={offer} onChange={(e) => setOffer(e.target.value)} placeholder="5000" className="w-full bg-brand-secondary border border-brand-secondary/50 rounded-lg p-2 focus:ring-2 focus:ring-brand-primary focus:outline-none" />
                    </div>
                </div>

                <div className="border-t border-brand-secondary pt-4">
                     <label className="block text-sm font-medium text-brand-text-dark mb-1">{t('advanceDeposit')}</label>
                     <input type="number" value={advanceDeposit} onChange={(e) => setAdvanceDeposit(e.target.value)} placeholder="0" className="w-full bg-brand-secondary border border-brand-secondary/50 rounded-lg p-2 focus:ring-2 focus:ring-brand-primary focus:outline-none" />
                </div>
                
                <div className="border-t border-brand-secondary pt-4">
                    <h4 className="text-md font-semibold text-brand-text-light mb-2">{t('paymentSchedule')}</h4>
                    <div className="space-y-2">
                        {paymentSchedule.map((p, index) => (
                            <div key={p.id} className="flex items-center gap-2 w-full">
                                <input type="date" value={p.dueDate} onChange={(e) => handleScheduleChange(p.id, 'dueDate', e.target.value)} className="w-44 bg-brand-secondary border border-brand-secondary/50 rounded-lg p-2 focus:ring-2 focus:ring-brand-primary focus:outline-none" />
                                <div className="relative flex-1">
                                    <input type="number" value={p.percentage} onChange={(e) => handleScheduleChange(p.id, 'percentage', e.target.value)} className="w-full bg-brand-secondary border border-brand-secondary/50 rounded-lg p-2 pr-6 focus:ring-2 focus:ring-brand-primary focus:outline-none" />
                                    <span className="absolute right-2 top-1/2 -translate-y-1/2 text-brand-text-dark">%</span>
                                </div>
                                <button onClick={() => removeInstallment(p.id)} disabled={paymentSchedule.length <= 1} className="text-red-400 hover:text-red-300 disabled:opacity-50 text-xl font-bold">&times;</button>
                            </div>
                        ))}
                    </div>
                    <div className="flex justify-between items-center mt-2">
                        <Button onClick={addInstallment} className="!text-xs !py-1 !px-2 bg-brand-secondary hover:bg-brand-secondary/70 !text-brand-text-light">{t('addInstallment')}</Button>
                        <div className={`text-sm font-bold ${Math.round(totalPercentage) !== 100 ? 'text-red-400' : 'text-green-400'}`}>
                            {t('total')}: {totalPercentage.toFixed(2)}%
                        </div>
                    </div>
                    {offerNum > 0 && (
                        <div className="text-right text-sm mt-2 text-brand-text-dark">
                            {t('amountRemaining')}: <span className="font-semibold text-brand-text-light">${Math.max(0, remainingAmount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                        </div>
                    )}
                </div>

                <div>
                    <label className="block text-sm font-medium text-brand-text-dark mb-1">{t('messageTermsOptional')}</label>
                    <textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={3} className="w-full bg-brand-secondary border border-brand-secondary/50 rounded-lg p-2 focus:ring-2 focus:ring-brand-primary focus:outline-none"></textarea>
                </div>
                <div className="flex justify-end gap-2 pt-4">
                    <button onClick={onClose} className="bg-brand-secondary hover:bg-brand-secondary/70 text-brand-text-light font-bold py-2 px-4 rounded-lg transition-colors duration-200">
                        {t('cancel')}
                    </button>
                    <Button onClick={handleSubmit} disabled={!isFormValid}>
                        {t('saveAsDraft')}
                    </Button>
                </div>
            </div>
        </Modal>
    );
};