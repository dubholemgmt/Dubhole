import React from 'react';
import { NavigationTab } from '../../types';
import { DashboardIcon } from '../icons/DashboardIcon';
import { MarketplaceIcon } from '../icons/MarketplaceIcon';
import { AIToolsIcon } from '../icons/AIToolsIcon';
import { ProfileIcon } from '../icons/ProfileIcon';
import { useLanguage } from '../../context/LanguageContext';
import { ChatIcon } from '../icons/ChatIcon';
import { NotificationsIcon } from '../icons/NotificationsIcon';

interface SideNavProps {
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

export const SideNav: React.FC<SideNavProps> = ({ activeTab, setActiveTab, unreadCount, hasNotifications }) => {
  const { t } = useLanguage();
  return (
    <nav className="hidden md:block w-64 bg-brand-surface border-r border-brand-secondary p-4">
      <h1 className="text-2xl font-bold text-brand-text-light mb-8">{t('headerTitle')}</h1>
      <ul>
        {navItems.map(({ tab, Icon, key }) => {
            const isChatsTab = tab === NavigationTab.Chats;
            const isNotificationsTab = tab === NavigationTab.Notifications;
            return (
              <li key={tab}>
                <button
                  onClick={() => setActiveTab(tab)}
                  className={`flex items-center w-full text-left p-3 my-1 rounded-lg transition-colors duration-200 ${
                    activeTab === tab 
                    ? 'bg-brand-primary text-white' 
                    : 'text-brand-text-dark hover:bg-brand-secondary hover:text-brand-text-light'
                  }`}
                >
                  <Icon className="w-5 h-5 mr-3" />
                  <span className="flex-1">{t(key)}</span>
                   {isChatsTab && unreadCount > 0 && (
                        <span className="w-2.5 h-2.5 bg-red-500 rounded-full" />
                    )}
                    {isNotificationsTab && hasNotifications && (
                        <span className="w-2.5 h-2.5 bg-red-500 rounded-full" />
                    )}
                </button>
              </li>
            )
        })}
      </ul>
    </nav>
  );
};