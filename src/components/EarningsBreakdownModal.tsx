import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  TouchableWithoutFeedback,
} from 'react-native';
import { db } from '../config/firebase';
import { Work } from '../types';
import { Ionicons } from '@expo/vector-icons';

interface EarningsBreakdownModalProps {
  visible: boolean;
  workerId: string;
  onClose: () => void;
}

interface EarningEntry {
  job: Work;
  baseEarnings: number;
  tipAmount: number;
  totalAmount: number;
}

export default function EarningsBreakdownModal({
  visible,
  workerId,
  onClose,
}: EarningsBreakdownModalProps) {
  const [earnings, setEarnings] = useState<EarningEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (visible && workerId) {
      loadTodaysEarnings();
    }
  }, [visible, workerId]);

  const loadTodaysEarnings = async () => {
    setLoading(true);
    try {
      // Get start of today (midnight local time)
      const now = new Date();
      const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();

      console.log('[EarningsBreakdown] Loading earnings for worker:', workerId);
      console.log('[EarningsBreakdown] Start of day timestamp:', startOfDay, new Date(startOfDay).toLocaleString());

      // Query all completed jobs for today
      const querySnapshot = await db
        .collection('work')
        .where('workerId', '==', workerId)
        .where('status', '==', 'completed')
        .where('completedAt', '>=', startOfDay)
        .orderBy('completedAt', 'desc')
        .get();

      console.log('[EarningsBreakdown] Found', querySnapshot.size, 'completed jobs today');

      const earningsData: EarningEntry[] = [];

      querySnapshot.forEach((doc) => {
        const job = doc.data() as Work;

        // Calculate base earnings (worker gets base hourly rate without fees/taxes)
        // Base = job.priceBreakdown.base (this is hourly rate × hours)
        const baseEarnings = job.priceBreakdown?.base || 0;
        const tipAmount = job.tipAmount || 0;
        const totalAmount = baseEarnings + tipAmount;

        console.log('[EarningsBreakdown] Job:', {
          id: job.id,
          type: job.typeOfWork,
          completedAt: new Date(job.completedAt || 0).toLocaleString(),
          baseEarnings,
          tipAmount,
          totalAmount,
        });

        earningsData.push({
          job,
          baseEarnings,
          tipAmount,
          totalAmount,
        });
      });

      setEarnings(earningsData);

      const calculatedTotal = earningsData.reduce((sum, entry) => sum + entry.totalAmount, 0);
      console.log('[EarningsBreakdown] Total calculated:', calculatedTotal);
    } catch (error) {
      console.error('[EarningsBreakdown] Error loading earnings:', error);
    } finally {
      setLoading(false);
    }
  };

  const totalEarnings = earnings.reduce((sum, entry) => sum + entry.totalAmount, 0);
  const totalBaseEarnings = earnings.reduce((sum, entry) => sum + entry.baseEarnings, 0);
  const totalTips = earnings.reduce((sum, entry) => sum + entry.tipAmount, 0);

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <TouchableWithoutFeedback onPress={onClose}>
          <View style={styles.backdropTouchable} />
        </TouchableWithoutFeedback>
        <View style={styles.modal}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Today's Earnings Breakdown</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={28} color="#666" />
            </TouchableOpacity>
          </View>

          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#1e9be8" />
              <Text style={styles.loadingText}>Loading earnings...</Text>
            </View>
          ) : (
            <ScrollView
              style={styles.scrollView}
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={true}
              nestedScrollEnabled={true}
              bounces={true}
            >
                  {/* Total Card */}
                  <View style={styles.totalCard}>
                    <Text style={styles.totalLabel}>Total Earnings Today</Text>
                    <Text style={styles.totalAmount}>${totalEarnings.toFixed(2)}</Text>
                    <View style={styles.totalBreakdown}>
                      <Text style={styles.totalBreakdownText}>
                        Base: ${totalBaseEarnings.toFixed(2)}
                      </Text>
                      <Text style={styles.totalBreakdownDivider}>•</Text>
                      <Text style={styles.totalBreakdownText}>
                        Tips: ${totalTips.toFixed(2)}
                      </Text>
                    </View>
                    <Text style={styles.totalSubtext}>
                      from {earnings.length} {earnings.length === 1 ? 'job' : 'jobs'}
                    </Text>
                  </View>

                  {/* Earnings List */}
                  {earnings.length > 0 ? (
                    <View style={styles.section}>
                      <Text style={styles.sectionTitle}>Breakdown</Text>
                      {earnings.map((entry, index) => (
                        <View key={entry.job.id} style={styles.earningItem}>
                          <View style={styles.earningHeader}>
                            <View style={styles.earningIconContainer}>
                              <Ionicons name="wallet" size={20} color="#1e9be8" />
                            </View>
                            <View style={styles.earningInfo}>
                              <Text style={styles.earningType}>{entry.job.typeOfWork}</Text>
                              <Text style={styles.earningTime}>
                                {new Date(entry.job.completedAt || entry.job.date).toLocaleTimeString('en-US', {
                                  hour: 'numeric',
                                  minute: '2-digit',
                                  hour12: true,
                                })}
                              </Text>
                              <Text style={styles.earningDuration}>
                                {entry.job.durationOfWork} {entry.job.durationOfWork === 1 ? 'hour' : 'hours'}
                              </Text>
                            </View>
                            <View style={styles.earningAmountContainer}>
                              <Text style={styles.earningAmount}>${entry.totalAmount.toFixed(2)}</Text>
                              <Text style={styles.earningLabel}>Total</Text>
                            </View>
                          </View>

                          {/* Earnings Breakdown */}
                          <View style={styles.earningBreakdown}>
                            <View style={styles.earningBreakdownRow}>
                              <Text style={styles.earningBreakdownLabel}>
                                Base ({entry.job.priceBreakdown?.baseHourlyRate || 0}/hr × {entry.job.durationOfWork}h)
                              </Text>
                              <Text style={styles.earningBreakdownValue}>
                                ${entry.baseEarnings.toFixed(2)}
                              </Text>
                            </View>
                            {entry.tipAmount > 0 && (
                              <View style={styles.earningBreakdownRow}>
                                <Text style={styles.earningBreakdownLabel}>Tip</Text>
                                <Text style={[styles.earningBreakdownValue, styles.tipValue]}>
                                  +${entry.tipAmount.toFixed(2)}
                                </Text>
                              </View>
                            )}
                          </View>

                          {entry.job.review && (
                            <View style={styles.reviewContainer}>
                              <View style={styles.starsRow}>
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <Ionicons
                                    key={star}
                                    name={star <= (entry.job.rating || 0) ? 'star' : 'star-outline'}
                                    size={14}
                                    color="#FFD700"
                                  />
                                ))}
                              </View>
                              <Text style={styles.reviewText} numberOfLines={2}>
                                "{entry.job.review}"
                              </Text>
                            </View>
                          )}
                        </View>
                      ))}
                    </View>
                  ) : (
                    <View style={styles.emptyContainer}>
                      <Ionicons name="wallet-outline" size={64} color="#E0E0E0" />
                      <Text style={styles.emptyTitle}>No Earnings Yet Today</Text>
                      <Text style={styles.emptySubtext}>
                        Complete jobs and receive tips to see your earnings here
                      </Text>
                    </View>
                  )}
                </ScrollView>
              )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'flex-end',
  },
  backdropTouchable: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  modal: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    height: '90%',
    flexDirection: 'column',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#212121',
  },
  closeButton: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  totalCard: {
    backgroundColor: '#1e9be8',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  totalLabel: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
    marginBottom: 8,
    fontWeight: '600',
  },
  totalAmount: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  totalBreakdown: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  totalBreakdownText: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.9)',
    fontWeight: '500',
  },
  totalBreakdownDivider: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.6)',
    marginHorizontal: 8,
  },
  totalSubtext: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#212121',
    marginBottom: 16,
  },
  earningItem: {
    backgroundColor: '#F9F9F9',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E5E5',
  },
  earningHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  earningIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E3F2FD',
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
    marginBottom: 4,
  },
  earningTime: {
    fontSize: 13,
    color: '#666',
    marginBottom: 2,
  },
  earningDuration: {
    fontSize: 12,
    color: '#999',
  },
  earningAmountContainer: {
    alignItems: 'flex-end',
  },
  earningAmount: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#34C759',
    marginBottom: 2,
  },
  earningLabel: {
    fontSize: 12,
    color: '#666',
  },
  reviewContainer: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E5E5E5',
  },
  starsRow: {
    flexDirection: 'row',
    marginBottom: 6,
  },
  reviewText: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
  },
  earningBreakdown: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E5E5E5',
  },
  earningBreakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  earningBreakdownLabel: {
    fontSize: 13,
    color: '#666',
  },
  earningBreakdownValue: {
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
    paddingVertical: 60,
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
