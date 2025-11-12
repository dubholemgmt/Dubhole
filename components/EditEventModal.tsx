import React, { useState, useEffect, useMemo } from 'react';
import { Modal } from './ui/Modal';
import { Button } from './ui/Button';
import { Event, ExpenseItem, User, Collaborator, PermissionLevel, InvitationStatus } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { TrashIcon } from './icons/TrashIcon';

interface EditEventModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (eventData: Event) => void;
  event: Event;
  currentUser: User;
  users: User[];
  onInviteCollaborator: (eventId: number, inviteeId: string, permission: PermissionLevel) => void;
}

export const EditEventModal: React.FC<EditEventModalProps> = ({ isOpen, onClose, onSave, event, currentUser, users, onInviteCollaborator }) => {
    const { t } = useLanguage();
    const [name, setName] = useState('');
    const [date, setDate] = useState('');
    const [location, setLocation] = useState('');
    const [revenue, setRevenue] = useState('');
    const [budget, setBudget] = useState('');
    const [ticketingLink, setTicketingLink] = useState('');
    const [description, setDescription] = useState('');
    const [expenses, setExpenses] = useState<ExpenseItem[]>([]);
    const [collaborators, setCollaborators] = useState<Collaborator[]>([]);
    
    // State for new expense form
    const [newExpenseDesc, setNewExpenseDesc] = useState('');
    const [newExpenseAmount, setNewExpenseAmount] = useState('');

    // State for new collaborator form
    const [permission, setPermission] = useState<PermissionLevel>(PermissionLevel.View);
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        if (event) {
            setName(event.name);
            setDate(event.date); // Assumes date is in 'YYYY-MM-DD' format
            setLocation(event.location);
            setRevenue(String(event.revenue));
            setBudget(String(event.budget));
            setTicketingLink(event.ticketingLink || '');
            setDescription(event.description || '');
            setExpenses(event.expenses || []);
            setCollaborators(event.collaborators || []);
        }
        setSearchQuery(''); // Reset search on open/event change
    }, [event]);

    const isOwner = event?.ownerId === currentUser.id;
    const isFormValid = name && date && location && budget && revenue;
    const totalExpenses = expenses.reduce((sum, item) => sum + item.amount, 0);

    const availableUsersToInvite = useMemo(() => {
        const collaboratorIds = collaborators.map(c => c.userId);
        return users.filter(u => u.id !== currentUser.id && !collaboratorIds.includes(u.id));
    }, [users, collaborators, currentUser.id]);
    
    const filteredUsers = useMemo(() => {
        if (searchQuery.trim() === '') {
            return [];
        }
        return availableUsersToInvite.filter(user =>
            user.name.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }, [searchQuery, availableUsersToInvite]);

    const handleAddExpense = () => {
        const amount = parseFloat(newExpenseAmount);
        if (!newExpenseDesc || isNaN(amount) || amount <= 0) return;
        
        const newExpense: ExpenseItem = {
            id: Date.now(),
            description: newExpenseDesc,
            amount,
        };
        setExpenses(prev => [...prev, newExpense]);
        setNewExpenseDesc('');
        setNewExpenseAmount('');
    };

    const handleDeleteExpense = (id: number) => {
        setExpenses(prev => prev.filter(exp => exp.id !== id));
    };

    const handleInvite = (userId: string) => {
        onInviteCollaborator(event.id, userId, permission);
        // Add a pending collaborator to the local state for immediate UI feedback
        setCollaborators(prev => [...prev, { userId, permission, status: InvitationStatus.Pending }]);
        setSearchQuery('');
    };

    const handleRemoveCollaborator = (userId: string) => {
        setCollaborators(prev => prev.filter(c => c.userId !== userId));
    };

    const handlePermissionChange = (userId: string, newPermission: PermissionLevel) => {
        setCollaborators(prev => prev.map(c => c.userId === userId ? { ...c, permission: newPermission } : c));
    };

    const handleSubmit = () => {
        if (!isFormValid) return;
        
        onSave({
            ...event,
            name,
            date,
            location,
            revenue: parseFloat(revenue),
            budget: parseFloat(budget),
            ticketingLink,
            description,
            expenses,
            collaborators,
        });
        onClose();
    };

    const getCollaboratorName = (userId: string) => {
        return users.find(u => u.id === userId)?.name || 'Unknown User';
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={t('editEvent')}>
            <div className="space-y-4 max-h-[80vh] overflow-y-auto overflow-x-hidden pr-2">
                <div>
                    <label className="block text-sm font-medium text-brand-text-dark mb-1">{t('eventName')}</label>
                    <input type="text" value={name} onChange={(e) => setName(e.target.value)} disabled={!isOwner} className="w-full bg-brand-secondary border border-brand-secondary/50 rounded-lg p-2 focus:ring-2 focus:ring-brand-primary focus:outline-none disabled:opacity-70" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-brand-text-dark mb-1">{t('date')}</label>
                        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} disabled={!isOwner} className="w-full bg-brand-secondary border border-brand-secondary/50 rounded-lg p-2 focus:ring-2 focus:ring-brand-primary focus:outline-none disabled:opacity-70" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-brand-text-dark mb-1">{t('location')}</label>
                        <input type="text" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="e.g., Berlin, DE" disabled={!isOwner} className="w-full bg-brand-secondary border border-brand-secondary/50 rounded-lg p-2 focus:ring-2 focus:ring-brand-primary focus:outline-none disabled:opacity-70" />
                    </div>
                </div>
                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                     <div>
                        <label className="block text-sm font-medium text-brand-text-dark mb-1">{t('revenue')}</label>
                        <input type="number" value={revenue} onChange={(e) => setRevenue(e.target.value)} disabled={!isOwner} className="w-full bg-brand-secondary border border-brand-secondary/50 rounded-lg p-2 focus:ring-2 focus:ring-brand-primary focus:outline-none disabled:opacity-70" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-brand-text-dark mb-1">{t('budget')}</label>
                        <input type="number" value={budget} onChange={(e) => setBudget(e.target.value)} disabled={!isOwner} className="w-full bg-brand-secondary border border-brand-secondary/50 rounded-lg p-2 focus:ring-2 focus:ring-brand-primary focus:outline-none disabled:opacity-70" />
                    </div>
                </div>

                <div className="border-t border-brand-secondary pt-4">
                    <h4 className="text-md font-semibold text-brand-text-light mb-2">{t('expenseManagement')}</h4>
                    <div className="space-y-2 max-h-40 overflow-y-auto pr-2 mb-4 bg-black/20 p-2 rounded-md">
                        {expenses.length > 0 ? expenses.map(exp => (
                            <div key={exp.id} className="flex items-center justify-between bg-brand-secondary/50 p-2 rounded-lg">
                                <span className="text-brand-text-light truncate flex-1">{exp.description}</span>
                                <span className="font-semibold text-brand-text-light mx-4">${exp.amount.toLocaleString()}</span>
                                <button onClick={() => handleDeleteExpense(exp.id)} className="text-red-400 hover:text-red-300">
                                    <TrashIcon className="w-4 h-4" />
                                </button>
                            </div>
                        )) : <p className="text-center text-sm text-brand-text-dark py-2">No expenses added yet.</p>}
                    </div>

                    <div className="flex items-end gap-2">
                        <div className="flex-grow">
                             <label className="block text-sm font-medium text-brand-text-dark mb-1">{t('expenseDescription')}</label>
                             <input type="text" value={newExpenseDesc} onChange={(e) => setNewExpenseDesc(e.target.value)} placeholder="e.g., Security Staff" className="w-full bg-brand-secondary border border-brand-secondary/50 rounded-lg p-2 h-10 focus:ring-2 focus:ring-brand-primary focus:outline-none" />
                        </div>
                         <div className="w-32">
                             <label className="block text-sm font-medium text-brand-text-dark mb-1">{t('expenseAmount')}</label>
                             <input type="number" value={newExpenseAmount} onChange={(e) => setNewExpenseAmount(e.target.value)} placeholder="1500" className="w-full bg-brand-secondary border border-brand-secondary/50 rounded-lg p-2 h-10 focus:ring-2 focus:ring-brand-primary focus:outline-none" />
                        </div>
                        <Button onClick={handleAddExpense} className="!py-2 !px-3 h-10 flex-shrink-0">
                            {t('addExpense')}
                        </Button>
                    </div>

                    <div className="text-right mt-4 font-bold text-lg">
                        {t('totalExpenses')}: <span className="text-brand-primary">${totalExpenses.toLocaleString()}</span>
                    </div>
                </div>
                
                 {isOwner && (
                    <div className="border-t border-brand-secondary pt-4">
                        <h4 className="text-md font-semibold text-brand-text-light mb-2">{t('manageCollaborators')}</h4>
                        <div className="space-y-2 max-h-40 overflow-y-auto pr-2 mb-4 bg-black/20 p-2 rounded-md">
                            {collaborators.length > 0 ? collaborators.map(c => (
                                <div key={c.userId} className="flex items-center justify-between bg-brand-secondary/50 p-2 rounded-lg">
                                    <span className="text-brand-text-light truncate flex-1">{getCollaboratorName(c.userId)} <span className="text-xs text-brand-text-dark">({t(c.status === InvitationStatus.Pending ? 'proposalStatusDraft' : 'proposalStatusAccepted')})</span></span>
                                    <select value={c.permission} onChange={(e) => handlePermissionChange(c.userId, e.target.value as PermissionLevel)} className="bg-brand-secondary border border-brand-secondary/50 rounded-lg p-1 mx-2 text-xs focus:ring-2 focus:ring-brand-primary focus:outline-none">
                                        <option value={PermissionLevel.View}>{t('permission_view')}</option>
                                        <option value={PermissionLevel.Edit}>{t('permission_edit')}</option>
                                    </select>
                                    <button onClick={() => handleRemoveCollaborator(c.userId)} className="text-red-400 hover:text-red-300">
                                        <TrashIcon className="w-4 h-4" />
                                    </button>
                                </div>
                            )) : <p className="text-center text-sm text-brand-text-dark py-2">No collaborators yet.</p>}
                        </div>

                        <div className="flex items-end gap-2">
                            <div className="flex-grow relative">
                                <label className="block text-sm font-medium text-brand-text-dark mb-1">{t('inviteCollaborator')}</label>
                                <input
                                    type="text"
                                    placeholder={t('searchUsers')}
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full bg-brand-secondary border border-brand-secondary/50 rounded-lg p-2 h-10 focus:ring-2 focus:ring-brand-primary focus:outline-none"
                                />
                                {filteredUsers.length > 0 && (
                                    <div className="absolute top-full left-0 right-0 z-20 mt-1 border border-brand-secondary rounded-lg max-h-40 overflow-y-auto bg-brand-surface shadow-lg">
                                        {filteredUsers.map(user => (
                                            <div key={user.id} className="flex items-center justify-between p-2 hover:bg-brand-secondary/50">
                                                <div className="flex items-center gap-2">
                                                    <img src={user.avatarUrl} alt={user.name} className="w-8 h-8 rounded-full object-cover" />
                                                    <span className="text-brand-text-light">{user.name}</span>
                                                </div>
                                                <Button onClick={() => handleInvite(user.id)} className="!py-1 !px-2 text-xs">
                                                    {t('invite')}
                                                </Button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                            <div className="w-32 flex-shrink-0">
                                <label className="block text-sm font-medium text-brand-text-dark mb-1">{t('permission')}</label>
                                <select value={permission} onChange={(e) => setPermission(e.target.value as PermissionLevel)} className="w-full bg-brand-secondary border border-brand-secondary/50 rounded-lg p-2 h-10 focus:ring-2 focus:ring-brand-primary focus:outline-none">
                                    <option value={PermissionLevel.View}>{t('permission_view')}</option>
                                    <option value={PermissionLevel.Edit}>{t('permission_edit')}</option>
                                </select>
                            </div>
                        </div>
                    </div>
                )}


                 <div>
                    <label className="block text-sm font-medium text-brand-text-dark mb-1">{t('ticketingLinkOptional')}</label>
                    <input type="url" value={ticketingLink} onChange={(e) => setTicketingLink(e.target.value)} placeholder="https://your-ticket-site.com" disabled={!isOwner} className="w-full bg-brand-secondary border border-brand-secondary/50 rounded-lg p-2 focus:ring-2 focus:ring-brand-primary focus:outline-none disabled:opacity-70" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-brand-text-dark mb-1">{t('descriptionOptional')}</label>
                    <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} disabled={!isOwner} className="w-full bg-brand-secondary border border-brand-secondary/50 rounded-lg p-2 focus:ring-2 focus:ring-brand-primary focus:outline-none disabled:opacity-70"></textarea>
                </div>

                <div className="flex justify-end gap-2 pt-4 border-t border-brand-secondary mt-4">
                    <button onClick={onClose} className="bg-brand-secondary hover:bg-brand-secondary/70 text-brand-text-light font-bold py-2 px-4 rounded-lg transition-colors duration-200">
                        {t('cancel')}
                    </button>
                    <Button onClick={handleSubmit} disabled={!isFormValid}>
                        {t('saveChanges')}
                    </Button>
                </div>
            </div>
        </Modal>
    );
};