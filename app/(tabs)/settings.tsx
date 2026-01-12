import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Switch,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '@/contexts/AppContext';
import * as Haptics from 'expo-haptics';
import { clearAllChats } from '@/utils/storage';

// Settings Section Component
const SettingsSection: React.FC<{
  title: string;
  children: React.ReactNode;
}> = ({ title, children }) => {
  const { theme } = useApp();

  return (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>
        {title}
      </Text>
      <View style={[styles.sectionContent, { backgroundColor: theme.surface }]}>
        {children}
      </View>
    </View>
  );
};

// Settings Row Component
const SettingsRow: React.FC<{
  icon: string;
  title: string;
  rightElement?: React.ReactNode;
  onPress?: () => void;
  isLast?: boolean;
  danger?: boolean;
}> = ({ icon, title, rightElement, onPress, isLast, danger }) => {
  const { theme } = useApp();

  const content = (
    <>
      <View style={styles.rowLeft}>
        <Ionicons
          name={icon as any}
          size={22}
          color={danger ? theme.danger : theme.icon}
        />
        <Text
          style={[
            styles.rowTitle,
            { color: danger ? theme.danger : theme.text },
          ]}
        >
          {title}
        </Text>
      </View>
      {rightElement}
    </>
  );

  if (onPress) {
    return (
      <>
        <TouchableOpacity
          style={styles.row}
          onPress={onPress}
          activeOpacity={0.7}
        >
          {content}
        </TouchableOpacity>
        {!isLast && <View style={[styles.divider, { backgroundColor: theme.border }]} />}
      </>
    );
  }

  return (
    <>
      <View style={styles.row}>{content}</View>
      {!isLast && <View style={[styles.divider, { backgroundColor: theme.border }]} />}
    </>
  );
};

export default function SettingsScreen() {
  const { theme, settings, updateSettings } = useApp();

  const handleDarkModeToggle = async (value: boolean) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await updateSettings({ ...settings, darkMode: value });
  };

  const handlePersonalityChange = (personality: 'concise' | 'detailed') => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    updateSettings({ ...settings, aiPersonality: personality });
  };

  const handleClearData = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert(
      'Clear All Data',
      'This will delete all your chat history. This action cannot be undone.',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: async () => {
            await clearAllChats();
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            Alert.alert('Success', 'All chat data has been cleared.');
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: theme.surface, borderBottomColor: theme.border }]}>
        <Text style={[styles.headerTitle, { color: theme.text }]}>Settings</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Appearance Section */}
        <SettingsSection title="APPEARANCE">
          <SettingsRow
            icon="moon"
            title="Dark Mode"
            rightElement={
              <Switch
                value={settings.darkMode}
                onValueChange={handleDarkModeToggle}
                trackColor={{ false: theme.border, true: theme.primary }}
                thumbColor="#FFFFFF"
                ios_backgroundColor={theme.border}
              />
            }
            isLast
          />
        </SettingsSection>

        {/* AI Personality Section */}
        <SettingsSection title="AI PERSONALITY">
          <SettingsRow
            icon="flash"
            title="Concise"
            rightElement={
              settings.aiPersonality === 'concise' ? (
                <Ionicons name="checkmark" size={24} color={theme.primary} />
              ) : null
            }
            onPress={() => handlePersonalityChange('concise')}
          />
          <SettingsRow
            icon="book"
            title="Detailed"
            rightElement={
              settings.aiPersonality === 'detailed' ? (
                <Ionicons name="checkmark" size={24} color={theme.primary} />
              ) : null
            }
            onPress={() => handlePersonalityChange('detailed')}
            isLast
          />
        </SettingsSection>

        {/* Data Management Section */}
        <SettingsSection title="DATA MANAGEMENT">
          <SettingsRow
            icon="trash"
            title="Clear All Data"
            onPress={handleClearData}
            isLast
            danger
          />
        </SettingsSection>

        {/* About Section */}
        <SettingsSection title="ABOUT">
          <SettingsRow
            icon="information-circle"
            title="About Chatgen"
            rightElement={
              <Ionicons name="chevron-forward" size={20} color={theme.iconSecondary} />
            }
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              Alert.alert(
                'About Chatgen',
                'Chatgen is a premium AI chat application powered by Newell AI Gateway.\n\nVersion 1.0.0'
              );
            }}
          />
          <SettingsRow
            icon="help-circle"
            title="Help & Support"
            rightElement={
              <Ionicons name="chevron-forward" size={20} color={theme.iconSecondary} />
            }
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              Alert.alert(
                'Help & Support',
                'For support and feedback, please visit our website or contact support@chatgen.ai'
              );
            }}
            isLast
          />
        </SettingsSection>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: theme.textTertiary }]}>
            Powered by Newell AI Gateway
          </Text>
          <Text style={[styles.footerSubtext, { color: theme.textTertiary }]}>
            No API keys required
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  scrollContent: {
    paddingVertical: 16,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    marginLeft: 16,
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  sectionContent: {
    marginHorizontal: 16,
    borderRadius: 12,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  rowTitle: {
    fontSize: 16,
    fontWeight: '400',
  },
  divider: {
    height: 1,
    marginLeft: 50,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 32,
    paddingHorizontal: 32,
  },
  footerText: {
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
  },
  footerSubtext: {
    fontSize: 12,
    textAlign: 'center',
    marginTop: 4,
  },
});
