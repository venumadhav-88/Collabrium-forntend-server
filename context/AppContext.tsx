
import React, { createContext, useContext, useState, ReactNode } from 'react';
import { SiteSettings } from '../types';

// AppContext is now minimal — it only holds UI-level settings.
// All data (projects, milestones, files, announcements, discussions, notifications)
// is fetched directly from the backend in each respective page component.

interface AppContextType {
  settings: SiteSettings;
  updateSettings: (s: Partial<SiteSettings>) => void;
  // Legacy notification helpers kept for DashboardLayout compatibility until fully removed
  dismissNotification: (id: string) => void;
  markNotificationRead: (id: string) => void;
  // Legacy state stub so DashboardLayout doesn't crash during transition
  state: { notifications: any[] };
}

const defaultSettings: SiteSettings = {
  platformName: 'AcademiaCollab',
  tagline: 'Research Excellence Unified',
  primaryColor: '#0A2A66',
  theme: 'institutional',
  registrationMode: 'REVIEW_REQUIRED',
  defaultUserRole: 'RESEARCHER',
  maintenanceMode: false,
  sessionTimeout: 60,
  strictPasswordPolicy: true,
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<SiteSettings>(() => {
    try {
      const saved = localStorage.getItem('ac_settings');
      return saved ? { ...defaultSettings, ...JSON.parse(saved) } : defaultSettings;
    } catch { return defaultSettings; }
  });

  const updateSettings = (s: Partial<SiteSettings>) => {
    setSettings(prev => {
      const next = { ...prev, ...s };
      localStorage.setItem('ac_settings', JSON.stringify(next));
      return next;
    });
  };

  // No-ops — DashboardLayout was reading from AppContext; it will be updated to use API
  const dismissNotification = (_id: string) => {};
  const markNotificationRead = (_id: string) => {};

  return (
    <AppContext.Provider value={{
      settings,
      updateSettings,
      dismissNotification,
      markNotificationRead,
      state: { notifications: [] }, // Stub — DashboardLayout will use API calls instead
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
};
