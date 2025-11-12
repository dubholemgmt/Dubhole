import React, { useState, useEffect, useRef } from 'react';
import { Modal } from './ui/Modal';
import { useLanguage } from '../context/LanguageContext';
import { ImageIcon } from './icons/ImageIcon';
import { PaperclipIcon } from './icons/PaperclipIcon';
import { LocationMarkerIcon } from './icons/LocationMarkerIcon';
import { UserCircleIcon } from './icons/UserCircleIcon';
import { CameraIcon } from './icons/CameraIcon';
import { DocumentTextIcon } from './icons/DocumentTextIcon';
import { GoogleDriveIcon } from './icons/GoogleDriveIcon';

interface AttachmentModalProps {
    isOpen: boolean;
    onClose: () => void;
    onFileSelected: (file: File) => void;
    onLocationShare: () => void;
    onContactShare: () => void;
}

const AttachmentOption: React.FC<{ icon: React.ReactNode; label: string; onClick: () => void }> = ({ icon, label, onClick }) => (
    <button onClick={onClick} className="flex flex-col items-center justify-center p-4 space-y-2 rounded-lg bg-brand-secondary hover:bg-brand-secondary/70 transition-colors w-28 h-28">
        <div className="text-brand-primary">{icon}</div>
        <span className="text-sm text-brand-text-light">{label}</span>
    </button>
);

const ImageSourceOption: React.FC<{ icon: React.ReactNode; label: string; onClick: () => void }> = ({ icon, label, onClick }) => (
    <li
        onClick={onClick}
        className="flex items-center p-3 space-x-4 rounded-lg cursor-pointer hover:bg-brand-secondary/50 transition-colors"
        role="button"
        tabIndex={0}
    >
        <div className="text-brand-text-dark">{icon}</div>
        <span className="text-brand-text-light">{label}</span>
    </li>
);

export const AttachmentModal: React.FC<AttachmentModalProps> = ({ isOpen, onClose, onFileSelected, onLocationShare, onContactShare }) => {
    const { t } = useLanguage();
    const [view, setView] = useState<'main' | 'imageSource'>('main');
    
    const galleryInputRef = useRef<HTMLInputElement>(null);
    const cameraInputRef = useRef<HTMLInputElement>(null);
    const documentsInputRef = useRef<HTMLInputElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (isOpen) {
            setView('main'); // Reset view when modal is reopened
        }
    }, [isOpen]);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            onFileSelected(file);
        }
        onClose();
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={view === 'main' ? t('attachments') : t('imageSource')}>
            {view === 'main' ? (
                 <div className="flex flex-wrap justify-center gap-4 p-4">
                    <AttachmentOption icon={<ImageIcon className="w-8 h-8" />} label={t('image')} onClick={() => setView('imageSource')} />
                    <AttachmentOption icon={<PaperclipIcon className="w-8 h-8" />} label={t('file')} onClick={() => fileInputRef.current?.click()} />
                    <AttachmentOption icon={<LocationMarkerIcon className="w-8 h-8" />} label={t('attachmentLocation')} onClick={onLocationShare} />
                    <AttachmentOption icon={<UserCircleIcon className="w-8 h-8" />} label={t('contact')} onClick={onContactShare} />
                </div>
            ) : (
                <div>
                    <ul className="divide-y divide-brand-secondary">
                        <ImageSourceOption icon={<ImageIcon className="w-6 h-6" />} label={t('gallery')} onClick={() => galleryInputRef.current?.click()} />
                        <ImageSourceOption icon={<CameraIcon className="w-6 h-6" />} label={t('takePhoto')} onClick={() => cameraInputRef.current?.click()} />
                        <ImageSourceOption icon={<DocumentTextIcon className="w-6 h-6" />} label={t('documents')} onClick={() => documentsInputRef.current?.click()} />
                        <ImageSourceOption icon={<GoogleDriveIcon className="w-6 h-6" />} label={t('googleDrive')} onClick={() => alert('Google Drive integration not implemented.')} />
                    </ul>
                    <div className="mt-4">
                         <button 
                            onClick={onClose} 
                            className="w-full bg-brand-secondary hover:bg-brand-secondary/70 text-brand-text-light font-bold py-3 px-4 rounded-lg transition-colors duration-200 text-center"
                        >
                            {t('cancel')}
                        </button>
                    </div>
                </div>
            )}
             {/* Hidden file inputs */}
            <input type="file" ref={galleryInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
            <input type="file" ref={cameraInputRef} onChange={handleFileChange} accept="image/*" capture="environment" className="hidden" />
            <input type="file" ref={documentsInputRef} onChange={handleFileChange} className="hidden" />
            <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
        </Modal>
    );
};