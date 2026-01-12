export const Colors = {
  light: {
    background: '#FAFAFA', // Soft Paper White
    surface: '#FFFFFF',
    surfaceSecondary: '#F5F5F5',
    text: '#1A1A1A',
    textSecondary: '#666666',
    textTertiary: '#999999',
    primary: '#007AFF', // iOS Blue
    userBubble: '#E8E8E8',
    aiBubble: '#2C2C2E',
    aiText: '#FFFFFF',
    border: '#E0E0E0',
    danger: '#FF3B30',
    icon: '#000000',
    iconSecondary: '#666666',
    inputBackground: '#F2F2F7',
    inputText: '#000000',
    placeholder: '#8E8E93',
  },
  dark: {
    background: '#000000', // True Black
    surface: '#1C1C1E',
    surfaceSecondary: '#2C2C2E',
    text: '#FFFFFF',
    textSecondary: '#EBEBF5',
    textTertiary: '#8E8E93',
    primary: '#0A84FF', // iOS Blue Dark
    userBubble: '#3A3A3C',
    aiBubble: '#2C2C2E',
    aiText: '#FFFFFF',
    border: '#38383A',
    danger: '#FF453A',
    icon: '#FFFFFF',
    iconSecondary: '#8E8E93',
    inputBackground: '#1C1C1E',
    inputText: '#FFFFFF',
    placeholder: '#8E8E93',
  },
};

export type Theme = typeof Colors.light;
