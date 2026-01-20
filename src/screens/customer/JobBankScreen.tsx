import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  FlatList,
  Dimensions,
  Animated,
  Platform,
  Alert,
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Keyboard,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import * as Location from 'expo-location';
import { useAuth } from '../../context/AuthContext';
import { AVAILABLE_SERVICES, ServiceDefinition, Work, Location as LocationType } from '../../types';
import { calculatePrice } from '../../services/pricing';
import { createGigzPoolJob, extractBroadCity, subscribeToCustomerUpcomingJobs, updateGigzPoolJob, cancelGigzPoolJob } from '../../services/gigzPoolService';
import { getWorker } from '../../services/database';
import { Worker } from '../../types';
import { GOOGLE_MAPS_API_KEY } from '../../config/firebase';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { CustomerStackParamList, CustomerTabParamList } from '../../navigation/CustomerNavigator';

const { width, height } = Dimensions.get('window');

type NavigationProp = NativeStackNavigationProp<CustomerStackParamList>;
type RouteProps = RouteProp<CustomerTabParamList, 'GigzPool'>;

interface PlacePrediction {
  description: string;
  place_id: string;
}

export default function JobBankScreen() {
  const { user } = useAuth();
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteProps>();
  const insets = useSafeAreaInsets();

  // Tab state
  const [selectedTab, setSelectedTab] = useState<'browse' | 'upcoming'>('browse');

  // Browse services state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedService, setSelectedService] = useState<ServiceDefinition | null>(null);
  const [showServiceModal, setShowServiceModal] = useState(false);

  // Scheduling modal state
  const [showSchedulingModal, setShowSchedulingModal] = useState(false);
  const [schedulingStep, setSchedulingStep] = useState(1); // 1: address, 2: date/time, 3: duration, 4: notes, 5: summary

  // Schedule form state
  const [scheduleAddress, setScheduleAddress] = useState('');
  const [scheduleLocation, setScheduleLocation] = useState<LocationType | null>(null);
  const [scheduleDate, setScheduleDate] = useState(new Date(Date.now() + 24 * 60 * 60 * 1000)); // Tomorrow
  const [scheduleTime, setScheduleTime] = useState(new Date());
  const [scheduleDuration, setScheduleDuration] = useState('2');
  const [scheduleWorkerCount, setScheduleWorkerCount] = useState(1);
  const [scheduleNotes, setScheduleNotes] = useState('');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  // Address search state
  const [addressPredictions, setAddressPredictions] = useState<PlacePrediction[]>([]);
  const [showAddressPredictions, setShowAddressPredictions] = useState(false);
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Location and map state
  const [currentLocation, setCurrentLocation] = useState<LocationType | null>(null);
  const [mapRegion, setMapRegion] = useState({
    latitude: 43.6532,
    longitude: -79.3832,
    latitudeDelta: 0.05,
    longitudeDelta: 0.05,
  });

  // Upcoming jobs state
  const [upcomingJobs, setUpcomingJobs] = useState<Work[]>([]);
  const [selectedJob, setSelectedJob] = useState<Work | null>(null);
  const [showJobDetailsModal, setShowJobDetailsModal] = useState(false);

  // Job details modal state
  const [isEditingJob, setIsEditingJob] = useState(false);
  const [editDate, setEditDate] = useState(new Date());
  const [editTime, setEditTime] = useState(new Date());
  const [editDuration, setEditDuration] = useState('');
  const [editNotes, setEditNotes] = useState('');
  const [showEditDatePicker, setShowEditDatePicker] = useState(false);
  const [showEditTimePicker, setShowEditTimePicker] = useState(false);
  const [confirmedWorker, setConfirmedWorker] = useState<Worker | null>(null);
  const [loadingWorker, setLoadingWorker] = useState(false);

  // Loading state
  const [creating, setCreating] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [loadingJobs, setLoadingJobs] = useState(true);

  // Handle pre-filled params from navigation
  useEffect(() => {
    if (route.params?.workType && route.params?.location) {
      // Find the matching service
      const service = AVAILABLE_SERVICES.find(
        s => s.workType === route.params!.workType
      );

      if (service) {
        // Set the selected service
        setSelectedService(service);

        // Pre-fill the form
        if (route.params.location) {
          setScheduleLocation(route.params.location);
          setScheduleAddress(route.params.location.address || '');
          if (route.params.location.latitude && route.params.location.longitude) {
            setMapRegion({
              latitude: route.params.location.latitude,
              longitude: route.params.location.longitude,
              latitudeDelta: 0.05,
              longitudeDelta: 0.05,
            });
          }
        }

        if (route.params.duration) {
          setScheduleDuration(route.params.duration);
        }

        // Open the scheduling modal directly
        setShowSchedulingModal(true);
        setSchedulingStep(2); // Skip address step since it's pre-filled, go to date/time
      }
    }
  }, [route.params]);

  // Subscribe to upcoming jobs
  useEffect(() => {
    if (user?.uid) {
      setLoadingJobs(true);
      const unsubscribe = subscribeToCustomerUpcomingJobs(user.uid, (jobs) => {
        setUpcomingJobs(jobs);
        setLoadingJobs(false);
      });
      return unsubscribe;
    }
  }, [user?.uid]);

  // Filter services by search query
  const filteredServices = AVAILABLE_SERVICES.filter(service =>
    service.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    service.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Handle service card tap
  const handleServicePress = (service: ServiceDefinition) => {
    setSelectedService(service);
    setShowServiceModal(true);
  };

  // Handle "Book for now"
  const handleBookNow = () => {
    setShowServiceModal(false);
    // Navigate to CustomerHomeScreen with pre-selected service
    // For now, just navigate - we'll add params in next iteration
    navigation.navigate('CustomerTabs', { screen: 'Home' } as any);
  };

  // Handle "Book for later"
  const handleBookLater = () => {
    setShowServiceModal(false);
    setShowSchedulingModal(true);
    setSchedulingStep(1);
    // Reset form
    setScheduleAddress('');
    setScheduleLocation(null);
    setScheduleDuration('2');
    setScheduleWorkerCount(1);
    setScheduleNotes('');
  };

  // Get current location on mount
  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const location = await Location.getCurrentPositionAsync({});
        const { latitude, longitude } = location.coords;
        setCurrentLocation({ latitude, longitude });
        setMapRegion({ latitude, longitude, latitudeDelta: 0.05, longitudeDelta: 0.05 });
      }
    })();
  }, []);

  // Use current location
  const useCurrentLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Location permission is required');
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = location.coords;
      setScheduleLocation({ latitude, longitude });
      setMapRegion({ latitude, longitude, latitudeDelta: 0.01, longitudeDelta: 0.01 });

      // Reverse geocode to get address
      const response = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${GOOGLE_MAPS_API_KEY}`
      );
      const data = await response.json();
      if (data.results && data.results[0]) {
        const address = data.results[0].formatted_address;
        setScheduleAddress(address);
        setScheduleLocation({ latitude, longitude, address });
      }
      setShowAddressPredictions(false);
    } catch (error) {
      Alert.alert('Error', 'Failed to get current location');
    }
  };

  // Address search with new Places API
  const searchAddress = async (query: string) => {
    if (!query || query.length < 3) {
      setAddressPredictions([]);
      setShowAddressPredictions(false);
      return;
    }

    try {
      const response = await fetch(
        'https://places.googleapis.com/v1/places:autocomplete',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Goog-Api-Key': GOOGLE_MAPS_API_KEY,
          },
          body: JSON.stringify({
            input: query,
            locationBias: {
              circle: {
                center: {
                  latitude: mapRegion.latitude,
                  longitude: mapRegion.longitude,
                },
                radius: 50000,
              },
            },
          }),
        }
      );
      const data = await response.json();

      if (data.suggestions) {
        const predictions = data.suggestions.map((suggestion: any) => ({
          description: suggestion.placePrediction?.text?.text || suggestion.placePrediction?.structuredFormat?.mainText?.text || '',
          place_id: suggestion.placePrediction?.placeId || '',
        }));
        setAddressPredictions(predictions);
        setShowAddressPredictions(true);
      }
    } catch (error) {
      console.error('Error searching address:', error);
    }
  };

  const handleAddressChange = (text: string) => {
    setScheduleAddress(text);

    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    searchTimeoutRef.current = setTimeout(() => {
      searchAddress(text);
    }, 300);
  };

  const selectAddress = async (prediction: PlacePrediction) => {
    const description = prediction.description || prediction.place_id;
    setScheduleAddress(description);
    setShowAddressPredictions(false);
    Keyboard.dismiss();

    // Get place details to extract coordinates using new Places API
    try {
      const response = await fetch(
        `https://places.googleapis.com/v1/places/${prediction.place_id}`,
        {
          headers: {
            'Content-Type': 'application/json',
            'X-Goog-Api-Key': GOOGLE_MAPS_API_KEY,
            'X-Goog-FieldMask': 'location,formattedAddress',
          },
        }
      );
      const data = await response.json();

      if (data.location) {
        const latitude = data.location.latitude;
        const longitude = data.location.longitude;
        const address = data.formattedAddress || description;
        setScheduleAddress(address);
        setScheduleLocation({ latitude, longitude, address });
        setMapRegion({ latitude, longitude, latitudeDelta: 0.01, longitudeDelta: 0.01 });
      }
    } catch (error) {
      console.error('Error getting place details:', error);
      Alert.alert('Error', 'Failed to get location details');
    }
  };

  // Navigate between scheduling steps
  const goToNextStep = () => {
    if (schedulingStep === 1 && !scheduleLocation) {
      Alert.alert('Address Required', 'Please select a valid address');
      return;
    }
    if (schedulingStep < 5) {
      setSchedulingStep(schedulingStep + 1);
    }
  };

  const goToPreviousStep = () => {
    if (schedulingStep > 1) {
      setSchedulingStep(schedulingStep - 1);
    }
  };

  // Create GigzPool job
  const handleCreateJob = async () => {
    if (!selectedService || !scheduleLocation || !user?.uid) {
      Alert.alert('Error', 'Missing required information');
      return;
    }

    const durationNum = parseFloat(scheduleDuration);
    if (isNaN(durationNum) || durationNum <= 0) {
      Alert.alert('Invalid Duration', 'Please enter a valid duration');
      return;
    }

    setCreating(true);

    try {
      // Combine date and time
      const scheduledDateTime = new Date(scheduleDate);
      scheduledDateTime.setHours(scheduleTime.getHours());
      scheduledDateTime.setMinutes(scheduleTime.getMinutes());
      scheduledDateTime.setSeconds(0);
      scheduledDateTime.setMilliseconds(0);

      // Calculate price
      const priceCalc = calculatePrice(selectedService.workType, durationNum);

      // Extract broad city
      const broadCity = extractBroadCity(scheduleLocation.address || '');

      // Create job
      await createGigzPoolJob(
        user.uid,
        selectedService.workType,
        scheduleLocation,
        broadCity,
        scheduledDateTime.getTime(),
        durationNum,
        priceCalc.total,
        priceCalc,
        scheduleNotes,
        scheduleWorkerCount
      );

      // Success!
      setShowSchedulingModal(false);
      setSelectedTab('upcoming');
      Alert.alert(
        'Job Scheduled!',
        `Your ${selectedService.name} job has been posted. Workers in your area can now confirm it.`,
        [{ text: 'OK' }]
      );
    } catch (error) {
      console.error('Error creating GigzPool job:', error);
      Alert.alert('Error', 'Failed to schedule job. Please try again.');
    } finally {
      setCreating(false);
    }
  };

  // Open job details and load worker info
  const handleOpenJobDetails = async (job: Work) => {
    setSelectedJob(job);
    setShowJobDetailsModal(true);
    setIsEditingJob(false);
    setConfirmedWorker(null);

    // Initialize edit fields with current values
    if (job.scheduledStartAt) {
      const startDate = new Date(job.scheduledStartAt);
      setEditDate(startDate);
      setEditTime(startDate);
    }
    setEditDuration(job.durationOfWork.toString());
    setEditNotes(job.customerNotes || '');

    // Load worker info if job is confirmed
    if (job.confirmedWorkerId) {
      setLoadingWorker(true);
      try {
        const worker = await getWorker(job.confirmedWorkerId);
        setConfirmedWorker(worker);
      } catch (error) {
        console.error('Error loading worker:', error);
      } finally {
        setLoadingWorker(false);
      }
    }
  };

  // Start editing job
  const handleStartEdit = () => {
    setIsEditingJob(true);
  };

  // Cancel editing
  const handleCancelEdit = () => {
    setIsEditingJob(false);
    // Reset edit fields to original values
    if (selectedJob?.scheduledStartAt) {
      const startDate = new Date(selectedJob.scheduledStartAt);
      setEditDate(startDate);
      setEditTime(startDate);
    }
    setEditDuration(selectedJob?.durationOfWork.toString() || '');
    setEditNotes(selectedJob?.customerNotes || '');
  };

  // Check if edit form has changes
  const hasEditChanges = () => {
    if (!selectedJob) return false;

    const originalDate = new Date(selectedJob.scheduledStartAt!);
    const newDateTime = new Date(editDate);
    newDateTime.setHours(editTime.getHours());
    newDateTime.setMinutes(editTime.getMinutes());

    const dateChanged = newDateTime.getTime() !== originalDate.getTime();
    const durationChanged = editDuration !== selectedJob.durationOfWork.toString();
    const notesChanged = editNotes !== (selectedJob.customerNotes || '');

    return dateChanged || durationChanged || notesChanged;
  };

  // Save edited job
  const handleSaveEdit = async () => {
    if (!selectedJob || !user?.uid) return;

    const durationNum = parseFloat(editDuration);
    if (isNaN(durationNum) || durationNum <= 0) {
      Alert.alert('Invalid Duration', 'Please enter a valid duration');
      return;
    }

    setUpdating(true);

    try {
      // Combine edit date and time
      const newDateTime = new Date(editDate);
      newDateTime.setHours(editTime.getHours());
      newDateTime.setMinutes(editTime.getMinutes());
      newDateTime.setSeconds(0);
      newDateTime.setMilliseconds(0);

      const updates: Partial<Work> = {
        scheduledStartAt: newDateTime.getTime(),
        scheduledEndAt: newDateTime.getTime() + (durationNum * 3600000),
        durationOfWork: durationNum,
        customerNotes: editNotes,
      };

      // Recalculate price if duration changed
      if (durationNum !== selectedJob.durationOfWork) {
        const priceCalc = calculatePrice(selectedJob.typeOfWork, durationNum);
        updates.price = priceCalc.total;
        updates.priceBreakdown = priceCalc;
      }

      await updateGigzPoolJob(selectedJob.id, updates);

      Alert.alert('Success', 'Job details updated successfully');
      setIsEditingJob(false);

      // Update local state
      const updatedJob = { ...selectedJob, ...updates };
      setSelectedJob(updatedJob);
    } catch (error) {
      console.error('Error updating job:', error);
      Alert.alert('Error', 'Failed to update job. Please try again.');
    } finally {
      setUpdating(false);
    }
  };

  // Cancel job with refund logic
  const handleCancelJob = async () => {
    if (!selectedJob) return;

    const now = Date.now();
    const hoursUntilStart = (selectedJob.scheduledStartAt! - now) / (1000 * 60 * 60);
    const hasWorker = !!selectedJob.confirmedWorkerId;

    let refundPercentage = 100;
    let refundMessage = '';

    if (!hasWorker) {
      refundPercentage = 100;
      refundMessage = 'You will receive a full refund (100%).';
    } else if (hoursUntilStart >= 24) {
      refundPercentage = 80;
      refundMessage = 'A worker has confirmed this job. You will receive an 80% refund.';
    } else if (hoursUntilStart >= 0) {
      refundPercentage = 0;
      refundMessage = 'This job starts in less than 24 hours. No refund will be issued.';
    } else {
      Alert.alert('Cannot Cancel', 'This job has already started or passed.');
      return;
    }

    Alert.alert(
      'Cancel Job?',
      `Are you sure you want to cancel this job?\n\n${refundMessage}`,
      [
        { text: 'Keep Job', style: 'cancel' },
        {
          text: 'Cancel Job',
          style: 'destructive',
          onPress: async () => {
            setCancelling(true);
            try {
              await cancelGigzPoolJob(selectedJob.id);
              Alert.alert(
                'Job Cancelled',
                `Your job has been cancelled. ${refundPercentage > 0 ? `Refund: $${((selectedJob.price * refundPercentage) / 100).toFixed(2)}` : 'No refund issued.'}`,
                [{ text: 'OK', onPress: () => setShowJobDetailsModal(false) }]
              );
            } catch (error) {
              console.error('Error cancelling job:', error);
              Alert.alert('Error', 'Failed to cancel job. Please try again.');
            } finally {
              setCancelling(false);
            }
          },
        },
      ]
    );
  };

  // Render service card
  const renderServiceCard = (service: ServiceDefinition) => (
    <TouchableOpacity
      key={service.id}
      style={styles.serviceCard}
      activeOpacity={0.7}
      onPress={() => handleServicePress(service)}
    >
      <View style={styles.iconContainer}>
        <Ionicons name={service.icon as any} size={32} color="#000" />
      </View>
      <Text style={styles.serviceName}>{service.name}</Text>
      <Text style={styles.serviceDescription}>{service.description}</Text>
      <Text style={styles.serviceRate}>${service.hourlyRate}/hr</Text>
    </TouchableOpacity>
  );

  // Render upcoming job card
  const renderJobCard = ({ item }: { item: Work }) => {
    const scheduledDate = new Date(item.scheduledStartAt!);
    const isConfirmed = item.status === 'scheduled_confirmed';
    const now = Date.now();
    const minutesUntilStart = (item.scheduledStartAt! - now) / (1000 * 60);
    const canTrack = isConfirmed && minutesUntilStart <= 30 && minutesUntilStart > -120; // Can track 30 min before until 2 hours after

    return (
      <View style={styles.jobCard}>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => handleOpenJobDetails(item)}
        >
          {/* Date & Time */}
          <View style={styles.jobCardHeader}>
            <View style={styles.jobDateRow}>
              <Ionicons name="calendar" size={16} color="#007ac5" />
              <Text style={styles.jobDate}>
                {scheduledDate.toLocaleDateString('en-US', {
                  weekday: 'short',
                  month: 'short',
                  day: 'numeric',
                })}
              </Text>
              <Ionicons name="time" size={16} color="#007ac5" style={{ marginLeft: 12 }} />
              <Text style={styles.jobTime}>
                {scheduledDate.toLocaleTimeString('en-US', {
                  hour: 'numeric',
                  minute: '2-digit',
                })}
              </Text>
            </View>
            <View style={[styles.statusChip, isConfirmed ? styles.statusChipConfirmed : styles.statusChipOpen]}>
              <Text style={styles.statusChipText}>
                {isConfirmed ? 'Worker Confirmed' : 'Open'}
              </Text>
            </View>
          </View>

          {/* Service info */}
          <Text style={styles.jobService}>{item.typeOfWork}</Text>

          {/* Duration & Location */}
          <View style={styles.jobDetailsRow}>
            <Ionicons name="time-outline" size={14} color="#666" />
            <Text style={styles.jobDetailText}>{item.durationOfWork}h</Text>
            <Ionicons name="location-outline" size={14} color="#666" style={{ marginLeft: 12 }} />
            <Text style={styles.jobDetailText}>{item.broadCity}</Text>
          </View>

          {/* Price */}
          <Text style={styles.jobPrice}>${item.price.toFixed(2)}</Text>

          {/* Confirmed worker (if any) */}
          {isConfirmed && !canTrack && (
            <View style={styles.workerConfirmedRow}>
              <Ionicons name="checkmark-circle" size={16} color="#34C759" />
              <Text style={styles.workerConfirmedText}>Worker confirmed for this job</Text>
            </View>
          )}
        </TouchableOpacity>

        {/* Track Job Button */}
        {canTrack && (
          <TouchableOpacity
            style={styles.trackJobButton}
            onPress={() => navigation.navigate('JobStatus', { jobId: item.id })}
          >
            <Ionicons name="navigate-circle" size={20} color="#fff" />
            <Text style={styles.trackJobButtonText}>Track Job</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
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
        <Text style={styles.subtitle}>Schedule jobs and manage upcoming bookings</Text>
      </View>

      {/* Segment Control */}
      <View style={styles.segmentContainer}>
        <TouchableOpacity
          style={[styles.segmentButton, selectedTab === 'browse' && styles.segmentButtonActive]}
          onPress={() => setSelectedTab('browse')}
        >
          <Text style={[styles.segmentText, selectedTab === 'browse' && styles.segmentTextActive]}>
            Browse Services
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.segmentButton, selectedTab === 'upcoming' && styles.segmentButtonActive]}
          onPress={() => setSelectedTab('upcoming')}
        >
          <Text style={[styles.segmentText, selectedTab === 'upcoming' && styles.segmentTextActive]}>
            Upcoming Jobs
          </Text>
        </TouchableOpacity>
      </View>

      {/* Tab Content */}
      {selectedTab === 'browse' ? (
        <View style={styles.tabContent}>
          {/* Search Bar */}
          <View style={styles.searchContainer}>
            <Ionicons name="search" size={20} color="#999" style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search services..."
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholderTextColor="#999"
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <Ionicons name="close-circle" size={20} color="#999" />
              </TouchableOpacity>
            )}
          </View>

          {/* Services Grid */}
          <ScrollView style={styles.scrollView} contentContainerStyle={styles.grid}>
            {filteredServices.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="search-outline" size={64} color="#ccc" />
                <Text style={styles.emptyStateTitle}>No Services Found</Text>
                <Text style={styles.emptyStateText}>
                  No services match "{searchQuery}".{'\n'}
                  Try a different search term.
                </Text>
              </View>
            ) : (
              filteredServices.map(renderServiceCard)
            )}
          </ScrollView>
        </View>
      ) : (
        <View style={styles.tabContent}>
          {loadingJobs ? (
            <View style={styles.emptyState}>
              <ActivityIndicator size="large" color="#007ac5" />
              <Text style={styles.loadingText}>Loading your jobs...</Text>
            </View>
          ) : upcomingJobs.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="calendar-outline" size={64} color="#ccc" />
              <Text style={styles.emptyStateTitle}>No Upcoming Jobs</Text>
              <Text style={styles.emptyStateText}>
                You haven't scheduled any jobs yet.{'\n'}
                Browse services to book your first job!
              </Text>
            </View>
          ) : (
            <FlatList
              data={upcomingJobs}
              renderItem={renderJobCard}
              keyExtractor={(item) => item.id}
              contentContainerStyle={styles.jobsList}
            />
          )}
        </View>
      )}

      {/* Service Selection Modal */}
      <Modal
        visible={showServiceModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowServiceModal(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowServiceModal(false)}
        >
          <TouchableOpacity activeOpacity={1} onPress={() => {}}>
            <View style={styles.serviceModalContent}>
            <TouchableOpacity
              style={styles.modalCloseButton}
              onPress={() => setShowServiceModal(false)}
            >
              <Ionicons name="close" size={28} color="#000" />
            </TouchableOpacity>

            {selectedService && (
              <>
                <View style={styles.serviceModalIcon}>
                  <Ionicons name={selectedService.icon as any} size={48} color="#000" />
                </View>
                <Text style={styles.serviceModalTitle}>{selectedService.name}</Text>
                <Text style={styles.serviceModalDescription}>{selectedService.description}</Text>
                <Text style={styles.serviceModalRate}>
                  Typical rate: ${selectedService.hourlyRate}/hour
                </Text>

                <View style={styles.serviceModalButtons}>
                  <TouchableOpacity style={styles.bookNowButton} onPress={handleBookNow}>
                    <Text style={styles.bookNowText}>Book for Now</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.bookLaterButton} onPress={handleBookLater}>
                    <Ionicons name="calendar-outline" size={18} color="#007ac5" />
                    <Text style={styles.bookLaterText}>Book for Later</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>

      {/* Scheduling Modal */}
      <Modal
        visible={showSchedulingModal}
        animationType="slide"
        onRequestClose={() => setShowSchedulingModal(false)}
      >
        <View style={styles.schedulingModal}>
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={{ flex: 1 }}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
          >
            {/* Header with Safe Area */}
            <View style={[styles.schedulingHeaderContainer, { paddingTop: insets.top }]}>
              <View style={styles.schedulingHeader}>
                <TouchableOpacity
                  onPress={() => setShowSchedulingModal(false)}
                  style={styles.headerButton}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Ionicons name="close" size={28} color="#000" />
                </TouchableOpacity>
                <Text style={styles.schedulingTitle}>Schedule Job</Text>
                <View style={styles.headerButton} />
              </View>
            </View>

            {/* Progress indicators */}
            <View style={styles.progressContainer}>
              {[1, 2, 3, 4, 5].map((step) => (
                <View
                  key={step}
                  style={[
                    styles.progressDot,
                    schedulingStep >= step && styles.progressDotActive,
                  ]}
                />
              ))}
            </View>

            <ScrollView style={styles.schedulingContent} keyboardShouldPersistTaps="handled">
              {/* Step 1: Address */}
              {schedulingStep === 1 && (
                <View style={styles.schedulingStep}>
                  <Text style={styles.stepTitle}>Where do you need help?</Text>

                  {/* Map View */}
                  <View style={styles.mapContainer}>
                    <MapView
                      provider={PROVIDER_GOOGLE}
                      style={styles.map}
                      region={mapRegion}
                      onRegionChangeComplete={setMapRegion}
                    >
                      {scheduleLocation && (
                        <Marker
                          coordinate={{
                            latitude: scheduleLocation.latitude,
                            longitude: scheduleLocation.longitude,
                          }}
                          title="Job Location"
                        />
                      )}
                    </MapView>
                  </View>

                  {/* Address Input */}
                  <TextInput
                    style={styles.addressInput}
                    placeholder="Enter address..."
                    value={scheduleAddress}
                    onChangeText={handleAddressChange}
                  />

                  {/* Use Current Location Button */}
                  <TouchableOpacity
                    style={styles.useLocationButton}
                    onPress={useCurrentLocation}
                  >
                    <Ionicons name="locate" size={20} color="#007ac5" />
                    <Text style={styles.useLocationText}>Use my current location</Text>
                  </TouchableOpacity>

                  {/* Address Predictions */}
                  {showAddressPredictions && addressPredictions.length > 0 && (
                    <View style={styles.predictionsContainer}>
                      {addressPredictions.map((prediction) => (
                        <TouchableOpacity
                          key={prediction.place_id}
                          style={styles.predictionItem}
                          onPress={() => selectAddress(prediction)}
                        >
                          <Ionicons name="location" size={20} color="#007ac5" />
                          <Text style={styles.predictionText}>{prediction.description}</Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  )}
                </View>
              )}

            {/* Step 2: Date & Time */}
            {schedulingStep === 2 && (
              <View style={styles.schedulingStep}>
                <Text style={styles.stepTitle}>When do you need help?</Text>

                {/* Date Card */}
                <TouchableOpacity
                  style={styles.dateTimeCard}
                  onPress={() => setShowDatePicker(true)}
                  activeOpacity={0.7}
                >
                  <View style={styles.dateTimeCardIcon}>
                    <Ionicons name="calendar" size={24} color="#007ac5" />
                  </View>
                  <View style={styles.dateTimeCardContent}>
                    <Text style={styles.dateTimeCardLabel}>Date</Text>
                    <Text style={styles.dateTimeCardValue}>
                      {scheduleDate.toLocaleDateString('en-US', {
                        weekday: 'long',
                        month: 'long',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color="#999" />
                </TouchableOpacity>

                {/* Time Card */}
                <TouchableOpacity
                  style={styles.dateTimeCard}
                  onPress={() => setShowTimePicker(true)}
                  activeOpacity={0.7}
                >
                  <View style={styles.dateTimeCardIcon}>
                    <Ionicons name="time" size={24} color="#007ac5" />
                  </View>
                  <View style={styles.dateTimeCardContent}>
                    <Text style={styles.dateTimeCardLabel}>Time</Text>
                    <Text style={styles.dateTimeCardValue}>
                      {scheduleTime.toLocaleTimeString('en-US', {
                        hour: 'numeric',
                        minute: '2-digit',
                      })}
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color="#999" />
                </TouchableOpacity>

                {/* Date Picker */}
                {Platform.OS === 'ios' && showDatePicker && (
                  <Modal
                    visible={showDatePicker}
                    transparent={true}
                    animationType="slide"
                    onRequestClose={() => setShowDatePicker(false)}
                  >
                    <TouchableOpacity
                      style={styles.pickerModalOverlay}
                      activeOpacity={1}
                      onPress={() => setShowDatePicker(false)}
                    >
                      <TouchableOpacity activeOpacity={1} onPress={(e) => e.stopPropagation()}>
                        <View style={styles.pickerModalContent}>
                          <View style={styles.pickerHeader}>
                            <TouchableOpacity onPress={() => setShowDatePicker(false)}>
                              <Text style={styles.pickerHeaderButton}>Cancel</Text>
                            </TouchableOpacity>
                            <Text style={styles.pickerHeaderTitle}>Select Date</Text>
                            <TouchableOpacity onPress={() => setShowDatePicker(false)}>
                              <Text style={[styles.pickerHeaderButton, styles.pickerHeaderButtonDone]}>Done</Text>
                            </TouchableOpacity>
                          </View>
                          <DateTimePicker
                            value={scheduleDate}
                            mode="date"
                            display="spinner"
                            minimumDate={new Date()}
                            onChange={(event: any, selectedDate?: Date) => {
                              if (selectedDate) {
                                setScheduleDate(selectedDate);
                              }
                            }}
                            textColor="#000"
                            themeVariant="light"
                          />
                        </View>
                      </TouchableOpacity>
                    </TouchableOpacity>
                  </Modal>
                )}
                {Platform.OS === 'android' && showDatePicker && (
                  <DateTimePicker
                    value={scheduleDate}
                    mode="date"
                    display="default"
                    minimumDate={new Date()}
                    onChange={(event: any, selectedDate?: Date) => {
                      setShowDatePicker(false);
                      if (event.type === 'set' && selectedDate) {
                        setScheduleDate(selectedDate);
                      }
                    }}
                  />
                )}

                {/* Time Picker */}
                {Platform.OS === 'ios' && showTimePicker && (
                  <Modal
                    visible={showTimePicker}
                    transparent={true}
                    animationType="slide"
                    onRequestClose={() => setShowTimePicker(false)}
                  >
                    <TouchableOpacity
                      style={styles.pickerModalOverlay}
                      activeOpacity={1}
                      onPress={() => setShowTimePicker(false)}
                    >
                      <TouchableOpacity activeOpacity={1} onPress={(e) => e.stopPropagation()}>
                        <View style={styles.pickerModalContent}>
                          <View style={styles.pickerHeader}>
                            <TouchableOpacity onPress={() => setShowTimePicker(false)}>
                              <Text style={styles.pickerHeaderButton}>Cancel</Text>
                            </TouchableOpacity>
                            <Text style={styles.pickerHeaderTitle}>Select Time</Text>
                            <TouchableOpacity onPress={() => setShowTimePicker(false)}>
                              <Text style={[styles.pickerHeaderButton, styles.pickerHeaderButtonDone]}>Done</Text>
                            </TouchableOpacity>
                          </View>
                          <DateTimePicker
                            value={scheduleTime}
                            mode="time"
                            display="spinner"
                            onChange={(event: any, selectedTime?: Date) => {
                              if (selectedTime) {
                                setScheduleTime(selectedTime);
                              }
                            }}
                            textColor="#000"
                            themeVariant="light"
                          />
                        </View>
                      </TouchableOpacity>
                    </TouchableOpacity>
                  </Modal>
                )}
                {Platform.OS === 'android' && showTimePicker && (
                  <DateTimePicker
                    value={scheduleTime}
                    mode="time"
                    display="default"
                    onChange={(event: any, selectedTime?: Date) => {
                      setShowTimePicker(false);
                      if (event.type === 'set' && selectedTime) {
                        setScheduleTime(selectedTime);
                      }
                    }}
                  />
                )}
              </View>
            )}

            {/* Step 3: Duration & Workers */}
            {schedulingStep === 3 && (
              <View style={styles.schedulingStep}>
                <Text style={styles.stepTitle}>Job Details</Text>

                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Duration (hours)</Text>
                  <TextInput
                    style={styles.numberInput}
                    keyboardType="decimal-pad"
                    value={scheduleDuration}
                    onChangeText={setScheduleDuration}
                    placeholder="2.5"
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Number of Workers</Text>
                  <View style={styles.workerCountContainer}>
                    <TouchableOpacity
                      style={styles.workerCountButton}
                      onPress={() => setScheduleWorkerCount(Math.max(1, scheduleWorkerCount - 1))}
                    >
                      <Ionicons name="remove" size={24} color="#007ac5" />
                    </TouchableOpacity>
                    <Text style={styles.workerCountText}>{scheduleWorkerCount}</Text>
                    <TouchableOpacity
                      style={styles.workerCountButton}
                      onPress={() => setScheduleWorkerCount(Math.min(3, scheduleWorkerCount + 1))}
                    >
                      <Ionicons name="add" size={24} color="#007ac5" />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            )}

            {/* Step 4: Notes */}
            {schedulingStep === 4 && (
              <View style={styles.schedulingStep}>
                <Text style={styles.stepTitle}>Special Instructions (Optional)</Text>
                <TextInput
                  style={styles.notesInput}
                  placeholder="Add any special instructions or notes for the worker..."
                  value={scheduleNotes}
                  onChangeText={setScheduleNotes}
                  multiline
                  numberOfLines={6}
                  textAlignVertical="top"
                />
              </View>
            )}

            {/* Step 5: Summary */}
            {schedulingStep === 5 && selectedService && (
              <View style={styles.schedulingStep}>
                <Text style={styles.stepTitle}>Review & Confirm</Text>

                <View style={styles.summaryCard}>
                  <View style={styles.summaryRow}>
                    <Text style={styles.summaryLabel}>Service</Text>
                    <Text style={styles.summaryValue}>{selectedService.name}</Text>
                  </View>
                  <View style={styles.summaryRow}>
                    <Text style={styles.summaryLabel}>When</Text>
                    <Text style={styles.summaryValue}>
                      {scheduleDate.toLocaleDateString()} at {scheduleTime.toLocaleTimeString('en-US', {
                        hour: 'numeric',
                        minute: '2-digit',
                      })}
                    </Text>
                  </View>
                  <View style={styles.summaryRow}>
                    <Text style={styles.summaryLabel}>Where</Text>
                    <Text style={styles.summaryValue} numberOfLines={2}>{scheduleAddress}</Text>
                  </View>
                  <View style={styles.summaryRow}>
                    <Text style={styles.summaryLabel}>Duration</Text>
                    <Text style={styles.summaryValue}>{scheduleDuration} hours</Text>
                  </View>
                  <View style={styles.summaryRow}>
                    <Text style={styles.summaryLabel}>Workers</Text>
                    <Text style={styles.summaryValue}>{scheduleWorkerCount}</Text>
                  </View>
                  {scheduleNotes && (
                    <View style={styles.summaryRow}>
                      <Text style={styles.summaryLabel}>Notes</Text>
                      <Text style={styles.summaryValue} numberOfLines={3}>{scheduleNotes}</Text>
                    </View>
                  )}
                </View>

                {/* Price Breakdown */}
                {(() => {
                  const durationNum = parseFloat(scheduleDuration);
                  if (!isNaN(durationNum) && durationNum > 0) {
                    const priceCalc = calculatePrice(selectedService.workType, durationNum);
                    return (
                      <View style={styles.priceBreakdown}>
                        <Text style={styles.priceBreakdownTitle}>Price Estimate</Text>
                        <View style={styles.priceRow}>
                          <Text style={styles.priceLabel}>Base ({selectedService.hourlyRate}/hr × {durationNum}h)</Text>
                          <Text style={styles.priceValue}>${priceCalc.base.toFixed(2)}</Text>
                        </View>
                        <View style={styles.priceRow}>
                          <Text style={styles.priceLabel}>Service Fee</Text>
                          <Text style={styles.priceValue}>${priceCalc.serviceFee.toFixed(2)}</Text>
                        </View>
                        <View style={styles.priceRow}>
                          <Text style={styles.priceLabel}>Booking Fee</Text>
                          <Text style={styles.priceValue}>${priceCalc.bookingFee.toFixed(2)}</Text>
                        </View>
                        <View style={styles.priceRow}>
                          <Text style={styles.priceLabel}>Tax (HST)</Text>
                          <Text style={styles.priceValue}>${priceCalc.tax.toFixed(2)}</Text>
                        </View>
                        <View style={[styles.priceRow, styles.totalRow]}>
                          <Text style={styles.totalLabel}>Total</Text>
                          <Text style={styles.totalValue}>${priceCalc.total.toFixed(2)}</Text>
                        </View>
                      </View>
                    );
                  }
                  return null;
                })()}
              </View>
            )}
          </ScrollView>

          {/* Navigation Buttons */}
          <View style={styles.schedulingFooter}>
            {schedulingStep > 1 && (
              <TouchableOpacity style={styles.backButton} onPress={goToPreviousStep}>
                <Text style={styles.backButtonText}>Back</Text>
              </TouchableOpacity>
            )}

            {schedulingStep < 5 ? (
              <TouchableOpacity
                style={[styles.nextButton, schedulingStep === 1 && { flex: 1 }]}
                onPress={goToNextStep}
              >
                <Text style={styles.nextButtonText}>Next</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={[styles.confirmButton, creating && styles.confirmButtonDisabled]}
                onPress={handleCreateJob}
                disabled={creating}
              >
                {creating ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.confirmButtonText}>Schedule Job</Text>
                )}
              </TouchableOpacity>
            )}
          </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>

      {/* Job Details Modal */}
      <Modal
        visible={showJobDetailsModal}
        animationType="slide"
        transparent
        onRequestClose={() => {
          if (isEditingJob) {
            handleCancelEdit();
          } else {
            setShowJobDetailsModal(false);
          }
        }}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => {
            if (isEditingJob) {
              handleCancelEdit();
            } else {
              setShowJobDetailsModal(false);
            }
          }}
        >
          <TouchableOpacity activeOpacity={1} onPress={() => {}}>
            <View style={styles.jobDetailsModal}>
            <TouchableOpacity
              style={styles.modalCloseButton}
              onPress={() => {
                if (isEditingJob) {
                  handleCancelEdit();
                } else {
                  setShowJobDetailsModal(false);
                }
              }}
            >
              <Ionicons name={isEditingJob ? "arrow-back" : "close"} size={28} color="#000" />
            </TouchableOpacity>

            {selectedJob && (
              <>
                <Text style={styles.jobDetailsTitle}>
                  {isEditingJob ? 'Edit Job' : 'Job Details'}
                </Text>

                <ScrollView style={styles.jobDetailsScroll}>
                  {/* Worker Info (if confirmed) */}
                  {selectedJob.confirmedWorkerId && !isEditingJob && (
                    <View style={[styles.jobDetailsSection, styles.workerInfoSection]}>
                      <Text style={styles.jobDetailsSectionTitle}>Confirmed Worker</Text>
                      {loadingWorker ? (
                        <ActivityIndicator size="small" color="#007ac5" />
                      ) : confirmedWorker ? (
                        <View style={styles.workerInfoCard}>
                          <View style={styles.workerInfoLeft}>
                            {confirmedWorker.profilePicture ? (
                              <Image
                                source={{ uri: confirmedWorker.profilePicture }}
                                style={styles.workerAvatar}
                              />
                            ) : (
                              <View style={styles.workerAvatarPlaceholder}>
                                <Ionicons name="person" size={24} color="#666" />
                              </View>
                            )}
                            <View style={styles.workerInfoText}>
                              <Text style={styles.workerName}>{confirmedWorker.name}</Text>
                              {confirmedWorker.rating && (
                                <View style={styles.workerRating}>
                                  <Ionicons name="star" size={14} color="#FFB800" />
                                  <Text style={styles.workerRatingText}>
                                    {confirmedWorker.rating.toFixed(1)} ({confirmedWorker.totalRatings || 0} reviews)
                                  </Text>
                                </View>
                              )}
                              <Text style={styles.workerJobs}>
                                {confirmedWorker.jobsCompleted || 0} jobs completed
                              </Text>
                            </View>
                          </View>
                        </View>
                      ) : (
                        <Text style={styles.jobDetailsSectionText}>Worker confirmed</Text>
                      )}
                    </View>
                  )}

                  {/* Service */}
                  <View style={styles.jobDetailsSection}>
                    <Text style={styles.jobDetailsSectionTitle}>Service</Text>
                    <Text style={styles.jobDetailsSectionText}>{selectedJob.typeOfWork}</Text>
                  </View>

                  {/* Scheduled For */}
                  <View style={styles.jobDetailsSection}>
                    <Text style={styles.jobDetailsSectionTitle}>Scheduled For</Text>
                    {isEditingJob ? (
                      <View>
                        {/* Date Card */}
                        <TouchableOpacity
                          style={styles.editDateTimeCard}
                          onPress={() => setShowEditDatePicker(true)}
                          activeOpacity={0.7}
                        >
                          <View style={styles.editDateTimeCardIcon}>
                            <Ionicons name="calendar" size={20} color="#007ac5" />
                          </View>
                          <View style={styles.editDateTimeCardContent}>
                            <Text style={styles.editDateTimeCardLabel}>Date</Text>
                            <Text style={styles.editDateTimeCardValue}>
                              {editDate.toLocaleDateString('en-US', {
                                weekday: 'short',
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric',
                              })}
                            </Text>
                          </View>
                          <Ionicons name="chevron-forward" size={16} color="#999" />
                        </TouchableOpacity>

                        {/* Time Card */}
                        <TouchableOpacity
                          style={styles.editDateTimeCard}
                          onPress={() => setShowEditTimePicker(true)}
                          activeOpacity={0.7}
                        >
                          <View style={styles.editDateTimeCardIcon}>
                            <Ionicons name="time" size={20} color="#007ac5" />
                          </View>
                          <View style={styles.editDateTimeCardContent}>
                            <Text style={styles.editDateTimeCardLabel}>Time</Text>
                            <Text style={styles.editDateTimeCardValue}>
                              {editTime.toLocaleTimeString('en-US', {
                                hour: 'numeric',
                                minute: '2-digit',
                              })}
                            </Text>
                          </View>
                          <Ionicons name="chevron-forward" size={16} color="#999" />
                        </TouchableOpacity>

                        {/* Date Picker */}
                        {Platform.OS === 'ios' && showEditDatePicker && (
                          <Modal
                            visible={showEditDatePicker}
                            transparent={true}
                            animationType="slide"
                            onRequestClose={() => setShowEditDatePicker(false)}
                          >
                            <TouchableOpacity
                              style={styles.pickerModalOverlay}
                              activeOpacity={1}
                              onPress={() => setShowEditDatePicker(false)}
                            >
                              <TouchableOpacity activeOpacity={1} onPress={(e) => e.stopPropagation()}>
                                <View style={styles.pickerModalContent}>
                                  <View style={styles.pickerHeader}>
                                    <TouchableOpacity onPress={() => setShowEditDatePicker(false)}>
                                      <Text style={styles.pickerHeaderButton}>Cancel</Text>
                                    </TouchableOpacity>
                                    <Text style={styles.pickerHeaderTitle}>Select Date</Text>
                                    <TouchableOpacity onPress={() => setShowEditDatePicker(false)}>
                                      <Text style={[styles.pickerHeaderButton, styles.pickerHeaderButtonDone]}>Done</Text>
                                    </TouchableOpacity>
                                  </View>
                                  <DateTimePicker
                                    value={editDate}
                                    mode="date"
                                    display="spinner"
                                    minimumDate={new Date()}
                                    onChange={(event: any, date?: Date) => {
                                      if (date) {
                                        setEditDate(date);
                                      }
                                    }}
                                    textColor="#000"
                                    themeVariant="light"
                                  />
                                </View>
                              </TouchableOpacity>
                            </TouchableOpacity>
                          </Modal>
                        )}
                        {Platform.OS === 'android' && showEditDatePicker && (
                          <DateTimePicker
                            value={editDate}
                            mode="date"
                            display="default"
                            minimumDate={new Date()}
                            onChange={(event: any, date?: Date) => {
                              setShowEditDatePicker(false);
                              if (event.type === 'set' && date) {
                                setEditDate(date);
                              }
                            }}
                          />
                        )}

                        {/* Time Picker */}
                        {Platform.OS === 'ios' && showEditTimePicker && (
                          <Modal
                            visible={showEditTimePicker}
                            transparent={true}
                            animationType="slide"
                            onRequestClose={() => setShowEditTimePicker(false)}
                          >
                            <TouchableOpacity
                              style={styles.pickerModalOverlay}
                              activeOpacity={1}
                              onPress={() => setShowEditTimePicker(false)}
                            >
                              <TouchableOpacity activeOpacity={1} onPress={(e) => e.stopPropagation()}>
                                <View style={styles.pickerModalContent}>
                                  <View style={styles.pickerHeader}>
                                    <TouchableOpacity onPress={() => setShowEditTimePicker(false)}>
                                      <Text style={styles.pickerHeaderButton}>Cancel</Text>
                                    </TouchableOpacity>
                                    <Text style={styles.pickerHeaderTitle}>Select Time</Text>
                                    <TouchableOpacity onPress={() => setShowEditTimePicker(false)}>
                                      <Text style={[styles.pickerHeaderButton, styles.pickerHeaderButtonDone]}>Done</Text>
                                    </TouchableOpacity>
                                  </View>
                                  <DateTimePicker
                                    value={editTime}
                                    mode="time"
                                    display="spinner"
                                    onChange={(event: any, time?: Date) => {
                                      if (time) {
                                        setEditTime(time);
                                      }
                                    }}
                                    textColor="#000"
                                    themeVariant="light"
                                  />
                                </View>
                              </TouchableOpacity>
                            </TouchableOpacity>
                          </Modal>
                        )}
                        {Platform.OS === 'android' && showEditTimePicker && (
                          <DateTimePicker
                            value={editTime}
                            mode="time"
                            display="default"
                            onChange={(event: any, time?: Date) => {
                              setShowEditTimePicker(false);
                              if (event.type === 'set' && time) {
                                setEditTime(time);
                              }
                            }}
                          />
                        )}
                      </View>
                    ) : (
                      <Text style={styles.jobDetailsSectionText}>
                        {new Date(selectedJob.scheduledStartAt!).toLocaleString('en-US', {
                          weekday: 'short',
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                          hour: 'numeric',
                          minute: '2-digit',
                        })}
                      </Text>
                    )}
                  </View>

                  {/* Location */}
                  <View style={styles.jobDetailsSection}>
                    <Text style={styles.jobDetailsSectionTitle}>Location</Text>
                    <Text style={styles.jobDetailsSectionText}>
                      {selectedJob.locationOfWork.address || selectedJob.broadCity}
                    </Text>
                  </View>

                  {/* Duration */}
                  <View style={styles.jobDetailsSection}>
                    <Text style={styles.jobDetailsSectionTitle}>Duration</Text>
                    {isEditingJob ? (
                      <TextInput
                        style={styles.editInput}
                        keyboardType="decimal-pad"
                        value={editDuration}
                        onChangeText={setEditDuration}
                        placeholder="2.5"
                      />
                    ) : (
                      <Text style={styles.jobDetailsSectionText}>{selectedJob.durationOfWork} hours</Text>
                    )}
                  </View>

                  {/* Notes */}
                  <View style={styles.jobDetailsSection}>
                    <Text style={styles.jobDetailsSectionTitle}>Special Instructions</Text>
                    {isEditingJob ? (
                      <TextInput
                        style={[styles.editInput, styles.editNotesInput]}
                        value={editNotes}
                        onChangeText={setEditNotes}
                        placeholder="Add any special instructions..."
                        multiline
                        numberOfLines={4}
                        textAlignVertical="top"
                      />
                    ) : (
                      <Text style={styles.jobDetailsSectionText}>
                        {selectedJob.customerNotes || 'None'}
                      </Text>
                    )}
                  </View>

                  {/* Price Breakdown */}
                  {!isEditingJob && selectedJob.priceBreakdown && (
                    <View style={styles.jobDetailsSection}>
                      <Text style={styles.jobDetailsSectionTitle}>Price Breakdown</Text>
                      <View style={styles.priceBreakdownDetailed}>
                        <View style={styles.priceDetailRow}>
                          <Text style={styles.priceDetailLabel}>Base</Text>
                          <Text style={styles.priceDetailValue}>
                            ${selectedJob.priceBreakdown.base.toFixed(2)}
                          </Text>
                        </View>
                        <View style={styles.priceDetailRow}>
                          <Text style={styles.priceDetailLabel}>Service Fee</Text>
                          <Text style={styles.priceDetailValue}>
                            ${selectedJob.priceBreakdown.serviceFee.toFixed(2)}
                          </Text>
                        </View>
                        <View style={styles.priceDetailRow}>
                          <Text style={styles.priceDetailLabel}>Booking Fee</Text>
                          <Text style={styles.priceDetailValue}>
                            ${selectedJob.priceBreakdown.bookingFee.toFixed(2)}
                          </Text>
                        </View>
                        <View style={styles.priceDetailRow}>
                          <Text style={styles.priceDetailLabel}>Tax (HST)</Text>
                          <Text style={styles.priceDetailValue}>
                            ${selectedJob.priceBreakdown.tax.toFixed(2)}
                          </Text>
                        </View>
                        <View style={[styles.priceDetailRow, styles.priceTotalRow]}>
                          <Text style={styles.priceTotalLabel}>Total</Text>
                          <Text style={styles.priceTotalValue}>
                            ${selectedJob.priceBreakdown.total.toFixed(2)}
                          </Text>
                        </View>
                      </View>
                    </View>
                  )}

                  {/* Status */}
                  {!isEditingJob && (
                    <View style={styles.jobDetailsSection}>
                      <Text style={styles.jobDetailsSectionTitle}>Status</Text>
                      <View style={[
                        styles.statusChip,
                        selectedJob.status === 'scheduled_confirmed' ? styles.statusChipConfirmed : styles.statusChipOpen
                      ]}>
                        <Text style={styles.statusChipText}>
                          {selectedJob.status === 'scheduled_confirmed' ? 'Worker Confirmed' : 'Open'}
                        </Text>
                      </View>
                    </View>
                  )}
                </ScrollView>

                {/* Action buttons */}
                <View style={styles.jobDetailsActions}>
                  {isEditingJob ? (
                    <>
                      <TouchableOpacity
                        style={styles.cancelEditButton}
                        onPress={handleCancelEdit}
                        disabled={updating}
                      >
                        <Text style={styles.cancelEditButtonText}>Cancel</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[
                          styles.saveEditButton,
                          (!hasEditChanges() || updating) && styles.saveEditButtonDisabled
                        ]}
                        onPress={handleSaveEdit}
                        disabled={!hasEditChanges() || updating}
                      >
                        {updating ? (
                          <ActivityIndicator color="#fff" />
                        ) : (
                          <Text style={styles.saveEditButtonText}>Save Changes</Text>
                        )}
                      </TouchableOpacity>
                    </>
                  ) : (
                    <>
                      <TouchableOpacity
                        style={styles.jobActionButton}
                        onPress={handleStartEdit}
                      >
                        <Ionicons name="create-outline" size={20} color="#007ac5" />
                        <Text style={styles.jobActionButtonText}>Change Details</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.jobActionButton, styles.cancelJobButton]}
                        onPress={handleCancelJob}
                        disabled={cancelling}
                      >
                        {cancelling ? (
                          <ActivityIndicator color="#FF3B30" />
                        ) : (
                          <>
                            <Ionicons name="close-circle-outline" size={20} color="#FF3B30" />
                            <Text style={[styles.jobActionButtonText, styles.cancelJobButtonText]}>
                              Cancel Job
                            </Text>
                          </>
                        )}
                      </TouchableOpacity>
                    </>
                  )}
                </View>
              </>
            )}
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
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
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#000',
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  segmentContainer: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginVertical: 16,
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    padding: 2,
  },
  segmentButton: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 6,
  },
  segmentButtonActive: {
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  segmentText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  segmentTextActive: {
    color: '#000',
  },
  tabContent: {
    flex: 1,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    marginHorizontal: 20,
    marginBottom: 16,
    paddingHorizontal: 12,
    borderRadius: 8,
    height: 44,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#000',
  },
  scrollView: {
    flex: 1,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 12,
    paddingBottom: 100,
  },
  serviceCard: {
    width: '46%',
    backgroundColor: '#F8F8F8',
    borderRadius: 16,
    padding: 20,
    margin: '2%',
    alignItems: 'center',
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  serviceName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    textAlign: 'center',
    marginBottom: 4,
  },
  serviceDescription: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    marginBottom: 8,
  },
  serviceRate: {
    fontSize: 14,
    fontWeight: '600',
    color: '#007ac5',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyStateTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#000',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
    marginTop: 16,
    textAlign: 'center',
  },
  jobsList: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  jobCard: {
    backgroundColor: '#F8F8F8',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  jobCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  jobDateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  jobDate: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
    marginLeft: 6,
  },
  jobTime: {
    fontSize: 14,
    color: '#666',
    marginLeft: 6,
  },
  statusChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusChipOpen: {
    backgroundColor: '#FFF3CD',
  },
  statusChipConfirmed: {
    backgroundColor: '#D4EDDA',
  },
  statusChipText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#000',
  },
  jobService: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 8,
  },
  jobDetailsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  jobDetailText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 6,
  },
  jobPrice: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#007ac5',
    marginTop: 4,
  },
  workerConfirmedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  workerConfirmedText: {
    fontSize: 13,
    color: '#34C759',
    fontWeight: '600',
    marginLeft: 6,
  },
  trackJobButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#007ac5',
    paddingVertical: 12,
    borderRadius: 10,
    marginTop: 12,
    gap: 8,
  },
  trackJobButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#fff',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  serviceModalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 24,
    paddingBottom: 40,
  },
  modalCloseButton: {
    alignSelf: 'flex-end',
    padding: 4,
  },
  serviceModalIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    marginBottom: 16,
  },
  serviceModalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000',
    textAlign: 'center',
    marginBottom: 8,
  },
  serviceModalDescription: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 8,
  },
  serviceModalRate: {
    fontSize: 14,
    color: '#007ac5',
    textAlign: 'center',
    marginBottom: 24,
  },
  serviceModalButtons: {
    gap: 12,
  },
  bookNowButton: {
    backgroundColor: '#007ac5',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  bookNowText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  bookLaterButton: {
    backgroundColor: '#F5F5F5',
    paddingVertical: 16,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  bookLaterText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#007ac5',
  },
  schedulingModal: {
    flex: 1,
    backgroundColor: '#fff',
  },
  schedulingHeaderContainer: {
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  schedulingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    height: 56,
  },
  headerButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  schedulingTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
    flex: 1,
    textAlign: 'center',
  },
  progressContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 16,
    gap: 8,
  },
  progressDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#E0E0E0',
  },
  progressDotActive: {
    backgroundColor: '#007ac5',
  },
  schedulingContent: {
    flex: 1,
  },
  schedulingStep: {
    padding: 20,
  },
  stepTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#000',
    marginBottom: 20,
  },
  mapContainer: {
    height: 250,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  map: {
    flex: 1,
  },
  addressInput: {
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    padding: 16,
    fontSize: 16,
    color: '#000',
    marginBottom: 12,
  },
  useLocationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 14,
    backgroundColor: '#F0F8FF',
    borderRadius: 8,
    marginBottom: 16,
    gap: 8,
  },
  useLocationText: {
    fontSize: 15,
    color: '#007ac5',
    fontWeight: '600',
  },
  predictionsContainer: {
    marginTop: 12,
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  predictionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F5F5',
  },
  predictionText: {
    fontSize: 14,
    color: '#000',
    marginLeft: 12,
    flex: 1,
  },
  dateTimeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  dateTimeCardIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#F0F8FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  dateTimeCardContent: {
    flex: 1,
  },
  dateTimeCardLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
    fontWeight: '500',
  },
  dateTimeCardValue: {
    fontSize: 16,
    color: '#000',
    fontWeight: '600',
  },
  pickerModalOverlay: {
    flex: 1,
    backgroundColor: 'transparent',
    justifyContent: 'flex-end',
  },
  pickerModalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: Platform.OS === 'ios' ? 34 : 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 10,
  },
  pickerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  pickerHeaderButton: {
    fontSize: 16,
    color: '#007ac5',
  },
  pickerHeaderButtonDone: {
    fontWeight: '600',
  },
  pickerHeaderTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginBottom: 8,
  },
  numberInput: {
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    padding: 16,
    fontSize: 16,
    color: '#000',
  },
  workerCountContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    padding: 8,
  },
  workerCountButton: {
    padding: 12,
  },
  workerCountText: {
    fontSize: 24,
    fontWeight: '600',
    color: '#000',
    marginHorizontal: 32,
  },
  notesInput: {
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    padding: 16,
    fontSize: 16,
    color: '#000',
    minHeight: 120,
  },
  summaryCard: {
    backgroundColor: '#F8F8F8',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  summaryRow: {
    marginBottom: 12,
  },
  summaryLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  summaryValue: {
    fontSize: 16,
    color: '#000',
    fontWeight: '500',
  },
  priceBreakdown: {
    backgroundColor: '#F8F8F8',
    borderRadius: 12,
    padding: 16,
  },
  priceBreakdownTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginBottom: 12,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  priceLabel: {
    fontSize: 14,
    color: '#666',
  },
  priceValue: {
    fontSize: 14,
    color: '#000',
    fontWeight: '500',
  },
  totalRow: {
    marginTop: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
  },
  totalValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#007ac5',
  },
  schedulingFooter: {
    flexDirection: 'row',
    padding: 20,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  backButton: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
  },
  nextButton: {
    flex: 2,
    backgroundColor: '#007ac5',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  nextButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  confirmButton: {
    flex: 2,
    backgroundColor: '#34C759',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  confirmButtonDisabled: {
    opacity: 0.5,
  },
  confirmButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  jobDetailsModal: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 24,
    maxHeight: height * 0.8,
  },
  jobDetailsTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 20,
  },
  jobDetailsScroll: {
    maxHeight: height * 0.5,
  },
  jobDetailsSection: {
    marginBottom: 16,
  },
  jobDetailsSectionTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
    marginBottom: 4,
  },
  jobDetailsSectionText: {
    fontSize: 16,
    color: '#000',
  },
  jobDetailsActions: {
    marginTop: 20,
    gap: 12,
  },
  jobActionButtonDisabled: {
    backgroundColor: '#F5F5F5',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  jobActionButtonDisabledText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#999',
  },
  workerInfoSection: {
    marginBottom: 20,
  },
  workerInfoCard: {
    backgroundColor: '#F8F8F8',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  workerAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginRight: 16,
  },
  workerAvatarPlaceholder: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginRight: 16,
    backgroundColor: '#007ac5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  workerInfoLeft: {
    flex: 1,
  },
  workerInfoText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  workerName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
    marginBottom: 8,
  },
  workerRating: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  workerRatingText: {
    fontSize: 14,
    color: '#000',
    marginLeft: 4,
    fontWeight: '500',
  },
  workerJobs: {
    fontSize: 12,
    color: '#666',
  },
  editInput: {
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    padding: 16,
    fontSize: 16,
    color: '#000',
  },
  editNotesInput: {
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    padding: 16,
    fontSize: 16,
    color: '#000',
    minHeight: 100,
    textAlignVertical: 'top',
  },
  editDateTimeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F8F8',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  editDateTimeCardIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F0F8FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  editDateTimeCardContent: {
    flex: 1,
  },
  editDateTimeCardLabel: {
    fontSize: 11,
    color: '#666',
    marginBottom: 2,
    fontWeight: '500',
  },
  editDateTimeCardValue: {
    fontSize: 15,
    color: '#000',
    fontWeight: '600',
  },
  priceBreakdownDetailed: {
    backgroundColor: '#F8F8F8',
    borderRadius: 12,
    padding: 16,
  },
  priceDetailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  priceDetailLabel: {
    fontSize: 14,
    color: '#666',
  },
  priceDetailValue: {
    fontSize: 14,
    color: '#000',
    fontWeight: '500',
  },
  priceTotalRow: {
    marginTop: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  priceTotalLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
  },
  priceTotalValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#007ac5',
  },
  cancelEditButton: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelEditButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
  },
  saveEditButton: {
    flex: 2,
    backgroundColor: '#007ac5',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  saveEditButtonDisabled: {
    opacity: 0.5,
  },
  saveEditButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  jobActionButton: {
    flexDirection: 'row',
    backgroundColor: '#007ac5',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  jobActionButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  cancelJobButton: {
    flexDirection: 'row',
    backgroundColor: '#FF3B30',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  cancelJobButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
});
