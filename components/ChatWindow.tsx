import React from 'react';
import { Conversation, User, ConversationType, Message } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { DocumentTextIcon } from './icons/DocumentTextIcon';
import { UserCircleIcon } from './icons/UserCircleIcon';
import { PhoneIcon } from './icons/PhoneIcon';
import { CheckCheckIcon } from './icons/CheckCheckIcon';

interface ChatWindowProps {
    conversation: Conversation;
    currentUser: User;
}

const MessageBubble: React.FC<{ message: Message; isCurrentUser: boolean; sender?: User; showSender: boolean; language: string; t: (key: any) => string; conversationType: ConversationType; }> = ({ message, isCurrentUser, sender, showSender, language, t, conversationType }) => {
    const formattedTime = new Date(message.timestamp).toLocaleTimeString(language, { hour: 'numeric', minute: '2-digit' });

    return (
        <div className={`flex items-end gap-2 ${isCurrentUser ? 'justify-end' : 'justify-start'}`}>
            {!isCurrentUser && (
                <img src={sender?.avatarUrl} alt={sender?.name} className="w-6 h-6 rounded-full self-start object-cover"/>
            )}
            <div className={`max-w-xs md:max-w-md py-2 px-3 rounded-2xl ${isCurrentUser ? 'bg-brand-primary text-white rounded-br-lg' : 'bg-brand-secondary text-brand-text-light rounded-bl-lg'}`}>
                {showSender && (
                    <p className="text-xs font-bold text-brand-primary mb-1">{sender?.name}</p>
                )}
                {message.imageUrl && (
                    <img src={message.imageUrl} alt="attachment" className="rounded-lg max-w-full my-1" />
                )}
                {message.file && (
                    <a href={message.file.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 bg-black/20 p-2 rounded-lg my-1 hover:bg-black/40">
                        <DocumentTextIcon className="w-6 h-6 text-brand-text-dark flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                            <p className="truncate font-semibold">{message.file.name}</p>
                            <p className="text-xs opacity-80">{message.file.type}</p>
                        </div>
                    </a>
                )}
                {message.location && (
                    <a href={`https://www.google.com/maps?q=${message.location.latitude},${message.location.longitude}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 my-1 hover:opacity-80">
                         <img src={`https://maps.googleapis.com/maps/api/staticmap?center=${message.location.latitude},${message.location.longitude}&zoom=15&size=300x200&markers=color:red%7C${message.location.latitude},${message.location.longitude}&key=${process.env.API_KEY}`} alt="Location" className="rounded-lg w-full" />
                    </a>
                )}
                 {message.contact && (
                    <div className="flex items-center gap-3 bg-black/20 p-3 rounded-lg my-1">
                        <img src={message.contact.avatarUrl} alt={message.contact.name} className="w-10 h-10 rounded-full object-cover" />
                        <div className="flex-1 min-w-0">
                             <p className="truncate font-bold">{message.contact.name}</p>
                             <button className="text-xs text-brand-primary hover:underline">{t('viewContact')}</button>
                        </div>
                    </div>
                )}
                {message.sharedContact && (
                     <div className="flex items-center gap-3 bg-black/20 p-3 rounded-lg my-1">
                        <div className="w-10 h-10 bg-brand-secondary rounded-full flex items-center justify-center">
                            <UserCircleIcon className="w-8 h-8 text-brand-text-dark" />
                        </div>
                        <div className="flex-1 min-w-0">
                             <p className="truncate font-bold">{message.sharedContact.name}</p>
                             <div className="flex items-center gap-1 text-xs text-brand-text-dark">
                                <PhoneIcon className="w-3 h-3" />
                                <span>{message.sharedContact.phone}</span>
                             </div>
                        </div>
                    </div>
                )}
                {message.audioUrl && (
                    <div className="my-1">
                        <audio src={message.audioUrl} controls className="w-full" />
                    </div>
                )}
                {message.text && <p className="break-words">{message.text}</p>}
                <div className={`flex items-center justify-end gap-1 text-right text-xs mt-1 -mb-1 ${isCurrentUser ? 'text-white/80' : 'text-brand-text-dark'}`}>
                    <span>{formattedTime}</span>
                    {isCurrentUser && conversationType === ConversationType.Private && (
                        <CheckCheckIcon className={`w-4 h-4 ${message.isRead ? 'text-blue-400' : 'text-white/60'}`} />
                    )}
                </div>
            </div>
        </div>
    );
};

export const ChatWindow: React.FC<ChatWindowProps> = ({ conversation, currentUser }) => {
    const { t, language } = useLanguage();
    
    if (conversation.messages.length === 0) {
        return (
            <div className="flex items-center justify-center h-full">
                <p className="text-brand-text-dark">{t('noMessagesYet')}</p>
            </div>
        );
    }
    
    return (
        <>
            {conversation.messages.map(message => {
                const isCurrentUser = message.senderId === currentUser.id;
                const sender = conversation.participants.find(p => p.id === message.senderId);
                const showSender = !isCurrentUser && conversation.type === ConversationType.Group;

                return (
                   <MessageBubble
                        key={message.id}
                        message={message}
                        isCurrentUser={isCurrentUser}
                        sender={sender}
                        showSender={showSender}
                        language={language}
                        t={t}
                        conversationType={conversation.type}
                   />
                );
            })}
        </>
    );
};