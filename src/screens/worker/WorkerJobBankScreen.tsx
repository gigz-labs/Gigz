import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
  Dimensions,
  Modal,
  TextInput,
  Alert,
  ActivityIndicator,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { Work, Worker, WorkType } from '../../types';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { WorkerStackParamList } from '../../navigation/WorkerNavigator';
import GigzReadyRequiredModal from '../../components/GigzReadyRequiredModal';
import { isWorkerCertified } from '../../utils/gigzReadyValidation';
import {
  subscribeToAvailableGigzPoolJobs,
  subscribeToWorkerScheduledJobs,
  confirmGigzPoolJob,
  hideGigzPoolJob,
  unhideGigzPoolJob,
  workerCancelGigzPoolJob,
  getHiddenGigzPoolJobs,
  revealAddress,
} from '../../services/gigzPoolService';

const { width, height } = Dimensions.get('window');

// Helper function to calculate worker earnings
const calculateWorkerEarnings = (job: Work): number => {
  // If priceBreakdown exists, use the base amount (what worker earns)
  if (job.priceBreakdown?.base) {
    return job.priceBreakdown.base;
  }

  // Otherwise calculate from hourly rate * duration
  const hourlyRates: Record<WorkType, number> = {
    'Moving help': 20,
    'General Labour': 18,
  };

  const hourlyRate = hourlyRates[job.typeOfWork];
  return hourlyRate * job.durationOfWork;
};

type TabType = 'available' | 'schedule';
type NavigationProp = NativeStackNavigationProp<WorkerStackParamList>;

export default function WorkerJobBankScreen() {
  const { userProfile } = useAuth();
  const worker = userProfile as Worker;
  const navigation = useNavigation<NavigationProp>();

  // Tab state
  const [selectedTab, setSelectedTab] = useState<TabType>('available');

  // Available jobs
  const [availableJobs, setAvailableJobs] = useState<Work[]>([]);
  const [filteredJobs, setFilteredJobs] = useState<Work[]>([]);
  const [loadingAvailable, setLoadingAvailable] = useState(true);

  // My schedule jobs
  const [scheduledJobs, setScheduledJobs] = useState<Work[]>([]);
  const [loadingScheduled, setLoadingScheduled] = useState(true);

  // Filter state
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [filterWorkType, setFilterWorkType] = useState<WorkType | null>(null);
  const [filterDateFrom, setFilterDateFrom] = useState<Date | null>(null);
  const [filterDateTo, setFilterDateTo] = useState<Date | null>(null);

  // Hidden jobs
  const [showHiddenJobs, setShowHiddenJobs] = useState(false);
  const [hiddenJobs, setHiddenJobs] = useState<Work[]>([]);
  const [loadingHidden, setLoadingHidden] = useState(false);

  // Job details modal
  const [selectedJob, setSelectedJob] = useState<Work | null>(null);
  const [showJobDetailsModal, setShowJobDetailsModal] = useState(false);

  // Loading states
  const [confirming, setConfirming] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  // Gigz Ready modal
  const [showGigzReadyModal, setShowGigzReadyModal] = useState(false);

  // Subscribe to available jobs
  useEffect(() => {
    if (!worker?.id) return;

    setLoadingAvailable(true);
    const unsubscribe = subscribeToAvailableGigzPoolJobs(worker.id, (jobs) => {
      setAvailableJobs(jobs);
      setFilteredJobs(jobs);
      setLoadingAvailable(false);
    });

    return () => unsubscribe();
  }, [worker?.id]);

  // Subscribe to scheduled jobs
  useEffect(() => {
    if (!worker?.id) return;

    setLoadingScheduled(true);
    const unsubscribe = subscribeToWorkerScheduledJobs(worker.id, (jobs) => {
      setScheduledJobs(jobs);
      setLoadingScheduled(false);
    });

    return () => unsubscribe();
  }, [worker?.id]);

  // Apply filters
  useEffect(() => {
    let filtered = [...availableJobs];

    if (filterWorkType) {
      filtered = filtered.filter((job) => job.typeOfWork === filterWorkType);
    }

    if (filterDateFrom) {
      filtered = filtered.filter((job) => job.scheduledStartAt! >= filterDateFrom.getTime());
    }

    if (filterDateTo) {
      filtered = filtered.filter((job) => job.scheduledStartAt! <= filterDateTo.getTime());
    }

    setFilteredJobs(filtered);
  }, [availableJobs, filterWorkType, filterDateFrom, filterDateTo]);

  // Load hidden jobs
  const loadHiddenJobs = async () => {
    if (!worker?.id) return;

    setLoadingHidden(true);
    try {
      const jobs = await getHiddenGigzPoolJobs(worker.id);
      setHiddenJobs(jobs);
    } catch (error) {
      console.error('[WorkerJobBank] Error loading hidden jobs:', error);
      Alert.alert('Error', 'Failed to load hidden jobs');
    } finally {
      setLoadingHidden(false);
    }
  };

  // Toggle hidden jobs view
  const toggleHiddenJobs = () => {
    if (!showHiddenJobs) {
      loadHiddenJobs();
    }
    setShowHiddenJobs(!showHiddenJobs);
  };

  // Handle confirm job
  const handleConfirmJob = async (job: Work) => {
    if (!worker?.id) return;

    // Check if worker is Gigz Ready certified
    if (!isWorkerCertified(worker)) {
      console.log('[WorkerJobBankScreen] Worker not certified, showing modal');
      setShowGigzReadyModal(true);
      return;
    }

    setConfirming(true);
    try {
      const result = await confirmGigzPoolJob(job.id, worker.id);

      if (result.success) {
        Alert.alert('Success', result.message);
      } else {
        Alert.alert('Unable to Confirm', result.message);
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to confirm job');
    } finally {
      setConfirming(false);
    }
  };

  // Handle hide job
  const handleHideJob = async (jobId: string) => {
    if (!worker?.id) return;

    try {
      await hideGigzPoolJob(jobId, worker.id);
    } catch (error) {
      Alert.alert('Error', 'Failed to hide job');
    }
  };

  // Handle unhide job
  const handleUnhideJob = async (jobId: string) => {
    if (!worker?.id) return;

    try {
      await unhideGigzPoolJob(jobId, worker.id);
      loadHiddenJobs(); // Refresh hidden jobs list
    } catch (error) {
      Alert.alert('Error', 'Failed to unhide job');
    }
  };

  // Handle cancel job
  const handleCancelJob = async (job: Work) => {
    if (!worker?.id) return;

    const now = Date.now();
    const hoursUntilStart = (job.scheduledStartAt! - now) / (1000 * 60 * 60);

    let warningMessage = '';
    if (hoursUntilStart < 24) {
      warningMessage =
        'Cancelling less than 24 hours before start will result in a penalty. Multiple late cancellations may suspend your account.';
    } else {
      warningMessage = 'Are you sure you want to cancel this job? It will be reopened to other workers.';
    }

    Alert.alert('Cancel Job', warningMessage, [
      { text: 'Keep Job', style: 'cancel' },
      {
        text: 'Cancel Job',
        style: 'destructive',
        onPress: async () => {
          setCancelling(true);
          try {
            const result = await workerCancelGigzPoolJob(job.id, worker.id);

            if (result.success) {
              Alert.alert(result.penalty ? 'Job Cancelled - Penalty Applied' : 'Job Cancelled', result.message);
              setShowJobDetailsModal(false);
            } else {
              Alert.alert('Error', result.message);
            }
          } catch (error: any) {
            Alert.alert('Error', error.message || 'Failed to cancel job');
          } finally {
            setCancelling(false);
          }
        },
      },
    ]);
  };

  // Handle open job (when within 30 minutes of start)
  const handleOpenJob = async (job: Work) => {
    if (!worker?.id) return;

    try {
      // Reveal address if not already revealed
      if (!job.exactAddressRevealedAt) {
        await revealAddress(job.id);
      }

      // Navigate to WorkerEnRouteScreen
      navigation.navigate('EnRoute', { jobId: job.id });
    } catch (error: any) {
      console.error('[WorkerJobBank] Error opening job:', error);
      Alert.alert('Error', 'Failed to open job');
    }
  };

  // Format date and time
  const formatDateTime = (timestamp: number) => {
    const date = new Date(timestamp);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    let dateStr = '';
    if (date.toDateString() === today.toDateString()) {
      dateStr = 'Today';
    } else if (date.toDateString() === tomorrow.toDateString()) {
      dateStr = 'Tomorrow';
    } else {
      dateStr = date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    }

    const timeStr = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

    return `${dateStr}, ${timeStr}`;
  };

  // Calculate time until job starts
  const getTimeUntilStart = (timestamp: number) => {
    const now = Date.now();
    const diff = timestamp - now;
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(hours / 24);

    if (days > 0) return `in ${days}d`;
    if (hours > 0) return `in ${hours}h`;
    return 'soon';
  };

  // Render available job card
  const renderAvailableJobCard = ({ item: job }: { item: Work }) => (
    <View style={styles.jobCard}>
      <View style={styles.jobCardHeader}>
        <Text style={styles.jobDateTime}>{formatDateTime(job.scheduledStartAt!)}</Text>
        <Text style={styles.jobTimeUntil}>{getTimeUntilStart(job.scheduledStartAt!)}</Text>
      </View>

      <Text style={styles.jobService}>{job.typeOfWork}</Text>

      <View style={styles.jobDetails}>
        <View style={styles.jobDetailItem}>
          <Ionicons name="time-outline" size={16} color="#666" />
          <Text style={styles.jobDetailText}>{job.durationOfWork}h</Text>
        </View>
        <View style={styles.jobDetailItem}>
          <Ionicons name="location-outline" size={16} color="#666" />
          <Text style={styles.jobDetailText}>{job.broadCity}</Text>
        </View>
        <View style={styles.jobDetailItem}>
          <Ionicons name="cash-outline" size={16} color="#666" />
          <Text style={styles.jobDetailText}>${calculateWorkerEarnings(job).toFixed(2)}</Text>
        </View>
      </View>

      <View style={styles.jobCardActions}>
        <TouchableOpacity
          style={styles.confirmButton}
          onPress={() => handleConfirmJob(job)}
          disabled={confirming}
        >
          {confirming ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <Text style={styles.confirmButtonText}>Confirm Job</Text>
          )}
        </TouchableOpacity>
        <TouchableOpacity style={styles.hideButton} onPress={() => handleHideJob(job.id)}>
          <Ionicons name="eye-off-outline" size={18} color="#666" />
          <Text style={styles.hideButtonText}>Not interested</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  // Render scheduled job card
  const renderScheduledJobCard = ({ item: job }: { item: Work }) => {
    const now = Date.now();
    const minutesUntilStart = (job.scheduledStartAt! - now) / (1000 * 60);
    const isStartingSoon = minutesUntilStart <= 60 && minutesUntilStart > 0;
    const canOpenJob = minutesUntilStart <= 30 && minutesUntilStart > -60; // Can open 30 min before until 60 min after

    return (
      <View style={styles.jobCard}>
        <View style={styles.jobCardHeader}>
          <Text style={styles.jobDateTime}>{formatDateTime(job.scheduledStartAt!)}</Text>
          {isStartingSoon && (
            <View style={styles.startingSoonBadge}>
              <Text style={styles.startingSoonText}>Starts Soon</Text>
            </View>
          )}
          {canOpenJob && (
            <View style={styles.readyBadge}>
              <Text style={styles.readyText}>Ready</Text>
            </View>
          )}
        </View>

        <Text style={styles.jobService}>{job.typeOfWork}</Text>

        <View style={styles.jobDetails}>
          <View style={styles.jobDetailItem}>
            <Ionicons name="time-outline" size={16} color="#666" />
            <Text style={styles.jobDetailText}>{job.durationOfWork}h</Text>
          </View>
          <View style={styles.jobDetailItem}>
            <Ionicons name="location-outline" size={16} color="#666" />
            <Text style={styles.jobDetailText}>
              {canOpenJob && job.locationOfWork?.address
                ? job.locationOfWork.address
                : job.broadCity}
            </Text>
          </View>
          <View style={styles.jobDetailItem}>
            <Ionicons name="cash-outline" size={16} color="#666" />
            <Text style={styles.jobDetailText}>${calculateWorkerEarnings(job).toFixed(2)}</Text>
          </View>
        </View>

        <View style={styles.jobCardActions}>
          {canOpenJob ? (
            <>
              <TouchableOpacity
                style={styles.openJobButton}
                onPress={() => handleOpenJob(job)}
              >
                <Ionicons name="arrow-forward-circle" size={20} color="#fff" />
                <Text style={styles.openJobButtonText}>Open Job</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.cancelButtonSmall}
                onPress={() => handleCancelJob(job)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <TouchableOpacity
                style={styles.viewDetailsButton}
                onPress={() => {
                  setSelectedJob(job);
                  setShowJobDetailsModal(true);
                }}
              >
                <Text style={styles.viewDetailsButtonText}>View Details</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.cancelButton} onPress={() => handleCancelJob(job)}>
                <Text style={styles.cancelButtonText}>Cancel Job</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </View>
    );
  };

  // Render hidden job card
  const renderHiddenJobCard = ({ item: job }: { item: Work }) => (
    <View style={styles.hiddenJobCard}>
      <View style={styles.jobCardHeader}>
        <Text style={styles.jobDateTime}>{formatDateTime(job.scheduledStartAt!)}</Text>
      </View>

      <Text style={styles.jobService}>{job.typeOfWork}</Text>

      <View style={styles.jobDetails}>
        <View style={styles.jobDetailItem}>
          <Ionicons name="time-outline" size={16} color="#666" />
          <Text style={styles.jobDetailText}>{job.durationOfWork}h</Text>
        </View>
        <View style={styles.jobDetailItem}>
          <Ionicons name="location-outline" size={16} color="#666" />
          <Text style={styles.jobDetailText}>{job.broadCity}</Text>
        </View>
      </View>

      <TouchableOpacity style={styles.unhideButton} onPress={() => handleUnhideJob(job.id)}>
        <Ionicons name="eye-outline" size={18} color="#007ac5" />
        <Text style={styles.unhideButtonText}>Show Again</Text>
      </TouchableOpacity>
    </View>
  );

  // Clear filters
  const clearFilters = () => {
    setFilterWorkType(null);
    setFilterDateFrom(null);
    setFilterDateTo(null);
    setShowFilterModal(false);
  };

  // Apply filters
  const applyFilters = () => {
    setShowFilterModal(false);
  };

  // Check if worker is suspended
  const isSuspended = worker?.suspendedUntil && worker.suspendedUntil > Date.now();
  const suspensionDate = isSuspended ? new Date(worker.suspendedUntil!) : null;

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Image
            source={require('../../../assets/gigzPoolIcon.png')}
            style={{
              width: 420,
              height: 105,
              marginBottom: 8,
              alignSelf: 'center',
            }}
            resizeMode="contain"
          />
          <Text style={styles.headerSubtitle}>Browse and fill your schedule with posted jobs</Text>
        </View>
      </View>

      {/* Suspension Notice */}
      {isSuspended && suspensionDate && (
        <View style={styles.suspensionBanner}>
          <Ionicons name="warning" size={24} color="#FF3B30" />
          <View style={styles.suspensionTextContainer}>
            <Text style={styles.suspensionTitle}>Account Suspended</Text>
            <Text style={styles.suspensionText}>
              Your account is temporarily suspended until{' '}
              {suspensionDate.toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })}{' '}
              due to late cancellations or no-shows.
            </Text>
            <Text style={styles.suspensionSubtext}>
              You cannot confirm new jobs during this time. Complete your scheduled jobs and avoid future cancellations.
            </Text>
          </View>
        </View>
      )}

      {/* Segment Control */}
      <View style={styles.segmentControl}>
        <TouchableOpacity
          style={[styles.segmentButton, selectedTab === 'available' && styles.segmentButtonActive]}
          onPress={() => setSelectedTab('available')}
        >
          <Text style={[styles.segmentButtonText, selectedTab === 'available' && styles.segmentButtonTextActive]}>
            Available Jobs
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.segmentButton, selectedTab === 'schedule' && styles.segmentButtonActive]}
          onPress={() => setSelectedTab('schedule')}
        >
          <Text style={[styles.segmentButtonText, selectedTab === 'schedule' && styles.segmentButtonTextActive]}>
            My Schedule
          </Text>
        </TouchableOpacity>
      </View>

      {/* Available Jobs Tab */}
      {selectedTab === 'available' && (
        <View style={styles.tabContent}>
          {/* Filter and Hidden Jobs buttons */}
          <View style={styles.toolbarContainer}>
            <TouchableOpacity style={styles.toolbarButton} onPress={() => setShowFilterModal(true)}>
              <Ionicons name="filter-outline" size={18} color="#007ac5" />
              <Text style={styles.toolbarButtonText}>Filter</Text>
              {(filterWorkType || filterDateFrom || filterDateTo) && <View style={styles.filterDot} />}
            </TouchableOpacity>
            <TouchableOpacity style={styles.toolbarButton} onPress={toggleHiddenJobs}>
              <Ionicons name="eye-off-outline" size={18} color="#666" />
              <Text style={styles.toolbarButtonText}>Hidden ({hiddenJobs.length})</Text>
            </TouchableOpacity>
          </View>

          {/* Hidden Jobs Section */}
          {showHiddenJobs && (
            <View style={styles.hiddenJobsSection}>
              <View style={styles.hiddenJobsHeader}>
                <Text style={styles.hiddenJobsTitle}>Hidden Jobs</Text>
                <TouchableOpacity onPress={toggleHiddenJobs}>
                  <Ionicons name="close" size={24} color="#000" />
                </TouchableOpacity>
              </View>
              {loadingHidden ? (
                <ActivityIndicator size="large" color="#007ac5" style={styles.loader} />
              ) : hiddenJobs.length === 0 ? (
                <Text style={styles.emptyText}>No hidden jobs</Text>
              ) : (
                <FlatList
                  data={hiddenJobs}
                  keyExtractor={(item) => item.id}
                  renderItem={renderHiddenJobCard}
                  contentContainerStyle={styles.jobsList}
                />
              )}
            </View>
          )}

          {/* Available Jobs List */}
          {!showHiddenJobs && (
            <>
              {loadingAvailable ? (
                <View style={styles.emptyContainer}>
                  <ActivityIndicator size="large" color="#007ac5" />
                  <Text style={styles.loadingText}>Loading jobs...</Text>
                </View>
              ) : filteredJobs.length === 0 ? (
                <View style={styles.emptyContainer}>
                  <Ionicons name="briefcase-outline" size={64} color="#CCC" />
                  <Text style={styles.emptyTitle}>No Available Jobs</Text>
                  <Text style={styles.emptyText}>
                    {filterWorkType || filterDateFrom || filterDateTo
                      ? 'Try adjusting your filters to see more jobs'
                      : 'No jobs available in your area right now.\nCheck back soon for new opportunities!'}
                  </Text>
                </View>
              ) : (
                <FlatList
                  data={filteredJobs}
                  keyExtractor={(item) => item.id}
                  renderItem={renderAvailableJobCard}
                  contentContainerStyle={styles.jobsList}
                />
              )}
            </>
          )}
        </View>
      )}

      {/* My Schedule Tab */}
      {selectedTab === 'schedule' && (
        <View style={styles.tabContent}>
          {loadingScheduled ? (
            <View style={styles.emptyContainer}>
              <ActivityIndicator size="large" color="#007ac5" />
              <Text style={styles.loadingText}>Loading your schedule...</Text>
            </View>
          ) : scheduledJobs.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Ionicons name="calendar-outline" size={64} color="#CCC" />
              <Text style={styles.emptyTitle}>Your Schedule is Empty</Text>
              <Text style={styles.emptyText}>
                You haven't booked any GigzPool jobs yet.{'\n'}
                Browse available jobs to fill your schedule!
              </Text>
            </View>
          ) : (
            <FlatList
              data={scheduledJobs}
              keyExtractor={(item) => item.id}
              renderItem={renderScheduledJobCard}
              contentContainerStyle={styles.jobsList}
            />
          )}
        </View>
      )}

      {/* Filter Modal */}
      <Modal visible={showFilterModal} animationType="slide" transparent>
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowFilterModal(false)}
        >
          <TouchableOpacity activeOpacity={1} onPress={() => {}}>
            <View style={styles.filterModal}>
            <View style={styles.filterModalHeader}>
              <Text style={styles.filterModalTitle}>Filter Jobs</Text>
              <TouchableOpacity onPress={() => setShowFilterModal(false)}>
                <Ionicons name="close" size={28} color="#000" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.filterModalContent}>
              {/* Work Type Filter */}
              <View style={styles.filterSection}>
                <Text style={styles.filterSectionTitle}>Work Type</Text>
                <View style={styles.filterOptions}>
                  <TouchableOpacity
                    style={[styles.filterOption, filterWorkType === null && styles.filterOptionActive]}
                    onPress={() => setFilterWorkType(null)}
                  >
                    <Text
                      style={[styles.filterOptionText, filterWorkType === null && styles.filterOptionTextActive]}
                    >
                      All
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.filterOption, filterWorkType === 'Moving help' && styles.filterOptionActive]}
                    onPress={() => setFilterWorkType('Moving help')}
                  >
                    <Text
                      style={[
                        styles.filterOptionText,
                        filterWorkType === 'Moving help' && styles.filterOptionTextActive,
                      ]}
                    >
                      Moving help
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.filterOption, filterWorkType === 'General Labour' && styles.filterOptionActive]}
                    onPress={() => setFilterWorkType('General Labour')}
                  >
                    <Text
                      style={[
                        styles.filterOptionText,
                        filterWorkType === 'General Labour' && styles.filterOptionTextActive,
                      ]}
                    >
                      General Labour
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* Date Range Filter - Placeholder */}
              <View style={styles.filterSection}>
                <Text style={styles.filterSectionTitle}>Date Range (Coming Soon)</Text>
                <Text style={styles.filterPlaceholder}>Date range filtering will be added in a future update</Text>
              </View>
            </ScrollView>

            <View style={styles.filterModalFooter}>
              <TouchableOpacity style={styles.clearFiltersButton} onPress={clearFilters}>
                <Text style={styles.clearFiltersButtonText}>Clear All</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.applyFiltersButton} onPress={applyFilters}>
                <Text style={styles.applyFiltersButtonText}>Apply Filters</Text>
              </TouchableOpacity>
            </View>
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>

      {/* Job Details Modal */}
      <Modal visible={showJobDetailsModal} animationType="slide" transparent>
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowJobDetailsModal(false)}
        >
          <TouchableOpacity activeOpacity={1} onPress={() => {}}>
            <View style={styles.jobDetailsModal}>
              {selectedJob && (
              <>
                <View style={styles.jobDetailsHeader}>
                  <Text style={styles.jobDetailsTitle}>Job Details</Text>
                  <TouchableOpacity onPress={() => setShowJobDetailsModal(false)}>
                    <Ionicons name="close" size={28} color="#000" />
                  </TouchableOpacity>
                </View>

                <ScrollView style={styles.jobDetailsContent}>
                  <View style={styles.jobDetailsSection}>
                    <Text style={styles.jobDetailsSectionTitle}>SERVICE</Text>
                    <Text style={styles.jobDetailsSectionText}>{selectedJob.typeOfWork}</Text>
                  </View>

                  <View style={styles.jobDetailsSection}>
                    <Text style={styles.jobDetailsSectionTitle}>DATE & TIME</Text>
                    <Text style={styles.jobDetailsSectionText}>{formatDateTime(selectedJob.scheduledStartAt!)}</Text>
                  </View>

                  <View style={styles.jobDetailsSection}>
                    <Text style={styles.jobDetailsSectionTitle}>DURATION</Text>
                    <Text style={styles.jobDetailsSectionText}>{selectedJob.durationOfWork} hours</Text>
                  </View>

                  <View style={styles.jobDetailsSection}>
                    <Text style={styles.jobDetailsSectionTitle}>LOCATION</Text>
                    <Text style={styles.jobDetailsSectionText}>{selectedJob.broadCity}</Text>
                  </View>

                  <View style={styles.jobDetailsSection}>
                    <Text style={styles.jobDetailsSectionTitle}>YOUR EARNINGS</Text>
                    <Text style={styles.jobDetailsSectionText}>${calculateWorkerEarnings(selectedJob).toFixed(2)}</Text>
                  </View>

                  {selectedJob.customerNotes && (
                    <View style={styles.jobDetailsSection}>
                      <Text style={styles.jobDetailsSectionTitle}>CUSTOMER NOTES</Text>
                      <Text style={styles.jobDetailsSectionText}>{selectedJob.customerNotes}</Text>
                    </View>
                  )}
                </ScrollView>

                <View style={styles.jobDetailsActions}>
                  <TouchableOpacity
                    style={[styles.jobDetailsCancelButton, cancelling && styles.buttonDisabled]}
                    onPress={() => handleCancelJob(selectedJob)}
                    disabled={cancelling}
                  >
                    {cancelling ? (
                      <ActivityIndicator color="#fff" size="small" />
                    ) : (
                      <Text style={styles.jobDetailsCancelButtonText}>Cancel Job</Text>
                    )}
                  </TouchableOpacity>
                </View>
              </>
              )}
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>

      {/* Gigz Ready Required Modal */}
      <GigzReadyRequiredModal
        visible={showGigzReadyModal}
        onClose={() => setShowGigzReadyModal(false)}
        onStartGigzReady={() => {
          setShowGigzReadyModal(false);
          navigation.navigate('GigzReady');
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#666',
  },
  segmentControl: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginBottom: 16,
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    padding: 4,
  },
  segmentButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  segmentButtonActive: {
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  segmentButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  segmentButtonTextActive: {
    color: '#000',
  },
  tabContent: {
    flex: 1,
  },
  toolbarContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingBottom: 12,
    gap: 12,
  },
  toolbarButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    gap: 6,
  },
  toolbarButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  filterDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#007ac5',
    marginLeft: 4,
  },
  jobsList: {
    padding: 20,
    paddingTop: 0,
  },
  jobCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  jobCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  jobDateTime: {
    fontSize: 14,
    fontWeight: '600',
    color: '#007ac5',
  },
  jobTimeUntil: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  jobService: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 12,
  },
  jobDetails: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    marginBottom: 16,
  },
  jobDetailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  jobDetailText: {
    fontSize: 14,
    color: '#666',
  },
  jobCardActions: {
    flexDirection: 'row',
    gap: 12,
  },
  confirmButton: {
    flex: 2,
    backgroundColor: '#007ac5',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  confirmButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  hideButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F5F5F5',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 6,
  },
  hideButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  viewDetailsButton: {
    flex: 1,
    backgroundColor: '#007ac5',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  viewDetailsButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FF3B30',
  },
  startingSoonBadge: {
    backgroundColor: '#FFA500',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  startingSoonText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#fff',
  },
  hiddenJobsSection: {
    flex: 1,
    backgroundColor: '#F8F8F8',
    paddingTop: 16,
  },
  hiddenJobsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  hiddenJobsTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000',
  },
  hiddenJobCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    opacity: 0.7,
  },
  unhideButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F5F5F5',
    paddingVertical: 12,
    borderRadius: 12,
    gap: 6,
    marginTop: 12,
  },
  unhideButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#007ac5',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
    marginTop: 16,
    textAlign: 'center',
  },
  loader: {
    marginTop: 32,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  filterModal: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: height * 0.7,
  },
  filterModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  filterModalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000',
  },
  filterModalContent: {
    padding: 20,
  },
  filterSection: {
    marginBottom: 24,
  },
  filterSectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginBottom: 12,
  },
  filterOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  filterOption: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#F5F5F5',
  },
  filterOptionActive: {
    backgroundColor: '#007ac5',
  },
  filterOptionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  filterOptionTextActive: {
    color: '#fff',
  },
  filterPlaceholder: {
    fontSize: 14,
    color: '#999',
    fontStyle: 'italic',
  },
  filterModalFooter: {
    flexDirection: 'row',
    padding: 20,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  clearFiltersButton: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  clearFiltersButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
  },
  applyFiltersButton: {
    flex: 2,
    backgroundColor: '#007ac5',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  applyFiltersButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  jobDetailsModal: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: height * 0.8,
  },
  jobDetailsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  jobDetailsTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000',
  },
  jobDetailsContent: {
    padding: 20,
  },
  jobDetailsSection: {
    marginBottom: 20,
  },
  jobDetailsSectionTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
    marginBottom: 6,
  },
  jobDetailsSectionText: {
    fontSize: 16,
    color: '#000',
  },
  jobDetailsActions: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  jobDetailsCancelButton: {
    backgroundColor: '#FF3B30',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  jobDetailsCancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  suspensionBanner: {
    backgroundColor: '#FFF4F4',
    marginHorizontal: 16,
    marginBottom: 12,
    padding: 16,
    borderRadius: 12,
    flexDirection: 'row',
    gap: 12,
    borderWidth: 1,
    borderColor: '#FFE0E0',
  },
  suspensionTextContainer: {
    flex: 1,
  },
  suspensionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FF3B30',
    marginBottom: 4,
  },
  suspensionText: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
    marginBottom: 6,
  },
  suspensionSubtext: {
    fontSize: 12,
    color: '#666',
    lineHeight: 18,
  },
  readyBadge: {
    backgroundColor: '#10B981',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginLeft: 8,
  },
  readyText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#fff',
  },
  openJobButton: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#10B981',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  openJobButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  cancelButtonSmall: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
});
