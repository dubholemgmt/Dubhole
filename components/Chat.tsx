import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Conversation, User, ConversationType, Message, AIChatMessage, GeoLocation, SharedContact } from '../types';
import { ConversationList } from './ConversationList';
import { ChatWindow } from './ChatWindow';
import { NewMessageModal } from './NewMessageModal';
import { AIChatView } from './AIChatView';
import { useLanguage } from '../context/LanguageContext';
import { ArrowLeftIcon } from './icons/ArrowLeftIcon';
import { UsersIcon } from './icons/UsersIcon';
import { UserCircleIcon } from './icons/UserCircleIcon';
import { PaperAirplaneIcon } from './icons/PaperAirplaneIcon';
import { askChatbot } from '../services/geminiService';
import { PaperclipIcon } from './icons/PaperclipIcon';
import { MicrophoneIcon } from './icons/MicrophoneIcon';
import { AttachmentModal } from './AttachmentModal';
import { ContactPickerModal } from './ContactPickerModal';
import { LocationPickerModal } from './LocationPickerModal';
import { StopIcon } from './icons/StopIcon';
import { AudioPreview } from './AudioPreview';

const getSupportedMimeType = () => {
    const types = [
        'audio/webm;codecs=opus',
        'audio/mp4',
        'audio/webm',
        'audio/ogg',
        'audio/wav',
    ];
    for (const type of types) {
        if (typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(type)) {
            return type;
        }
    }
    return undefined; // Let the browser decide
};

interface ChatProps {
    conversations: Conversation[];
    setConversations: React.Dispatch<React.SetStateAction<Conversation[]>>;
    currentUser: User;
    users: User[];
}

export const Chat: React.FC<ChatProps> = ({ conversations, setConversations, currentUser, users }) => {
    const { t } = useLanguage();
    const [activeView, setActiveView] = useState<'myChats' | 'aiAssistant'>('myChats');
    
    // User Chat State
    const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null);
    const [isNewMessageModalOpen, setIsNewMessageModalOpen] = useState(false);
    const [userMessage, setUserMessage] = useState('');
    const [isAttachmentModalOpen, setIsAttachmentModalOpen] = useState(false);
    const [isContactPickerOpen, setIsContactPickerOpen] = useState(false);
    const [isLocationPickerOpen, setIsLocationPickerOpen] = useState(false);
    const [isRecording, setIsRecording] = useState(false);
    const [audioURL, setAudioURL] = useState<string | null>(null);
    const [recordingTime, setRecordingTime] = useState(0);

    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);
    const timerIntervalRef = useRef<number | null>(null);


    // AI Chat State
    const [aiMessages, setAiMessages] = useState<AIChatMessage[]>([
        { role: 'model', text: t('aiAssistantGreeting') }
    ]);
    const [aiMessage, setAiMessage] = useState('');
    const [isAiLoading, setIsAiLoading] = useState(false);

    const messagesEndRef = useRef<null | HTMLDivElement>(null);

    const selectedConversation = useMemo(() => {
        return conversations.find(c => c.id === selectedConversationId);
    }, [conversations, selectedConversationId]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [selectedConversation?.messages, aiMessages, isAiLoading]);

    const handleSelectConversation = (id: string) => {
        setSelectedConversationId(id);
        setConversations(prev => 
            prev.map(convo => {
                if (convo.id === id) {
                    const updatedConvo = { ...convo, unreadCount: 0 };

                    // Simulate that the other user read our messages if it's a private chat
                    if (updatedConvo.type === ConversationType.Private) {
                        const updatedMessages = updatedConvo.messages.map(msg => {
                            if (msg.senderId === currentUser.id) {
                                return { ...msg, isRead: true };
                            }
                            return msg;
                        });
                        return { ...updatedConvo, messages: updatedMessages };
                    }
                    return updatedConvo;
                }
                return convo;
            })
        );
    };
    
    const addMessageToConversation = (newMessage: Message) => {
        if (!selectedConversationId) return;
        setConversations(prev =>
            prev.map(convo =>
                convo.id === selectedConversationId
                    ? { ...convo, messages: [...convo.messages, newMessage] }
                    : convo
            )
        );
    };

    const handleSendMessage = (e: React.FormEvent) => {
        e.preventDefault();
        const trimmedMessage = userMessage.trim();
        if (!trimmedMessage || !selectedConversationId) return;

        const newMessage: Message = {
            id: `msg-${Date.now()}`,
            senderId: currentUser.id,
            text: trimmedMessage,
            timestamp: new Date().toISOString(),
            isRead: false,
        };

        addMessageToConversation(newMessage);
        setUserMessage('');
    };

     const handleSendAiMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        const trimmedMessage = aiMessage.trim();
        if (!trimmedMessage || isAiLoading) return;

        const userMessage: AIChatMessage = { role: 'user', text: trimmedMessage };
        const newHistory = [...aiMessages, userMessage];

        setAiMessages(newHistory);
        setAiMessage('');
        setIsAiLoading(true);

        try {
            const botResponse = await askChatbot(newHistory);
            setAiMessages(prev => [...prev, { role: 'model', text: botResponse }]);
        } catch (error) {
            console.error("AI chat error:", error);
            setAiMessages(prev => [...prev, { role: 'model', text: t('error') }]);
        } finally {
            setIsAiLoading(false);
        }
    };

    const formatTime = (seconds: number) => {
        const minutes = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const handleStartRecording = async () => {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            alert("Audio recording is not supported by your browser.");
            return;
        }
    
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            
            const mimeType = getSupportedMimeType();
            const options = mimeType ? { mimeType } : {};
    
            mediaRecorderRef.current = new MediaRecorder(stream, options);
            audioChunksRef.current = [];
    
            mediaRecorderRef.current.onerror = (event) => {
                console.error("MediaRecorder error:", event);
                alert(`Recording error: ${(event as any).error?.message || 'An unknown error occurred.'}`);
                setIsRecording(false);
                if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
                setRecordingTime(0);
                stream.getTracks().forEach(track => track.stop()); // Clean up on error
            };
    
            mediaRecorderRef.current.ondataavailable = (event) => {
                if (event.data.size > 0) {
                  audioChunksRef.current.push(event.data);
                }
            };
    
            mediaRecorderRef.current.onstop = () => {
                if (audioChunksRef.current.length === 0) {
                    console.warn("Recording stopped with no data received.");
                    return;
                }
                const finalMimeType = mimeType || audioChunksRef.current[0]?.type || 'audio/webm';
                const audioBlob = new Blob(audioChunksRef.current, { type: finalMimeType });
                const url = URL.createObjectURL(audioBlob);
                setAudioURL(url);
                if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
                setRecordingTime(0);
                stream.getTracks().forEach(track => track.stop()); // Clean up on successful stop
            };
    
            mediaRecorderRef.current.start();
            setIsRecording(true);
            
            setRecordingTime(0);
            timerIntervalRef.current = window.setInterval(() => {
                setRecordingTime(prevTime => prevTime + 1);
            }, 1000);
    
        } catch (err) {
            console.error("Error accessing microphone:", err);
            if (err instanceof DOMException && (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError')) {
                 alert("Microphone permission was denied. Please allow microphone access in your browser settings.");
            } else {
                 alert("Could not access microphone. Please check permissions or browser support.");
            }
        }
    };

    const handleStopRecording = () => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
            mediaRecorderRef.current.stop();
        }
        setIsRecording(false);
    };

    const handleDeleteAudio = () => {
        if (audioURL) {
            URL.revokeObjectURL(audioURL);
            setAudioURL(null);
        }
    };

    const handleSendAudio = () => {
        if (!audioURL || !selectedConversationId) return;

        const newMessage: Message = {
            id: `msg-${Date.now()}`,
            senderId: currentUser.id,
            timestamp: new Date().toISOString(),
            audioUrl: audioURL,
            isRead: false,
        };
        
        addMessageToConversation(newMessage);
        setAudioURL(null); // Reset after sending
    };

    const handleCreateConversation = (participants: User[], groupName?: string) => {
        const newConvo: Conversation = {
            id: `convo-${Date.now()}`,
            type: participants.length > 2 ? ConversationType.Group : ConversationType.Private,
            participants: [...participants, currentUser],
            messages: [],
            unreadCount: 0,
            ...(participants.length > 1 && { name: groupName })
        };
        setConversations(prev => [newConvo, ...prev]);
        setSelectedConversationId(newConvo.id);
        setIsNewMessageModalOpen(false);
    };

    const handleFileSelected = (file: File) => {
        if (!selectedConversationId) return;

        const fileUrl = URL.createObjectURL(file);
        const newMessage: Message = {
            id: `msg-${Date.now()}`,
            senderId: currentUser.id,
            timestamp: new Date().toISOString(),
            isRead: false,
        };

        if (file.type.startsWith('image/')) {
            newMessage.imageUrl = fileUrl;
        } else {
            newMessage.file = {
                name: file.name,
                url: fileUrl,
                type: file.type,
            };
        }

        addMessageToConversation(newMessage);
    };
    
    const handleOpenLocationPicker = () => {
        setIsAttachmentModalOpen(false);
        setIsLocationPickerOpen(true);
    };

    const handleSendLocation = (location: GeoLocation) => {
        if (!selectedConversationId) return;
        
        const newMessage: Message = {
            id: `msg-${Date.now()}`,
            senderId: currentUser.id,
            timestamp: new Date().toISOString(),
            location: location,
            isRead: false,
        };
        addMessageToConversation(newMessage);
        setIsLocationPickerOpen(false);
    };


    const handleSelectContact = (contact: User) => {
        const newMessage: Message = {
            id: `msg-${Date.now()}`,
            senderId: currentUser.id,
            timestamp: new Date().toISOString(),
            contact: contact,
            isRead: false,
        };
        addMessageToConversation(newMessage);
        setIsContactPickerOpen(false);
    };
    
    const handleShareContact = async () => {
        setIsAttachmentModalOpen(false);
        if ('contacts' in navigator && 'select' in (navigator as any).contacts) {
            try {
                const props = ['name', 'tel'];
                const opts = { multiple: false };
                const contacts = await (navigator as any).contacts.select(props, opts);

                if (contacts.length > 0) {
                    const contact = contacts[0];
                    const newSharedContact: SharedContact = {
                        name: contact.name?.[0] || 'Unknown Name',
                        phone: contact.tel?.[0] || 'No Phone',
                    };
                    
                    const newMessage: Message = {
                        id: `msg-${Date.now()}`,
                        senderId: currentUser.id,
                        timestamp: new Date().toISOString(),
                        sharedContact: newSharedContact,
                        isRead: false,
                    };
                    addMessageToConversation(newMessage);
                }
            } catch (ex) {
                console.error('Error picking contact:', ex);
            }
        } else {
            // Fallback for unsupported browsers
            setIsContactPickerOpen(true);
        }
    };


    const getConversationDisplay = (convo: Conversation | undefined) => {
        if (!convo) return { name: '', avatar: null };
        if (convo.type === ConversationType.Group) {
            return {
                name: convo.name,
                avatar: <div className="w-8 h-8 rounded-full bg-brand-secondary flex items-center justify-center"><UsersIcon className="w-5 h-5 text-brand-text-dark" /></div>
            };
        }
        const otherUser = convo.participants.find(p => p.id !== currentUser.id);
        return {
            name: otherUser?.name || 'Unknown User',
            avatar: otherUser?.avatarUrl ? <img src={otherUser.avatarUrl} alt={otherUser.name} className="w-8 h-8 rounded-full object-cover" /> : <UserCircleIcon className="w-8 h-8 text-brand-text-dark" />
        };
    };

    const TabButton: React.FC<{ view: 'myChats' | 'aiAssistant'; label: string; }> = ({ view, label }) => (
        <button
            onClick={() => setActiveView(view)}
            className={`px-4 py-2 text-sm font-semibold rounded-md transition-colors duration-200 ${
                activeView === view
                    ? 'bg-brand-primary text-white'
                    : 'text-brand-text-dark hover:bg-brand-secondary'
            }`}
        >
            {label}
        </button>
    );
    
    const displayInfo = getConversationDisplay(selectedConversation);

    return (
        <div className="h-full flex flex-col bg-brand-background">
            {/* START: FIXED HEADER CONTAINER */}
            <header className="flex-shrink-0 bg-brand-surface shadow-sm z-10">
                <div className="p-2 border-b border-brand-secondary">
                    <div className="flex justify-center items-center bg-brand-secondary/50 rounded-lg p-1 max-w-sm mx-auto">
                        <TabButton view="myChats" label={t('myChats')} />
                        <TabButton view="aiAssistant" label={t('aiAssistant')} />
                    </div>
                </div>
                {activeView === 'myChats' && selectedConversation && (
                     <div className="flex items-center p-3 border-b border-brand-secondary">
                        <button onClick={() => setSelectedConversationId(null)} className="mr-4 text-brand-text-dark hover:text-brand-text-light">
                            <ArrowLeftIcon className="w-6 h-6" />
                        </button>
                        <div className="flex items-center space-x-3">
                            {displayInfo.avatar}
                            <span className="font-semibold text-brand-text-light">{displayInfo.name}</span>
                        </div>
                    </div>
                )}
            </header>
            {/* END: FIXED HEADER CONTAINER */}

            {/* START: SCROLLABLE CONTENT AREA */}
            <main className="flex-1 overflow-y-auto pb-32 md:pb-0">
                {activeView === 'myChats' ? (
                    selectedConversation ? (
                        <div className="p-4 space-y-4">
                            <ChatWindow
                                conversation={selectedConversation}
                                currentUser={currentUser}
                            />
                            <div ref={messagesEndRef} />
                        </div>
                    ) : (
                        <div className="h-full p-4 sm:p-6 pb-20 md:pb-6">
                            <ConversationList
                                conversations={conversations}
                                currentUser={currentUser}
                                onSelectConversation={handleSelectConversation}
                                onCreateNew={() => setIsNewMessageModalOpen(true)}
                            />
                        </div>
                    )
                ) : (
                    <div className="p-4 space-y-4">
                         <AIChatView messages={aiMessages} isLoading={isAiLoading} />
                         <div ref={messagesEndRef} />
                    </div>
                )}
            </main>
            {/* END: SCROLLABLE CONTENT AREA */}
            
            {/* START: FIXED FOOTER CONTAINER */}
            <footer className="flex-shrink-0">
                 {activeView === 'myChats' && selectedConversation && (
                     <div className="fixed bottom-16 left-0 right-0 z-10 bg-brand-surface p-3 border-t border-brand-secondary md:static">
                        <div className="flex items-center space-x-2 max-w-5xl mx-auto h-10">
                            {audioURL ? (
                                <AudioPreview audioURL={audioURL} onDelete={handleDeleteAudio} onSend={handleSendAudio} />
                            ) : isRecording ? (
                                <div className="flex items-center justify-between w-full">
                                    <div className="flex items-center space-x-2 text-red-400">
                                        <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                                        <span className="font-mono text-lg">{formatTime(recordingTime)}</span>
                                    </div>
                                    <button type="button" onClick={handleStopRecording} className="bg-red-500 hover:bg-red-600 text-white p-2 rounded-full transition-colors">
                                        <StopIcon className="w-6 h-6" />
                                    </button>
                                </div>
                            ) : (
                                <>
                                    <button type="button" onClick={() => setIsAttachmentModalOpen(true)} className="text-brand-text-dark hover:text-brand-primary p-2 rounded-full transition-colors flex-shrink-0">
                                        <PaperclipIcon className="w-6 h-6" />
                                    </button>
                                    <form onSubmit={handleSendMessage} className="flex-grow flex items-center space-x-2">
                                        <input
                                            type="text"
                                            value={userMessage}
                                            onChange={(e) => setUserMessage(e.target.value)}
                                            placeholder={t('typeAMessage')}
                                            className="flex-grow bg-brand-secondary border border-brand-secondary/50 rounded-lg p-2 h-10 focus:ring-2 focus:ring-brand-primary focus:outline-none"
                                        />
                                        {userMessage.trim() ? (
                                            <button type="submit" className="bg-brand-primary hover:bg-brand-primary-hover text-white p-2 rounded-full disabled:opacity-50 transition-colors flex-shrink-0" disabled={!userMessage.trim()}>
                                                <PaperAirplaneIcon className="w-5 h-5" />
                                            </button>
                                        ) : (
                                            <button type="button" onClick={handleStartRecording} className="text-brand-text-dark hover:text-brand-primary p-2 rounded-full transition-colors flex-shrink-0">
                                                <MicrophoneIcon className="w-6 h-6" />
                                            </button>
                                        )}
                                    </form>
                                </>
                            )}
                        </div>
                    </div>
                )}
                 {activeView === 'aiAssistant' && (
                    <div className="fixed bottom-16 left-0 right-0 z-10 bg-brand-background p-3 border-t border-brand-secondary md:static">
                        <form onSubmit={handleSendAiMessage} className="flex items-center space-x-2 max-w-5xl mx-auto">
                            <input
                                type="text"
                                value={aiMessage}
                                onChange={(e) => setAiMessage(e.target.value)}
                                placeholder={t('typeAiMessage')}
                                className="flex-grow bg-brand-surface border border-brand-secondary/50 rounded-lg p-2 focus:ring-2 focus:ring-brand-primary focus:outline-none text-brand-text-light"
                            />
                            <button type="submit" className="bg-brand-primary hover:bg-brand-primary-hover text-white p-2 rounded-full disabled:opacity-50 transition-colors" disabled={!aiMessage.trim() || isAiLoading}>
                                <PaperAirplaneIcon className="w-5 h-5" />
                            </button>
                        </form>
                    </div>
                )}
            </footer>
            {/* END: FIXED FOOTER CONTAINER */}

            <NewMessageModal
                isOpen={isNewMessageModalOpen}
                onClose={() => setIsNewMessageModalOpen(false)}
                users={users.filter(u => u.id !== currentUser.id)}
                onCreateConversation={handleCreateConversation}
            />

            <AttachmentModal
                isOpen={isAttachmentModalOpen}
                onClose={() => setIsAttachmentModalOpen(false)}
                onFileSelected={handleFileSelected}
                onLocationShare={handleOpenLocationPicker}
                onContactShare={handleShareContact}
            />

            <ContactPickerModal
                isOpen={isContactPickerOpen}
                onClose={() => setIsContactPickerOpen(false)}
                users={users.filter(u => u.id !== currentUser.id)}
                onSelectContact={handleSelectContact}
            />
            
            <LocationPickerModal
                isOpen={isLocationPickerOpen}
                onClose={() => setIsLocationPickerOpen(false)}
                onSendLocation={handleSendLocation}
            />

        </div>
    )
}