import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  Dimensions,
  Platform,
  Linking,
} from 'react-native';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';
import * as Location from 'expo-location';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { WorkerStackParamList } from '../../navigation/WorkerNavigator';
import { subscribeToWork, updateWork, getCustomer, updateWorker, getWorker } from '../../services/database';
import { Work, Customer, Location as LocationType } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { Ionicons } from '@expo/vector-icons';

type EnRouteRouteProp = RouteProp<WorkerStackParamList, 'EnRoute'>;
type NavigationProp = NativeStackNavigationProp<WorkerStackParamList, 'EnRoute'>;

const { width, height } = Dimensions.get('window');

export default function WorkerEnRouteScreen() {
  const route = useRoute<EnRouteRouteProp>();
  const navigation = useNavigation<NavigationProp>();
  const { jobId } = route.params;
  const { user } = useAuth();
  const [job, setJob] = useState<Work | null>(null);
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [workerLocation, setWorkerLocation] = useState<LocationType | null>(null);
  const [mapRegion, setMapRegion] = useState<{ latitude: number; longitude: number; latitudeDelta: number; longitudeDelta: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [estimatedTime, setEstimatedTime] = useState<number | null>(null);
  const [isInTraffic, setIsInTraffic] = useState(false);
  const locationWatchRef = useRef<Location.LocationSubscription | null>(null);
  const mapRef = useRef<MapView>(null);

  // Subscribe to job updates
  useEffect(() => {
    let isMounted = true;

    const unsubscribe = subscribeToWork(jobId, async (updatedJob) => {
      if (!isMounted) return;

      setJob(updatedJob);

      // Set loading to false immediately when we get job data
      if (updatedJob) {
        setLoading(false);
      }

      // Fetch customer data (optional - gracefully handle if permissions don't allow)
      if (updatedJob && updatedJob.customerId) {
        try {
          const customerData = await getCustomer(updatedJob.customerId);
          if (isMounted) {
            setCustomer(customerData);
          }
        } catch (error: any) {
          console.log('[EnRoute] Cannot fetch customer data (permission restricted):', error?.message || error);
          // Gracefully handle - customer name will show as "Customer" in UI
        }
      }

      // Handle status changes
      if (updatedJob?.status === 'in_progress') {
        // Customer approved arrival, navigate to active job
        navigation.replace('ActiveJob', { jobId });
      } else if (updatedJob?.status === 'cancelled' || updatedJob?.status === 'cancelled_dispute') {
        // Navigate to cancellation details screen
        navigation.replace('CancellationDetails', { job: updatedJob });
      }
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, [jobId]);

  // Watch worker location and update in real-time
  useEffect(() => {
    let isMounted = true;
    let retryCount = 0;
    const maxRetries = 3;

    const watchLocation = async () => {
      try {
        console.log('[EnRoute] Checking location services...');

        // Check if location services are enabled
        const isEnabled = await Location.hasServicesEnabledAsync();
        if (!isEnabled) {
          console.error('[EnRoute] Location services are disabled');
          Alert.alert(
            'Location Services Disabled',
            'Please enable location services in your device settings to use navigation features.',
            [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Open Settings', onPress: () => Location.enableNetworkProviderAsync() }
            ]
          );
          return;
        }

        console.log('[EnRoute] Requesting location permission...');
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          console.error('[EnRoute] Location permission denied');
          Alert.alert(
            'Permission Required',
            'Location permission is required to navigate to the job. Please enable location access in your device settings.',
            [{ text: 'OK' }]
          );
          return;
        }

        console.log('[EnRoute] Getting initial location...');

        // Try to get last known position first (instant, cached)
        let initialLoc = null;
        try {
          const lastKnown = await Location.getLastKnownPositionAsync();
          if (lastKnown) {
            console.log('[EnRoute] Using last known position:', lastKnown.coords);
            initialLoc = {
              latitude: lastKnown.coords.latitude,
              longitude: lastKnown.coords.longitude,
            };
          }
        } catch (lastKnownError) {
          console.log('[EnRoute] Could not get last known position:', lastKnownError);
        }

        // If no last known position, try to get worker's profile location
        if (!initialLoc && user) {
          try {
            const workerProfile = await getWorker(user.uid);
            if (workerProfile && workerProfile.location) {
              console.log('[EnRoute] Using worker profile location');
              initialLoc = workerProfile.location;
            }
          } catch (profileError) {
            console.log('[EnRoute] Could not get worker profile location:', profileError);
          }
        }

        // Set initial location if we have one
        if (initialLoc && isMounted) {
          setWorkerLocation(initialLoc);
          setMapRegion({
            latitude: initialLoc.latitude,
            longitude: initialLoc.longitude,
            latitudeDelta: 0.02,
            longitudeDelta: 0.02,
          });
          console.log('[EnRoute] Initial location set:', initialLoc);
        }

        // Watch position with balanced accuracy for navigation
        // This runs in the background and updates location as GPS improves
        console.log('[EnRoute] Starting location watch...');
        try {
          locationWatchRef.current = await Location.watchPositionAsync(
            {
              accuracy: Location.Accuracy.Balanced, // More reliable
              timeInterval: 5000, // Update every 5 seconds
              distanceInterval: 10, // Update every 10 meters
            },
            (location) => {
              if (isMounted) {
                const newLoc = {
                  latitude: location.coords.latitude,
                  longitude: location.coords.longitude,
                };
                console.log('[EnRoute] Location updated:', newLoc);
                setWorkerLocation(newLoc);

                // Update map region to follow worker
                setMapRegion({
                  latitude: newLoc.latitude,
                  longitude: newLoc.longitude,
                  latitudeDelta: 0.02,
                  longitudeDelta: 0.02,
                });

                // Update worker location in database
                if (user) {
                  updateWorker(user.uid, { location: newLoc }).catch((err) => {
                    console.error('[EnRoute] Error updating worker location:', err);
                  });
                }
              }
            }
          );
          console.log('[EnRoute] Location watch started successfully');
        } catch (watchError) {
          console.error('[EnRoute] Error starting location watch:', watchError);
          // Continue anyway - we have initialLoc set already
          console.log('[EnRoute] Continuing with static location (no live updates)');
        }
      } catch (error: any) {
        console.error('[EnRoute] Error watching location:', error);

        // Retry logic for temporary failures
        if (retryCount < maxRetries && isMounted) {
          retryCount++;
          console.log(`[EnRoute] Retrying location (attempt ${retryCount}/${maxRetries})...`);
          setTimeout(() => watchLocation(), 2000);
          return;
        }

        // Try to use last known location from worker profile as fallback
        if (isMounted && user) {
          try {
            console.log('[EnRoute] Attempting to use last known location from profile...');
            const workerProfile = await getWorker(user.uid);
            if (workerProfile && workerProfile.location) {
              console.log('[EnRoute] Using last known location from profile');
              setWorkerLocation(workerProfile.location);
              Alert.alert(
                'Using Last Known Location',
                'Unable to get your current location. Using your last known location for navigation. Live location updates are disabled.',
                [{ text: 'OK' }]
              );
              return;
            }
          } catch (fallbackError) {
            console.error('[EnRoute] Error getting fallback location:', fallbackError);
          }
        }

        // Show user-friendly error with retry option
        if (isMounted) {
          Alert.alert(
            'Location Error',
            'Unable to access your location. Please check that:\n\n• Location services are enabled\n• GIGZii has location permission\n• You have a clear view of the sky (for GPS)\n\nWould you like to try again?',
            [
              { text: 'Cancel', style: 'cancel' },
              {
                text: 'Retry',
                onPress: () => {
                  retryCount = 0;
                  watchLocation();
                }
              }
            ]
          );
        }
      }
    };

    watchLocation();

    return () => {
      isMounted = false;
      if (locationWatchRef.current) {
        locationWatchRef.current.remove();
      }
    };
  }, [user]);

  // Calculate ETA and traffic status
  useEffect(() => {
    if (workerLocation && job?.locationOfWork) {
      try {
        const distance = calculateDistance(workerLocation, job.locationOfWork);
        // Simple ETA calculation: assume average speed of 30 km/h in city
        const timeInMinutes = Math.max(1, Math.round((distance / 30) * 60));
        console.log('[EnRoute] Calculated ETA:', {
          distance: distance.toFixed(2),
          timeInMinutes,
          workerLat: workerLocation.latitude,
          workerLon: workerLocation.longitude,
          jobLat: job.locationOfWork.latitude,
          jobLon: job.locationOfWork.longitude,
        });
        setEstimatedTime(timeInMinutes);

        // Simple traffic detection: if ETA is long, show warning
        setIsInTraffic(timeInMinutes > 15);
      } catch (error) {
        console.error('Error calculating ETA:', error);
        setEstimatedTime(15); // Fallback ETA
      }
    } else {
      console.log('[EnRoute] Missing data for ETA calculation:', {
        hasWorkerLocation: !!workerLocation,
        hasJobLocation: !!job?.locationOfWork,
      });
    }
  }, [workerLocation, job?.locationOfWork]);

  const calculateDistance = (loc1: LocationType, loc2: LocationType): number => {
    const R = 6371; // Earth's radius in km
    const dLat = toRad(loc2.latitude - loc1.latitude);
    const dLon = toRad(loc2.longitude - loc1.longitude);
    const lat1 = toRad(loc1.latitude);
    const lat2 = toRad(loc2.latitude);

    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.sin(dLon / 2) * Math.sin(dLon / 2) * Math.cos(lat1) * Math.cos(lat2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  const toRad = (degrees: number): number => {
    return degrees * (Math.PI / 180);
  };

  const handleArrived = async () => {
    if (!job) return;

    Alert.alert(
      'Mark as Arrived',
      'Have you arrived at the job location?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Yes, I\'ve Arrived',
          onPress: async () => {
            setActionLoading(true);
            try {
              await updateWork(job.id, {
                status: 'arrived',
                arrivedAt: Date.now(),
              });
            } catch (error) {
              console.error('Error marking as arrived:', error);
              Alert.alert('Error', 'Failed to update status. Please try again.');
            } finally {
              setActionLoading(false);
            }
          },
        },
      ]
    );
  };

  const handleGetDirections = () => {
    if (!job) return;

    const { latitude, longitude } = job.locationOfWork;
    const scheme = Platform.select({
      ios: 'maps:',
      android: 'geo:',
    });
    const url = Platform.select({
      ios: `${scheme}?daddr=${latitude},${longitude}`,
      android: `${scheme}${latitude},${longitude}`,
    });

    if (url) {
      Linking.openURL(url).catch((err) => {
        console.error('Error opening maps:', err);
        Alert.alert('Error', 'Failed to open maps application');
      });
    }
  };

  const centerOnWorker = () => {
    if (workerLocation && mapRef.current) {
      mapRef.current.animateToRegion({
        latitude: workerLocation.latitude,
        longitude: workerLocation.longitude,
        latitudeDelta: 0.02,
        longitudeDelta: 0.02,
      }, 500);
    }
  };

  if (loading || !job) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading job details...</Text>
        <Text style={styles.loadingSubtext}>Please wait a moment</Text>
      </View>
    );
  }

  if (!workerLocation) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Getting your location...</Text>
        <Text style={styles.loadingSubtext}>Please wait a moment</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Map */}
      <MapView
        ref={mapRef}
        provider={PROVIDER_GOOGLE}
        style={styles.map}
        region={mapRegion || undefined}
        showsUserLocation={false}
        showsMyLocationButton={false}
      >
        {/* Worker marker */}
        <Marker
          coordinate={workerLocation}
          title="You"
          pinColor="blue"
        >
          <View style={styles.workerMarker}>
            <Ionicons name="person" size={24} color="#fff" />
          </View>
        </Marker>

        {/* Destination marker */}
        <Marker
          coordinate={job.locationOfWork}
          title="Job Location"
          pinColor="red"
        />

        {/* Simple straight line route (placeholder for directions API) */}
        <Polyline
          coordinates={[workerLocation, job.locationOfWork]}
          strokeColor="#007AFF"
          strokeWidth={3}
          lineDashPattern={[5, 5]}
        />
      </MapView>

      {/* ETA & Directions Banner */}
      <View style={[styles.etaBanner, isInTraffic && styles.etaBannerTraffic]}>
        <View style={styles.etaContent}>
          <Ionicons
            name={isInTraffic ? "warning" : "navigate"}
            size={24}
            color={isInTraffic ? "#FF3B30" : "#fff"}
          />
          <View style={styles.etaText}>
            <Text style={[styles.etaTime, isInTraffic && styles.etaTimeTraffic]}>
              {estimatedTime ? `${estimatedTime} min` : 'Calculating...'}
            </Text>
            <Text style={[styles.etaLabel, isInTraffic && styles.etaLabelTraffic]}>
              {isInTraffic ? 'Heavy traffic' : 'Estimated arrival'}
            </Text>
          </View>
        </View>
        <Text style={[styles.addressText, isInTraffic && styles.addressTextTraffic]}>
          Head to: {job.locationOfWork.address || 'Job location'}
        </Text>
      </View>

      {/* Recenter button */}
      <TouchableOpacity
        style={styles.recenterButton}
        onPress={centerOnWorker}
      >
        <Ionicons name="locate" size={24} color="#000" />
      </TouchableOpacity>

      {/* Bottom panel */}
      <View style={styles.bottomPanel}>
        {job.status === 'arrived' ? (
          <View style={styles.waitingContainer}>
            <ActivityIndicator size="large" color="#007AFF" />
            <Text style={styles.waitingText}>Waiting for customer confirmation...</Text>
            <Text style={styles.waitingSubtext}>
              The customer will approve your arrival shortly
            </Text>
          </View>
        ) : (
          <>
            <View style={styles.statusContainer}>
              <View style={styles.statusBadge}>
                <Ionicons name="car" size={20} color="#007AFF" />
                <Text style={styles.statusText}>You're en route</Text>
              </View>
            </View>

            <View style={styles.jobInfo}>
              <Text style={styles.jobTitle}>{job.typeOfWork}</Text>
              <Text style={styles.jobDuration}>{job.durationOfWork} hours • ${(job.priceBreakdown?.base || 0).toFixed(2)} earnings</Text>
              <Text style={styles.customerName}>
                Customer: {customer?.name || 'Customer'}
              </Text>
            </View>

            <TouchableOpacity
              style={styles.directionsButton}
              onPress={handleGetDirections}
            >
              <Ionicons name="navigate" size={20} color="#007AFF" />
              <Text style={styles.directionsButtonText}>Get Directions in another App</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.arrivedButton, actionLoading && styles.arrivedButtonDisabled]}
              onPress={handleArrived}
              disabled={actionLoading}
            >
              {actionLoading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <Ionicons name="checkmark-circle" size={24} color="#fff" />
                  <Text style={styles.arrivedButtonText}>I've Arrived</Text>
                </>
              )}
            </TouchableOpacity>
          </>
        )}
      </View>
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
  map: {
    width: '100%',
    height: '100%',
  },
  workerMarker: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  etaBanner: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: '#007AFF',
    paddingTop: 60,
    paddingBottom: 16,
    paddingHorizontal: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  etaBannerTraffic: {
    backgroundColor: '#FFF3E0',
  },
  etaContent: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  etaText: {
    marginLeft: 12,
  },
  etaTime: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
  },
  etaTimeTraffic: {
    color: '#FF3B30',
  },
  etaLabel: {
    fontSize: 14,
    color: '#fff',
    opacity: 0.9,
  },
  etaLabelTraffic: {
    color: '#666',
  },
  addressText: {
    fontSize: 14,
    color: '#fff',
    opacity: 0.9,
  },
  addressTextTraffic: {
    color: '#333',
  },
  recenterButton: {
    position: 'absolute',
    bottom: 320,
    right: 20,
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  bottomPanel: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 20,
    paddingBottom: 40,
    paddingHorizontal: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 10,
    minHeight: 260,
  },
  statusContainer: {
    marginBottom: 16,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E3F2FD',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#007AFF',
    marginLeft: 8,
  },
  jobInfo: {
    marginBottom: 20,
  },
  jobTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 4,
  },
  jobDuration: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  customerName: {
    fontSize: 14,
    color: '#666',
  },
  directionsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#007AFF',
    marginBottom: 12,
  },
  directionsButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#007AFF',
    marginLeft: 8,
  },
  arrivedButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#34C759',
    paddingVertical: 18,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  arrivedButtonDisabled: {
    backgroundColor: '#999',
  },
  arrivedButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
    marginLeft: 8,
  },
  waitingContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  waitingText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
    marginTop: 16,
    textAlign: 'center',
  },
  waitingSubtext: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
    textAlign: 'center',
  },
});
