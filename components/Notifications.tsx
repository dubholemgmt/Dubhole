import React from 'react';
import { Card, CardHeader, CardContent } from './ui/Card';
import { useLanguage } from '../context/LanguageContext';
import { NotificationItem, NotificationType } from '../types';
import { ExclamationTriangleIcon } from './icons/ExclamationTriangleIcon';
import { InformationCircleIcon } from './icons/InformationCircleIcon';
import { XCircleIcon } from './icons/XCircleIcon';
import { Button } from './ui/Button';


const notificationConfig = {
    [NotificationType.Error]: {
        className: 'bg-red-500/20 border border-red-500/50 text-red-300',
        Icon: XCircleIcon,
    },
    [NotificationType.Warning]: {
        className: 'bg-yellow-500/20 border border-yellow-500/50 text-yellow-300',
        Icon: ExclamationTriangleIcon,
    },
    [NotificationType.Info]: {
        className: 'bg-blue-500/20 border border-blue-500/50 text-blue-300',
        Icon: InformationCircleIcon,
    },
    [NotificationType.Invitation]: {
        className: 'bg-purple-500/20 border border-purple-500/50 text-purple-300',
        Icon: InformationCircleIcon,
    },
};

interface NotificationsProps {
    notifications: NotificationItem[];
    onInvitationResponse: (notificationId: number, eventId: number, accepted: boolean) => void;
}

export const Notifications: React.FC<NotificationsProps> = ({ notifications, onInvitationResponse }) => {
    const { t } = useLanguage();
    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>{t('alerts')}</CardHeader>
                <CardContent>
                    {notifications.length > 0 ? (
                        <div className="space-y-3">
                            {notifications.map((notification) => {
                                const config = notificationConfig[notification.type];
                                const isInvitation = notification.type === NotificationType.Invitation && notification.invitationDetails;
                                return (
                                    <div key={notification.id} className={`${config.className} p-3 rounded-lg flex flex-col gap-3`}>
                                        <div className="flex items-start gap-3">
                                            <config.Icon className="w-5 h-5 mt-0.5 flex-shrink-0" />
                                            <div>
                                                <strong>{t(notification.titleKey)}:</strong> {notification.message}
                                            </div>
                                        </div>
                                        {isInvitation && (
                                            <div className="flex justify-end gap-2">
                                                <Button 
                                                    onClick={() => onInvitationResponse(notification.id, notification.invitationDetails!.eventId, false)}
                                                    className="!py-1 !px-3 text-sm !bg-brand-secondary hover:!bg-brand-secondary/70"
                                                >
                                                    {t('decline')}
                                                </Button>
                                                <Button 
                                                    onClick={() => onInvitationResponse(notification.id, notification.invitationDetails!.eventId, true)}
                                                    className="!py-1 !px-3 text-sm"
                                                >
                                                    {t('accept')}
                                                </Button>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <p className="text-center text-brand-text-dark py-4">{t('noNotifications')}</p>
                    )}
                </CardContent>
            </Card>
        </div>
    );
};