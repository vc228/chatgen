import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import Svg, { Path, Circle, G } from 'react-native-svg';
import { setOnboardingCompleted } from '@/utils/storage';
import { useApp } from '@/contexts/AppContext';

// Brain Icon Component
const BrainIcon = () => (
  <Svg width={180} height={180} viewBox="0 0 200 200">
    <G>
      {/* Left hemisphere */}
      <Path
        d="M60 50 Q30 50 30 80 Q30 110 40 130 Q50 150 70 155 Q85 158 95 150 L95 60 Q85 52 70 50 Q65 48 60 50 Z"
        fill="#4A90E2"
        opacity={0.8}
      />
      {/* Right hemisphere */}
      <Path
        d="M140 50 Q170 50 170 80 Q170 110 160 130 Q150 150 130 155 Q115 158 105 150 L105 60 Q115 52 130 50 Q135 48 140 50 Z"
        fill="#5FA3F5"
        opacity={0.8}
      />
      {/* Connection paths */}
      <Circle cx="60" cy="80" r="8" fill="#FFFFFF" opacity={0.6} />
      <Circle cx="80" cy="95" r="6" fill="#FFFFFF" opacity={0.6} />
      <Circle cx="100" cy="75" r="7" fill="#FFFFFF" opacity={0.6} />
      <Circle cx="120" cy="95" r="6" fill="#FFFFFF" opacity={0.6} />
      <Circle cx="140" cy="80" r="8" fill="#FFFFFF" opacity={0.6} />
      {/* Neural connections */}
      <Path
        d="M60 80 L80 95 M80 95 L100 75 M100 75 L120 95 M120 95 L140 80"
        stroke="#FFFFFF"
        strokeWidth="2"
        fill="none"
        opacity={0.4}
      />
    </G>
  </Svg>
);

export default function OnboardingScreen() {
  const router = useRouter();
  const { theme } = useApp();

  const handleGetStarted = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await setOnboardingCompleted();
    router.replace('/(tabs)');
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.content}>
        {/* Brain Illustration */}
        <View style={styles.iconContainer}>
          <BrainIcon />
        </View>

        {/* Title */}
        <Text style={[styles.title, { color: theme.text }]}>
          Welcome to Chatgen
        </Text>

        {/* Description */}
        <Text style={[styles.description, { color: theme.textSecondary }]}>
          Your sleek, responsive AI assistant powered by Newell AI. Get instant
          answers, creative writing, and more.
        </Text>
      </View>

      {/* Get Started Button */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={styles.button}
          onPress={handleGetStarted}
          activeOpacity={0.8}
        >
          <LinearGradient
            colors={['#007AFF', '#0A84FF']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.buttonGradient}
          >
            <Text style={styles.buttonText}>Get Started</Text>
          </LinearGradient>
        </TouchableOpacity>

        <Text style={[styles.footer, { color: theme.textTertiary }]}>
          Powered by Newell AI Gateway
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'space-between',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  iconContainer: {
    marginBottom: 48,
    alignItems: 'center',
  },
  title: {
    fontSize: 34,
    fontWeight: '700',
    marginBottom: 16,
    textAlign: 'center',
    letterSpacing: 0.3,
  },
  description: {
    fontSize: 17,
    lineHeight: 24,
    textAlign: 'center',
    paddingHorizontal: 16,
    opacity: 0.9,
  },
  buttonContainer: {
    paddingHorizontal: 32,
    paddingBottom: 48,
  },
  button: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  buttonGradient: {
    paddingVertical: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  footer: {
    fontSize: 13,
    textAlign: 'center',
    marginTop: 24,
  },
});
