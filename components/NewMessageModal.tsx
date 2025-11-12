import React, { useState, useEffect } from 'react';
import { Modal } from './ui/Modal';
import { Button } from './ui/Button';
import { User } from '../types';
import { useLanguage } from '../context/LanguageContext';

interface NewMessageModalProps {
    isOpen: boolean;
    onClose: () => void;
    users: User[];
    onCreateConversation: (participants: User[], groupName?: string) => void;
}

export const NewMessageModal: React.FC<NewMessageModalProps> = ({ isOpen, onClose, users, onCreateConversation }) => {
    const { t } = useLanguage();
    const [selectedUsers, setSelectedUsers] = useState<User[]>([]);
    const [groupName, setGroupName] = useState('');

    useEffect(() => {
        if (!isOpen) {
            setSelectedUsers([]);
            setGroupName('');
        }
    }, [isOpen]);

    const handleUserToggle = (user: User) => {
        setSelectedUsers(prev =>
            prev.find(u => u.id === user.id)
                ? prev.filter(u => u.id !== user.id)
                : [...prev, user]
        );
    };

    const handleSubmit = () => {
        if (selectedUsers.length === 0) return;
        if (selectedUsers.length > 1 && !groupName.trim()) return;

        onCreateConversation(selectedUsers, groupName.trim());
        onClose();
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={t('newMessage')}>
            <div className="space-y-4">
                {selectedUsers.length > 1 && (
                    <div>
                        <label className="block text-sm font-medium text-brand-text-dark mb-1">{t('groupName')}</label>
                        <input
                            type="text"
                            value={groupName}
                            onChange={(e) => setGroupName(e.target.value)}
                            placeholder={t('groupNamePlaceholder')}
                            className="w-full bg-brand-secondary border border-brand-secondary/50 rounded-lg p-2 focus:ring-2 focus:ring-brand-primary focus:outline-none"
                        />
                    </div>
                )}
                <div>
                    <label className="block text-sm font-medium text-brand-text-dark mb-1">{t('selectUsers')}</label>
                    <div className="max-h-60 overflow-y-auto border border-brand-secondary rounded-lg p-2 space-y-1">
                        {users.map(user => (
                            <div key={user.id} className="flex items-center space-x-3 p-2 rounded-lg hover:bg-brand-secondary/50">
                                <input
                                    type="checkbox"
                                    id={`user-${user.id}`}
                                    checked={selectedUsers.some(u => u.id === user.id)}
                                    onChange={() => handleUserToggle(user)}
                                    className="h-4 w-4 rounded border-brand-secondary text-brand-primary focus:ring-brand-primary accent-brand-primary"
                                />
                                <label htmlFor={`user-${user.id}`} className="flex items-center space-x-2 cursor-pointer w-full">
                                    <img src={user.avatarUrl} alt={user.name} className="w-8 h-8 rounded-full object-cover" />
                                    <span className="text-brand-text-light">{user.name}</span>
                                </label>
                            </div>
                        ))}
                    </div>
                </div>
                 <div className="flex justify-end gap-2 pt-4">
                    <button onClick={onClose} className="bg-brand-secondary hover:bg-brand-secondary/70 text-brand-text-light font-bold py-2 px-4 rounded-lg transition-colors duration-200">
                        {t('cancel')}
                    </button>
                    <Button
                        onClick={handleSubmit}
                        disabled={selectedUsers.length === 0 || (selectedUsers.length > 1 && !groupName.trim())}
                    >
                        {selectedUsers.length > 1 ? t('createGroup') : t('startChat')}
                    </Button>
                </div>
            </div>
        </Modal>
    );
};
