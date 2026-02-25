import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  TextInput,
  Alert,
  ActivityIndicator,
  Modal,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, BorderRadius, FontSizes } from '../../constants/theme';
import { api } from '../../services/api';
import { AuthUser } from '../../types';

type ModalType = 'howItWorks' | 'privacy' | 'rate' | null;

export default function SettingsScreen() {
  const [serverOnline, setServerOnline] = useState<boolean | null>(null);
  const [notifications, setNotifications] = useState(true);
  const [authLoading, setAuthLoading] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignup, setIsSignup] = useState(false);
  const [activeModal, setActiveModal] = useState<ModalType>(null);

  useEffect(() => {
    checkServer();
    loadUser();
  }, []);

  const checkServer = async () => {
    const online = await api.healthCheck();
    setServerOnline(online);
  };

  const loadUser = async () => {
    try {
      const current = await api.getCurrentUser();
      setUser(current);
    } catch {
      setUser(null);
    }
  };

  const handleAuth = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Missing fields', 'Email and password are required.');
      return;
    }
    setAuthLoading(true);
    try {
      if (isSignup) {
        const res = await api.signup(email.trim(), password, name.trim() || undefined);
        setUser(res.user);
        setPassword('');
        Alert.alert('Welcome!', 'Account created successfully.');
      } else {
        const res = await api.login(email.trim(), password);
        setUser(res.user);
        setPassword('');
        Alert.alert('Welcome back!', 'Logged in successfully.');
      }
    } catch (error: any) {
      Alert.alert(isSignup ? 'Signup failed' : 'Login failed', error?.message || 'Please try again.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    setAuthLoading(true);
    try {
      await api.logout();
      setUser(null);
      setPassword('');
      setEmail('');
      setName('');
      Alert.alert('Logged out', 'You have been logged out.');
    } catch {
      Alert.alert('Error', 'Could not logout right now.');
    } finally {
      setAuthLoading(false);
    }
  };

  const renderHowItWorks = () => (
    <Modal visible={activeModal === 'howItWorks'} animationType="slide" presentationStyle="pageSheet">
      <SafeAreaView style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>How PhishGuard Works</Text>
          <TouchableOpacity onPress={() => setActiveModal(null)} style={styles.modalClose}>
            <Ionicons name="close" size={24} color={Colors.text} />
          </TouchableOpacity>
        </View>
        <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
          <View style={styles.stepCard}>
            <View style={[styles.stepNumber, { backgroundColor: Colors.primary + '15' }]}>
              <Text style={[styles.stepNumberText, { color: Colors.primary }]}>1</Text>
            </View>
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>Paste Content</Text>
              <Text style={styles.stepDesc}>
                Copy and paste any suspicious message, email, SMS, or URL into PhishGuard. Choose the content type for accurate analysis.
              </Text>
            </View>
          </View>

          <View style={styles.stepCard}>
            <View style={[styles.stepNumber, { backgroundColor: Colors.accent + '15' }]}>
              <Text style={[styles.stepNumberText, { color: Colors.accent }]}>2</Text>
            </View>
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>AI Analysis</Text>
              <Text style={styles.stepDesc}>
                Our engine scans the content using 10+ detection categories including urgency tactics, credential harvesting, financial scams, brand impersonation, suspicious URLs, and known scam pattern matching.
              </Text>
            </View>
          </View>

          <View style={styles.stepCard}>
            <View style={[styles.stepNumber, { backgroundColor: '#3B82F6' + '15' }]}>
              <Text style={[styles.stepNumberText, { color: '#3B82F6' }]}>3</Text>
            </View>
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>Get Your Verdict</Text>
              <Text style={styles.stepDesc}>
                Receive a risk score (0-100), risk level (Safe/Low/Medium/High/Critical), detailed reasons for the verdict, and actionable recommendations.
              </Text>
            </View>
          </View>

          <View style={styles.stepCard}>
            <View style={[styles.stepNumber, { backgroundColor: Colors.safe + '15' }]}>
              <Text style={[styles.stepNumberText, { color: Colors.safe }]}>4</Text>
            </View>
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>Stay Protected</Text>
              <Text style={styles.stepDesc}>
                All your scans are saved to your history so you can review past results. Login to sync across devices and keep your scan data secure.
              </Text>
            </View>
          </View>

          <View style={styles.infoCard}>
            <Ionicons name="shield-checkmark" size={22} color={Colors.primary} />
            <Text style={styles.infoCardText}>
              PhishGuard uses rule-based pattern matching across thousands of known scam indicators. It requires multiple strong signals before flagging content — so you can trust both safe and risky verdicts.
            </Text>
          </View>

          <Text style={styles.sectionSubheading}>What We Detect</Text>
          {[
            { icon: 'alert-circle', label: 'Phishing attempts', color: Colors.critical },
            { icon: 'card', label: 'Financial scams', color: Colors.high },
            { icon: 'trophy', label: 'Lottery / prize scams', color: Colors.medium },
            { icon: 'briefcase', label: 'Fake job offers', color: '#3B82F6' },
            { icon: 'heart', label: 'Romance scams', color: '#EC4899' },
            { icon: 'cube', label: 'Package delivery scams', color: Colors.accent },
            { icon: 'game-controller', label: 'Gambling spam', color: '#F59E0B' },
            { icon: 'link', label: 'Suspicious URLs & shorteners', color: Colors.primary },
            { icon: 'desktop', label: 'Tech support scams', color: '#6366F1' },
            { icon: 'skull', label: 'Threat / blackmail messages', color: Colors.critical },
          ].map((item, i) => (
            <View key={i} style={styles.detectRow}>
              <Ionicons name={item.icon as any} size={18} color={item.color} />
              <Text style={styles.detectText}>{item.label}</Text>
            </View>
          ))}

          <View style={{ height: 40 }} />
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );

  const renderPrivacy = () => (
    <Modal visible={activeModal === 'privacy'} animationType="slide" presentationStyle="pageSheet">
      <SafeAreaView style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>Privacy Policy</Text>
          <TouchableOpacity onPress={() => setActiveModal(null)} style={styles.modalClose}>
            <Ionicons name="close" size={24} color={Colors.text} />
          </TouchableOpacity>
        </View>
        <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
          <Text style={styles.privacyDate}>Last updated: February 2026</Text>

          <Text style={styles.privacyHeading}>Data We Collect</Text>
          <Text style={styles.privacyText}>
            When you create an account, we store your email address and an encrypted (hashed) version of your password. We never store your password in plain text.{'\n\n'}
            When you perform a scan, we store the content you scanned, the analysis result, and a timestamp — all linked to your account.
          </Text>

          <Text style={styles.privacyHeading}>How We Use Your Data</Text>
          <Text style={styles.privacyText}>
            Your scan data is used solely to provide you with scan history and results. We do not sell, share, or monetize your personal data in any way.{'\n\n'}
            Scan content is processed on our server for analysis and stored so you can review your history. No data is sent to third-party services.
          </Text>

          <Text style={styles.privacyHeading}>Data Storage & Security</Text>
          <Text style={styles.privacyText}>
            All data is stored in MongoDB with proper access controls. Passwords are hashed using PBKDF2-HMAC-SHA256 with a unique random salt per user (120,000 iterations).{'\n\n'}
            Session tokens are generated using cryptographically secure random bytes and stored server-side.
          </Text>

          <Text style={styles.privacyHeading}>Your Rights</Text>
          <Text style={styles.privacyText}>
            You can clear your scan history at any time from the History tab. You can request deletion of your account by contacting us.{'\n\n'}
            We do not track your location, device information, or browsing habits beyond what is necessary for the app to function.
          </Text>

          <Text style={styles.privacyHeading}>Third-Party Services</Text>
          <Text style={styles.privacyText}>
            PhishGuard performs all analysis locally on our own server. We do not use any external AI APIs, ad networks, or analytics platforms.{'\n\n'}
            The only network request the app makes is to our own PhishGuard API server.
          </Text>

          <Text style={styles.privacyHeading}>Contact</Text>
          <Text style={styles.privacyText}>
            If you have any questions about this privacy policy, please reach out to us through the app's feedback option or email.
          </Text>

          <View style={{ height: 40 }} />
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );

  const renderRate = () => (
    <Modal visible={activeModal === 'rate'} animationType="slide" presentationStyle="pageSheet">
      <SafeAreaView style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>Rate PhishGuard</Text>
          <TouchableOpacity onPress={() => setActiveModal(null)} style={styles.modalClose}>
            <Ionicons name="close" size={24} color={Colors.text} />
          </TouchableOpacity>
        </View>
        <View style={styles.rateContent}>
          <View style={styles.rateLogo}>
            <Ionicons name="shield-checkmark" size={64} color={Colors.primary} />
          </View>
          <Text style={styles.rateTitle}>Enjoying PhishGuard?</Text>
          <Text style={styles.rateSubtitle}>
            Your feedback helps us improve and protect more people from scams and phishing.
          </Text>

          <View style={styles.rateStars}>
            {[1, 2, 3, 4, 5].map((star) => (
              <TouchableOpacity key={star} onPress={() => {
                Alert.alert('Thank you!', `You rated PhishGuard ${star} star${star > 1 ? 's' : ''}. We appreciate your feedback!`);
                setActiveModal(null);
              }}>
                <Ionicons name="star" size={40} color="#F59E0B" />
              </TouchableOpacity>
            ))}
          </View>
          <Text style={styles.rateHint}>Tap a star to rate</Text>

          <View style={styles.rateDivider} />

          <TouchableOpacity
            style={styles.rateAction}
            onPress={() => {
              Alert.alert('Thank you!', 'Thanks for wanting to share PhishGuard!');
              setActiveModal(null);
            }}
          >
            <Ionicons name="share-social" size={22} color={Colors.primary} />
            <Text style={styles.rateActionText}>Share with Friends</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.rateAction}
            onPress={() => {
              Alert.alert('Feedback', 'Thanks for your feedback! We\'ll use it to improve PhishGuard.');
              setActiveModal(null);
            }}
          >
            <Ionicons name="chatbubble-ellipses" size={22} color={Colors.accent} />
            <Text style={styles.rateActionText}>Send Feedback</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </Modal>
  );

  return (
    <SafeAreaView style={styles.container}>
      {renderHowItWorks()}
      {renderPrivacy()}
      {renderRate()}

      <ScrollView
        style={styles.body}
        contentContainerStyle={styles.bodyContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.headerTitle}>Settings</Text>

        {/* Account */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>ACCOUNT</Text>
          <View style={styles.settingCard}>
            {user ? (
              <View style={styles.loggedInContainer}>
                <View style={styles.avatarCircle}>
                  <Ionicons name="person" size={24} color={Colors.white} />
                </View>
                <View style={styles.loggedInInfo}>
                  {!!user.name && <Text style={styles.userName}>{user.name}</Text>}
                  <Text style={styles.userEmail}>{user.email}</Text>
                </View>
                <TouchableOpacity
                  style={styles.logoutBtn}
                  onPress={handleLogout}
                  disabled={authLoading}
                >
                  {authLoading ? (
                    <ActivityIndicator size="small" color={Colors.critical} />
                  ) : (
                    <Ionicons name="log-out-outline" size={20} color={Colors.critical} />
                  )}
                </TouchableOpacity>
              </View>
            ) : (
              <View>
                <View style={styles.authTabs}>
                  <TouchableOpacity
                    style={[styles.authTab, !isSignup && styles.authTabActive]}
                    onPress={() => setIsSignup(false)}
                  >
                    <Text style={[styles.authTabText, !isSignup && styles.authTabTextActive]}>Login</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.authTab, isSignup && styles.authTabActive]}
                    onPress={() => setIsSignup(true)}
                  >
                    <Text style={[styles.authTabText, isSignup && styles.authTabTextActive]}>Sign Up</Text>
                  </TouchableOpacity>
                </View>

                {isSignup && (
                  <TextInput
                    style={styles.authInput}
                    placeholder="Full name"
                    placeholderTextColor={Colors.textMuted}
                    value={name}
                    onChangeText={setName}
                  />
                )}
                <TextInput
                  style={styles.authInput}
                  placeholder="Email address"
                  placeholderTextColor={Colors.textMuted}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  value={email}
                  onChangeText={setEmail}
                />
                <TextInput
                  style={styles.authInput}
                  placeholder="Password"
                  placeholderTextColor={Colors.textMuted}
                  secureTextEntry
                  value={password}
                  onChangeText={setPassword}
                />
                <TouchableOpacity
                  style={styles.authSubmitBtn}
                  onPress={handleAuth}
                  disabled={authLoading}
                  activeOpacity={0.8}
                >
                  {authLoading ? (
                    <ActivityIndicator size="small" color={Colors.white} />
                  ) : (
                    <Text style={styles.authSubmitText}>{isSignup ? 'Create Account' : 'Login'}</Text>
                  )}
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>

        {/* Server Status */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>CONNECTION</Text>
          <View style={styles.settingCard}>
            <View style={styles.settingRow}>
              <View style={styles.settingLeft}>
                <View style={[styles.settingIcon, { backgroundColor: Colors.primary + '12' }]}>
                  <Ionicons name="server" size={18} color={Colors.primary} />
                </View>
                <View>
                  <Text style={styles.settingTitle}>Server Status</Text>
                  <Text style={styles.settingSubtitle}>
                    {serverOnline === null
                      ? 'Checking...'
                      : serverOnline
                      ? 'Connected to PhishGuard API'
                      : 'Server offline'}
                  </Text>
                </View>
              </View>
              <View
                style={[
                  styles.statusIndicator,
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
            </View>
            <TouchableOpacity style={styles.refreshBtn} onPress={checkServer}>
              <Ionicons name="refresh" size={16} color={Colors.primary} />
              <Text style={styles.refreshText}>Refresh</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Preferences */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>PREFERENCES</Text>
          <View style={styles.settingCard}>
            <View style={styles.settingRow}>
              <View style={styles.settingLeft}>
                <View style={[styles.settingIcon, { backgroundColor: '#F59E0B' + '12' }]}>
                  <Ionicons name="notifications" size={18} color="#F59E0B" />
                </View>
                <Text style={styles.settingTitle}>Notifications</Text>
              </View>
              <Switch
                value={notifications}
                onValueChange={setNotifications}
                trackColor={{ false: Colors.surfaceBorder, true: Colors.primary + '60' }}
                thumbColor={notifications ? Colors.primary : Colors.textMuted}
              />
            </View>
          </View>
        </View>

        {/* About */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>ABOUT</Text>
          <TouchableOpacity style={styles.settingCard} onPress={() => setActiveModal('howItWorks')}>
            <View style={styles.settingRow}>
              <View style={styles.settingLeft}>
                <View style={[styles.settingIcon, { backgroundColor: '#3B82F6' + '12' }]}>
                  <Ionicons name="information-circle" size={18} color="#3B82F6" />
                </View>
                <Text style={styles.settingTitle}>How it Works</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
            </View>
          </TouchableOpacity>
          <TouchableOpacity style={styles.settingCard} onPress={() => setActiveModal('privacy')}>
            <View style={styles.settingRow}>
              <View style={styles.settingLeft}>
                <View style={[styles.settingIcon, { backgroundColor: '#EC4899' + '12' }]}>
                  <Ionicons name="lock-closed" size={18} color="#EC4899" />
                </View>
                <Text style={styles.settingTitle}>Privacy Policy</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
            </View>
          </TouchableOpacity>
          <TouchableOpacity style={styles.settingCard} onPress={() => setActiveModal('rate')}>
            <View style={styles.settingRow}>
              <View style={styles.settingLeft}>
                <View style={[styles.settingIcon, { backgroundColor: Colors.primary + '12' }]}>
                  <Ionicons name="star" size={18} color={Colors.primary} />
                </View>
                <Text style={styles.settingTitle}>Rate App</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
            </View>
          </TouchableOpacity>
        </View>

        {/* App Info */}
        <View style={styles.appInfoCard}>
          <View style={styles.appLogo}>
            <Ionicons name="shield-checkmark" size={32} color={Colors.primary} />
          </View>
          <Text style={styles.appName}>PhishGuard</Text>
          <Text style={styles.appVersion}>Version 1.0.0</Text>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  body: {
    flex: 1,
  },
  bodyContent: {
    padding: Spacing.lg,
    paddingBottom: 100,
  },
  headerTitle: {
    fontSize: FontSizes.xxl,
    fontWeight: '800',
    color: Colors.text,
    letterSpacing: -0.5,
    marginBottom: Spacing.xl,
  },
  section: {
    marginBottom: Spacing.lg,
  },
  sectionLabel: {
    fontSize: FontSizes.xs,
    fontWeight: '700',
    color: Colors.textMuted,
    letterSpacing: 1,
    marginBottom: Spacing.sm,
    marginLeft: 4,
  },
  settingCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  settingIcon: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  settingTitle: {
    fontSize: FontSizes.md,
    fontWeight: '600',
    color: Colors.text,
  },
  settingSubtitle: {
    fontSize: FontSizes.xs,
    color: Colors.textMuted,
    marginTop: 2,
    maxWidth: 220,
  },
  statusIndicator: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  refreshBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: Spacing.sm,
    alignSelf: 'flex-end',
  },
  refreshText: {
    fontSize: FontSizes.xs,
    color: Colors.primary,
    fontWeight: '600',
  },
  // Auth styles
  loggedInContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  avatarCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loggedInInfo: {
    flex: 1,
  },
  userName: {
    fontSize: FontSizes.md,
    fontWeight: '700',
    color: Colors.text,
  },
  userEmail: {
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    marginTop: 1,
  },
  logoutBtn: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.sm,
    backgroundColor: Colors.critical + '10',
    justifyContent: 'center',
    alignItems: 'center',
  },
  authTabs: {
    flexDirection: 'row',
    backgroundColor: Colors.background,
    borderRadius: BorderRadius.sm,
    padding: 3,
    marginBottom: Spacing.md,
  },
  authTab: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 6,
  },
  authTabActive: {
    backgroundColor: Colors.surface,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  authTabText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textMuted,
    textAlign: 'center',
  },
  authTabTextActive: {
    color: Colors.primary,
  },
  authInput: {
    marginBottom: Spacing.sm,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: 12,
    color: Colors.text,
    fontSize: FontSizes.sm,
  },
  authSubmitBtn: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.sm,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.xs,
  },
  authSubmitText: {
    color: Colors.white,
    fontWeight: '700',
    fontSize: FontSizes.md,
  },
  // App info
  appInfoCard: {
    alignItems: 'center',
    paddingVertical: Spacing.lg,
  },
  appLogo: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.primary + '12',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  appName: {
    fontSize: FontSizes.lg,
    fontWeight: '800',
    color: Colors.text,
  },
  appVersion: {
    fontSize: FontSizes.xs,
    color: Colors.textMuted,
    marginTop: 2,
  },
  // Modals
  modalContainer: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.surfaceBorder,
    backgroundColor: Colors.surface,
  },
  modalTitle: {
    fontSize: FontSizes.xl,
    fontWeight: '800',
    color: Colors.text,
  },
  modalClose: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalBody: {
    flex: 1,
    padding: Spacing.lg,
  },
  // How it works
  stepCard: {
    flexDirection: 'row',
    gap: 14,
    marginBottom: Spacing.lg,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
  },
  stepNumber: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepNumberText: {
    fontSize: FontSizes.lg,
    fontWeight: '800',
  },
  stepContent: {
    flex: 1,
  },
  stepTitle: {
    fontSize: FontSizes.md,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 4,
  },
  stepDesc: {
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  infoCard: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: Colors.primary + '08',
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.primary + '20',
  },
  infoCardText: {
    flex: 1,
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  sectionSubheading: {
    fontSize: FontSizes.lg,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  detectRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.surfaceBorder,
  },
  detectText: {
    fontSize: FontSizes.sm,
    color: Colors.text,
    fontWeight: '500',
  },
  // Privacy
  privacyDate: {
    fontSize: FontSizes.sm,
    color: Colors.textMuted,
    marginBottom: Spacing.lg,
  },
  privacyHeading: {
    fontSize: FontSizes.lg,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: Spacing.sm,
    marginTop: Spacing.md,
  },
  privacyText: {
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    lineHeight: 22,
    marginBottom: Spacing.sm,
  },
  // Rate
  rateContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  rateLogo: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: Colors.primary + '12',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  rateTitle: {
    fontSize: FontSizes.xxl,
    fontWeight: '800',
    color: Colors.text,
    marginBottom: Spacing.sm,
  },
  rateSubtitle: {
    fontSize: FontSizes.md,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: Spacing.xl,
    maxWidth: 300,
  },
  rateStars: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: Spacing.sm,
  },
  rateHint: {
    fontSize: FontSizes.xs,
    color: Colors.textMuted,
    marginBottom: Spacing.xl,
  },
  rateDivider: {
    width: '80%',
    height: 1,
    backgroundColor: Colors.surfaceBorder,
    marginBottom: Spacing.lg,
  },
  rateAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    width: '100%',
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
  },
  rateActionText: {
    fontSize: FontSizes.md,
    fontWeight: '600',
    color: Colors.text,
  },
});
