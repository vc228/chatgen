import React, { createContext, useContext, useState, useEffect } from 'react';
import { getSettings, saveSettings, Settings } from '@/utils/storage';
import { Colors, Theme } from '@/utils/theme';

interface AppContextType {
  settings: Settings;
  updateSettings: (settings: Settings) => Promise<void>;
  theme: Theme;
  currentChatId: string | null;
  setCurrentChatId: (id: string | null) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<Settings>({
    darkMode: true,
    aiPersonality: 'concise',
  });
  const [currentChatId, setCurrentChatId] = useState<string | null>(null);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    const savedSettings = await getSettings();
    setSettings(savedSettings);
  };

  const updateSettings = async (newSettings: Settings) => {
    await saveSettings(newSettings);
    setSettings(newSettings);
  };

  const theme = settings.darkMode ? Colors.dark : Colors.light;

  return (
    <AppContext.Provider
      value={{
        settings,
        updateSettings,
        theme,
        currentChatId,
        setCurrentChatId,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
};
