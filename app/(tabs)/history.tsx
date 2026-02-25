import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useFocusEffect } from 'expo-router';
import { Colors, Spacing, BorderRadius, FontSizes } from '../../constants/theme';
import { api } from '../../services/api';
import { ScanResult } from '../../types';

const riskColors: Record<string, string> = {
  safe: Colors.safe,
  low: Colors.low,
  medium: Colors.medium,
  high: Colors.high,
  critical: Colors.critical,
};

const riskIcons: Record<string, keyof typeof Ionicons.glyphMap> = {
  safe: 'shield-checkmark',
  low: 'shield-half',
  medium: 'warning',
  high: 'alert-circle',
  critical: 'skull',
};

const typeIcons: Record<string, keyof typeof Ionicons.glyphMap> = {
  text: 'document-text',
  link: 'link',
  email: 'mail',
  sms: 'chatbubble-ellipses',
  image: 'image',
};

export default function HistoryScreen() {
  const router = useRouter();
  const [scans, setScans] = useState<ScanResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchHistory = async () => {
    try {
      const data = await api.getHistory(1, 50);
      setScans(data.scans);
    } catch (error: any) {
      setScans([]);
      if (error?.message) {
        Alert.alert('History unavailable', error.message);
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchHistory();
    }, [])
  );

  const handleRefresh = () => {
    setRefreshing(true);
    fetchHistory();
  };

  const handleClearHistory = () => {
    Alert.alert(
      'Clear History',
      'Are you sure you want to delete all scan history?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: async () => {
            try {
              await api.clearHistory();
              setScans([]);
            } catch {
              Alert.alert('Error', 'Failed to clear history.');
            }
          },
        },
      ]
    );
  };

  const formatDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      const now = new Date();
      const diff = now.getTime() - date.getTime();
      const mins = Math.floor(diff / 60000);
      if (mins < 1) return 'Just now';
      if (mins < 60) return `${mins}m ago`;
      const hrs = Math.floor(mins / 60);
      if (hrs < 24) return `${hrs}h ago`;
      const days = Math.floor(hrs / 24);
      if (days < 7) return `${days}d ago`;
      return date.toLocaleDateString();
    } catch {
      return '';
    }
  };

  const renderScanItem = ({ item }: { item: ScanResult }) => {
    const color = riskColors[item.risk_level] || Colors.textMuted;
    const icon = riskIcons[item.risk_level] || 'help-circle';
    const typeIcon = typeIcons[item.content_type] || 'document';

    return (
      <TouchableOpacity
        style={styles.scanCard}
        onPress={() =>
          router.push({
            pathname: '/result',
            params: { data: JSON.stringify(item) },
          })
        }
        activeOpacity={0.7}
      >
        <View style={styles.scanCardLeft}>
          <View style={[styles.scanIcon, { backgroundColor: color + '15' }]}>
            <Ionicons name={icon} size={22} color={color} />
          </View>
        </View>
        <View style={styles.scanCardCenter}>
          <View style={styles.scanCardTop}>
            <Text style={styles.scanVerdict} numberOfLines={1}>
              {item.verdict}
            </Text>
            <View style={[styles.riskBadge, { backgroundColor: color + '20' }]}>
              <Text style={[styles.riskBadgeText, { color }]}>
                {item.risk_score}
              </Text>
            </View>
          </View>
          <Text style={styles.scanPreview} numberOfLines={2}>
            {item.content_preview}
          </Text>
          <View style={styles.scanMeta}>
            <Ionicons name={typeIcon} size={12} color={Colors.textMuted} />
            <Text style={styles.scanMetaText}>
              {item.content_type?.toUpperCase()}
            </Text>
            <Text style={styles.scanMetaDot}>·</Text>
            <Text style={styles.scanMetaText}>{formatDate(item.created_at)}</Text>
          </View>
        </View>
        <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
      </TouchableOpacity>
    );
  };

  const EmptyState = () => (
    <View style={styles.emptyState}>
      <View style={styles.emptyIcon}>
        <Ionicons name="search" size={48} color={Colors.textMuted} />
      </View>
      <Text style={styles.emptyTitle}>No scans yet</Text>
      <Text style={styles.emptySubtitle}>
        Start scanning messages, emails, links, or images to see your history here.
      </Text>
      <TouchableOpacity
        style={styles.emptyButton}
        onPress={() => router.push('/(tabs)')}
      >
        <Ionicons name="add-circle" size={18} color={Colors.primary} />
        <Text style={styles.emptyButtonText}>Start Scanning</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>History</Text>
          <Text style={styles.headerSubtitle}>
            {scans.length} scan{scans.length !== 1 ? 's' : ''}
          </Text>
        </View>
        {scans.length > 0 && (
          <TouchableOpacity
            style={styles.clearBtn}
            onPress={handleClearHistory}
          >
            <Ionicons name="trash-outline" size={18} color={Colors.critical} />
          </TouchableOpacity>
        )}
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      ) : (
        <FlatList
          data={scans}
          keyExtractor={(item, i) => item.id || `scan-${i}`}
          renderItem={renderScanItem}
          ListEmptyComponent={EmptyState}
          contentContainerStyle={
            scans.length === 0 ? styles.emptyList : styles.listContent
          }
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor={Colors.primary}
              colors={[Colors.primary]}
            />
          }
          showsVerticalScrollIndicator={false}
        />
      )}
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
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  headerTitle: {
    fontSize: FontSizes.xxl,
    fontWeight: '800',
    color: Colors.text,
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: FontSizes.sm,
    color: Colors.textMuted,
    marginTop: 2,
  },
  clearBtn: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.critical + '12',
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    padding: Spacing.lg,
    paddingTop: Spacing.sm,
    paddingBottom: 100,
  },
  scanCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
    gap: 12,
  },
  scanCardLeft: {},
  scanIcon: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanCardCenter: {
    flex: 1,
  },
  scanCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  scanVerdict: {
    flex: 1,
    fontSize: FontSizes.md,
    fontWeight: '600',
    color: Colors.text,
    marginRight: 8,
  },
  riskBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
  },
  riskBadgeText: {
    fontSize: FontSizes.xs,
    fontWeight: '800',
  },
  scanPreview: {
    fontSize: FontSizes.xs,
    color: Colors.textMuted,
    lineHeight: 16,
    marginBottom: 6,
  },
  scanMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  scanMetaText: {
    fontSize: 10,
    color: Colors.textMuted,
    fontWeight: '500',
  },
  scanMetaDot: {
    color: Colors.textMuted,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyList: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.lg,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: Spacing.xxl,
  },
  emptyIcon: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: Colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  emptyTitle: {
    fontSize: FontSizes.xl,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: Spacing.sm,
  },
  emptySubtitle: {
    fontSize: FontSizes.sm,
    color: Colors.textMuted,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: Spacing.lg,
    maxWidth: 280,
  },
  emptyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.primary + '15',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: Colors.primary + '30',
  },
  emptyButtonText: {
    fontSize: FontSizes.md,
    fontWeight: '600',
    color: Colors.primary,
  },
});
