import { translations } from './locales/translations';

export enum NavigationTab {
  Dashboard = 'Dashboard',
  Marketplace = 'Marketplace',
  AITools = 'AI Tools',
  Chats = 'Chats',
  Notifications = 'Notifications',
  Profile = 'Profile',
}

export interface GeoLocation {
    latitude: number;
    longitude: number;
}

export interface ExpenseItem {
  id: number;
  description: string;
  amount: number;
  proposalId?: number;
  paymentInstallmentId?: number;
}

export enum PermissionLevel {
  View = 'view',
  Edit = 'edit',
}

export enum InvitationStatus {
  Pending = 'pending',
  Accepted = 'accepted',
}

export interface Collaborator {
  userId: string;
  permission: PermissionLevel;
  status: InvitationStatus;
}

export interface Event {
  id: number;
  name: string;
  /** Date in YYYY-MM-DD format */
  date: string;
  location: string;
  revenue: number;
  budget: number;
  expenses: ExpenseItem[];
  description?: string;
  ticketingLink?: string;
  ownerId: string;
  collaborators: Collaborator[];
}

export enum ProposalStatus {
  Draft = 'Draft',
  Sent = 'Sent',
  Accepted = 'Accepted',
  Declined = 'Declined',
  Archived = 'Archived',
}

export enum PaymentStatus {
  Pending = 'Pending',
  Paid = 'Paid',
}

export interface PaymentInstallment {
  id: number;
  dueDate: string;
  percentage: number;
  status: PaymentStatus;
}

export interface Proposal {
  id: number;
  recipient: string;
  eventId: number;
  eventName: string;
  offer: number;
  status: ProposalStatus;
  message?: string;
  advanceDeposit: number;
  paymentSchedule: PaymentInstallment[];
}

export interface SupplierSpecification {
  name: string;
  value: string;
}

export interface Supplier {
  id: string;
  name: string;
  serviceType: string;
  location: string;
  summary: string;
  imageUrl: string;
  details: {
    description: string;
    images: string[];
    specifications: SupplierSpecification[];
  };
}

// --- Chat Types ---

export interface User {
  id: string;
  name: string;
  avatarUrl: string;
}

export interface SharedContact {
  name: string;
  phone: string;
}


export interface Message {
  id: string;
  senderId: string;
  text?: string;
  timestamp: string; // ISO 8601 format
  isRead?: boolean;
  imageUrl?: string;
  file?: {
    name: string;
    url: string;
    type: string;
  };
  location?: GeoLocation;
  contact?: User;
  sharedContact?: SharedContact;
  audioUrl?: string;
}


export enum ConversationType {
    Private = 'private',
    Group = 'group',
}

export interface Conversation {
  id: string;
  type: ConversationType;
  participants: User[];
  messages: Message[];
  unreadCount: number;
  name?: string; // Only for groups
}


// --- AI Chat Types ---
export interface AIChatMessage {
  role: 'user' | 'model';
  text: string;
}

// --- Notification Types ---
export enum NotificationType {
  Error = 'error',
  Warning = 'warning',
  Info = 'info',
  Invitation = 'invitation',
}

export interface NotificationItem {
  id: number;
  type: NotificationType;
  recipientId: string; // The user who should see this notification
  titleKey: keyof typeof translations.en;
  message: string;
  invitationDetails?: {
    eventId: number;
    eventName: string;
    senderName: string;
    permission: PermissionLevel;
  }
}