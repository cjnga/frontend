import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Colors, Spacing, BorderRadius, FontSizes } from '../constants/theme';
import { ScanResult, Advisory } from '../types';

const { width } = Dimensions.get('window');

const riskConfig: Record<string, { color: string; bg: string; icon: keyof typeof Ionicons.glyphMap; label: string }> = {
  safe: { color: Colors.safe, bg: Colors.safe + '15', icon: 'shield-checkmark', label: 'SAFE' },
  low: { color: Colors.low, bg: Colors.low + '15', icon: 'shield-half', label: 'LOW RISK' },
  medium: { color: Colors.medium, bg: Colors.medium + '15', icon: 'warning', label: 'MEDIUM RISK' },
  high: { color: Colors.high, bg: Colors.high + '15', icon: 'alert-circle', label: 'HIGH RISK' },
  critical: { color: Colors.critical, bg: Colors.critical + '15', icon: 'skull', label: 'CRITICAL' },
};

export default function ResultScreen() {
  const router = useRouter();
  const { data } = useLocalSearchParams<{ data: string }>();

  let result: ScanResult;
  try {
    result = JSON.parse(data || '{}');
  } catch {
    result = {} as ScanResult;
  }

  const risk = riskConfig[result.risk_level] || riskConfig.safe;
  const confidencePercent = Math.round((result.confidence || 0) * 100);

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Scan Result</Text>
        <TouchableOpacity
          onPress={() => router.replace('/(tabs)')}
          style={styles.homeBtn}
        >
          <Ionicons name="home" size={20} color={Colors.textSecondary} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.body}
        contentContainerStyle={styles.bodyContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Risk Score Hero */}
        <View style={[styles.riskHero, { borderColor: risk.color + '35' }]}>
          <View style={[styles.riskIconContainer, { backgroundColor: risk.bg }]}>
            <Ionicons name={risk.icon} size={52} color={risk.color} />
          </View>
          <Text style={[styles.riskLabel, { color: risk.color }]}>{risk.label}</Text>
          <Text style={styles.verdict}>{result.verdict}</Text>

          {/* Score Ring */}
          <View style={styles.scoreContainer}>
            <View style={[styles.scoreRing, { borderColor: risk.color }]}>
              <Text style={[styles.scoreNumber, { color: risk.color }]}>
                {result.risk_score}
              </Text>
              <Text style={styles.scoreLabel}>/ 100</Text>
            </View>
            <View style={styles.confidenceBadge}>
              <Text style={styles.confidenceText}>
                {confidencePercent}% confidence
              </Text>
            </View>
          </View>
        </View>

        {/* Content Preview */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="document-text" size={18} color={Colors.textSecondary} />
            <Text style={styles.sectionTitle}>Scanned Content</Text>
          </View>
          <View style={styles.contentPreview}>
            <Text style={styles.contentType}>
              {result.content_type?.toUpperCase()}
            </Text>
            <Text style={styles.contentText} numberOfLines={6}>
              {result.content_preview}
            </Text>
          </View>
        </View>

        {/* Reasons */}
        {result.reasons && result.reasons.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name="list" size={18} color={Colors.textSecondary} />
              <Text style={styles.sectionTitle}>Why this verdict?</Text>
            </View>
            {result.reasons.map((reason, i) => (
              <View key={i} style={styles.reasonItem}>
                <View style={[styles.reasonDot, { backgroundColor: risk.color }]} />
                <Text style={styles.reasonText}>{reason}</Text>
              </View>
            ))}
          </View>
        )}



        {/* Advisories */}
        {result.advisories && result.advisories.length > 0 && (
          <View style={styles.section}>
            {result.advisories.map((adv: Advisory, i: number) => {
              const isBankCritical = adv.type === 'bank_safety';
              const advColor = adv.severity === 'critical'
                ? Colors.critical
                : adv.severity === 'warning'
                ? Colors.medium
                : Colors.primary;
              return (
                <View
                  key={i}
                  style={[
                    styles.advisoryCard,
                    {
                      borderColor: advColor + '40',
                      backgroundColor: isBankCritical ? Colors.critical + '08' : advColor + '06',
                    },
                  ]}
                >
                  <View style={styles.advisoryHeader}>
                    <Ionicons
                      name={isBankCritical ? 'card' : adv.severity === 'warning' ? 'alert-circle' : 'information-circle'}
                      size={isBankCritical ? 24 : 20}
                      color={advColor}
                    />
                    <Text
                      style={[
                        styles.advisoryTitle,
                        { color: advColor },
                        isBankCritical && styles.advisoryTitleBig,
                      ]}
                    >
                      {adv.title}
                    </Text>
                  </View>
                  <Text
                    style={[
                      styles.advisoryMessage,
                      isBankCritical && styles.advisoryMessageBig,
                    ]}
                  >
                    {adv.message}
                  </Text>
                </View>
              );
            })}
          </View>
        )}

        {/* Recommendations */}
        {result.recommendations && result.recommendations.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name="bulb" size={18} color={Colors.primary} />
              <Text style={styles.sectionTitle}>Recommendations</Text>
            </View>
            {result.recommendations.map((rec, i) => (
              <View key={i} style={styles.recItem}>
                <View style={styles.recNumber}>
                  <Text style={styles.recNumberText}>{i + 1}</Text>
                </View>
                <Text style={styles.recText}>{rec}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Bottom Actions */}
        <View style={styles.bottomActions}>
          <TouchableOpacity
            style={styles.newScanBtn}
            onPress={() => router.replace('/(tabs)')}
          >
            <Ionicons name="add-circle" size={20} color={Colors.primary} />
            <Text style={styles.newScanText}>New Scan</Text>
          </TouchableOpacity>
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
  headerTitle: {
    fontSize: FontSizes.lg,
    fontWeight: '700',
    color: Colors.text,
  },
  homeBtn: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  body: {
    flex: 1,
  },
  bodyContent: {
    padding: Spacing.lg,
    paddingBottom: 100,
  },
  riskHero: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
    alignItems: 'center',
    borderWidth: 1.5,
    marginBottom: Spacing.xl,
  },
  riskIconContainer: {
    width: 96,
    height: 96,
    borderRadius: 48,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  riskLabel: {
    fontSize: FontSizes.sm,
    fontWeight: '800',
    letterSpacing: 2,
    marginBottom: Spacing.xs,
  },
  verdict: {
    fontSize: FontSizes.lg,
    fontWeight: '700',
    color: Colors.text,
    textAlign: 'center',
    marginBottom: Spacing.lg,
    lineHeight: 24,
  },
  scoreContainer: {
    alignItems: 'center',
    gap: 8,
  },
  scoreRing: {
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scoreNumber: {
    fontSize: FontSizes.xxl,
    fontWeight: '900',
  },
  scoreLabel: {
    fontSize: FontSizes.xs,
    color: Colors.textMuted,
    fontWeight: '500',
  },
  confidenceBadge: {
    backgroundColor: Colors.surfaceLight,
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
  },
  confidenceText: {
    fontSize: FontSizes.xs,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  section: {
    marginBottom: Spacing.xl,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    fontSize: FontSizes.md,
    fontWeight: '700',
    color: Colors.text,
  },
  contentPreview: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
  },
  contentType: {
    fontSize: FontSizes.xs,
    fontWeight: '700',
    color: Colors.accent,
    letterSpacing: 1,
    marginBottom: Spacing.sm,
  },
  contentText: {
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  reasonItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
  },
  reasonDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginTop: 6,
  },
  reasonText: {
    flex: 1,
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  recItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
  },
  recNumber: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: Colors.primary + '20',
    justifyContent: 'center',
    alignItems: 'center',
  },
  recNumberText: {
    fontSize: FontSizes.xs,
    fontWeight: '700',
    color: Colors.primary,
  },
  recText: {
    flex: 1,
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  bottomActions: {
    alignItems: 'center',
    marginTop: Spacing.md,
  },
  newScanBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.primary + '15',
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: Colors.primary + '30',
  },
  newScanText: {
    fontSize: FontSizes.md,
    fontWeight: '700',
    color: Colors.primary,
  },
  advisoryCard: {
    borderWidth: 1.5,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  advisoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  advisoryTitle: {
    fontSize: FontSizes.md,
    fontWeight: '800',
    flex: 1,
  },
  advisoryTitleBig: {
    fontSize: FontSizes.lg,
  },
  advisoryMessage: {
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    lineHeight: 22,
  },
  advisoryMessageBig: {
    fontSize: FontSizes.md,
    color: Colors.critical,
    fontWeight: '700',
    lineHeight: 24,
  },
});
