import React, { useState, useRef } from 'react';
import { Card, CardHeader, CardContent } from './ui/Card';
import { useLanguage } from '../context/LanguageContext';
import { Button } from './ui/Button';
import { CameraIcon } from './icons/CameraIcon';
import { translations } from '../locales/translations';

const VerifiedBadge: React.FC = () => (
    <div className="inline-flex items-center bg-blue-500/20 text-blue-300 font-semibold px-3 py-1 rounded-full text-sm">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
        Verified Level 2
    </div>
);

const titleOptions: (keyof typeof translations.en)[] = [
    'profileTitlePromoter',
    'profileTitleDJ',
    'profileTitleManager',
    'profileTitleSupplier',
    'profileTitleArtist',
    'profileTitleVenueOwner',
    'profileTitleTechnician',
];


export const Profile: React.FC = () => {
    const { t, language, setLanguage } = useLanguage();
    const fileInputRef = useRef<HTMLInputElement>(null);

    // State for profile data
    const [name, setName] = useState('Alex Promoter');
    const [titleKey, setTitleKey] = useState<keyof typeof translations.en>('profileTitlePromoter');
    const [company, setCompany] = useState('Major Events Inc.');
    const [profileImage, setProfileImage] = useState('https://picsum.photos/seed/profile/128');

    // State for editing mode
    const [isEditing, setIsEditing] = useState(false);

    // State for form inputs during editing
    const [editedName, setEditedName] = useState(name);
    const [editedTitleKey, setEditedTitleKey] = useState(titleKey);
    const [editedCompany, setEditedCompany] = useState(company);
    const [editedProfileImage, setEditedProfileImage] = useState(profileImage);

    const handleEditClick = () => {
        // When user clicks edit, populate the form with current data
        setEditedName(name);
        setEditedTitleKey(titleKey);
        setEditedCompany(company);
        setEditedProfileImage(profileImage);
        setIsEditing(true);
    };

    const handleCancelClick = () => {
        setIsEditing(false);
    };

    const handleSaveClick = () => {
        setName(editedName);
        setTitleKey(editedTitleKey);
        setCompany(editedCompany);
        setProfileImage(editedProfileImage);
        setIsEditing(false);
    };

    const handleImageClick = () => {
        fileInputRef.current?.click();
    };

    const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                if (e.target?.result) {
                    setEditedProfileImage(e.target.result as string);
                }
            };
            reader.readAsDataURL(file);
        }
    };
    
    return (
        <div className="space-y-6">
            <Card>
                <CardHeader className="flex justify-between items-center">
                    <span>{t('myProfile')}</span>
                    {!isEditing && (
                        <Button onClick={handleEditClick} className="!py-1 !px-3 text-sm">
                           {t('editProfile')}
                        </Button>
                    )}
                </CardHeader>
                <CardContent>
                    <div className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-6">
                        <div className="relative group shrink-0">
                           <img src={isEditing ? editedProfileImage : profileImage} alt={name} className="w-32 h-32 rounded-full border-4 border-brand-primary object-cover" />
                           {isEditing && (
                                <div
                                    onClick={handleImageClick}
                                    className="absolute inset-0 bg-black/60 rounded-full flex flex-col items-center justify-center text-white cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity"
                                    role="button"
                                    tabIndex={0}
                                >
                                    <CameraIcon className="w-8 h-8" />
                                    <span className="text-sm mt-1">{t('changePhoto')}</span>
                                </div>
                            )}
                        </div>
                        <div className="text-center sm:text-left w-full">
                           {isEditing ? (
                               <div className="space-y-3">
                                   <div>
                                       <label className="block text-sm font-medium text-brand-text-dark mb-1">{t('name')}</label>
                                       <input 
                                           type="text" 
                                           value={editedName} 
                                           onChange={(e) => setEditedName(e.target.value)}
                                           className="w-full bg-brand-secondary border border-brand-secondary/50 rounded-lg p-2 focus:ring-2 focus:ring-brand-primary focus:outline-none"
                                       />
                                   </div>
                                    <div>
                                       <label className="block text-sm font-medium text-brand-text-dark mb-1">{t('title')}</label>
                                       <select
                                            value={editedTitleKey}
                                            onChange={(e) => setEditedTitleKey(e.target.value as any)}
                                            className="w-full bg-brand-secondary border border-brand-secondary/50 rounded-lg p-2 focus:ring-2 focus:ring-brand-primary focus:outline-none appearance-none bg-no-repeat bg-right pr-8"
                                            style={{backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%23A8A8B3' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`, backgroundPosition: 'right 0.5rem center', backgroundSize: '1.5em 1.5em'}}
                                        >
                                            {titleOptions.map(optionKey => (
                                                <option key={optionKey} value={optionKey}>{t(optionKey)}</option>
                                            ))}
                                        </select>
                                   </div>
                                    <div>
                                       <label className="block text-sm font-medium text-brand-text-dark mb-1">{t('company')}</label>
                                       <input 
                                           type="text" 
                                           value={editedCompany} 
                                           onChange={(e) => setEditedCompany(e.target.value)}
                                           className="w-full bg-brand-secondary border border-brand-secondary/50 rounded-lg p-2 focus:ring-2 focus:ring-brand-primary focus:outline-none"
                                       />
                                   </div>
                               </div>
                           ) : (
                                <>
                                    <h3 className="text-2xl font-bold text-brand-text-light">{name}</h3>
                                    <p className="text-brand-text-dark">{t(titleKey)} @ {company}</p>
                                    <div className="mt-3">
                                        <VerifiedBadge />
                                    </div>
                                </>
                           )}
                        </div>
                    </div>
                     {isEditing && (
                        <div className="flex justify-end gap-2 mt-6 border-t border-brand-secondary pt-4">
                            <button onClick={handleCancelClick} className="bg-brand-secondary hover:bg-brand-secondary/70 text-brand-text-light font-bold py-2 px-4 rounded-lg transition-colors duration-200">
                                {t('cancel')}
                            </button>
                            <Button onClick={handleSaveClick}>
                                {t('saveChanges')}
                            </Button>
                        </div>
                    )}
                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleImageChange}
                        className="hidden"
                        accept="image/png, image/jpeg, image/gif"
                    />
                </CardContent>
            </Card>

            <Card>
                <CardHeader>{t('settings')}</CardHeader>
                <CardContent>
                    <div>
                        <label htmlFor="language-select" className="block text-sm font-medium text-brand-text-dark mb-1">{t('language')}</label>
                        <select 
                            id="language-select"
                            value={language} 
                            onChange={(e) => setLanguage(e.target.value as 'en' | 'es')} 
                            className="w-full max-w-xs bg-brand-secondary border border-brand-secondary/50 rounded-lg p-2 focus:ring-2 focus:ring-brand-primary focus:outline-none appearance-none bg-no-repeat bg-right pr-8" 
                            style={{backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%23A8A8B3' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`, backgroundPosition: 'right 0.5rem center', backgroundSize: '1.5em 1.5em'}}
                        >
                            <option value="en">{t('english')}</option>
                            <option value="es">{t('spanish')}</option>
                        </select>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};