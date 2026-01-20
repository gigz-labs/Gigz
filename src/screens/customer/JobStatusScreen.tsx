import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
  Modal,
  TextInput,
  Image,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { useRoute, RouteProp, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { CustomerStackParamList } from '../../navigation/CustomerNavigator';
import { subscribeToWork, subscribeToWorker, updateWork } from '../../services/database';
import { Work, Worker, WorkType, Location } from '../../types';
import { Ionicons } from '@expo/vector-icons';
import WorkerProfilePreview from '../../components/WorkerProfilePreview';
import { calculatePrice } from '../../services/pricing';
import * as ExpoLocation from 'expo-location';
import { GOOGLE_MAPS_API_KEY } from '../../config/firebase';

// Import custom worker icon
const workerIconAsset = require('../../../assets/workerIcon.png');

type JobStatusRouteProp = RouteProp<CustomerStackParamList, 'JobStatus'>;
type NavigationProp = NativeStackNavigationProp<CustomerStackParamList, 'JobStatus'>;

export default function JobStatusScreen() {
  const route = useRoute<JobStatusRouteProp>();
  const navigation = useNavigation<NavigationProp>();
  const { jobId } = route.params;
  const [job, setJob] = useState<Work | null>(null);
  const [worker, setWorker] = useState<Worker | null>(null);
  const [loading, setLoading] = useState(true);
  const [cancelLoading, setCancelLoading] = useState(false);
  const [showPolicyModal, setShowPolicyModal] = useState(false);
  const [showArrivalModal, setShowArrivalModal] = useState(false);
  const [denialReason, setDenialReason] = useState('');
  const [approvalLoading, setApprovalLoading] = useState(false);
  const [showWorkerProfileModal, setShowWorkerProfileModal] = useState(false);

  // Job modification states
  const [isEditingJob, setIsEditingJob] = useState(false);
  const [editedTypeOfWork, setEditedTypeOfWork] = useState<WorkType>('General Labour');
  const [editedDuration, setEditedDuration] = useState('');
  const [editedLocation, setEditedLocation] = useState<Location | null>(null);
  const [newPriceCalculation, setNewPriceCalculation] = useState<any>(null);
  const [showPriceInfoModal, setShowPriceInfoModal] = useState(false);
  const [modificationLoading, setModificationLoading] = useState(false);

  useEffect(() => {
    const unsubscribeJob = subscribeToWork(jobId, (updatedJob) => {
      // Navigate back to home when job is completed (before updating state)
      if (updatedJob?.status === 'completed' && job?.status !== 'completed') {
        navigation.navigate('CustomerTabs');
        return;
      }

      // Handle job declined due to no workers available
      if (updatedJob?.status === 'declined' && job?.status !== 'declined') {
        Alert.alert(
          'No Workers Available Right Now',
          `We couldn't find available workers for ${updatedJob.typeOfWork} at this time.\n\nSchedule your job in GigzPool and workers can claim it for your preferred date and time!`,
          [
            {
              text: 'Add to GigzPool',
              onPress: () => {
                // Navigate to GigzPool with pre-filled data
                navigation.navigate('CustomerTabs', {
                  screen: 'GigzPool',
                  params: {
                    workType: updatedJob.typeOfWork,
                    location: updatedJob.locationOfWork,
                    duration: updatedJob.durationOfWork,
                    price: updatedJob.price,
                  },
                } as any);
              },
            },
            {
              text: 'Try Again Later',
              style: 'cancel',
              onPress: () => navigation.navigate('CustomerTabs'),
            },
          ],
          { cancelable: false }
        );
      }

      // Handle worker arrival - show confirmation modal
      if (updatedJob?.status === 'arrived' && job?.status !== 'arrived') {
        setShowArrivalModal(true);
      }

      setJob(updatedJob);
      setLoading(false);
    });

    return () => {
      unsubscribeJob();
    };
  }, [jobId, navigation, job?.status]);

  useEffect(() => {
    if (job?.workerId) {
      const unsubscribeWorker = subscribeToWorker(job.workerId, (updatedWorker) => {
        setWorker(updatedWorker);
      });

      return () => {
        unsubscribeWorker();
      };
    }
  }, [job?.workerId]);

  const getRefundInfo = () => {
    if (!job) return { percentage: 0, amount: 0, canCancel: false };

    const status = job.status;

    // Before worker is matched - 100% refund
    if (status === 'requested' || status === 'pending_worker_response') {
      return {
        percentage: 100,
        amount: job.price,
        canCancel: true,
      };
    }

    // Worker matched - check time since worker accepted
    if (status === 'accepted' || status === 'en_route' || status === 'arrived' || status === 'in_progress') {
      // Use acceptedAt timestamp from job (set when worker accepted)
      const matchTime = job.acceptedAt || Date.now();
      const timeSinceMatch = Date.now() - matchTime;
      const oneMinute = 60 * 1000; // 60 seconds

      if (timeSinceMatch <= oneMinute) {
        // Within 1 minute: 80% refund
        return {
          percentage: 80,
          amount: job.price * 0.8,
          canCancel: true,
        };
      } else {
        // After 1 minute: No refund, but can still cancel
        // Customer must file dispute in Job History if they want a refund
        return {
          percentage: 0,
          amount: 0,
          canCancel: true,
        };
      }
    }

    return { percentage: 0, amount: 0, canCancel: false };
  };

  const handleApproveArrival = async () => {
    if (!job) return;

    setApprovalLoading(true);
    try {
      await updateWork(jobId, {
        status: 'in_progress',
        customerApprovedArrival: true,
      });
      setShowArrivalModal(false);
    } catch (error) {
      console.error('Error approving arrival:', error);
      Alert.alert('Error', 'Failed to approve arrival. Please try again.');
    } finally {
      setApprovalLoading(false);
    }
  };

  const handleDenyArrival = async () => {
    if (!job || !denialReason.trim()) {
      Alert.alert('Reason Required', 'Please provide a reason for denying the worker\'s arrival.');
      return;
    }

    setApprovalLoading(true);
    try {
      // Create dispute
      await updateWork(jobId, {
        status: 'cancelled_dispute',
        cancelledAt: Date.now(),
        paymentOnHold: true,
        disputeStatus: 'pending',
        disputeReason: denialReason,
        disputeDate: Date.now(),
      });

      setShowArrivalModal(false);
      Alert.alert(
        'Dispute Opened',
        'A dispute has been opened and payment is on hold. Our team will review this case.',
        [{ text: 'OK', onPress: () => navigation.navigate('CustomerTabs') }]
      );
    } catch (error) {
      console.error('Error denying arrival:', error);
      Alert.alert('Error', 'Failed to process denial. Please try again.');
    } finally {
      setApprovalLoading(false);
    }
  };

  const handleChatPress = () => {
    if (!job?.workerId) return;

    // Close the worker profile modal
    setShowWorkerProfileModal(false);

    // Navigate to chat screen
    navigation.navigate('JobChat', {
      jobId: jobId,
      workerId: job.workerId,
    });
  };

  const handleStartEditJob = () => {
    if (!job) return;
    setEditedTypeOfWork(job.typeOfWork);
    setEditedDuration(job.durationOfWork.toString());
    setEditedLocation(job.locationOfWork);
    setIsEditingJob(true);
  };

  const handleCancelEdit = () => {
    setIsEditingJob(false);
    setNewPriceCalculation(null);
  };

  const handleLocationChange = async () => {
    try {
      const { status } = await ExpoLocation.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Location permission is required to change the job location.');
        return;
      }

      const location = await ExpoLocation.getCurrentPositionAsync({});
      const latitude = location.coords.latitude;
      const longitude = location.coords.longitude;

      // Reverse geocode to get address
      let address = '';
      try {
        const response = await fetch(
          `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&result_type=street_address|premise|subpremise&key=${GOOGLE_MAPS_API_KEY}`
        );
        const data = await response.json();
        if (data.results && data.results.length > 0) {
          address = data.results[0].formatted_address;
        }
      } catch (geocodeError) {
        console.error('Error reverse geocoding:', geocodeError);
        // Continue without address - it's optional
      }

      const newLocation: Location = {
        latitude,
        longitude,
        address,
      };

      setEditedLocation(newLocation);
      Alert.alert('Location Updated', 'Job location has been updated to your current location.');
    } catch (error) {
      console.error('Error getting location:', error);
      Alert.alert('Error', 'Failed to get your location. Please try again.');
    }
  };

  const calculateNewPrice = () => {
    if (!editedDuration || isNaN(Number(editedDuration)) || Number(editedDuration) <= 0) {
      Alert.alert('Invalid Duration', 'Please enter a valid duration in hours.');
      return;
    }

    const duration = Number(editedDuration);
    const newCalculation = calculatePrice(editedTypeOfWork, duration);
    setNewPriceCalculation(newCalculation);

    // Check if price is lower than original
    if (job && newCalculation.total < job.price) {
      Alert.alert(
        'Invalid Modification',
        'You cannot reduce the price of the job. You can only keep the same price or increase it by adding more hours or changing to a higher-priced service.'
      );
      setNewPriceCalculation(null);
    }
  };

  const handleConfirmChanges = async () => {
    if (!job || !newPriceCalculation || !editedLocation) return;

    const duration = Number(editedDuration);
    const priceDifference = newPriceCalculation.total - job.price;

    // Validate that price hasn't decreased
    if (priceDifference < 0) {
      Alert.alert('Error', 'Cannot reduce the price of the job.');
      return;
    }

    Alert.alert(
      'Confirm Job Changes',
      priceDifference > 0
        ? `The new total is $${newPriceCalculation.total.toFixed(2)}. An additional $${priceDifference.toFixed(2)} will be charged to your card. Do you want to proceed?`
        : `The job details will be updated. No additional charge. Do you want to proceed?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          onPress: async () => {
            setModificationLoading(true);
            try {
              // Process additional payment if price increased
              if (priceDifference > 0) {
                // Here you would integrate with your payment processor
                // For now, we'll simulate a successful payment
                console.log(`Processing additional payment of $${priceDifference.toFixed(2)}`);
                // await processPayment(priceDifference);
              }

              // Update the job in Firestore
              await updateWork(jobId, {
                typeOfWork: editedTypeOfWork,
                durationOfWork: duration,
                locationOfWork: editedLocation,
                price: newPriceCalculation.total,
                priceBreakdown: {
                  baseHourlyRate: newPriceCalculation.baseHourlyRate,
                  base: newPriceCalculation.base,
                  serviceFee: newPriceCalculation.serviceFee,
                  bookingFee: newPriceCalculation.bookingFee,
                  subTotal: newPriceCalculation.subTotal,
                  tax: newPriceCalculation.tax,
                  total: newPriceCalculation.total,
                },
              });

              Alert.alert(
                'Success',
                priceDifference > 0
                  ? `Job updated successfully! Additional payment of $${priceDifference.toFixed(2)} has been processed.`
                  : 'Job updated successfully!'
              );

              setIsEditingJob(false);
              setNewPriceCalculation(null);
            } catch (error) {
              console.error('Error updating job:', error);
              Alert.alert('Error', 'Failed to update job. Please try again.');
            } finally {
              setModificationLoading(false);
            }
          },
        },
      ]
    );
  };

  const handleCancel = () => {
    const refundInfo = getRefundInfo();

    if (!refundInfo.canCancel) {
      Alert.alert(
        'Cannot Cancel',
        'This job cannot be cancelled at this stage. If you have a valid reason for cancellation, please visit Job History to submit a dispute.',
        [{ text: 'OK' }]
      );
      return;
    }

    // Special handling for 0% refund (after 1 minute)
    if (refundInfo.percentage === 0) {
      Alert.alert(
        'Refund Window Passed',
        'The refund window has passed. You can still cancel, but you will not receive a refund.\n\nWould you like to modify the job details instead (change hours, service type, or location)?',
        [
          { text: 'Modify Job Details', onPress: () => handleStartEditJob() },
          { text: 'Keep Job', style: 'cancel' },
          {
            text: 'Cancel Without Refund',
            style: 'destructive',
            onPress: () => {
              Alert.alert(
                'Confirm Cancellation',
                'Are you sure you want to cancel? You will NOT receive any refund.\n\nIf you have a valid reason for cancellation (worker issue, incorrect service, etc.), you can dispute this in Job History after cancelling.',
                [
                  { text: 'Go Back', style: 'cancel' },
                  {
                    text: 'Cancel Job',
                    style: 'destructive',
                    onPress: async () => {
                      setCancelLoading(true);
                      try {
                        await updateWork(jobId, {
                          status: 'cancelled',
                          cancelledAt: Date.now(),
                          refundAmount: 0,
                          refundPercentage: 0,
                        });
                        Alert.alert(
                          'Job Cancelled',
                          'Your job has been cancelled with no refund. If you believe this cancellation was necessary due to circumstances beyond your control, you can submit a dispute in Job History for review.',
                          [{ text: 'OK', onPress: () => navigation.navigate('CustomerTabs') }]
                        );
                      } catch (error) {
                        console.error('Error cancelling job:', error);
                        Alert.alert('Error', 'Failed to cancel job. Please try again.');
                      } finally {
                        setCancelLoading(false);
                      }
                    },
                  },
                ]
              );
            },
          },
        ]
      );
      return;
    }

    // Standard refund flow (100% or 80%)
    const message = refundInfo.percentage === 100
      ? `You will receive a full refund of $${refundInfo.amount.toFixed(2)}.`
      : `You will receive an ${refundInfo.percentage}% refund of $${refundInfo.amount.toFixed(2)}. A 20% fee is charged because a worker has already been assigned.`;

    Alert.alert(
      'Cancel Job?',
      message,
      [
        { text: 'Keep Job', style: 'cancel' },
        {
          text: 'Cancel Job',
          style: 'destructive',
          onPress: async () => {
            setCancelLoading(true);
            try {
              await updateWork(jobId, {
                status: 'cancelled',
                cancelledAt: Date.now(),
                refundAmount: refundInfo.amount,
                refundPercentage: refundInfo.percentage,
              });
              Alert.alert(
                'Job Cancelled',
                `Your refund of $${refundInfo.amount.toFixed(2)} will be processed within 3-5 business days.`,
                [{ text: 'OK', onPress: () => navigation.navigate('CustomerTabs') }]
              );
            } catch (error) {
              console.error('Error cancelling job:', error);
              Alert.alert('Error', 'Failed to cancel job. Please try again.');
            } finally {
              setCancelLoading(false);
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading job details...</Text>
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

  const getStatusText = () => {
    const workerName = worker?.name || 'Worker';

    switch (job.status) {
      case 'requested':
        return 'Finding a worker...';
      case 'pending_worker_response':
        return 'Waiting for worker to accept...';
      case 'accepted':
        return 'Worker accepted your request';
      case 'en_route':
        return `${workerName} is on their way!`;
      case 'arrived':
        return `${workerName} has arrived`;
      case 'in_progress':
        return 'Job in progress';
      case 'completed':
        return 'Job completed';
      case 'cancelled':
        return 'Job cancelled';
      case 'cancelled_dispute':
        return 'Job cancelled - Dispute opened';
      case 'declined':
        return 'No workers available';
      default:
        return job.status;
    }
  };

  const getStatusColor = () => {
    switch (job.status) {
      case 'requested':
      case 'pending_worker_response':
        return '#FF9500';
      case 'accepted':
      case 'en_route':
      case 'arrived':
      case 'in_progress':
        return '#007AFF';
      case 'completed':
        return '#34C759';
      case 'cancelled':
      case 'cancelled_dispute':
      case 'declined':
        return '#FF3B30';
      default:
        return '#666';
    }
  };

  const refundInfo = getRefundInfo();
  const showCancelButton = job.status !== 'completed' && job.status !== 'cancelled' && job.status !== 'cancelled_dispute' && job.status !== 'declined';

  return (
    <View style={styles.container}>
      {/* Worker Arrival Confirmation Modal */}
      <Modal
        visible={showArrivalModal}
        transparent
        animationType="slide"
        onRequestClose={() => {}}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.arrivalModal}>
            <View style={styles.arrivalHeader}>
              <Ionicons name="checkmark-circle" size={60} color="#34C759" />
              <Text style={styles.arrivalTitle}>
                {worker?.name || 'Worker'} has arrived!
              </Text>
              <Text style={styles.arrivalSubtitle}>
                {worker?.name || 'The worker'} is ready to work. Are you ready?
              </Text>
            </View>

            <View style={styles.arrivalActions}>
              <TouchableOpacity
                style={[styles.approveButton, approvalLoading && styles.buttonDisabled]}
                onPress={handleApproveArrival}
                disabled={approvalLoading}
              >
                {approvalLoading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <>
                    <Ionicons name="checkmark" size={24} color="#fff" />
                    <Text style={styles.approveButtonText}>Approve</Text>
                  </>
                )}
              </TouchableOpacity>

              <View style={styles.denySection}>
                <Text style={styles.denySectionLabel}>Not ready? Please explain:</Text>
                <TextInput
                  style={styles.denialInput}
                  placeholder="e.g., Wrong location, haven't prepared, etc."
                  placeholderTextColor="#999"
                  value={denialReason}
                  onChangeText={setDenialReason}
                  multiline
                  numberOfLines={3}
                  textAlignVertical="top"
                />
                <TouchableOpacity
                  style={[styles.denyButton, approvalLoading && styles.buttonDisabled]}
                  onPress={handleDenyArrival}
                  disabled={approvalLoading || !denialReason.trim()}
                >
                  {approvalLoading ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <>
                      <Ionicons name="close" size={24} color="#fff" />
                      <Text style={styles.denyButtonText}>Deny & Open Dispute</Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </Modal>

      {/* Worker Profile Modal */}
      {worker && (
        <WorkerProfilePreview
          worker={worker}
          visible={showWorkerProfileModal}
          onClose={() => setShowWorkerProfileModal(false)}
          onChatPress={handleChatPress}
        />
      )}

      {/* Price Info Modal */}
      <Modal
        visible={showPriceInfoModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowPriceInfoModal(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowPriceInfoModal(false)}
        >
          <TouchableOpacity activeOpacity={1} onPress={() => {}}>
            <View style={styles.policyModal}>
            <View style={styles.policyHeader}>
              <Text style={styles.policyTitle}>How Changes Affect Price</Text>
              <TouchableOpacity onPress={() => setShowPriceInfoModal(false)}>
                <Ionicons name="close" size={24} color="#000" />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.policyContent}>
              <View style={styles.policySection}>
                <Text style={styles.policySectionTitle}>Service Type</Text>
                <Text style={styles.policyText}>
                  Different services have different hourly rates:
                </Text>
                <Text style={styles.policyBullet}>• General Labour: $18/hour</Text>
                <Text style={styles.policyBullet}>• Moving help: $20/hour</Text>
                <Text style={styles.policyText}>
                  Switching to a more expensive service type will increase the total price.
                </Text>
              </View>

              <View style={styles.policySection}>
                <Text style={styles.policySectionTitle}>Duration</Text>
                <Text style={styles.policyText}>
                  Adding more hours to the job will increase the price based on the hourly rate for the selected service type.
                </Text>
              </View>

              <View style={styles.policySection}>
                <Text style={styles.policySectionTitle}>Additional Fees</Text>
                <Text style={styles.policyText}>
                  All jobs include:
                </Text>
                <Text style={styles.policyBullet}>• 15% Service Fee (calculated on base price)</Text>
                <Text style={styles.policyBullet}>• $5.00 Booking Fee</Text>
                <Text style={styles.policyBullet}>• 13% Tax (Ontario HST)</Text>
              </View>

              <View style={styles.policySection}>
                <Text style={styles.policySectionTitle}>Price Changes</Text>
                <Text style={styles.policyText}>
                  You can only modify the job in ways that keep the same price or increase it. You cannot reduce the price to get a partial refund.
                </Text>
                <Text style={styles.policyText}>
                  If the new price is higher, the additional amount will be charged to your payment method on file when you confirm the changes.
                </Text>
              </View>

              <View style={styles.policyNote}>
                <Ionicons name="information-circle" size={20} color="#666" />
                <Text style={styles.policyNoteText}>
                  The worker will be notified of any changes to the job details and updated pricing.
                </Text>
              </View>
            </ScrollView>
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>

      {/* Cancellation Policy Modal */}
      <Modal
        visible={showPolicyModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowPolicyModal(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowPolicyModal(false)}
        >
          <TouchableOpacity activeOpacity={1} onPress={() => {}}>
            <View style={styles.policyModal}>
            <View style={styles.policyHeader}>
              <Text style={styles.policyTitle}>Cancellation Policy</Text>
              <TouchableOpacity onPress={() => setShowPolicyModal(false)}>
                <Ionicons name="close" size={24} color="#000" />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.policyContent}>
              <View style={styles.policySection}>
                <View style={styles.policyBadge100}>
                  <Text style={styles.policyBadgeText}>100% Refund</Text>
                </View>
                <Text style={styles.policyText}>
                  Cancel anytime before a worker is matched to receive a full refund.
                </Text>
              </View>
              <View style={styles.policySection}>
                <View style={styles.policyBadge80}>
                  <Text style={styles.policyBadgeText}>80% Refund</Text>
                </View>
                <Text style={styles.policyText}>
                  Cancel within 1 minute after a worker accepts your job. A 20% fee compensates the worker for their time.
                </Text>
              </View>
              <View style={styles.policySection}>
                <View style={styles.policyBadge0}>
                  <Text style={styles.policyBadgeText}>No Refund</Text>
                </View>
                <Text style={styles.policyText}>
                  After 1 minute of worker acceptance, cancellations are not eligible for automatic refunds. You may submit a dispute in Job History if you have a valid reason.
                </Text>
              </View>
              <View style={styles.policyNote}>
                <Ionicons name="information-circle" size={20} color="#666" />
                <Text style={styles.policyNoteText}>
                  Refunds are typically processed within 3-5 business days.
                </Text>
              </View>
            </ScrollView>
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>

      {worker && (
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
            title="Work Location"
            pinColor="red"
          />
          {worker.location && (
            <Marker
              coordinate={worker.location}
              title={`${worker.name} (Worker)`}
              anchor={{ x: 0.5, y: 0.5 }}
              onPress={() => setShowWorkerProfileModal(true)}
            >
              <Image
                source={workerIconAsset}
                style={{ width: 44, height: 44, backgroundColor: 'transparent' }}
                resizeMode="contain"
              />
            </Marker>
          )}
        </MapView>
      )}

      <ScrollView style={styles.detailsContainer} showsVerticalScrollIndicator={false}>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor() }]}>
          <Text style={styles.statusText}>{getStatusText()}</Text>
        </View>

        {/* Worker Information - First */}
        {worker && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Your Worker</Text>
            <View style={styles.workerInfoContainer}>
              <TouchableOpacity
                style={styles.workerProfileSection}
                onPress={() => setShowWorkerProfileModal(true)}
                activeOpacity={0.7}
              >
                {worker.profilePicture ? (
                  <Image
                    source={{ uri: worker.profilePicture }}
                    style={styles.workerProfileImage}
                  />
                ) : (
                  <View style={styles.workerProfileImagePlaceholder}>
                    <Ionicons name="person" size={32} color="#007AFF" />
                  </View>
                )}
                <View style={styles.workerNameSection}>
                  <Text style={styles.workerNameText}>{worker.name}</Text>
                  <View style={styles.workerRatingRow}>
                    <Ionicons name="star" size={14} color="#FFD700" />
                    <Text style={styles.workerRatingText}>
                      {worker.rating ? worker.rating.toFixed(1) : 'New'}
                    </Text>
                  </View>
                </View>
                <Ionicons name="chevron-forward" size={20} color="#C7C7CC" style={{ marginLeft: 8 }} />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.quickChatButton}
                onPress={handleChatPress}
              >
                <Ionicons name="chatbubble" size={20} color="#007AFF" />
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Job Details - Second */}
        <View style={styles.card}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Job Details</Text>
            {!isEditingJob && job.status !== 'completed' && job.status !== 'cancelled' && job.status !== 'cancelled_dispute' && (
              <TouchableOpacity onPress={handleStartEditJob} style={styles.editButton}>
                <Ionicons name="create-outline" size={20} color="#007AFF" />
                <Text style={styles.editButtonText}>Edit</Text>
              </TouchableOpacity>
            )}
          </View>

          {!isEditingJob ? (
            <>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Type:</Text>
                <Text style={styles.detailValue}>{job.typeOfWork}</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Duration:</Text>
                <Text style={styles.detailValue}>{job.durationOfWork} hours</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Price:</Text>
                <Text style={styles.detailValue}>${job.price.toFixed(2)}</Text>
              </View>
              {job.estimatedETA && (
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>ETA:</Text>
                  <Text style={styles.detailValue}>{job.estimatedETA} minutes</Text>
                </View>
              )}
            </>
          ) : (
            <>
              {/* Edit Mode */}
              <View style={styles.editField}>
                <Text style={styles.editLabel}>Service Type:</Text>
                <View style={styles.workTypeButtons}>
                  <TouchableOpacity
                    style={[
                      styles.workTypeButton,
                      editedTypeOfWork === 'General Labour' && styles.workTypeButtonSelected,
                    ]}
                    onPress={() => setEditedTypeOfWork('General Labour')}
                  >
                    <Text
                      style={[
                        styles.workTypeButtonText,
                        editedTypeOfWork === 'General Labour' && styles.workTypeButtonTextSelected,
                      ]}
                    >
                      General Labour ($18/hr)
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      styles.workTypeButton,
                      editedTypeOfWork === 'Moving help' && styles.workTypeButtonSelected,
                    ]}
                    onPress={() => setEditedTypeOfWork('Moving help')}
                  >
                    <Text
                      style={[
                        styles.workTypeButtonText,
                        editedTypeOfWork === 'Moving help' && styles.workTypeButtonTextSelected,
                      ]}
                    >
                      Moving help ($20/hr)
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.editField}>
                <Text style={styles.editLabel}>Duration (hours):</Text>
                <TextInput
                  style={styles.editInput}
                  value={editedDuration}
                  onChangeText={setEditedDuration}
                  keyboardType="decimal-pad"
                  placeholder="Enter hours"
                />
              </View>

              <View style={styles.editField}>
                <Text style={styles.editLabel}>Location:</Text>
                <TouchableOpacity style={styles.locationButton} onPress={handleLocationChange}>
                  <Ionicons name="location" size={20} color="#007AFF" />
                  <Text style={styles.locationButtonText}>Update to Current Location</Text>
                </TouchableOpacity>
                {editedLocation && (
                  <Text style={styles.locationText}>
                    {editedLocation.address ||
                      `${editedLocation.latitude.toFixed(4)}, ${editedLocation.longitude.toFixed(4)}`}
                  </Text>
                )}
              </View>

              <TouchableOpacity
                style={styles.calculateButton}
                onPress={calculateNewPrice}
                disabled={modificationLoading}
              >
                <Text style={styles.calculateButtonText}>Calculate New Price</Text>
              </TouchableOpacity>

              {newPriceCalculation && (
                <View style={styles.newPriceContainer}>
                  <Text style={styles.newPriceTitle}>New Price Breakdown:</Text>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Base:</Text>
                    <Text style={styles.detailValue}>${newPriceCalculation.base.toFixed(2)}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Service Fee:</Text>
                    <Text style={styles.detailValue}>${newPriceCalculation.serviceFee.toFixed(2)}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Booking Fee:</Text>
                    <Text style={styles.detailValue}>${newPriceCalculation.bookingFee.toFixed(2)}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Tax:</Text>
                    <Text style={styles.detailValue}>${newPriceCalculation.tax.toFixed(2)}</Text>
                  </View>
                  <View style={[styles.detailRow, styles.totalRow]}>
                    <Text style={styles.totalLabel}>New Total:</Text>
                    <Text style={styles.totalValue}>${newPriceCalculation.total.toFixed(2)}</Text>
                  </View>
                  <View style={[styles.detailRow, styles.differenceRow]}>
                    <Text style={styles.differenceLabel}>Additional Charge:</Text>
                    <Text style={styles.differenceValue}>
                      ${(newPriceCalculation.total - job.price).toFixed(2)}
                    </Text>
                  </View>
                </View>
              )}

              {newPriceCalculation && (
                <>
                  <TouchableOpacity
                    style={styles.infoButton}
                    onPress={() => setShowPriceInfoModal(true)}
                  >
                    <Ionicons name="information-circle-outline" size={18} color="#007AFF" />
                    <Text style={styles.infoButtonText}>Learn more on how changes can affect the job's price</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.confirmButton, modificationLoading && styles.buttonDisabled]}
                    onPress={handleConfirmChanges}
                    disabled={modificationLoading}
                  >
                    {modificationLoading ? (
                      <ActivityIndicator color="#fff" />
                    ) : (
                      <Text style={styles.confirmButtonText}>Confirm Changes</Text>
                    )}
                  </TouchableOpacity>
                </>
              )}

              <TouchableOpacity
                style={styles.cancelEditButton}
                onPress={handleCancelEdit}
                disabled={modificationLoading}
              >
                <Text style={styles.cancelEditButtonText}>Cancel</Text>
              </TouchableOpacity>
            </>
          )}
        </View>

        {/* Price Breakdown - Third */}
        {job.priceBreakdown && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Payment Details</Text>
            <View style={styles.priceBreakdownContainer}>
              <View style={styles.priceRow}>
                <Text style={styles.priceLabel}>Base Rate</Text>
                <Text style={styles.priceValue}>${job.priceBreakdown.base.toFixed(2)}</Text>
              </View>
              <View style={styles.priceRow}>
                <Text style={styles.priceLabel}>Service Fee</Text>
                <Text style={styles.priceValue}>${job.priceBreakdown.serviceFee.toFixed(2)}</Text>
              </View>
              <View style={styles.priceRow}>
                <Text style={styles.priceLabel}>Booking Fee</Text>
                <Text style={styles.priceValue}>${job.priceBreakdown.bookingFee.toFixed(2)}</Text>
              </View>
              <View style={styles.priceRow}>
                <Text style={styles.priceLabel}>Tax (HST)</Text>
                <Text style={styles.priceValue}>${job.priceBreakdown.tax.toFixed(2)}</Text>
              </View>
              <View style={styles.priceDivider} />
              <View style={styles.priceRow}>
                <Text style={styles.priceTotalLabel}>Total</Text>
                <Text style={styles.priceTotalValue}>${job.priceBreakdown.total.toFixed(2)}</Text>
              </View>
            </View>
          </View>
        )}

        {/* Cancel Section */}
        {showCancelButton && (
          <View style={styles.cancelSection}>
            <TouchableOpacity
              style={styles.policyButton}
              onPress={() => setShowPolicyModal(true)}
            >
              <Ionicons name="information-circle-outline" size={18} color="#007AFF" />
              <Text style={styles.policyButtonText}>Cancellation Policy</Text>
            </TouchableOpacity>

            {refundInfo.percentage === 0 && refundInfo.canCancel && (
              <View style={styles.noRefundInfo}>
                <Text style={styles.noRefundInfoText}>
                  Refund window has passed - No refund available
                </Text>
                <Text style={styles.noRefundInfoSubtext}>
                  Consider modifying job details instead, or cancel without refund
                </Text>
              </View>
            )}

            {!refundInfo.canCancel && (
              <View style={styles.noRefundInfo}>
                <Text style={styles.noRefundInfoText}>
                  This job cannot be cancelled at this stage
                </Text>
              </View>
            )}

            <TouchableOpacity
              style={styles.cancelButton}
              onPress={handleCancel}
              disabled={cancelLoading}
            >
              {cancelLoading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.cancelButtonText}>Cancel Job</Text>
              )}
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  errorText: {
    fontSize: 16,
    color: '#FF3B30',
  },
  map: {
    height: '35%',
  },
  detailsContainer: {
    flex: 1,
    backgroundColor: '#F8F9FA',
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  statusBadge: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statusText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'center',
    letterSpacing: 0.3,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000',
    marginBottom: 16,
    letterSpacing: 0.2,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 12,
    color: '#000',
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
  },
  detailLabel: {
    fontSize: 15,
    color: '#666',
    fontWeight: '500',
  },
  detailValue: {
    fontSize: 15,
    fontWeight: '600',
    color: '#000',
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: '#ddd',
    paddingTop: 8,
    marginTop: 8,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  totalValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  // Cancel Section
  cancelSection: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  policyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  policyButtonText: {
    color: '#007AFF',
    fontSize: 14,
    marginLeft: 6,
  },
  refundInfo: {
    backgroundColor: '#E8F5E9',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  refundInfoText: {
    color: '#2E7D32',
    fontSize: 14,
    textAlign: 'center',
    fontWeight: '600',
  },
  noRefundInfo: {
    backgroundColor: '#FFF3E0',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  noRefundInfoText: {
    color: '#E65100',
    fontSize: 14,
    textAlign: 'center',
    fontWeight: '600',
  },
  noRefundInfoSubtext: {
    color: '#E65100',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 4,
  },
  cancelButton: {
    backgroundColor: '#FF3B30',
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    shadowColor: '#FF3B30',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 4,
  },
  cancelButtonDisabled: {
    backgroundColor: '#999',
    shadowOpacity: 0,
  },
  cancelButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  // Policy Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  policyModal: {
    backgroundColor: '#fff',
    borderRadius: 16,
    width: '100%',
    maxHeight: '80%',
  },
  policyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  policyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  policyContent: {
    padding: 20,
  },
  policySection: {
    marginBottom: 24,
  },
  policyBadge100: {
    backgroundColor: '#34C759',
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginBottom: 8,
  },
  policyBadge80: {
    backgroundColor: '#FF9500',
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginBottom: 8,
  },
  policyBadge0: {
    backgroundColor: '#FF3B30',
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginBottom: 8,
  },
  policyBadgeText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  policyText: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
  },
  policyNote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#F5F5F5',
    padding: 12,
    borderRadius: 8,
    marginTop: 8,
  },
  policyNoteText: {
    flex: 1,
    fontSize: 13,
    color: '#666',
    marginLeft: 8,
    lineHeight: 18,
  },
  // Arrival Modal Styles
  arrivalModal: {
    backgroundColor: '#fff',
    borderRadius: 20,
    width: '90%',
    maxWidth: 400,
    paddingVertical: 30,
    paddingHorizontal: 24,
  },
  arrivalHeader: {
    alignItems: 'center',
    marginBottom: 24,
  },
  arrivalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#000',
    marginTop: 16,
    textAlign: 'center',
  },
  arrivalSubtitle: {
    fontSize: 16,
    color: '#666',
    marginTop: 8,
    textAlign: 'center',
  },
  arrivalActions: {
    gap: 16,
  },
  approveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#34C759',
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
  },
  approveButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
  },
  denySection: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E5EA',
  },
  denySectionLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginBottom: 8,
  },
  denialInput: {
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    color: '#000',
    minHeight: 80,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  denyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FF3B30',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  denyButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  // Job Modification Styles
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F0F7FF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  editButtonText: {
    color: '#007AFF',
    fontSize: 14,
    fontWeight: '700',
  },
  editField: {
    marginBottom: 16,
  },
  editLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
    fontWeight: '600',
  },
  workTypeButtons: {
    flexDirection: 'column',
    gap: 8,
  },
  workTypeButton: {
    borderWidth: 1,
    borderColor: '#007AFF',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  workTypeButtonSelected: {
    backgroundColor: '#007AFF',
  },
  workTypeButtonText: {
    color: '#007AFF',
    fontSize: 14,
    fontWeight: '600',
  },
  workTypeButtonTextSelected: {
    color: '#fff',
  },
  editInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#fafafa',
  },
  locationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    backgroundColor: '#F0F7FF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#007AFF',
  },
  locationButtonText: {
    color: '#007AFF',
    fontSize: 14,
    fontWeight: '600',
  },
  locationText: {
    marginTop: 8,
    fontSize: 12,
    color: '#666',
  },
  calculateButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 8,
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 4,
  },
  calculateButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  newPriceContainer: {
    backgroundColor: '#F8F9FA',
    padding: 16,
    borderRadius: 8,
    marginTop: 16,
    borderWidth: 1,
    borderColor: '#E5E5EA',
  },
  newPriceTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 12,
  },
  differenceRow: {
    borderTopWidth: 1,
    borderTopColor: '#007AFF',
    paddingTop: 8,
    marginTop: 8,
  },
  differenceLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  differenceValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  infoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
    gap: 6,
  },
  infoButtonText: {
    color: '#007AFF',
    fontSize: 13,
  },
  confirmButton: {
    backgroundColor: '#34C759',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 16,
    shadowColor: '#34C759',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 4,
  },
  confirmButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  cancelEditButton: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 12,
  },
  cancelEditButtonText: {
    color: '#666',
    fontSize: 16,
    fontWeight: '600',
  },
  policySectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 8,
  },
  policyBullet: {
    fontSize: 14,
    color: '#333',
    marginLeft: 8,
    marginBottom: 4,
  },
  // Modern Worker Info Styles
  workerInfoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  workerProfileSection: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  workerProfileImage: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#F0F0F0',
  },
  workerProfileImagePlaceholder: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#F0F7FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  workerNameSection: {
    marginLeft: 14,
    flex: 1,
  },
  workerNameText: {
    fontSize: 17,
    fontWeight: '700',
    color: '#000',
    marginBottom: 4,
  },
  workerRatingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  workerRatingText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '600',
  },
  quickChatButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#F0F7FF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#007AFF',
  },
  // Modern Payment Styles
  priceBreakdownContainer: {
    gap: 12,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  priceLabel: {
    fontSize: 15,
    color: '#666',
    fontWeight: '500',
  },
  priceValue: {
    fontSize: 15,
    color: '#000',
    fontWeight: '600',
  },
  priceDivider: {
    height: 1,
    backgroundColor: '#E5E5EA',
    marginVertical: 8,
  },
  priceTotalLabel: {
    fontSize: 17,
    color: '#000',
    fontWeight: '700',
  },
  priceTotalValue: {
    fontSize: 20,
    color: '#000',
    fontWeight: '700',
  },
});
