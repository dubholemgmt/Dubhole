import React from 'react';
import { AIChatMessage } from '../types';
import { BotIcon } from './icons/BotIcon';
import { UserCircleIcon } from './icons/UserCircleIcon';

const TypingIndicator: React.FC = () => (
    <div className="flex items-center space-x-1 p-3">
        <div className="w-2 h-2 bg-brand-text-dark rounded-full animate-bounce [animation-delay:-0.3s]"></div>
        <div className="w-2 h-2 bg-brand-text-dark rounded-full animate-bounce [animation-delay:-0.15s]"></div>
        <div className="w-2 h-2 bg-brand-text-dark rounded-full animate-bounce"></div>
    </div>
);

interface AIChatViewProps {
    messages: AIChatMessage[];
    isLoading: boolean;
}

export const AIChatView: React.FC<AIChatViewProps> = ({ messages, isLoading }) => {
    return (
        <>
            {messages.map((message, index) => {
                const isUser = message.role === 'user';
                return (
                    <div key={index} className={`flex items-end gap-2 ${isUser ? 'justify-end' : 'justify-start'}`}>
                         {!isUser && (
                            <div className="w-8 h-8 rounded-full bg-brand-secondary flex items-center justify-center flex-shrink-0">
                                <BotIcon className="w-5 h-5 text-brand-text-dark" />
                            </div>
                        )}
                        <div className={`max-w-md md:max-w-lg p-3 rounded-2xl whitespace-pre-wrap ${isUser ? 'bg-brand-primary text-white rounded-br-lg' : 'bg-brand-surface text-brand-text-light rounded-bl-lg'}`}>
                            <p>{message.text}</p>
                        </div>
                        {isUser && (
                            <div className="w-8 h-8 rounded-full bg-brand-secondary flex items-center justify-center flex-shrink-0">
                                <UserCircleIcon className="w-8 h-8 text-brand-text-dark" />
                            </div>
                        )}
                    </div>
                );
            })}
            {isLoading && (
                 <div className="flex items-end gap-2 justify-start">
                    <div className="w-8 h-8 rounded-full bg-brand-secondary flex items-center justify-center flex-shrink-0">
                        <BotIcon className="w-5 h-5 text-brand-text-dark" />
                    </div>
                    <div className="max-w-xs md:max-w-md p-3 rounded-2xl bg-brand-surface">
                       <TypingIndicator />
                    </div>
                </div>
            )}
        </>
    );
};