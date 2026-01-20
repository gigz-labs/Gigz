import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  ScrollView,
  Linking,
  Platform,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { useRoute, useNavigation, RouteProp, CommonActions } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { WorkerStackParamList } from '../../navigation/WorkerNavigator';
import { subscribeToWork, updateWork, getCustomer, updateWorkerEarnings } from '../../services/database';
import { Work, Customer } from '../../types';
import { useAuth } from '../../context/AuthContext';

type ActiveJobRouteProp = RouteProp<WorkerStackParamList, 'ActiveJob'>;
type NavigationProp = NativeStackNavigationProp<WorkerStackParamList, 'ActiveJob'>;

export default function ActiveJobScreen() {
  const route = useRoute<ActiveJobRouteProp>();
  const navigation = useNavigation<NavigationProp>();
  const { jobId } = route.params;
  const { userProfile } = useAuth();
  const [job, setJob] = useState<Work | null>(null);
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const hasHandledCancellationRef = useRef(false);
  const hasHandledCompletionRef = useRef(false);

  // Set up Firestore subscription to job
  useEffect(() => {
    console.log('[ActiveJobScreen] Setting up subscription for job:', jobId);

    const unsubscribe = subscribeToWork(jobId, async (updatedJob) => {
      const timestamp = new Date().toISOString();
      console.log(`\n[ActiveJobScreen ${timestamp}] ==================== JOB UPDATE ====================`);
      console.log('[ActiveJobScreen] Status:', updatedJob?.status);
      console.log('[ActiveJobScreen] Job ID:', updatedJob?.id);
      console.log('[ActiveJobScreen] =======================================================\n');

      // Always update job and loading state first
      setJob(updatedJob);
      setLoading(false);

      // Fetch customer data if needed
      if (updatedJob && updatedJob.customerId) {
        const customerData = await getCustomer(updatedJob.customerId);
        setCustomer(customerData);
      }
    });

    return () => {
      console.log('[ActiveJobScreen] Cleaning up subscription');
      unsubscribe();
    };
  }, [jobId]);

  // Watch for job status changes and handle navigation
  useEffect(() => {
    if (!job) return;

    console.log('[ActiveJobScreen] Status change detected:', job.status);

    // Handle cancellation
    if ((job.status === 'cancelled' || job.status === 'cancelled_dispute') && !hasHandledCancellationRef.current) {
      hasHandledCancellationRef.current = true;
      console.log('[ActiveJobScreen] ========== HANDLING CANCELLATION ==========');

      const message = job.status === 'cancelled_dispute'
        ? 'The customer has denied your arrival and a dispute has been opened. Tap OK to view details.'
        : 'The customer has cancelled this job. Tap OK to view details.';

      Alert.alert(
        'Job Cancelled',
        message,
        [
          {
            text: 'OK',
            onPress: () => {
              console.log('[ActiveJobScreen] Navigating to CancellationDetails...');
              navigation.replace('CancellationDetails', { job: job });
            }
          }
        ],
        { cancelable: false }
      );
    }

    // Handle completion
    if (job.status === 'completed' && !hasHandledCompletionRef.current) {
      hasHandledCompletionRef.current = true;
      Alert.alert('Job Completed', 'Thank you for completing this job!', [
        {
          text: 'OK',
          onPress: () => {
            navigation.navigate('WorkerTabs');
          },
        },
      ]);
    }
  }, [job?.status]);

  const handleCompleteJob = async () => {
    if (!job || !userProfile) return;

    Alert.alert('Complete Job', 'Mark this job as completed?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Complete',
        onPress: async () => {
          setActionLoading(true);
          try {
            // Mark job as completed with timestamp
            await updateWork(job.id, {
              status: 'completed',
              completedAt: Date.now(),
            });

            // Add base earnings to worker's account (worker gets base hourly rate without fees/taxes)
            const baseEarnings = job.priceBreakdown?.base || 0;
            if (baseEarnings > 0) {
              await updateWorkerEarnings(userProfile.id, baseEarnings);
              console.log('[ActiveJob] Added base earnings to worker:', {
                workerId: userProfile.id,
                baseEarnings,
                calculation: `${job.priceBreakdown?.baseHourlyRate}/hr × ${job.durationOfWork}h`,
              });
            }

            // Increment jobs completed counter
            const { getWorker, updateWorker } = await import('../../services/database');
            const worker = await getWorker(userProfile.id);
            if (worker) {
              const jobsCompleted = (worker.jobsCompleted || 0) + 1;
              await updateWorker(userProfile.id, { jobsCompleted });
              console.log('[ActiveJob] Updated jobs completed:', jobsCompleted);
            }

            Alert.alert('Success', 'Job marked as completed!', [
              {
                text: 'OK',
                onPress: () => {
                  navigation.navigate('WorkerTabs');
                },
              },
            ]);
          } catch (error) {
            console.error('Error completing job:', error);
            Alert.alert('Error', 'Failed to complete job. Please try again.');
          } finally {
            setActionLoading(false);
          }
        },
      },
    ]);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading job details...</Text>
        <Text style={styles.loadingSubtext}>Please wait a moment</Text>
      </View>
    );
  }

  if (!job) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.errorText}>Job not found</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <MapView
        provider={PROVIDER_GOOGLE}
        style={styles.map}
        region={{
          latitude: job.locationOfWork.latitude,
          longitude: job.locationOfWork.longitude,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        }}
        showsUserLocation
      >
        <Marker
          coordinate={job.locationOfWork}
          title="Job Location"
          pinColor="red"
        />
        {userProfile && (userProfile as any).location && (
          <Marker
            coordinate={(userProfile as any).location}
            title="Your Location"
            pinColor="blue"
          />
        )}
      </MapView>

      <ScrollView style={styles.detailsContainer}>
        <View style={[
          styles.statusBadge,
          job.status === 'cancelled' && styles.statusBadgeCancelled,
          job.status === 'completed' && styles.statusBadgeCompleted,
        ]}>
          <Text style={styles.statusText}>
            {job.status === 'cancelled' ? '🚫 Job Cancelled by Customer' :
             job.status === 'completed' ? '✓ Job Completed' :
             job.status === 'in_progress' ? '🔄 Job In Progress' :
             job.status === 'accepted' ? '✓ Job Accepted' :
             'Active Job'}
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Job Details</Text>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Type:</Text>
            <Text style={styles.detailValue}>{job.typeOfWork}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Duration:</Text>
            <Text style={styles.detailValue}>{job.durationOfWork} hours</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Your Earnings:</Text>
            <Text style={[styles.detailValue, styles.priceHighlight]}>
              ${(job.priceBreakdown?.base || 0).toFixed(2)}
            </Text>
          </View>
        </View>

        {customer && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Customer Information</Text>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Name:</Text>
              <Text style={styles.detailValue}>{customer.name}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Phone:</Text>
              <Text style={styles.detailValue}>{customer.phoneNumber}</Text>
            </View>
          </View>
        )}

        {job.status !== 'cancelled' && (
          <TouchableOpacity
            style={[styles.button, styles.completeButton]}
            onPress={handleCompleteJob}
            disabled={actionLoading}
          >
            <Text style={styles.buttonText}>
              {actionLoading ? 'Processing...' : 'Mark as Completed'}
            </Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
  },
  loadingSubtext: {
    marginTop: 8,
    fontSize: 14,
    color: '#666',
  },
  errorText: {
    fontSize: 16,
    color: '#FF3B30',
  },
  map: {
    height: '40%',
  },
  detailsContainer: {
    flex: 1,
    padding: 20,
  },
  statusBadge: {
    backgroundColor: '#007AFF',
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
  },
  statusText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  statusBadgeCancelled: {
    backgroundColor: '#FF3B30',
  },
  statusBadgeCompleted: {
    backgroundColor: '#34C759',
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
    paddingVertical: 4,
  },
  detailLabel: {
    fontSize: 14,
    color: '#666',
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  priceHighlight: {
    color: '#34C759',
    fontSize: 16,
  },
  button: {
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
  },
  completeButton: {
    backgroundColor: '#34C759',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
});
