import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Animated,
  Platform,
  ToastAndroid,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { Colors, Spacing, BorderRadius, FontSizes } from '../../constants/theme';
import { api } from '../../services/api';

const { width } = Dimensions.get('window');

type ScanOption = {
  id: string;
  title: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  gradient: string;
};

const scanOptions: ScanOption[] = [
  {
    id: 'text',
    title: 'Scan Text',
    subtitle: 'Paste any message or email',
    icon: 'document-text',
    color: Colors.primary,
    gradient: '#06D6A0',
  },
  {
    id: 'link',
    title: 'Scan Link',
    subtitle: 'Check suspicious URLs',
    icon: 'link',
    color: Colors.accent,
    gradient: '#7C3AED',
  },
  {
    id: 'email',
    title: 'Scan Email',
    subtitle: 'Analyze email content',
    icon: 'mail',
    color: '#3B82F6',
    gradient: '#3B82F6',
  },
  {
    id: 'sms',
    title: 'Scan SMS',
    subtitle: 'Check text messages',
    icon: 'chatbubble-ellipses',
    color: '#F59E0B',
    gradient: '#F59E0B',
  },
];

export default function HomeScreen() {
  const router = useRouter();
  const [serverOnline, setServerOnline] = useState<boolean | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean | null>(null);
  const pulseAnim = new Animated.Value(1);

  useEffect(() => {
    checkServer();
    checkAuth();
    startPulse();
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      checkAuth();
    }, [])
  );

  const checkServer = async () => {
    const online = await api.healthCheck();
    setServerOnline(online);
  };

  const checkAuth = async () => {
    const loggedIn = await api.isLoggedIn();
    setIsLoggedIn(loggedIn);
  };

  const showLoginToast = () => {
    const message = 'Please login from Settings tab before scanning.';
    if (Platform.OS === 'android') {
      ToastAndroid.show(message, ToastAndroid.SHORT);
      return;
    }
    Alert.alert('Login required', message);
  };

  const startPulse = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: true,
        }),
      ])
    ).start();
  };

  const handleScan = (type: string) => {
    if (!isLoggedIn) {
      showLoginToast();
      return;
    }
    router.push({ pathname: '/scan', params: { type } });
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <View style={styles.logoContainer}>
              <Ionicons name="shield-checkmark" size={28} color={Colors.primary} />
            </View>
            <View>
              <Text style={styles.appName}>PhishGuard</Text>
              <Text style={styles.tagline}>AI Security Scanner</Text>
            </View>
          </View>
          <View style={styles.statusBadge}>
            <View
              style={[
                styles.statusDot,
                {
                  backgroundColor:
                    serverOnline === null
                      ? Colors.medium
                      : serverOnline
                      ? Colors.safe
                      : Colors.critical,
                },
              ]}
            />
            <Text style={styles.statusText}>
              {serverOnline === null
                ? 'Checking...'
                : serverOnline
                ? 'Online'
                : 'Offline'}
            </Text>
          </View>
        </View>

        {/* Hero Section */}
        <Animated.View
          style={[styles.heroCard, { transform: [{ scale: pulseAnim }] }]}
        >
          <View style={styles.heroIconContainer}>
            <Ionicons name="scan" size={48} color={Colors.primary} />
          </View>
          <Text style={styles.heroTitle}>Stay Protected</Text>
          <Text style={styles.heroSubtitle}>
            Upload any suspicious message, email, link, or screenshot — our AI
            will instantly tell you if it's a scam.
          </Text>
          <View style={styles.heroStats}>
            <View style={styles.heroStat}>
              <Ionicons name="flash" size={18} color={Colors.primary} />
              <Text style={styles.heroStatText}>Real-time AI</Text>
            </View>
            <View style={styles.heroDivider} />
            <View style={styles.heroStat}>
              <Ionicons name="eye" size={18} color={Colors.accent} />
              <Text style={styles.heroStatText}>Deep Analysis</Text>
            </View>
            <View style={styles.heroDivider} />
            <View style={styles.heroStat}>
              <Ionicons name="newspaper" size={18} color="#3B82F6" />
              <Text style={styles.heroStatText}>Scam News</Text>
            </View>
          </View>
        </Animated.View>

        {isLoggedIn === false && (
          <View style={styles.loginNoticeCard}>
            <View style={styles.loginNoticeTop}>
              <Ionicons name="lock-closed" size={18} color={Colors.medium} />
              <Text style={styles.loginNoticeTitle}>Login Required for Scanning</Text>
            </View>
            <Text style={styles.loginNoticeText}>
              You are currently not logged in. Go to the Settings tab and login to scan content.
            </Text>
            <TouchableOpacity
              style={styles.loginNoticeButton}
              onPress={() => router.push('/settings')}
              activeOpacity={0.8}
            >
              <Text style={styles.loginNoticeButtonText}>Open Settings</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Scan Options */}
        <Text style={styles.sectionTitle}>What do you want to scan?</Text>

        <View style={styles.optionsGrid}>
          {scanOptions.map((option) => (
            <TouchableOpacity
              key={option.id}
              style={styles.optionCard}
              onPress={() => handleScan(option.id)}
              activeOpacity={0.7}
            >
              <View
                style={[
                  styles.optionIconContainer,
                  { backgroundColor: option.color + '18' },
                ]}
              >
                <Ionicons name={option.icon} size={26} color={option.color} />
              </View>
              <Text style={styles.optionTitle}>{option.title}</Text>
              <Text style={styles.optionSubtitle}>{option.subtitle}</Text>
              <View style={styles.optionArrow}>
                <Ionicons
                  name="arrow-forward-circle"
                  size={22}
                  color={option.color}
                />
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: 100,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  logoContainer: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.primary + '15',
    justifyContent: 'center',
    alignItems: 'center',
  },
  appName: {
    fontSize: FontSizes.xl,
    fontWeight: '800',
    color: Colors.text,
    letterSpacing: -0.5,
  },
  tagline: {
    fontSize: FontSizes.xs,
    color: Colors.textMuted,
    fontWeight: '500',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.surface,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    fontSize: FontSizes.xs,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  heroCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.primary + '20',
    marginBottom: Spacing.xl,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 8,
  },
  heroIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.primary + '12',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  heroTitle: {
    fontSize: FontSizes.xxl,
    fontWeight: '800',
    color: Colors.text,
    marginBottom: Spacing.sm,
    letterSpacing: -0.5,
  },
  heroSubtitle: {
    fontSize: FontSizes.md,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: Spacing.lg,
  },
  heroStats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  loginNoticeCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.medium + '30',
    padding: Spacing.md,
    marginBottom: Spacing.lg,
    gap: 10,
  },
  loginNoticeTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  loginNoticeTitle: {
    fontSize: FontSizes.md,
    fontWeight: '700',
    color: Colors.text,
  },
  loginNoticeText: {
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  loginNoticeButton: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: BorderRadius.full,
  },
  loginNoticeButtonText: {
    color: Colors.white,
    fontSize: FontSizes.sm,
    fontWeight: '700',
  },
  heroStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  heroStatText: {
    fontSize: FontSizes.xs,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  heroDivider: {
    width: 1,
    height: 16,
    backgroundColor: Colors.surfaceBorder,
  },
  sectionTitle: {
    fontSize: FontSizes.lg,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: Spacing.md,
    letterSpacing: -0.3,
  },
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: Spacing.xl,
  },
  optionCard: {
    width: (width - Spacing.lg * 2 - 12) / 2,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
    position: 'relative',
  },
  optionIconContainer: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  optionTitle: {
    fontSize: FontSizes.md,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 2,
  },
  optionSubtitle: {
    fontSize: FontSizes.xs,
    color: Colors.textMuted,
    lineHeight: 16,
  },
  optionArrow: {
    position: 'absolute',
    top: Spacing.md,
    right: Spacing.md,
  },
  tipCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    backgroundColor: Colors.medium + '12',
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.medium + '25',
  },
  tipText: {
    flex: 1,
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
});
