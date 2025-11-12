import React, { useState, useMemo } from 'react';
import { Card, CardHeader, CardContent } from './ui/Card';
import { Event, PaymentStatus, Proposal, ProposalStatus, ExpenseItem, PaymentInstallment, User, PermissionLevel, InvitationStatus } from '../types';
import { Button } from './ui/Button';
import { CreateEventModal } from './CreateEventModal';
import { PlusIcon } from './icons/PlusIcon';
import { CreateProposalModal } from './CreateProposalModal';
import { ProposalStatusEditor } from './ProposalStatusEditor';
import { EditProposalModal } from './EditProposalModal';
import { EditIcon } from './icons/EditIcon';
import { useLanguage } from '../context/LanguageContext';
import { EditEventModal } from './EditEventModal';
import { ArchiveIcon } from './icons/ArchiveIcon';
import { UnarchiveIcon } from './icons/UnarchiveIcon';
import { TrashIcon } from './icons/TrashIcon';
import { ConfirmationModal } from './ConfirmationModal';

interface DashboardProps {
    events: Event[];
    setEvents: React.Dispatch<React.SetStateAction<Event[]>>;
    proposals: Proposal[];
    setProposals: React.Dispatch<React.SetStateAction<Proposal[]>>;
    currentUser: User;
    users: User[];
    onInviteCollaborator: (eventId: number, inviteeId: string, permission: PermissionLevel) => void;
}

const calculateTotalExpenses = (expenses: ExpenseItem[]): number => {
    return expenses.reduce((total, item) => total + item.amount, 0);
};

export const Dashboard: React.FC<DashboardProps> = ({
    events,
    setEvents,
    proposals,
    setProposals,
    currentUser,
    users,
    onInviteCollaborator,
}) => {
    const { t, language } = useLanguage();
    const [isEventModalOpen, setIsEventModalOpen] = useState(false);
    const [editingEvent, setEditingEvent] = useState<Event | null>(null);
    const [isProposalModalOpen, setIsProposalModalOpen] = useState(false);
    const [editingProposal, setEditingProposal] = useState<Proposal | null>(null);
    const [showArchived, setShowArchived] = useState(false);
    const [eventToDelete, setEventToDelete] = useState<Event | null>(null);

    // State for event sorting and filtering
    const [sortKey, setSortKey] = useState('date-asc');
    const [filterLocation, setFilterLocation] = useState('');
    const [filterStartDate, setFilterStartDate] = useState('');
    const [filterEndDate, setFilterEndDate] = useState('');
    const [showFilters, setShowFilters] = useState(false);

    const handleSaveEvent = (eventData: Omit<Event, 'id' | 'expenses' | 'ownerId' | 'collaborators'>) => {
        const newEvent: Event = {
            id: Date.now(),
            ...eventData,
            expenses: [],
            ownerId: currentUser.id,
            collaborators: [],
        };
        setEvents(prevEvents => [newEvent, ...prevEvents]);
    };

    const handleUpdateEvent = (updatedEvent: Event) => {
        setEvents(prevEvents =>
            prevEvents.map(e => e.id === updatedEvent.id ? updatedEvent : e)
        );
        setEditingEvent(null);
    };

    const handleSaveProposal = (proposalData: Omit<Proposal, 'id' | 'status'>) => {
        const newProposal: Proposal = {
            id: Date.now(),
            ...proposalData,
            status: ProposalStatus.Draft,
        };
        setProposals(prev => [newProposal, ...prev]);
    };
    
    const updateExpensesFromProposal = (
        currentExpenses: ExpenseItem[], 
        proposal: Proposal, 
        action: 'add' | 'remove'
    ): ExpenseItem[] => {
        let updatedExpenses = [...currentExpenses];
        
        if (action === 'remove') {
            return updatedExpenses.filter(exp => exp.proposalId !== proposal.id);
        }

        // Action is 'add'
        // First, remove any existing expenses for this proposal to avoid duplicates
        updatedExpenses = updatedExpenses.filter(exp => exp.proposalId !== proposal.id);

        if (proposal.advanceDeposit > 0) {
            updatedExpenses.push({
                id: Date.now() + Math.random(),
                description: `Advance: ${proposal.recipient}`,
                amount: proposal.advanceDeposit,
                proposalId: proposal.id,
            });
        }
        proposal.paymentSchedule.forEach(p => {
            if (p.status === PaymentStatus.Paid) {
                const amount = (p.percentage / 100) * proposal.offer;
                updatedExpenses.push({
                    id: Date.now() + Math.random(),
                    description: `Paid: ${proposal.recipient} (${p.percentage}%)`,
                    amount: amount,
                    proposalId: proposal.id,
                    paymentInstallmentId: p.id
                });
            }
        });

        return updatedExpenses;
    };

    const handleUpdateProposalStatus = (proposalId: number, newStatus: ProposalStatus) => {
        const proposal = proposals.find(p => p.id === proposalId);
        if (!proposal) return;
    
        const oldStatus = proposal.status;

        setProposals(prevProposals =>
            prevProposals.map(p =>
                p.id === proposalId ? { ...p, status: newStatus } : p
            )
        );
    
        if (newStatus === ProposalStatus.Accepted && oldStatus !== ProposalStatus.Accepted) {
            setEvents(prevEvents => prevEvents.map(event =>
                event.id === proposal.eventId
                    ? { ...event, expenses: updateExpensesFromProposal(event.expenses, {...proposal, status: newStatus}, 'add') }
                    : event
            ));
        } else if (newStatus !== ProposalStatus.Accepted && oldStatus === ProposalStatus.Accepted) {
            setEvents(prevEvents => prevEvents.map(event =>
                event.id === proposal.eventId
                    ? { ...event, expenses: updateExpensesFromProposal(event.expenses, proposal, 'remove') }
                    : event
            ));
        }
    };

    const handleUpdateProposal = (updatedProposal: Proposal) => {
        setProposals(prevProposals =>
            prevProposals.map(p =>
                p.id === updatedProposal.id ? updatedProposal : p
            )
        );
        setEditingProposal(null);

        // If the proposal is accepted, update expenses
        if (updatedProposal.status === ProposalStatus.Accepted) {
             setEvents(prevEvents => prevEvents.map(event =>
                event.id === updatedProposal.eventId
                    ? { ...event, expenses: updateExpensesFromProposal(event.expenses, updatedProposal, 'add') }
                    : event
            ));
        }
    };

    const handleOpenDeleteConfirm = (event: Event) => {
        setEventToDelete(event);
    };

    const handleCloseDeleteConfirm = () => {
        setEventToDelete(null);
    };

    const handleConfirmDelete = () => {
        if (!eventToDelete) return;
        setEvents(prevEvents => prevEvents.filter(e => e.id !== eventToDelete.id));
        setProposals(prevProposals => prevProposals.filter(p => p.eventId !== eventToDelete.id));
        handleCloseDeleteConfirm();
    };
    
    const proposalsToShow = showArchived
        ? proposals.filter(p => p.status === ProposalStatus.Archived)
        : proposals.filter(p => p.status !== ProposalStatus.Archived);

    const eventsUserHasAccessTo = useMemo(() => {
        return events.filter(event => 
            event.ownerId === currentUser.id || 
            event.collaborators.some(c => c.userId === currentUser.id && c.status === InvitationStatus.Accepted)
        );
    }, [events, currentUser.id]);

    const displayedEvents = useMemo(() => {
        return [...eventsUserHasAccessTo]
            .filter(event => {
                let passes = true;
                if (filterLocation) {
                    passes = passes && event.location.toLowerCase().includes(filterLocation.toLowerCase());
                }
                if (filterStartDate) {
                    passes = passes && new Date(event.date) >= new Date(filterStartDate);
                }
                if (filterEndDate) {
                    passes = passes && new Date(event.date) <= new Date(filterEndDate);
                }
                return passes;
            })
            .sort((a, b) => {
                const pnlA = a.revenue - calculateTotalExpenses(a.expenses);
                const pnlB = b.revenue - calculateTotalExpenses(b.expenses);
                switch (sortKey) {
                    case 'date-asc':
                        return new Date(a.date).getTime() - new Date(b.date).getTime();
                    case 'date-desc':
                        return new Date(b.date).getTime() - new Date(a.date).getTime();
                    case 'name-asc':
                        return a.name.localeCompare(b.name);
                    case 'name-desc':
                        return b.name.localeCompare(a.name);
                    case 'pnl-desc':
                        return pnlB - pnlA;
                    case 'pnl-asc':
                        return pnlA - pnlB;
                    default:
                        return 0;
                }
            });
    }, [eventsUserHasAccessTo, sortKey, filterLocation, filterStartDate, filterEndDate]);

    const resetFilters = () => {
        setSortKey('date-asc');
        setFilterLocation('');
        setFilterStartDate('');
        setFilterEndDate('');
    };

    const canEditEvent = (event: Event): boolean => {
        if (event.ownerId === currentUser.id) return true;
        const collaborator = event.collaborators.find(c => c.userId === currentUser.id);
        return !!collaborator && collaborator.permission === PermissionLevel.Edit && collaborator.status === InvitationStatus.Accepted;
    }

    return (
    <>
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
                <span>{t('activeEvents')}</span>
                <div className="flex items-center gap-2">
                    <Button onClick={() => setShowFilters(!showFilters)} className="!py-1 !px-2 text-sm !bg-brand-secondary hover:!bg-brand-secondary/70">
                        {t('filterAndSort')}
                    </Button>
                    <Button onClick={() => setIsEventModalOpen(true)} className="!py-1 !px-2 text-sm">
                        <PlusIcon className="w-4 h-4 mr-1" />
                        {t('createEvent')}
                    </Button>
                </div>
            </div>
            {showFilters && (
                <div className="mt-4 p-4 bg-brand-secondary/30 rounded-lg space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-brand-text-dark mb-1">{t('sortBy')}</label>
                            <select value={sortKey} onChange={(e) => setSortKey(e.target.value)} className="w-full bg-brand-secondary border border-brand-secondary/50 rounded-lg p-2 focus:ring-2 focus:ring-brand-primary focus:outline-none">
                                <option value="date-asc">{t('sortDateAsc')}</option>
                                <option value="date-desc">{t('sortDateDesc')}</option>
                                <option value="name-asc">{t('sortNameAZ')}</option>
                                <option value="name-desc">{t('sortNameZA')}</option>
                                <option value="pnl-desc">{t('sortPnlHighLow')}</option>
                                <option value="pnl-asc">{t('sortPnlLowHigh')}</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-brand-text-dark mb-1">{t('filterByLocation')}</label>
                            <input type="text" value={filterLocation} onChange={(e) => setFilterLocation(e.target.value)} placeholder="e.g., Berlin" className="w-full bg-brand-secondary border border-brand-secondary/50 rounded-lg p-2 focus:ring-2 focus:ring-brand-primary focus:outline-none" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-brand-text-dark mb-1">{t('startDate')}</label>
                            <input type="date" value={filterStartDate} onChange={(e) => setFilterStartDate(e.target.value)} className="w-full bg-brand-secondary border border-brand-secondary/50 rounded-lg p-2 focus:ring-2 focus:ring-brand-primary focus:outline-none" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-brand-text-dark mb-1">{t('endDate')}</label>
                            <input type="date" value={filterEndDate} onChange={(e) => setFilterEndDate(e.target.value)} className="w-full bg-brand-secondary border border-brand-secondary/50 rounded-lg p-2 focus:ring-2 focus:ring-brand-primary focus:outline-none" />
                        </div>
                    </div>
                    <div className="flex justify-end">
                        <Button onClick={resetFilters} className="!py-1 !px-2 text-sm !bg-brand-secondary hover:!bg-brand-secondary/70">{t('resetFilters')}</Button>
                    </div>
                </div>
            )}
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {displayedEvents.length > 0 ? (
                displayedEvents.map(event => {
                    const totalExpenses = calculateTotalExpenses(event.expenses);
                    const pnl = event.revenue - totalExpenses;
                    const userCanEdit = canEditEvent(event);
                    return (
                        <div key={event.id} className="p-3 bg-brand-secondary/50 rounded-lg">
                            <div className="flex justify-between items-start">
                                <div className="flex-1 min-w-0">
                                    <p className="font-semibold text-brand-text-light truncate">{event.name}</p>
                                    <p className="text-sm truncate text-brand-text-dark">{event.location} - {new Date(event.date).toLocaleDateString(language, { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })}</p>
                                </div>
                                <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                                    {event.ticketingLink && (
                                        <a href={event.ticketingLink} target="_blank" rel="noopener noreferrer" className="bg-brand-primary/20 hover:bg-brand-primary/40 text-brand-primary text-xs font-bold py-1 px-3 rounded-full transition-colors">
                                            {t('viewTickets')}
                                        </a>
                                    )}
                                    <button onClick={() => setEditingEvent(event)} disabled={!userCanEdit} className="text-brand-text-dark hover:text-brand-primary disabled:opacity-50 disabled:cursor-not-allowed">
                                        <EditIcon className="w-4 h-4" />
                                    </button>
                                    {event.ownerId === currentUser.id && (
                                        <button onClick={() => handleOpenDeleteConfirm(event)} title={t('deleteEvent')} className="text-brand-text-dark hover:text-red-500 transition-colors">
                                            <TrashIcon className="w-4 h-4" />
                                        </button>
                                    )}
                                </div>
                            </div>
                            <div className="mt-3 flex justify-between items-center text-sm">
                                <div>
                                    <span className="text-brand-text-dark">Expenses: </span>
                                    <span className="font-semibold text-brand-text-light">${totalExpenses.toLocaleString()}</span>
                                    <span className="text-brand-text-dark"> / </span>
                                    <span className="text-brand-text-dark">${event.budget.toLocaleString()}</span>
                                </div>
                                <p className={`font-bold ${pnl > 0 ? 'text-green-400' : pnl < 0 ? 'text-yellow-400' : 'text-brand-text-dark'}`}>
                                    {t('pnl')}: {pnl >= 0 ? '+' : ''}${pnl.toLocaleString()}
                                </p>
                            </div>
                            <div className="w-full bg-brand-secondary rounded-full h-1.5 mt-2">
                                <div 
                                    className={`h-1.5 rounded-full ${totalExpenses > event.budget ? 'bg-red-500' : 'bg-brand-primary'}`}
                                    style={{ width: `${Math.min((totalExpenses / event.budget) * 100, 100)}%` }}
                                ></div>
                            </div>
                        </div>
                    )
                })
              ) : (
                <p className="text-center text-brand-text-dark py-4">{t('noActiveEvents')}</p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
            <CardHeader className="flex justify-between items-center">
                <span>{showArchived ? t('archivedProposals') : t('proposals')}</span>
                <div className="flex items-center gap-2">
                    <button onClick={() => setShowArchived(!showArchived)} className="flex items-center justify-center py-0.5 px-2 text-[10px] font-medium rounded bg-brand-secondary hover:bg-brand-secondary/70 text-brand-text-light transition-colors duration-200">
                        {showArchived ? t('showActive') : t('showArchived')}
                    </button>
                    {!showArchived && (
                        <button onClick={() => setIsProposalModalOpen(true)} className="flex items-center justify-center py-0.5 px-2 text-[10px] font-medium rounded bg-brand-primary hover:bg-brand-primary-hover text-white transition-colors duration-200">
                            <PlusIcon className="w-2.5 h-2.5 mr-1" />
                            {t('createProposal')}
                        </button>
                    )}
                </div>
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    {proposalsToShow.length > 0 ? (
                        proposalsToShow.map(proposal => (
                            <div key={proposal.id} className="grid grid-cols-3 sm:grid-cols-4 gap-2 items-center p-3 bg-brand-secondary/50 rounded-lg">
                                <div className="col-span-2 sm:col-span-2">
                                    <p className="font-semibold text-brand-text-light">{proposal.recipient}</p>
                                    <div className="flex items-center space-x-2">
                                        <p className="text-sm truncate">{proposal.eventName}</p>
                                        {proposal.advanceDeposit > 0 && <p className="text-xs text-cyan-400">(${proposal.advanceDeposit.toLocaleString()} Advance)</p>}
                                    </div>
                                </div>
                                <p className="font-semibold text-brand-text-light justify-self-end sm:justify-self-start">${proposal.offer.toLocaleString()}</p>
                                <div className="justify-self-end flex items-center gap-2">
                                    {showArchived ? (
                                        <button 
                                            onClick={() => handleUpdateProposalStatus(proposal.id, ProposalStatus.Draft)} 
                                            title={t('unarchive')}
                                            className="text-brand-text-dark hover:text-brand-primary"
                                        >
                                            <UnarchiveIcon className="w-4 h-4" />
                                        </button>
                                    ) : (
                                        <>
                                            <button onClick={() => setEditingProposal(proposal)} className="text-brand-text-dark hover:text-brand-primary" title={t('editProposal')}>
                                                <EditIcon className="w-4 h-4" />
                                            </button>
                                            <button 
                                                onClick={() => handleUpdateProposalStatus(proposal.id, ProposalStatus.Archived)} 
                                                title={t('archive')}
                                                className="text-brand-text-dark hover:text-brand-primary"
                                            >
                                                <ArchiveIcon className="w-4 h-4" />
                                            </button>
                                            <ProposalStatusEditor 
                                                status={proposal.status} 
                                                onStatusChange={(newStatus) => handleUpdateProposalStatus(proposal.id, newStatus)} 
                                            />
                                        </>
                                    )}
                                </div>
                            </div>
                        ))
                    ) : (
                        <p className="text-center text-brand-text-dark py-4">
                            {showArchived ? t('noArchivedProposals') : t('noProposals')}
                        </p>
                    )}
                </div>
            </CardContent>
        </Card>
      </div>

      <CreateEventModal 
        isOpen={isEventModalOpen}
        onClose={() => setIsEventModalOpen(false)}
        onSave={handleSaveEvent}
      />

      {editingEvent && (
        <EditEventModal
            isOpen={!!editingEvent}
            onClose={() => setEditingEvent(null)}
            onSave={handleUpdateEvent}
            event={editingEvent}
            currentUser={currentUser}
            users={users}
            onInviteCollaborator={onInviteCollaborator}
        />
      )}

      <CreateProposalModal
        isOpen={isProposalModalOpen}
        onClose={() => setIsProposalModalOpen(false)}
        onSave={handleSaveProposal}
        events={eventsUserHasAccessTo}
      />

      {editingProposal && (
        <EditProposalModal
            isOpen={!!editingProposal}
            onClose={() => setEditingProposal(null)}
            onSave={handleUpdateProposal}
            proposal={editingProposal}
            events={eventsUserHasAccessTo}
        />
      )}

      {eventToDelete && (
          <ConfirmationModal
              isOpen={!!eventToDelete}
              onClose={handleCloseDeleteConfirm}
              onConfirm={handleConfirmDelete}
              title={t('deleteEvent')}
              message={t('deleteEventConfirmation').replace('{eventName}', `"${eventToDelete.name}"`)}
          />
      )}
    </>
  );
};