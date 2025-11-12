import React, { useState, useMemo } from 'react';
import { NavigationTab, Conversation, User, ConversationType, NotificationItem, NotificationType, Event, Proposal, PermissionLevel, InvitationStatus, ProposalStatus, PaymentStatus } from './types';
import { Header } from './components/layout/Header';
import { BottomNav } from './components/layout/BottomNav';
import { SideNav } from './components/layout/SideNav';
import { Dashboard } from './components/Dashboard';
import { Marketplace } from './components/Marketplace';
import { AITools } from './components/AITools';
import { Profile } from './components/Profile';
import { LanguageProvider } from './context/LanguageContext';
import { Chat } from './components/Chat';
import { Notifications } from './components/Notifications';
import { translations } from './locales/translations';

const initialUsers: User[] = [
    { id: 'user-0', name: 'Alex Promoter', avatarUrl: 'https://picsum.photos/seed/profile/100' },
    { id: 'user-1', name: 'DJ Nova', avatarUrl: 'https://picsum.photos/seed/dj-nova/100' },
    { id: 'user-2', name: 'Visual Artist', avatarUrl: 'https://picsum.photos/seed/visual-artist/100' },
    { id: 'user-3', name: 'Lighting Co.', avatarUrl: 'https://picsum.photos/seed/lighting-co/100' },
    { id: 'user-4', name: 'Summer Fest Team', avatarUrl: 'https://picsum.photos/seed/fest-team/100' },
];

const [currentUser, ...otherUsers] = initialUsers;

const initialEvents: Event[] = [
    { 
        id: 1, name: 'Warehouse Rave', location: 'Berlin, DE', date: '2024-09-15', revenue: 60000, budget: 40000, 
        expenses: [
            {id: 1, description: 'Venue Rental', amount: 15000},
            {id: 2, description: 'Marketing', amount: 5500},
            {id: 3, description: 'Advance: Lighting Co.', amount: 3500, proposalId: 2},
            {id: 16, description: 'Paid: Lighting Co. (50%)', amount: 3500, proposalId: 2, paymentInstallmentId: 1},
        ], 
        ticketingLink: 'https://ra.co/events/12345',
        ownerId: 'user-0',
        collaborators: [
            { userId: 'user-3', permission: PermissionLevel.View, status: InvitationStatus.Accepted }
        ]
    },
    { 
        id: 2, name: "Summer Fest '24", location: 'Ibiza, ES', date: '2024-08-20', revenue: 250000, budget: 250000, 
        expenses: [
            {id: 4, description: 'Venue & Staging', amount: 150000},
            {id: 5, description: 'Artist Fees', amount: 80000},
            {id: 6, description: 'Staff & Security', amount: 25000},
            {id: 17, description: 'Advance: DJ Nova', amount: 7500, proposalId: 1},
            {id: 18, description: 'Paid: DJ Nova (50%)', amount: 7500, proposalId: 1, paymentInstallmentId: 1},
        ],
        ownerId: 'user-0',
        collaborators: [
            { userId: 'user-1', permission: PermissionLevel.Edit, status: InvitationStatus.Accepted },
            { userId: 'user-2', permission: PermissionLevel.View, status: InvitationStatus.Pending }
        ] 
    },
];

const initialProposals: Proposal[] = [
    { id: 1, recipient: 'DJ Nova', eventId: 2, eventName: "Summer Fest '24", offer: 15000, status: ProposalStatus.Sent, advanceDeposit: 7500, paymentSchedule: [{ id: 1, dueDate: '2024-08-01', percentage: 50, status: PaymentStatus.Paid }, { id: 2, dueDate: '2024-09-01', percentage: 50, status: PaymentStatus.Pending }] },
    { id: 2, recipient: 'Lighting Co.', eventId: 1, eventName: "Warehouse Rave", offer: 7000, status: ProposalStatus.Accepted, advanceDeposit: 3500, paymentSchedule: [{ id: 1, dueDate: '2024-07-20', percentage: 50, status: PaymentStatus.Paid }, { id: 2, dueDate: '2024-07-28', percentage: 50, status: PaymentStatus.Pending }] },
    { id: 3, recipient: 'Visual Artist', eventId: 2, eventName: "Summer Fest '24", offer: 4500, status: ProposalStatus.Declined, advanceDeposit: 0, paymentSchedule: [{ id: 1, dueDate: '2024-08-05', percentage: 50, status: PaymentStatus.Pending }, { id: 2, dueDate: '2024-09-05', percentage: 50, status: PaymentStatus.Pending }] },
];


const initialConversations: Conversation[] = [
    {
        id: 'convo-1',
        type: ConversationType.Private,
        participants: [currentUser, initialUsers[1]],
        messages: [
            { id: 'msg-1', senderId: 'user-1', text: 'Hey Alex, just saw the proposal. Looks good.', timestamp: new Date(Date.now() - 1000 * 60 * 10).toISOString(), isRead: true },
            { id: 'msg-2', senderId: 'user-0', text: 'Great! Let me know if you have any questions.', timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(), isRead: false },
        ],
        unreadCount: 0,
    },
    {
        id: 'convo-2',
        type: ConversationType.Group,
        name: 'Summer Fest Planning',
        participants: [currentUser, initialUsers[1], initialUsers[2], initialUsers[4]],
        messages: [
            { id: 'msg-3', senderId: 'user-2', text: 'Here are the latest mockups for the main stage visuals.', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString() },
            { id: 'msg-4', senderId: 'user-4', text: 'Awesome, thanks! The branding looks consistent.', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 1).toISOString() },
            { id: 'msg-5', senderId: 'user-0', text: "Looks fantastic! DJ Nova, what's your ETA for the tech rider?", timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(), isRead: true },
            { id: 'msg-6', senderId: 'user-1', text: "Will send it over by EOD.", timestamp: new Date(Date.now() - 1000 * 60 * 28).toISOString(), isRead: true },
        ],
        unreadCount: 2,
    },
     {
        id: 'convo-3',
        type: ConversationType.Private,
        participants: [currentUser, initialUsers[3]],
        messages: [
            { id: 'msg-7', senderId: 'user-3', text: 'Confirming load-in for the Warehouse Rave is 3 PM on Saturday.', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString() },
        ],
        unreadCount: 1,
    },
];

const initialNotifications: NotificationItem[] = [
    { id: 1, type: NotificationType.Error, recipientId: 'user-0', titleKey: 'paymentOverdue', message: 'Invoice #1024 for "DJ Lights Co." is 3 days late.' },
    { id: 2, type: NotificationType.Warning, recipientId: 'user-0', titleKey: 'contractPending', message: 'Awaiting signature from "DJ Nova" for Summer Fest.' },
    { id: 3, type: NotificationType.Invitation, recipientId: 'user-2', titleKey: 'invitationToCollaborate', message: `Alex Promoter has invited you to collaborate on Summer Fest '24`, invitationDetails: { eventId: 2, eventName: "Summer Fest '24", senderName: "Alex Promoter", permission: PermissionLevel.View } },
];


const AppContent: React.FC = () => {
  const [activeTab, setActiveTab] = useState<NavigationTab>(NavigationTab.Dashboard);
  const [conversations, setConversations] = useState<Conversation[]>(initialConversations);
  const [events, setEvents] = useState<Event[]>(initialEvents);
  const [proposals, setProposals] = useState<Proposal[]>(initialProposals);
  const [notifications, setNotifications] = useState<NotificationItem[]>(initialNotifications);

  const unreadCount = useMemo(() => {
    return conversations.reduce((total, convo) => total + convo.unreadCount, 0);
  }, [conversations]);

  const currentUserNotifications = useMemo(() => {
      return notifications.filter(n => n.recipientId === currentUser.id);
  }, [notifications, currentUser.id]);

  const hasNotifications = currentUserNotifications.length > 0;

  const handleInviteCollaborator = (eventId: number, inviteeId: string, permission: PermissionLevel) => {
      const event = events.find(e => e.id === eventId);
      const invitee = initialUsers.find(u => u.id === inviteeId);
      if (!event || !invitee) return;
      
      // Add pending collaborator to the event
      setEvents(prevEvents => prevEvents.map(e => {
          if (e.id === eventId) {
              // Avoid duplicate pending invitations
              if (e.collaborators.some(c => c.userId === inviteeId && c.status === InvitationStatus.Pending)) {
                  return e;
              }
              const newCollaborator = { userId: inviteeId, permission, status: InvitationStatus.Pending };
              return { ...e, collaborators: [...e.collaborators, newCollaborator] };
          }
          return e;
      }));

      // Create a notification for the invitee
      const newNotification: NotificationItem = {
          id: Date.now(),
          type: NotificationType.Invitation,
          recipientId: inviteeId,
          titleKey: 'invitationToCollaborate',
          message: `${currentUser.name} has invited you to collaborate on ${event.name}`,
          invitationDetails: {
              eventId: event.id,
              eventName: event.name,
              senderName: currentUser.name,
              permission,
          }
      };
      setNotifications(prev => [...prev, newNotification]);
  };

  const handleInvitationResponse = (notificationId: number, eventId: number, accepted: boolean) => {
      setEvents(prevEvents => prevEvents.map(e => {
          if (e.id === eventId) {
              return {
                  ...e,
                  collaborators: e.collaborators
                      .map(c => {
                          if (c.userId === currentUser.id && c.status === InvitationStatus.Pending) {
                              return { ...c, status: accepted ? InvitationStatus.Accepted : c.status };
                          }
                          return c;
                      })
                      .filter(c => !(c.userId === currentUser.id && !accepted)) // Remove if declined
              };
          }
          return e;
      }));
      // Remove the notification
      setNotifications(prev => prev.filter(n => n.id !== notificationId));
  };


  const renderContent = () => {
    switch (activeTab) {
      case NavigationTab.Dashboard:
        return <Dashboard 
                  events={events}
                  setEvents={setEvents}
                  proposals={proposals}
                  setProposals={setProposals}
                  currentUser={currentUser}
                  users={initialUsers}
                  onInviteCollaborator={handleInviteCollaborator}
                />;
      case NavigationTab.Marketplace:
        return <Marketplace />;
      case NavigationTab.AITools:
        return <AITools />;
      case NavigationTab.Chats:
        return <Chat 
                  conversations={conversations} 
                  setConversations={setConversations}
                  currentUser={currentUser}
                  users={initialUsers}
                />;
      case NavigationTab.Notifications:
        return <Notifications 
                  notifications={currentUserNotifications}
                  onInvitationResponse={handleInvitationResponse}
                />;
      case NavigationTab.Profile:
        return <Profile />;
      default:
        return <Dashboard />;
    }
  };

  const isFullScreenChat = activeTab === NavigationTab.Chats;

  return (
    <div className="flex h-screen bg-brand-background">
      <SideNav activeTab={activeTab} setActiveTab={setActiveTab} unreadCount={unreadCount} hasNotifications={hasNotifications} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="md:hidden">
            {!isFullScreenChat && <Header />}
        </div>
        <main className={`flex-1 ${isFullScreenChat ? 'overflow-hidden' : 'overflow-y-auto p-4 sm:p-6 pb-20 md:pb-6'}`}>
          {renderContent()}
        </main>
        <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} unreadCount={unreadCount} hasNotifications={hasNotifications} />
      </div>
    </div>
  );
}

const App: React.FC = () => (
  <LanguageProvider>
    <AppContent />
  </LanguageProvider>
);

export default App;