import React from 'react';
import { Conversation, User, ConversationType } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { Card, CardHeader, CardContent } from './ui/Card';
import { PencilSquareIcon } from './icons/PencilSquareIcon';
import { UsersIcon } from './icons/UsersIcon';
import { UserCircleIcon } from './icons/UserCircleIcon';

interface ConversationListProps {
    conversations: Conversation[];
    currentUser: User;
    onSelectConversation: (id: string) => void;
    onCreateNew: () => void;
}

export const ConversationList: React.FC<ConversationListProps> = ({ conversations, currentUser, onSelectConversation, onCreateNew }) => {
    const { t, language } = useLanguage();
    
    const getConversationDisplay = (convo: Conversation) => {
        if (convo.type === ConversationType.Group) {
            return {
                name: convo.name,
                avatar: <div className="w-12 h-12 rounded-full bg-brand-secondary flex items-center justify-center"><UsersIcon className="w-7 h-7 text-brand-text-dark" /></div>
            };
        }
        const otherUser = convo.participants.find(p => p.id !== currentUser.id);
        return {
            name: otherUser?.name || 'Unknown User',
            avatar: otherUser?.avatarUrl ? <img src={otherUser.avatarUrl} alt={otherUser.name} className="w-12 h-12 rounded-full object-cover" /> : <UserCircleIcon className="w-12 h-12 text-brand-text-dark" />
        };
    };

    return (
        <Card className="h-full flex flex-col !p-0">
            <CardHeader className="flex justify-between items-center !mb-0 border-b border-brand-secondary p-4">
                <span className="text-xl font-bold">{t('chats')}</span>
                <button onClick={onCreateNew} className="text-brand-primary hover:text-brand-primary-hover">
                    <PencilSquareIcon className="w-6 h-6" />
                </button>
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto p-0">
                <ul className="divide-y divide-brand-secondary">
                    {conversations.map(convo => {
                        const display = getConversationDisplay(convo);
                        const lastMessage = convo.messages[convo.messages.length - 1];
                        return (
                            <li key={convo.id} onClick={() => onSelectConversation(convo.id)} className="p-4 flex items-center space-x-4 cursor-pointer hover:bg-brand-secondary/50 transition-colors">
                                <div className="flex-shrink-0">{display.avatar}</div>
                                <div className="flex-1 min-w-0">
                                    <p className="font-semibold text-brand-text-light truncate">{display.name}</p>
                                    <p className="text-sm text-brand-text-dark truncate">{lastMessage?.text}</p>
                                </div>
                                <div className="flex flex-col items-end space-y-1 text-xs text-brand-text-dark">
                                    {lastMessage && (
                                        <span>{new Date(lastMessage.timestamp).toLocaleTimeString(language, { hour: '2-digit', minute: '2-digit' })}</span>
                                    )}
                                    {convo.unreadCount > 0 && (
                                        <span className="bg-brand-primary text-white w-5 h-5 flex items-center justify-center rounded-full text-xs font-bold">{convo.unreadCount}</span>
                                    )}
                                </div>
                            </li>
                        );
                    })}
                </ul>
            </CardContent>
        </Card>
    );
};
