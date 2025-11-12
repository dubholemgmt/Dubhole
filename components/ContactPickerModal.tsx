import React from 'react';
import { Modal } from './ui/Modal';
import { User } from '../types';
import { useLanguage } from '../context/LanguageContext';

interface ContactPickerModalProps {
    isOpen: boolean;
    onClose: () => void;
    users: User[];
    onSelectContact: (contact: User) => void;
}

export const ContactPickerModal: React.FC<ContactPickerModalProps> = ({ isOpen, onClose, users, onSelectContact }) => {
    const { t } = useLanguage();

    const handleSelect = (user: User) => {
        onSelectContact(user);
        onClose();
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={t('shareContact')}>
            <div className="space-y-2">
                <p className="text-sm text-brand-text-dark mb-2">Select a user to share their contact information.</p>
                <div className="max-h-80 overflow-y-auto">
                    <ul className="divide-y divide-brand-secondary">
                        {users.map(user => (
                            <li 
                                key={user.id} 
                                onClick={() => handleSelect(user)}
                                className="flex items-center space-x-3 p-3 rounded-lg hover:bg-brand-secondary/50 cursor-pointer transition-colors"
                            >
                                <img src={user.avatarUrl} alt={user.name} className="w-10 h-10 rounded-full object-cover" />
                                <span className="text-brand-text-light font-semibold">{user.name}</span>
                            </li>
                        ))}
                    </ul>
                </div>
                 <div className="flex justify-end pt-4">
                    <button onClick={onClose} className="bg-brand-secondary hover:bg-brand-secondary/70 text-brand-text-light font-bold py-2 px-4 rounded-lg transition-colors duration-200">
                        {t('cancel')}
                    </button>
                </div>
            </div>
        </Modal>
    );
};