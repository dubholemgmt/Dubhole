import React from 'react';
import { NavigationTab } from '../../types';
import { DashboardIcon } from '../icons/DashboardIcon';
import { MarketplaceIcon } from '../icons/MarketplaceIcon';
import { AIToolsIcon } from '../icons/AIToolsIcon';
import { ProfileIcon } from '../icons/ProfileIcon';
import { useLanguage } from '../../context/LanguageContext';
import { ChatIcon } from '../icons/ChatIcon';
import { NotificationsIcon } from '../icons/NotificationsIcon';

interface BottomNavProps {
  activeTab: NavigationTab;
  setActiveTab: (tab: NavigationTab) => void;
  unreadCount: number;
  hasNotifications: boolean;
}

const navItems = [
  { tab: NavigationTab.Dashboard, Icon: DashboardIcon, key: 'dashboard' as const },
  { tab: NavigationTab.Marketplace, Icon: MarketplaceIcon, key: 'marketplace' as const },
  { tab: NavigationTab.AITools, Icon: AIToolsIcon, key: 'aiTools' as const },
  { tab: NavigationTab.Chats, Icon: ChatIcon, key: 'chats' as const },
  { tab: NavigationTab.Notifications, Icon: NotificationsIcon, key: 'notifications' as const },
  { tab: NavigationTab.Profile, Icon: ProfileIcon, key: 'profile' as const },
];

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, setActiveTab, unreadCount, hasNotifications }) => {
  const { t } = useLanguage();
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-brand-surface border-t border-brand-secondary md:hidden z-10">
      <div className="flex justify-around">
        {navItems.map(({ tab, Icon, key }) => {
            const isChatsTab = tab === NavigationTab.Chats;
            const isNotificationsTab = tab === NavigationTab.Notifications;
            return (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex flex-col items-center justify-center p-3 w-full transition-colors duration-200 ${
                  activeTab === tab ? 'text-brand-primary' : 'text-brand-text-dark hover:text-brand-text-light'
                }`}
              >
                <div className="relative">
                    <Icon className="w-6 h-6" />
                    {isChatsTab && unreadCount > 0 && (
                        <span className="absolute top-0 right-0 block h-2.5 w-2.5 rounded-full bg-red-500 border-2 border-brand-surface" />
                    )}
                    {isNotificationsTab && hasNotifications && (
                        <span className="absolute top-0 right-0 block h-2.5 w-2.5 rounded-full bg-red-500 border-2 border-brand-surface" />
                    )}
                </div>
                <span className="text-xs mt-1">{t(key)}</span>
              </button>
            )
        })}
      </div>
    </nav>
  );
};