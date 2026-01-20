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

type NavigationProp = NativeStackNavigationProp<WorkerStackParamList, 'WorkerHistory'>;

export default function WorkerHistoryScreen() {
  const navigation = useNavigation<NavigationProp>();
  const { userProfile } = useAuth();
  const worker = userProfile as Worker;

  const [jobs, setJobs] = useState<Work[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (worker?.id) {
      loadJobHistory();
    }
  }, [worker?.id]);

  const loadJobHistory = async () => {
    setLoading(true);
    try {
      console.log('[WorkerHistory] Loading job history for worker:', worker.id);

      // Fetch completed jobs
      const completedSnapshot = await db
        .collection('work')
        .where('workerId', '==', worker.id)
        .where('status', '==', 'completed')
        .get();

      // Fetch cancelled jobs (where worker was assigned)
      const cancelledSnapshot = await db
        .collection('work')
        .where('workerId', '==', worker.id)
        .where('status', '==', 'cancelled')
        .get();

      const jobsData: Work[] = [];

      completedSnapshot.forEach((doc) => {
        jobsData.push(doc.data() as Work);
      });

      cancelledSnapshot.forEach((doc) => {
        jobsData.push(doc.data() as Work);
      });

      // Sort by date (most recent first)
      jobsData.sort((a, b) => {
        const dateA = a.cancelledAt || a.completedAt || a.date;
        const dateB = b.cancelledAt || b.completedAt || b.date;
        return dateB - dateA;
      });

      setJobs(jobsData);
      console.log('[WorkerHistory] Loaded', jobsData.length, 'jobs (completed + cancelled)');
    } catch (error) {
      console.error('[WorkerHistory] Error loading job history:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderStars = (rating: number) => {
    return (
      <View style={styles.starsRow}>
        {[1, 2, 3, 4, 5].map((star) => (
          <Ionicons
            key={star}
            name={star <= rating ? 'star' : 'star-outline'}
            size={14}
            color="#FFD700"
          />
        ))}
      </View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#fff" />
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#212121" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Work History</Text>
          <View style={styles.placeholder} />
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1e9be8" />
          <Text style={styles.loadingText}>Loading work history...</Text>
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
        <Text style={styles.headerTitle}>Work History</Text>
        <View style={styles.placeholder} />
      </View>

      {/* Summary Card */}
      <View style={styles.summaryCard}>
        <View style={styles.summaryItem}>
          <Ionicons name="briefcase" size={24} color="#1e9be8" />
          <Text style={styles.summaryValue}>
            {jobs.filter(j => j.status === 'completed').length}
          </Text>
          <Text style={styles.summaryLabel}>Jobs Completed</Text>
        </View>
        <View style={styles.summaryDivider} />
        <View style={styles.summaryItem}>
          <Ionicons name="star" size={24} color="#FFD700" />
          <Text style={styles.summaryValue}>
            {worker.rating ? worker.rating.toFixed(1) : 'N/A'}
          </Text>
          <Text style={styles.summaryLabel}>Average Rating</Text>
        </View>
      </View>

      {/* Jobs List */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={true}>
        {jobs.length > 0 ? (
          jobs.map((job) => {
            const isCancelled = job.status === 'cancelled';
            const date = new Date(job.cancelledAt || job.completedAt || job.date);
            const displayDate = date.toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            });
            const displayTime = date.toLocaleTimeString('en-US', {
              hour: 'numeric',
              minute: '2-digit',
              hour12: true,
            });

            const baseEarnings = job.priceBreakdown?.base || 0;
            const tipAmount = job.tipAmount || 0;
            const totalEarnings = baseEarnings + tipAmount;

            const CardWrapper = isCancelled ? TouchableOpacity : View;

            return (
              <CardWrapper
                key={job.id}
                style={[styles.jobCard, isCancelled && styles.cancelledJobCard]}
                onPress={isCancelled ? () => navigation.navigate('CancellationDetails', { job }) : undefined}
              >
                {/* Job Header */}
                <View style={[styles.jobHeader, isCancelled && styles.cancelledJobHeader]}>
                  <View style={[styles.jobIconContainer, isCancelled && styles.cancelledIconContainer]}>
                    <Ionicons
                      name={isCancelled ? "close-circle" : "briefcase"}
                      size={20}
                      color={isCancelled ? "#FF3B30" : "#1e9be8"}
                    />
                  </View>
                  <View style={styles.jobMainInfo}>
                    <View style={styles.jobTypeRow}>
                      <Text style={styles.jobType}>{job.typeOfWork}</Text>
                      {isCancelled && (
                        <View style={styles.cancelledBadge}>
                          <Text style={styles.cancelledBadgeText}>CANCELLED</Text>
                        </View>
                      )}
                    </View>
                    <Text style={styles.jobDate}>
                      {displayDate} at {displayTime}
                    </Text>
                  </View>
                  <Text style={[styles.jobEarnings, isCancelled && styles.noeEarnings]}>
                    {isCancelled ? '$0.00' : `$${totalEarnings.toFixed(2)}`}
                  </Text>
                </View>

                {/* Job Details */}
                <View style={styles.jobDetails}>
                  <View style={styles.detailRow}>
                    <Ionicons name="time-outline" size={16} color="#666" />
                    <Text style={styles.detailText}>
                      {job.durationOfWork} {job.durationOfWork === 1 ? 'hour' : 'hours'}
                    </Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Ionicons name="location-outline" size={16} color="#666" />
                    <Text style={styles.detailText} numberOfLines={1}>
                      {job.locationOfWork.address ||
                        `${job.locationOfWork.latitude.toFixed(4)}, ${job.locationOfWork.longitude.toFixed(4)}`}
                    </Text>
                  </View>
                </View>

                {/* Earnings Breakdown or Cancellation Info */}
                {isCancelled ? (
                  <View style={styles.cancellationSection}>
                    <View style={styles.cancellationInfoBox}>
                      <Ionicons name="information-circle" size={20} color="#FF3B30" />
                      <View style={styles.cancellationInfo}>
                        <Text style={styles.cancellationTitle}>Job Cancelled by Customer</Text>
                        <Text style={styles.cancellationText}>
                          No earnings for this job. Tap to view full details.
                        </Text>
                        {job.refundPercentage !== undefined && (
                          <Text style={styles.refundText}>
                            Customer received {job.refundPercentage}% refund
                          </Text>
                        )}
                      </View>
                    </View>
                  </View>
                ) : (
                  <View style={styles.earningsSection}>
                    <Text style={styles.earningsLabel}>Earnings Breakdown:</Text>
                    <View style={styles.earningsBreakdown}>
                      <View style={styles.earningsRow}>
                        <Text style={styles.earningsItemLabel}>
                          Base Pay (${job.priceBreakdown?.baseHourlyRate || 0}/hr × {job.durationOfWork}h)
                        </Text>
                        <Text style={styles.earningsItemValue}>${baseEarnings.toFixed(2)}</Text>
                      </View>
                      {tipAmount > 0 && (
                        <View style={styles.earningsRow}>
                          <Text style={styles.earningsItemLabel}>Tip</Text>
                          <Text style={[styles.earningsItemValue, styles.tipValue]}>
                            +${tipAmount.toFixed(2)}
                          </Text>
                        </View>
                      )}
                      <View style={[styles.earningsRow, styles.totalRow]}>
                        <Text style={styles.earningsItemLabelBold}>Total</Text>
                        <Text style={styles.earningsItemValueBold}>${totalEarnings.toFixed(2)}</Text>
                      </View>
                    </View>
                  </View>
                )}

                {/* Review Section (only for completed jobs) */}
                {!isCancelled && job.rating && job.rating > 0 ? (
                  <View style={styles.reviewSection}>
                    <View style={styles.reviewHeader}>
                      <Text style={styles.reviewLabel}>Customer Review:</Text>
                      {renderStars(job.rating)}
                    </View>
                    {job.review && (
                      <Text style={styles.reviewText}>"{job.review}"</Text>
                    )}
                    {job.reviewIssues && job.reviewIssues.length > 0 && (
                      <View style={styles.issuesContainer}>
                        <Text style={styles.issuesLabel}>Issues Reported:</Text>
                        {job.reviewIssues.map((issue, idx) => (
                          <View key={idx} style={styles.issueTag}>
                            <Ionicons name="warning" size={12} color="#FF9500" />
                            <Text style={styles.issueText}>{issue}</Text>
                          </View>
                        ))}
                      </View>
                    )}
                  </View>
                ) : !isCancelled ? (
                  <View style={styles.noReviewSection}>
                    <Ionicons name="star-outline" size={16} color="#999" />
                    <Text style={styles.noReviewText}>No review provided</Text>
                  </View>
                ) : null}

                {/* Job ID for records */}
                <View style={styles.jobFooter}>
                  <Text style={styles.jobId}>Job ID: {job.id}</Text>
                </View>
              </CardWrapper>
            );
          })
        ) : (
          <View style={styles.emptyContainer}>
            <Ionicons name="briefcase-outline" size={64} color="#E0E0E0" />
            <Text style={styles.emptyTitle}>No Work History</Text>
            <Text style={styles.emptySubtext}>
              Complete jobs to build your work history and track your records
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
  summaryCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    margin: 16,
    marginBottom: 8,
    padding: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
  },
  summaryValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#212121',
    marginTop: 8,
  },
  summaryLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
    textAlign: 'center',
  },
  summaryDivider: {
    width: 1,
    backgroundColor: '#E5E5E5',
    marginHorizontal: 16,
  },
  content: {
    flex: 1,
  },
  jobCard: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    overflow: 'hidden',
  },
  jobHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#F9F9F9',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  jobIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E3F2FD',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  jobMainInfo: {
    flex: 1,
  },
  jobType: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212121',
    marginBottom: 4,
  },
  jobDate: {
    fontSize: 13,
    color: '#666',
  },
  jobEarnings: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#34C759',
  },
  jobDetails: {
    padding: 16,
    paddingTop: 12,
    paddingBottom: 12,
    gap: 8,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  detailText: {
    fontSize: 14,
    color: '#666',
    flex: 1,
  },
  earningsSection: {
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  earningsLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#666',
    marginBottom: 8,
  },
  earningsBreakdown: {
    backgroundColor: '#F9F9F9',
    padding: 12,
    borderRadius: 8,
  },
  earningsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  earningsItemLabel: {
    fontSize: 13,
    color: '#666',
    flex: 1,
  },
  earningsItemValue: {
    fontSize: 13,
    fontWeight: '600',
    color: '#212121',
  },
  earningsItemLabelBold: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#212121',
  },
  earningsItemValueBold: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#34C759',
  },
  tipValue: {
    color: '#34C759',
  },
  totalRow: {
    marginTop: 6,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#E5E5E5',
  },
  reviewSection: {
    padding: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E5E5E5',
  },
  reviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  reviewLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#666',
  },
  starsRow: {
    flexDirection: 'row',
    gap: 2,
  },
  reviewText: {
    fontSize: 14,
    color: '#444',
    fontStyle: 'italic',
    lineHeight: 20,
  },
  issuesContainer: {
    marginTop: 12,
  },
  issuesLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 6,
    fontWeight: '600',
  },
  issueTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFF3E0',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    marginTop: 4,
    alignSelf: 'flex-start',
  },
  issueText: {
    fontSize: 12,
    color: '#FF9500',
    fontWeight: '500',
  },
  noReviewSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E5E5',
  },
  noReviewText: {
    fontSize: 13,
    color: '#999',
  },
  jobFooter: {
    padding: 12,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#E5E5E5',
    backgroundColor: '#FAFAFA',
  },
  jobId: {
    fontSize: 11,
    color: '#999',
    fontFamily: 'monospace',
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
  // Cancelled job styles
  cancelledJobCard: {
    borderColor: '#FFE5E5',
    backgroundColor: '#FFFAFA',
  },
  cancelledJobHeader: {
    backgroundColor: '#FFF5F5',
  },
  cancelledIconContainer: {
    backgroundColor: '#FFE5E5',
  },
  jobTypeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cancelledBadge: {
    backgroundColor: '#FF3B30',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  cancelledBadgeText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#fff',
    letterSpacing: 0.5,
  },
  noeEarnings: {
    color: '#999',
    textDecorationLine: 'line-through',
  },
  cancellationSection: {
    padding: 16,
    paddingTop: 12,
  },
  cancellationInfoBox: {
    flexDirection: 'row',
    backgroundColor: '#FFF5F5',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FFE5E5',
    gap: 12,
  },
  cancellationInfo: {
    flex: 1,
  },
  cancellationTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#FF3B30',
    marginBottom: 4,
  },
  cancellationText: {
    fontSize: 12,
    color: '#666',
    lineHeight: 18,
  },
  refundText: {
    fontSize: 11,
    color: '#999',
    marginTop: 4,
    fontStyle: 'italic',
  },
});
