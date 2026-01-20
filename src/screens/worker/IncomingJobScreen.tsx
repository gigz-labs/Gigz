import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  ScrollView,
  Vibration,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { WorkerStackParamList } from '../../navigation/WorkerNavigator';
import { subscribeToWork, updateWork, getWork } from '../../services/database';
import { findClosestWorker } from '../../services/matching';
import { Work } from '../../types';
import { useAuth } from '../../context/AuthContext';
import * as Haptics from 'expo-haptics';
import { assignJobToNextWorker } from '../../services/jobOfferManagement';
import firebase from 'firebase/compat/app';
import GigzReadyRequiredModal from '../../components/GigzReadyRequiredModal';
import { isWorkerCertified } from '../../utils/gigzReadyValidation';
import { Worker } from '../../types';

type IncomingJobRouteProp = RouteProp<WorkerStackParamList, 'IncomingJob'>;
type NavigationProp = NativeStackNavigationProp<WorkerStackParamList, 'IncomingJob'>;

export default function IncomingJobScreen() {
  const route = useRoute<IncomingJobRouteProp>();
  const navigation = useNavigation<NavigationProp>();
  const { jobId } = route.params;
  const { user, userProfile } = useAuth();
  const [job, setJob] = useState<Work | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [showGigzReadyModal, setShowGigzReadyModal] = useState(false);
  const hasHandledStatusChangeRef = useRef(false);
  const [timeRemaining, setTimeRemaining] = useState<number>(15);
  const countdownIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const hasPlayedHapticRef = useRef(false);

  // Play repeating haptic feedback when job offer appears
  const hapticIntervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (job && !hasPlayedHapticRef.current) {
      hasPlayedHapticRef.current = true;
      // Start repeating haptic pattern
      playRepeatingHaptic();
    }

    return () => {
      // Clear haptic interval when component unmounts
      if (hapticIntervalRef.current) {
        clearInterval(hapticIntervalRef.current);
      }
    };
  }, [job]);

  const playRepeatingHaptic = () => {
    // Play immediately
    playJobOfferHaptic();

    // Then repeat every 1.5 seconds (EXTREMELY frequent)
    hapticIntervalRef.current = setInterval(() => {
      playJobOfferHaptic();
    }, 1500);
  };

  const stopHaptic = () => {
    if (hapticIntervalRef.current) {
      clearInterval(hapticIntervalRef.current);
      hapticIntervalRef.current = null;
    }
  };

  const playJobOfferHaptic = async () => {
    try {
      // INSANELY AGGRESSIVE PATTERN - DOUBLED POWER!
      // Using Vibration API for maximum sustained power
      // Pattern: [vibrate, pause, vibrate, pause, ...]
      // Format: [wait, vibrate, wait, vibrate, ...]

      // Ultra-aggressive burst pattern with DOUBLED durations:
      // Extra long powerful vibrations with minimal pauses
      const pattern = [
        0,    // Start immediately
        800,  // DOUBLE: Extra long vibration
        50,   // Minimal pause
        800,  // DOUBLE: Extra long vibration
        50,   // Minimal pause
        800,  // DOUBLE: Extra long vibration
        50,   // Minimal pause
        800,  // DOUBLE: Extra long vibration
        50,   // Minimal pause
        800,  // DOUBLE: Extra long vibration
        50,   // Minimal pause
        800,  // DOUBLE: Extra long vibration
        50,   // Minimal pause
        800,  // DOUBLE: Extra long vibration
        50,   // Minimal pause
        800,  // DOUBLE: Extra long vibration
        50,   // Minimal pause
        800,  // DOUBLE: Extra long vibration
        50,   // Minimal pause
        1000, // DOUBLE: Massive final vibration for maximum emphasis
      ];

      // This creates ~8 seconds of near-continuous POWERFUL vibration
      // with 10 bursts instead of 6 - DOUBLED intensity!
      Vibration.vibrate(pattern);

    } catch (error) {
      console.error('Error playing haptic feedback:', error);
    }
  };

  // Countdown timer for job offer expiration
  useEffect(() => {
    if (!job) return;

    let expirationTime: number;

    // Use offerExpiresAt if available, otherwise calculate from workerMatchedAt or current time
    if (job.offerExpiresAt) {
      expirationTime = job.offerExpiresAt;
    } else if (job.workerMatchedAt) {
      expirationTime = job.workerMatchedAt + 15000; // 15 seconds from match time
    } else {
      // Fallback: expire 15 seconds from now
      expirationTime = Date.now() + 15000;
    }

    const updateCountdown = () => {
      const now = Date.now();
      const remaining = Math.max(0, Math.ceil((expirationTime - now) / 1000));
      setTimeRemaining(remaining);

      if (remaining === 0) {
        // Offer expired - stop haptic and handle expiration
        stopHaptic();
        if (countdownIntervalRef.current) {
          clearInterval(countdownIntervalRef.current);
        }
        handleExpiration();
      }
    };

    // Update immediately
    updateCountdown();

    // Then update every second
    countdownIntervalRef.current = setInterval(updateCountdown, 1000);

    return () => {
      if (countdownIntervalRef.current) {
        clearInterval(countdownIntervalRef.current);
      }
    };
  }, [job]);

  const handleExpiration = async () => {
    if (!job) return;

    console.log(`[IncomingJob] Offer expired for job ${job.id}`);

    try {
      // Try to reassign to next worker
      const result = await assignJobToNextWorker(
        job.id,
        job.typeOfWork,
        job.locationOfWork,
        job.previouslyOfferedTo || []
      );

      if (!result.hasMoreWorkers && !result.workerId) {
        // No more workers available - mark as declined and clear workerId
        await updateWork(job.id, {
          status: 'declined',
          workerId: firebase.firestore.FieldValue.delete() as any,
        });
      }
    } catch (error) {
      console.error('[IncomingJob] Error handling expiration:', error);
    }

    // Navigate back to home
    navigation.navigate('WorkerTabs');
  };

  useEffect(() => {
    const unsubscribe = subscribeToWork(jobId, (updatedJob) => {
      // Always update job and loading state first
      setJob(updatedJob);
      setLoading(false);

      // If job was cancelled by customer, show brief alert and go back
      if (updatedJob && updatedJob.status === 'cancelled' && !hasHandledStatusChangeRef.current) {
        hasHandledStatusChangeRef.current = true;
        navigation.navigate('WorkerTabs');
        setTimeout(() => {
          Alert.alert(
            'Job No Longer Available',
            'This job request has been cancelled by the customer before you could accept it.',
            [{ text: 'OK' }]
          );
        }, 100);
        return;
      }

      // If job status changed to accepted/in_progress, navigate to active job
      if (updatedJob && (updatedJob.status === 'accepted' || updatedJob.status === 'in_progress') && !hasHandledStatusChangeRef.current) {
        hasHandledStatusChangeRef.current = true;
        navigation.replace('ActiveJob', { jobId });
        return;
      }

      // If job was reassigned to someone else, go back
      if (updatedJob && updatedJob.workerId && updatedJob.workerId !== user?.uid && !hasHandledStatusChangeRef.current) {
        hasHandledStatusChangeRef.current = true;
        navigation.navigate('WorkerTabs');
        return;
      }
    });

    return () => {
      unsubscribe();
    };
  }, [jobId]);

  const handleAccept = async () => {
    if (!job) return;

    // Check if worker is Gigz Ready certified
    const worker = userProfile as Worker;
    if (!isWorkerCertified(worker)) {
      console.log('[IncomingJobScreen] Worker not certified, showing modal');
      setShowGigzReadyModal(true);
      return;
    }

    // Stop haptic feedback
    stopHaptic();

    // Clear countdown timer
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
    }

    setActionLoading(true);
    try {
      await updateWork(job.id, {
        status: 'en_route',
        acceptedAt: Date.now(),
      });

      navigation.replace('EnRoute', { jobId: job.id });
    } catch (error) {
      console.error('Error accepting job:', error);
      Alert.alert('Error', 'Failed to accept job. Please try again.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDecline = async () => {
    if (!job) return;

    Alert.alert('Decline Job', 'Are you sure you want to decline this job?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Decline',
        style: 'destructive',
        onPress: async () => {
          // Stop haptic feedback
          stopHaptic();

          // Clear countdown timer
          if (countdownIntervalRef.current) {
            clearInterval(countdownIntervalRef.current);
          }

          setActionLoading(true);
          try {
            // Try to assign to next available worker using the offer management system
            const result = await assignJobToNextWorker(
              job.id,
              job.typeOfWork,
              job.locationOfWork,
              job.previouslyOfferedTo || []
            );

            if (!result.hasMoreWorkers && !result.workerId) {
              // No more workers available - mark as declined and clear workerId
              await updateWork(job.id, {
                status: 'declined',
                workerId: firebase.firestore.FieldValue.delete() as any,
              });
            }

            navigation.navigate('WorkerTabs');
          } catch (error) {
            console.error('Error declining job:', error);
            Alert.alert('Error', 'Failed to decline job. Please try again.');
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
      >
        <Marker
          coordinate={job.locationOfWork}
          title="Job Location"
          pinColor="red"
        />
      </MapView>

      <ScrollView style={styles.detailsContainer}>
        <View style={styles.headerContainer}>
          <Text style={styles.title}>New Job Offer</Text>
          <View style={[
            styles.countdownBadge,
            timeRemaining <= 5 && styles.countdownBadgeUrgent
          ]}>
            <Text style={[
              styles.countdownText,
              timeRemaining <= 5 && styles.countdownTextUrgent
            ]}>
              {timeRemaining}s
            </Text>
          </View>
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
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Location:</Text>
            <Text style={styles.detailValue} numberOfLines={2}>
              {job.locationOfWork.address ||
                `${job.locationOfWork.latitude.toFixed(4)}, ${job.locationOfWork.longitude.toFixed(4)}`}
            </Text>
          </View>
          {job.estimatedETA && (
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>ETA:</Text>
              <Text style={styles.detailValue}>{job.estimatedETA} minutes</Text>
            </View>
          )}
        </View>

        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[styles.button, styles.acceptButton]}
            onPress={handleAccept}
            disabled={actionLoading}
          >
            <Text style={styles.buttonText}>
              {actionLoading ? 'Processing...' : 'Accept Job'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.declineButton]}
            onPress={handleDecline}
            disabled={actionLoading}
          >
            <Text style={styles.buttonText}>
              {actionLoading ? 'Processing...' : 'Decline'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Gigz Ready Required Modal */}
      <GigzReadyRequiredModal
        visible={showGigzReadyModal}
        onClose={() => setShowGigzReadyModal(false)}
        onStartGigzReady={() => {
          setShowGigzReadyModal(false);
          // Stop haptics and timers before navigating
          stopHaptic();
          if (countdownIntervalRef.current) {
            clearInterval(countdownIntervalRef.current);
          }
          navigation.navigate('GigzReady');
        }}
      />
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
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  countdownBadge: {
    backgroundColor: '#34C759',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    minWidth: 60,
    alignItems: 'center',
  },
  countdownBadgeUrgent: {
    backgroundColor: '#FF3B30',
  },
  countdownText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  countdownTextUrgent: {
    color: '#fff',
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
    flex: 1,
    textAlign: 'right',
  },
  priceHighlight: {
    color: '#34C759',
    fontSize: 16,
  },
  buttonContainer: {
    marginTop: 20,
  },
  button: {
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
  },
  acceptButton: {
    backgroundColor: '#34C759',
  },
  declineButton: {
    backgroundColor: '#FF3B30',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
});
