import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ToastAndroid,
  Animated,
  Easing,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Colors, Spacing, BorderRadius, FontSizes } from '../constants/theme';
import { api } from '../services/api';
import { ContentType } from '../types';

const typeConfig: Record<
  string,
  { title: string; placeholder: string; icon: keyof typeof Ionicons.glyphMap; color: string }
> = {
  text: {
    title: 'Scan Text',
    placeholder: 'Paste any suspicious message, WhatsApp text, or content here...',
    icon: 'document-text',
    color: Colors.primary,
  },
  link: {
    title: 'Scan Link',
    placeholder: 'Paste the suspicious URL here...\n\nExample: https://suspicious-site.com/login',
    icon: 'link',
    color: Colors.accent,
  },
  email: {
    title: 'Scan Email',
    placeholder: 'Paste the full email content here including subject, sender, and body...',
    icon: 'mail',
    color: '#3B82F6',
  },
  sms: {
    title: 'Scan SMS',
    placeholder: 'Paste the SMS message here...\n\nInclude the sender number if available.',
    icon: 'chatbubble-ellipses',
    color: '#F59E0B',
  },
};

const scanMessages = [
  'Initializing scan engine...',
  'Analyzing content patterns...',
  'Checking against known threats...',
  'Running AI detection rules...',
  'Evaluating risk indicators...',
  'Generating report...',
];

export default function ScanScreen() {
  const router = useRouter();
  const { type } = useLocalSearchParams<{ type: string }>();
  const config = typeConfig[type || 'text'] || typeConfig.text;

  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [scanMsgIndex, setScanMsgIndex] = useState(0);

  // Animations
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!loading) return;

    // Pulse
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.15, duration: 800, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 800, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ])
    );

    // Rotate
    const rotate = Animated.loop(
      Animated.timing(rotateAnim, { toValue: 1, duration: 2000, easing: Easing.linear, useNativeDriver: true })
    );

    // Fade in
    Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }).start();

    // Progress bar
    Animated.timing(progressAnim, { toValue: 1, duration: 15000, easing: Easing.out(Easing.quad), useNativeDriver: false }).start();

    pulse.start();
    rotate.start();

    // Cycle messages
    setScanMsgIndex(0);
    const msgInterval = setInterval(() => {
      setScanMsgIndex((prev) => (prev + 1) % scanMessages.length);
    }, 2500);

    return () => {
      pulse.stop();
      rotate.stop();
      clearInterval(msgInterval);
      fadeAnim.setValue(0);
      progressAnim.setValue(0);
      rotateAnim.setValue(0);
      pulseAnim.setValue(1);
    };
  }, [loading]);

  const rotateInterpolate = rotateAnim.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

  const handleScan = async () => {
    if (!content.trim()) {
      Alert.alert('Empty content', 'Please enter or upload content to scan.');
      return;
    }

    const loggedIn = await api.isLoggedIn();
    if (!loggedIn) {
      const message = 'Please login from Settings tab before scanning.';
      if (Platform.OS === 'android') {
        ToastAndroid.show(message, ToastAndroid.SHORT);
      } else {
        Alert.alert('Login required', message);
      }
      return;
    }

    setLoading(true);
    const scanStart = Date.now();
    try {
      const result = await api.scan(type || 'text', content);
      // Ensure minimum 3.5s so user sees scanning animation
      const elapsed = Date.now() - scanStart;
      const MIN_SCAN_MS = 3500;
      if (elapsed < MIN_SCAN_MS) {
        await new Promise(r => setTimeout(r, MIN_SCAN_MS - elapsed));
      }
      router.push({
        pathname: '/result',
        params: { data: JSON.stringify(result) },
      });
    } catch (error: any) {
      Alert.alert('Scan Failed', error.message || 'Something went wrong. Check if server is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color={Colors.text} />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <View
              style={[
                styles.headerIcon,
                { backgroundColor: config.color + '18' },
              ]}
            >
              <Ionicons name={config.icon} size={20} color={config.color} />
            </View>
            <Text style={styles.headerTitle}>{config.title}</Text>
          </View>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView
          style={styles.body}
          contentContainerStyle={styles.bodyContent}
          keyboardShouldPersistTaps="handled"
        >
          {/* Instructions */}
          <View style={styles.instructionCard}>
            <Ionicons name="information-circle" size={20} color={config.color} />
            <Text style={styles.instructionText}>
              {`Paste the ${type || 'text'} content below. Our AI will analyze it for phishing, scams, and fraud indicators.`}
            </Text>
          </View>

          {/* Input Area */}
          <View style={styles.inputContainer}>
              <TextInput
                style={styles.textInput}
                placeholder={config.placeholder}
                placeholderTextColor={Colors.textMuted}
                multiline
                value={content}
                onChangeText={setContent}
                textAlignVertical="top"
              />
              <View style={styles.charCount}>
                <Text style={styles.charCountText}>{content.length} characters</Text>
              </View>
            </View>

          {/* Quick Actions */}
          <View style={styles.quickActions}>
            <TouchableOpacity
              style={styles.quickAction}
              onPress={() => setContent('')}
            >
              <Ionicons name="trash-outline" size={16} color={Colors.textMuted} />
              <Text style={styles.quickActionText}>Clear</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>

        {/* Scan Button */}
        <View style={styles.footer}>
          <TouchableOpacity
            style={[
              styles.scanButton,
              { backgroundColor: config.color },
              (!content.trim() || loading) && styles.scanButtonDisabled,
            ]}
            onPress={handleScan}
            disabled={!content.trim() || loading}
            activeOpacity={0.8}
          >
            {loading ? (
              <View style={styles.scanButtonContent}>
                <ActivityIndicator color={Colors.white} size="small" />
                <Text style={styles.scanButtonText}>Analyzing...</Text>
              </View>
            ) : (
              <View style={styles.scanButtonContent}>
                <Ionicons name="scan" size={22} color={Colors.white} />
                <Text style={styles.scanButtonText}>Scan Now</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>

      {/* Scanning overlay */}
      <Modal visible={loading} transparent animationType="fade">
        <Animated.View style={[styles.overlayContainer, { opacity: fadeAnim }]}> 
          <View style={styles.overlayCard}>
            {/* Rotating ring */}
            <View style={styles.overlayIconWrap}>
              <Animated.View style={[styles.overlayRing, { transform: [{ rotate: rotateInterpolate }] }]}>
                <View style={styles.overlayRingDot} />
              </Animated.View>
              {/* Pulsing icon */}
              <Animated.View style={[styles.overlayIconInner, { transform: [{ scale: pulseAnim }] }]}>
                <Ionicons name={config.icon} size={36} color={config.color} />
              </Animated.View>
            </View>

            <Text style={styles.overlayTitle}>Scanning {type || 'text'}...</Text>
            <Text style={styles.overlayMsg}>{scanMessages[scanMsgIndex]}</Text>

            {/* Progress bar */}
            <View style={styles.overlayProgressTrack}>
              <Animated.View
                style={[
                  styles.overlayProgressFill,
                  {
                    backgroundColor: config.color,
                    width: progressAnim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '95%'] }),
                  },
                ]}
              />
            </View>

            <Text style={styles.overlayHint}>This may take a few seconds...</Text>
          </View>
        </Animated.View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerIcon: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: FontSizes.lg,
    fontWeight: '700',
    color: Colors.text,
  },
  body: {
    flex: 1,
  },
  bodyContent: {
    padding: Spacing.lg,
    paddingTop: Spacing.sm,
  },
  instructionCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
  },
  instructionText: {
    flex: 1,
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  inputContainer: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
    overflow: 'hidden',
  },
  textInput: {
    minHeight: 200,
    padding: Spacing.md,
    fontSize: FontSizes.md,
    color: Colors.text,
    lineHeight: 22,
  },
  charCount: {
    borderTopWidth: 1,
    borderTopColor: Colors.surfaceBorder,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  charCountText: {
    fontSize: FontSizes.xs,
    color: Colors.textMuted,
    textAlign: 'right',
  },
  quickActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: Spacing.md,
  },
  quickAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.surface,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
  },
  quickActionText: {
    fontSize: FontSizes.sm,
    color: Colors.textMuted,
    fontWeight: '500',
  },
  footer: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xl,
  },
  scanButton: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  scanButtonDisabled: {
    opacity: 0.4,
  },
  scanButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  scanButtonText: {
    fontSize: FontSizes.lg,
    fontWeight: '700',
    color: Colors.white,
  },
  overlayContainer: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  overlayCard: {
    width: '100%',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 12,
  },
  overlayIconWrap: {
    width: 100,
    height: 100,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  overlayRing: {
    position: 'absolute',
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 3,
    borderColor: Colors.surfaceBorder,
    borderTopColor: Colors.primary,
    justifyContent: 'flex-start',
    alignItems: 'center',
  },
  overlayRingDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.primary,
    marginTop: -5,
  },
  overlayIconInner: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  overlayTitle: {
    fontSize: FontSizes.xl,
    fontWeight: '800',
    color: Colors.text,
    marginBottom: 6,
    textTransform: 'capitalize',
  },
  overlayMsg: {
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.lg,
    textAlign: 'center',
  },
  overlayProgressTrack: {
    width: '100%',
    height: 6,
    backgroundColor: Colors.background,
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: Spacing.md,
  },
  overlayProgressFill: {
    height: '100%',
    borderRadius: 3,
  },
  overlayHint: {
    fontSize: FontSizes.xs,
    color: Colors.textMuted,
  },
});
