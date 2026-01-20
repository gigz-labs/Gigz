import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { WorkerStackParamList } from '../../navigation/WorkerNavigator';
import { useAuth } from '../../context/AuthContext';
import { Worker, Work } from '../../types';
import { db } from '../../services/database';
import { Ionicons } from '@expo/vector-icons';

type NavigationProp = NativeStackNavigationProp<WorkerStackParamList, 'WorkerEarnings'>;

interface EarningEntry {
  id: string;
  job: Work;
  baseEarnings: number;
  tipAmount: number;
  totalAmount: number;
  timestamp: number;
  displayDate: string;
  displayTime: string;
}

export default function WorkerEarningsScreen() {
  const navigation = useNavigation<NavigationProp>();
  const { userProfile } = useAuth();
  const worker = userProfile as Worker;

  const [earnings, setEarnings] = useState<EarningEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalEarnings, setTotalEarnings] = useState(0);

  useEffect(() => {
    if (worker?.id) {
      loadEarnings();
    }
  }, [worker?.id]);

  const loadEarnings = async () => {
    setLoading(true);
    try {
      console.log('[WorkerEarnings] Loading earnings for worker:', worker.id);

      const querySnapshot = await db
        .collection('work')
        .where('workerId', '==', worker.id)
        .where('status', '==', 'completed')
        .orderBy('completedAt', 'desc')
        .get();

      const earningsData: EarningEntry[] = [];
      let total = 0;

      querySnapshot.forEach((doc) => {
        const job = doc.data() as Work;
        const baseEarnings = job.priceBreakdown?.base || 0;
        const tipAmount = job.tipAmount || 0;
        const totalAmount = baseEarnings + tipAmount;
        const timestamp = job.completedAt || job.date;

        const date = new Date(timestamp);
        const displayDate = date.toLocaleDateString('en-US', {
          weekday: 'short',
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        });
        const displayTime = date.toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: '2-digit',
          hour12: true,
        });

        earningsData.push({
          id: job.id,
          job,
          baseEarnings,
          tipAmount,
          totalAmount,
          timestamp,
          displayDate,
          displayTime,
        });

        total += totalAmount;
      });

      setEarnings(earningsData);
      setTotalEarnings(total);

      console.log('[WorkerEarnings] Loaded', earningsData.length, 'earnings, total:', total);
    } catch (error) {
      console.error('[WorkerEarnings] Error loading earnings:', error);
    } finally {
      setLoading(false);
    }
  };

  // Group earnings by month for better organization
  const groupedEarnings = earnings.reduce((acc, entry) => {
    const date = new Date(entry.timestamp);
    const monthKey = `${date.getFullYear()}-${date.getMonth()}`;
    const monthLabel = date.toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric',
    });

    if (!acc[monthKey]) {
      acc[monthKey] = {
        label: monthLabel,
        entries: [],
        total: 0,
      };
    }

    acc[monthKey].entries.push(entry);
    acc[monthKey].total += entry.totalAmount;

    return acc;
  }, {} as Record<string, { label: string; entries: EarningEntry[]; total: number }>);

  const months = Object.keys(groupedEarnings).sort((a, b) => {
    const [yearA, monthA] = a.split('-').map(Number);
    const [yearB, monthB] = b.split('-').map(Number);
    return yearB - yearA || monthB - monthA;
  });

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#fff" />
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#212121" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Earnings</Text>
          <View style={styles.placeholder} />
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1e9be8" />
          <Text style={styles.loadingText}>Loading earnings...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#212121" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Earnings</Text>
        <View style={styles.placeholder} />
      </View>

      {/* Total Earnings Card */}
      <View style={styles.totalCard}>
        <Text style={styles.totalLabel}>Total Lifetime Earnings</Text>
        <Text style={styles.totalAmount}>${totalEarnings.toFixed(2)}</Text>
        <Text style={styles.totalSubtext}>
          from {earnings.length} {earnings.length === 1 ? 'job' : 'jobs'}
        </Text>
      </View>

      {/* Earnings List */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={true}>
        {months.length > 0 ? (
          months.map((monthKey) => {
            const group = groupedEarnings[monthKey];
            return (
              <View key={monthKey} style={styles.monthSection}>
                <View style={styles.monthHeader}>
                  <Text style={styles.monthLabel}>{group.label}</Text>
                  <Text style={styles.monthTotal}>${group.total.toFixed(2)}</Text>
                </View>

                {group.entries.map((entry) => (
                  <View key={entry.id} style={styles.earningCard}>
                    <View style={styles.earningHeader}>
                      <View style={styles.earningIcon}>
                        <Ionicons name="cash" size={20} color="#34C759" />
                      </View>
                      <View style={styles.earningInfo}>
                        <Text style={styles.earningType}>{entry.job.typeOfWork}</Text>
                        <View style={styles.earningDateTime}>
                          <Ionicons name="calendar-outline" size={12} color="#999" />
                          <Text style={styles.earningDate}>{entry.displayDate}</Text>
                        </View>
                        <View style={styles.earningDateTime}>
                          <Ionicons name="time-outline" size={12} color="#999" />
                          <Text style={styles.earningTime}>{entry.displayTime}</Text>
                        </View>
                      </View>
                      <View style={styles.earningAmountContainer}>
                        <Text style={styles.earningAmount}>${entry.totalAmount.toFixed(2)}</Text>
                      </View>
                    </View>

                    {/* Breakdown */}
                    <View style={styles.earningBreakdown}>
                      <View style={styles.breakdownRow}>
                        <Text style={styles.breakdownLabel}>
                          Base Pay ({entry.job.durationOfWork}h @ $
                          {entry.job.priceBreakdown?.baseHourlyRate || 0}/hr)
                        </Text>
                        <Text style={styles.breakdownValue}>${entry.baseEarnings.toFixed(2)}</Text>
                      </View>
                      {entry.tipAmount > 0 && (
                        <View style={styles.breakdownRow}>
                          <Text style={styles.breakdownLabel}>Tip</Text>
                          <Text style={[styles.breakdownValue, styles.tipValue]}>
                            +${entry.tipAmount.toFixed(2)}
                          </Text>
                        </View>
                      )}
                    </View>
                  </View>
                ))}
              </View>
            );
          })
        ) : (
          <View style={styles.emptyContainer}>
            <Ionicons name="wallet-outline" size={64} color="#E0E0E0" />
            <Text style={styles.emptyTitle}>No Earnings Yet</Text>
            <Text style={styles.emptySubtext}>
              Complete jobs to start earning and track your income here
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#212121',
  },
  placeholder: {
    width: 40,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#666',
  },
  totalCard: {
    backgroundColor: '#1e9be8',
    margin: 16,
    marginBottom: 8,
    padding: 24,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  totalLabel: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
    marginBottom: 8,
    fontWeight: '600',
  },
  totalAmount: {
    fontSize: 40,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  totalSubtext: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  content: {
    flex: 1,
  },
  monthSection: {
    marginBottom: 24,
  },
  monthHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  monthLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#212121',
  },
  monthTotal: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#34C759',
  },
  earningCard: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginTop: 12,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E5E5',
  },
  earningHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  earningIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E8F5E9',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  earningInfo: {
    flex: 1,
  },
  earningType: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212121',
    marginBottom: 6,
  },
  earningDateTime: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 3,
  },
  earningDate: {
    fontSize: 13,
    color: '#666',
  },
  earningTime: {
    fontSize: 13,
    color: '#666',
  },
  earningAmountContainer: {
    alignItems: 'flex-end',
  },
  earningAmount: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#34C759',
  },
  earningBreakdown: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E5E5E5',
  },
  breakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  breakdownLabel: {
    fontSize: 13,
    color: '#666',
    flex: 1,
  },
  breakdownValue: {
    fontSize: 13,
    fontWeight: '600',
    color: '#212121',
  },
  tipValue: {
    color: '#34C759',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 80,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#212121',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    paddingHorizontal: 40,
  },
});
