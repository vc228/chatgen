import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

export interface Chat {
  id: string;
  title: string;
  messages: Message[];
  createdAt: number;
  updatedAt: number;
}

export interface Settings {
  darkMode: boolean;
  aiPersonality: 'concise' | 'detailed';
}

const STORAGE_KEYS = {
  CHATS: '@chatgen_chats',
  SETTINGS: '@chatgen_settings',
  ONBOARDING_COMPLETED: '@chatgen_onboarding',
};

// Chat operations
export const getChats = async (): Promise<Chat[]> => {
  try {
    const chatsJson = await AsyncStorage.getItem(STORAGE_KEYS.CHATS);
    return chatsJson ? JSON.parse(chatsJson) : [];
  } catch (error) {
    console.error('Error loading chats:', error);
    return [];
  }
};

export const saveChat = async (chat: Chat): Promise<void> => {
  try {
    const chats = await getChats();
    const existingIndex = chats.findIndex(c => c.id === chat.id);

    if (existingIndex >= 0) {
      chats[existingIndex] = chat;
    } else {
      chats.unshift(chat);
    }

    await AsyncStorage.setItem(STORAGE_KEYS.CHATS, JSON.stringify(chats));
  } catch (error) {
    console.error('Error saving chat:', error);
  }
};

export const deleteChat = async (chatId: string): Promise<void> => {
  try {
    const chats = await getChats();
    const filtered = chats.filter(c => c.id !== chatId);
    await AsyncStorage.setItem(STORAGE_KEYS.CHATS, JSON.stringify(filtered));
  } catch (error) {
    console.error('Error deleting chat:', error);
  }
};

export const updateChatTitle = async (chatId: string, title: string): Promise<void> => {
  try {
    const chats = await getChats();
    const chat = chats.find(c => c.id === chatId);
    if (chat) {
      chat.title = title;
      chat.updatedAt = Date.now();
      await AsyncStorage.setItem(STORAGE_KEYS.CHATS, JSON.stringify(chats));
    }
  } catch (error) {
    console.error('Error updating chat title:', error);
  }
};

export const clearAllChats = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(STORAGE_KEYS.CHATS);
  } catch (error) {
    console.error('Error clearing chats:', error);
  }
};

// Settings operations
export const getSettings = async (): Promise<Settings> => {
  try {
    const settingsJson = await AsyncStorage.getItem(STORAGE_KEYS.SETTINGS);
    return settingsJson ? JSON.parse(settingsJson) : {
      darkMode: true,
      aiPersonality: 'concise',
    };
  } catch (error) {
    console.error('Error loading settings:', error);
    return {
      darkMode: true,
      aiPersonality: 'concise',
    };
  }
};

export const saveSettings = async (settings: Settings): Promise<void> => {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  } catch (error) {
    console.error('Error saving settings:', error);
  }
};

// Onboarding
export const isOnboardingCompleted = async (): Promise<boolean> => {
  try {
    const completed = await AsyncStorage.getItem(STORAGE_KEYS.ONBOARDING_COMPLETED);
    return completed === 'true';
  } catch (error) {
    console.error('Error checking onboarding:', error);
    return false;
  }
};

export const setOnboardingCompleted = async (): Promise<void> => {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.ONBOARDING_COMPLETED, 'true');
  } catch (error) {
    console.error('Error setting onboarding:', error);
  }
};

// Helper to generate chat title from first message
export const generateChatTitle = (firstMessage: string): string => {
  const maxLength = 40;
  const cleaned = firstMessage.trim().replace(/\n/g, ' ');
  if (cleaned.length <= maxLength) {
    return cleaned;
  }
  return cleaned.substring(0, maxLength).trim() + '...';
};
