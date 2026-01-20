import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Modal,
  TextInput,
  ScrollView,
} from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { db } from '../../config/firebase';
import { Work } from '../../types';
import PostJobSummaryModal from '../../components/PostJobSummaryModal';
import JobInvoiceModal from '../../components/JobInvoiceModal';
import { Ionicons } from '@expo/vector-icons';
import { updateWork } from '../../services/database';

export default function JobHistoryScreen() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState<Work[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedJob, setSelectedJob] = useState<Work | null>(null);
  const [showSummaryModal, setShowSummaryModal] = useState(false);
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [showDisputeModal, setShowDisputeModal] = useState(false);
  const [disputeReason, setDisputeReason] = useState('');
  const [disputeLoading, setDisputeLoading] = useState(false);

  useEffect(() => {
    if (!user) return;

    const unsubscribe = db
      .collection('work')
      .where('customerId', '==', user.uid)
      .orderBy('date', 'desc')
      .onSnapshot((snapshot) => {
        const jobsData = snapshot.docs.map((doc) => doc.data() as Work);
        setJobs(jobsData);
        setLoading(false);
      });

    return unsubscribe;
  }, [user]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return '#34C759';
      case 'cancelled':
        return '#FF3B30';
      case 'in_progress':
        return '#007AFF';
      case 'accepted':
        return '#5AC8FA';
      default:
        return '#FF9500';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending_worker_response':
        return 'Pending';
      case 'accepted':
        return 'Accepted';
      case 'in_progress':
        return 'In Progress';
      case 'completed':
        return 'Completed';
      case 'cancelled':
        return 'Cancelled';
      default:
        return status;
    }
  };

  const handleJobPress = (job: Work) => {
    if (job.status === 'completed') {
      setSelectedJob(job);
      if (job.rating) {
        setShowInvoiceModal(true);
      } else {
        setShowSummaryModal(true);
      }
    } else if (job.status === 'cancelled') {
      setSelectedJob(job);
      setShowInvoiceModal(true);
    }
  };

  const handleDispute = (job: Work) => {
    setSelectedJob(job);
    setDisputeReason('');
    setShowDisputeModal(true);
  };

  const submitDispute = async () => {
    if (!selectedJob || !disputeReason.trim()) {
      Alert.alert('Error', 'Please provide a reason for your dispute.');
      return;
    }

    setDisputeLoading(true);
    try {
      await updateWork(selectedJob.id, {
        disputeStatus: 'pending',
        disputeReason: disputeReason.trim(),
        disputeDate: Date.now(),
      });
      Alert.alert(
        'Dispute Submitted',
        'Your dispute has been submitted and will be reviewed within 2-3 business days. We will contact you via email with our decision.',
        [{ text: 'OK' }]
      );
      setShowDisputeModal(false);
      setSelectedJob(null);
      setDisputeReason('');
    } catch (error) {
      console.error('Error submitting dispute:', error);
      Alert.alert('Error', 'Failed to submit dispute. Please try again.');
    } finally {
      setDisputeLoading(false);
    }
  };

  const canDispute = (job: Work) => {
    // Can dispute if cancelled with no/partial refund, or completed within 7 days
    if (job.disputeStatus) return false; // Already disputed

    const sevenDaysAgo = Date.now() - (7 * 24 * 60 * 60 * 1000);

    if (job.status === 'cancelled') {
      return true; // Can always dispute cancelled jobs
    }

    if (job.status === 'completed' && job.completedAt && job.completedAt > sevenDaysAgo) {
      return true; // Can dispute completed jobs within 7 days
    }

    return false;
  };

  const renderJobItem = ({ item }: { item: Work }) => (
    <TouchableOpacity
      style={styles.jobCard}
      onPress={() => handleJobPress(item)}
      activeOpacity={item.status === 'completed' || item.status === 'cancelled' ? 0.7 : 1}
      disabled={item.status !== 'completed' && item.status !== 'cancelled'}
    >
      <View style={styles.jobHeader}>
        <Text style={styles.jobType}>{item.typeOfWork}</Text>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
          <Text style={styles.statusText}>{getStatusText(item.status)}</Text>
        </View>
      </View>

      <View style={styles.jobDetails}>
        <Text style={styles.detailLabel}>Duration:</Text>
        <Text style={styles.detailValue}>{item.durationOfWork} hours</Text>
      </View>

      <View style={styles.jobDetails}>
        <Text style={styles.detailLabel}>Price:</Text>
        <Text style={styles.priceText}>${item.price.toFixed(2)}</Text>
      </View>

      {item.status === 'cancelled' && item.refundAmount !== undefined && (
        <View style={styles.jobDetails}>
          <Text style={styles.detailLabel}>Refund:</Text>
          <Text style={styles.refundText}>
            ${item.refundAmount.toFixed(2)} ({item.refundPercentage}%)
          </Text>
        </View>
      )}

      {item.review && (
        <View style={styles.jobDetails}>
          <Text style={styles.detailLabel}>Your Review:</Text>
          <Text style={styles.descriptionText} numberOfLines={2}>
            {item.review}
          </Text>
        </View>
      )}

      {item.rating && (
        <View style={styles.jobDetails}>
          <Text style={styles.detailLabel}>Your Rating:</Text>
          <Text style={styles.detailValue}>{'★'.repeat(item.rating)}{'☆'.repeat(5 - item.rating)}</Text>
        </View>
      )}

      {item.tipAmount && item.tipAmount > 0 && (
        <View style={styles.jobDetails}>
          <Text style={styles.detailLabel}>Tip:</Text>
          <Text style={styles.priceText}>${item.tipAmount.toFixed(2)}</Text>
        </View>
      )}

      {item.disputeStatus && (
        <View style={styles.disputeStatusBadge}>
          <Ionicons
            name={item.disputeStatus === 'resolved' ? 'checkmark-circle' : 'time'}
            size={16}
            color={item.disputeStatus === 'resolved' ? '#34C759' : '#FF9500'}
          />
          <Text style={[
            styles.disputeStatusText,
            { color: item.disputeStatus === 'resolved' ? '#34C759' : '#FF9500' }
          ]}>
            Dispute {item.disputeStatus === 'resolved' ? 'Resolved' : 'Pending'}
          </Text>
        </View>
      )}

      <View style={styles.jobFooter}>
        <Text style={styles.dateText}>
          {new Date(item.date).toLocaleDateString()}
        </Text>
        <View style={styles.footerRight}>
          {canDispute(item) && (
            <TouchableOpacity
              style={styles.disputeButton}
              onPress={() => handleDispute(item)}
            >
              <Ionicons name="flag-outline" size={14} color="#FF9500" />
              <Text style={styles.disputeButtonText}>Dispute</Text>
            </TouchableOpacity>
          )}
          {(item.status === 'completed' || item.status === 'cancelled') && (
            <Text style={styles.tapHint}>Tap for details</Text>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading job history...</Text>
      </View>
    );
  }

  if (jobs.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.emptyText}>No jobs yet</Text>
        <Text style={styles.emptySubtext}>
          Your job history will appear here once you request workers
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Post-Job Summary Modal (for jobs without rating) */}
      <PostJobSummaryModal
        visible={showSummaryModal}
        job={selectedJob}
        onClose={() => {
          setShowSummaryModal(false);
          setSelectedJob(null);
        }}
      />

      {/* Job Invoice Modal (for jobs with rating or cancelled) */}
      <JobInvoiceModal
        visible={showInvoiceModal}
        job={selectedJob}
        onClose={() => {
          setShowInvoiceModal(false);
          setSelectedJob(null);
        }}
      />

      {/* Dispute Modal */}
      <Modal
        visible={showDisputeModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowDisputeModal(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowDisputeModal(false)}
        >
          <TouchableOpacity activeOpacity={1} onPress={() => {}}>
            <View style={styles.disputeModal}>
            <View style={styles.disputeHeader}>
              <Text style={styles.disputeTitle}>Submit a Dispute</Text>
              <TouchableOpacity onPress={() => setShowDisputeModal(false)}>
                <Ionicons name="close" size={24} color="#000" />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.disputeContent}>
              {selectedJob && (
                <View style={styles.disputeJobInfo}>
                  <Text style={styles.disputeJobType}>{selectedJob.typeOfWork}</Text>
                  <Text style={styles.disputeJobDate}>
                    {new Date(selectedJob.date).toLocaleDateString()}
                  </Text>
                  <Text style={styles.disputeJobPrice}>
                    ${selectedJob.price.toFixed(2)}
                  </Text>
                </View>
              )}

              <Text style={styles.disputeLabel}>Reason for Dispute</Text>
              <TextInput
                style={styles.disputeInput}
                placeholder="Please explain why you're submitting this dispute..."
                placeholderTextColor="#999"
                multiline
                numberOfLines={5}
                value={disputeReason}
                onChangeText={setDisputeReason}
                textAlignVertical="top"
              />

              <View style={styles.disputeNote}>
                <Ionicons name="information-circle" size={18} color="#666" />
                <Text style={styles.disputeNoteText}>
                  Disputes are reviewed within 2-3 business days. We may contact you for additional information.
                </Text>
              </View>

              <TouchableOpacity
                style={[styles.submitButton, disputeLoading && styles.submitButtonDisabled]}
                onPress={submitDispute}
                disabled={disputeLoading}
              >
                {disputeLoading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.submitButtonText}>Submit Dispute</Text>
                )}
              </TouchableOpacity>
            </ScrollView>
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>

      <FlatList
        data={jobs}
        renderItem={renderJobItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    padding: 20,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#666',
  },
  emptyText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  listContainer: {
    padding: 16,
  },
  jobCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  jobHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  jobType: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  jobDetails: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  detailLabel: {
    fontSize: 14,
    color: '#666',
    width: 100,
  },
  detailValue: {
    fontSize: 14,
    color: '#333',
    flex: 1,
  },
  priceText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#34C759',
  },
  refundText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FF9500',
  },
  descriptionText: {
    fontSize: 14,
    color: '#333',
    flex: 1,
  },
  disputeStatusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF8E1',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    alignSelf: 'flex-start',
    marginTop: 8,
  },
  disputeStatusText: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 6,
  },
  jobFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  footerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  dateText: {
    fontSize: 12,
    color: '#999',
  },
  tapHint: {
    fontSize: 12,
    color: '#007AFF',
    fontStyle: 'italic',
  },
  disputeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF8E1',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
  },
  disputeButtonText: {
    fontSize: 12,
    color: '#FF9500',
    fontWeight: '600',
    marginLeft: 4,
  },
  // Dispute Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  disputeModal: {
    backgroundColor: '#fff',
    borderRadius: 16,
    width: '100%',
    maxHeight: '80%',
  },
  disputeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  disputeTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  disputeContent: {
    padding: 20,
  },
  disputeJobInfo: {
    backgroundColor: '#F5F5F5',
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
  },
  disputeJobType: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  disputeJobDate: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  disputeJobPrice: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#34C759',
    marginTop: 4,
  },
  disputeLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  disputeInput: {
    borderWidth: 1,
    borderColor: '#E5E5EA',
    borderRadius: 12,
    padding: 16,
    fontSize: 14,
    minHeight: 120,
    color: '#333',
  },
  disputeNote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#F5F5F5',
    padding: 12,
    borderRadius: 8,
    marginTop: 16,
  },
  disputeNoteText: {
    flex: 1,
    fontSize: 13,
    color: '#666',
    marginLeft: 8,
    lineHeight: 18,
  },
  submitButton: {
    backgroundColor: '#FF9500',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 20,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
