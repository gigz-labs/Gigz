import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  TouchableOpacity,
  Animated,
  Dimensions,
  Image,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import * as Location from 'expo-location';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { WorkerStackParamList } from '../../navigation/WorkerNavigator';
import { useAuth } from '../../context/AuthContext';
import { Worker, Work, Location as LocationType } from '../../types';
import { updateWorker, subscribeToWorkerJobs, subscribeToWorker, db } from '../../services/database';
import { Ionicons } from '@expo/vector-icons';
import EarningsBreakdownModal from '../../components/EarningsBreakdownModal';
import WorkerProfileModal from '../../components/WorkerProfileModal';
import GigzReadyRequiredModal from '../../components/GigzReadyRequiredModal';
import { isWorkerCertified } from '../../utils/gigzReadyValidation';

type NavigationProp = NativeStackNavigationProp<WorkerStackParamList, 'WorkerHome'>;

const { width, height } = Dimensions.get('window');

export default function WorkerHomeScreen() {
  const navigation = useNavigation<NavigationProp>();
  const { userProfile, loading: authLoading, signOut } = useAuth();
  const worker = userProfile as Worker;

  useEffect(() => {
    console.log('[WorkerHomeScreen] Auth loading:', authLoading);
    console.log('[WorkerHomeScreen] User profile:', userProfile ? 'EXISTS' : 'NULL');
    console.log('[WorkerHomeScreen] Worker:', worker ? worker.id : 'NULL');
  }, [authLoading, userProfile]);
  const [isOnline, setIsOnline] = useState(worker?.available || false);
  const [currentLocation, setCurrentLocation] = useState<LocationType | null>(worker?.location || null);
  const [mapRegion, setMapRegion] = useState(worker?.location ? {
    latitude: worker.location.latitude,
    longitude: worker.location.longitude,
    latitudeDelta: 0.0922,
    longitudeDelta: 0.0421,
  } : undefined);
  const [pendingJobs, setPendingJobs] = useState<Work[]>([]);
  const [locationSubscription, setLocationSubscription] = useState<Location.LocationSubscription | null>(null);
  const [dailyEarnings, setDailyEarnings] = useState(0);
  const [rating, setRating] = useState(0);
  const [totalRatings, setTotalRatings] = useState(0);
  const [profilePicture, setProfilePicture] = useState('');
  const [menuVisible, setMenuVisible] = useState(false);
  const [showEarningsModal, setShowEarningsModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showGoLivePrompt, setShowGoLivePrompt] = useState(false);
  const [showGigzReadyModal, setShowGigzReadyModal] = useState(false);

  // Animation values
  const buttonScale = useRef(new Animated.Value(1)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const mapRef = useRef<MapView>(null);

  // Subscribe to worker updates for real-time data
  useEffect(() => {
    if (worker?.id) {
      console.log('[WorkerHome] Subscribing to worker updates for:', worker.id);
      const unsubscribe = subscribeToWorker(worker.id, (updatedWorker) => {
        if (updatedWorker) {
          console.log('[WorkerHome] Worker updated:', {
            dailyEarnings: updatedWorker.dailyEarnings,
            rating: updatedWorker.rating,
            totalRatings: updatedWorker.totalRatings,
          });
          setRating(updatedWorker.rating || 0);
          setTotalRatings(updatedWorker.totalRatings || 0);
          setProfilePicture(updatedWorker.profilePicture || '');
          setIsOnline(updatedWorker.available || false);
        }
      });

      return () => {
        console.log('[WorkerHome] Unsubscribing from worker updates');
        unsubscribe();
      };
    }
  }, [worker?.id]);

  // Calculate today's earnings from completed jobs in real-time
  useEffect(() => {
    if (worker?.id) {
      console.log('[WorkerHome] Setting up real-time earnings calculation for:', worker.id);

      const now = new Date();
      const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();

      console.log('[WorkerHome] Start of day:', new Date(startOfDay).toLocaleString());

      const unsubscribe = db
        .collection('work')
        .where('workerId', '==', worker.id)
        .where('status', '==', 'completed')
        .where('completedAt', '>=', startOfDay)
        .onSnapshot((snapshot) => {
          let totalEarnings = 0;

          console.log('[WorkerHome] Found', snapshot.size, 'completed jobs today');

          snapshot.forEach((doc) => {
            const job = doc.data() as Work;
            const baseEarnings = job.priceBreakdown?.base || 0;
            const tipAmount = job.tipAmount || 0;
            const jobTotal = baseEarnings + tipAmount;

            console.log('[WorkerHome] Job earnings:', {
              id: job.id,
              type: job.typeOfWork,
              baseEarnings,
              tipAmount,
              jobTotal,
            });

            totalEarnings += jobTotal;
          });

          console.log('[WorkerHome] Total daily earnings calculated:', totalEarnings);
          setDailyEarnings(totalEarnings);
        });

      return () => {
        console.log('[WorkerHome] Unsubscribing from earnings calculation');
        unsubscribe();
      };
    }
  }, [worker?.id]);


  // Track cancelled jobs we've already shown alerts for
  const [shownCancelledJobs, setShownCancelledJobs] = useState<Set<string>>(new Set());

  useEffect(() => {
    requestLocationPermission();

    if (worker?.id) {
      const unsubscribe = subscribeToWorkerJobs(worker.id, (jobs) => {
        // Check for newly cancelled jobs
        jobs.forEach(job => {
          if (job.status === 'cancelled' && !shownCancelledJobs.has(job.id)) {
            // Show cancellation alert
            Alert.alert(
              'Job Cancelled',
              `A job you were assigned to has been cancelled by the customer.\n\nJob: ${job.typeOfWork}\nDuration: ${job.durationOfWork} hours`,
              [
                {
                  text: 'Dispute',
                  onPress: () => {
                    Alert.alert(
                      'Submit Dispute',
                      'If you believe this cancellation was unfair, please contact support at support@gigz.com with your job details and reason for dispute.',
                      [{ text: 'OK' }]
                    );
                  },
                },
                { text: 'OK', style: 'cancel' },
              ]
            );
            setShownCancelledJobs(prev => new Set(prev).add(job.id));
          }
        });

        setPendingJobs(jobs);

        // Navigate to incoming job screen if there's a pending job
        const pendingJob = jobs.find(job => job.status === 'pending_worker_response');
        if (pendingJob) {
          navigation.navigate('IncomingJob', { jobId: pendingJob.id });
        }
      });

      return () => {
        unsubscribe();
      };
    }
  }, [worker?.id, shownCancelledJobs]);

  useEffect(() => {
    if (isOnline && worker?.id) {
      startLocationTracking();
      startPulseAnimation();
    } else {
      stopLocationTracking();
      pulseAnim.setValue(1);
    }

    return () => {
      stopLocationTracking();
    };
  }, [isOnline]);

  const startPulseAnimation = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  };

  const requestLocationPermission = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'Location permission is required to use this app');
      return;
    }

    try {
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High, // Fast accuracy
      });
      const loc = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      };
      setCurrentLocation(loc);

      // Update worker location in database
      if (worker?.id) {
        await updateWorker(worker.id, { location: loc });
      }
    } catch (error) {
      console.error('Error getting initial location:', error);
    }
  };

  const startLocationTracking = async () => {
    try {
      const subscription = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High, // Fast and accurate
          timeInterval: 10000,
          distanceInterval: 50,
        },
        async (location) => {
          const loc = {
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
          };
          setCurrentLocation(loc);

          if (worker?.id) {
            await updateWorker(worker.id, { location: loc });
          }
        }
      );
      setLocationSubscription(subscription);
    } catch (error) {
      console.error('Error starting location tracking:', error);
    }
  };

  const stopLocationTracking = () => {
    if (locationSubscription) {
      locationSubscription.remove();
      setLocationSubscription(null);
    }
  };

  const handleGoPress = async () => {
    if (!worker?.id) return;

    // If trying to go live (currently offline), check Gigz Ready certification
    if (!isOnline && !isWorkerCertified(worker)) {
      console.log('[WorkerHomeScreen] Worker not certified, showing modal');
      setShowGigzReadyModal(true);
      return;
    }

    // Dismiss prompt if showing
    setShowGoLivePrompt(false);

    // Animate button press
    Animated.sequence([
      Animated.timing(buttonScale, {
        toValue: 0.9,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(buttonScale, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();

    try {
      const newStatus = !isOnline;
      await updateWorker(worker.id, { available: newStatus });
      setIsOnline(newStatus);
    } catch (error) {
      console.error('Error updating status:', error);
      Alert.alert('Error', 'Failed to update status');
    }
  };

  if (authLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  if (!worker) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading worker profile...</Text>
        <Text style={styles.errorText}>If this persists, please sign out and sign in again.</Text>
        <TouchableOpacity
          style={styles.signOutButtonLoading}
          onPress={async () => {
            await signOut();
          }}
        >
          <Text style={styles.signOutButtonTextLoading}>Sign Out</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Find any active job (en_route, arrived, or in_progress)
  const activeJob = pendingJobs.find(job =>
    job.status === 'en_route' ||
    job.status === 'arrived' ||
    job.status === 'in_progress'
  );

  // Determine which screen to navigate to based on job status
  const getActiveJobNavigation = () => {
    if (!activeJob) return null;

    if (activeJob.status === 'en_route' || activeJob.status === 'arrived') {
      return () => navigation.navigate('EnRoute', { jobId: activeJob.id });
    } else if (activeJob.status === 'in_progress') {
      return () => navigation.navigate('ActiveJob', { jobId: activeJob.id });
    }
    return null;
  };

  // Get status text for active job card
  const getActiveJobStatusText = () => {
    if (!activeJob) return '';

    if (activeJob.status === 'en_route') return 'En Route';
    if (activeJob.status === 'arrived') return 'Awaiting Approval';
    if (activeJob.status === 'in_progress') return 'In Progress';
    return '';
  };

  return (
    <View style={styles.container}>
      {/* Map */}
      <MapView
        ref={mapRef}
        provider={PROVIDER_GOOGLE}
        style={styles.map}
        region={mapRegion}
        showsUserLocation
        showsMyLocationButton={false}
      >
        {currentLocation && (
          <Marker
            coordinate={currentLocation}
            title="You"
            pinColor={isOnline ? '#1e9be8' : '#8E8E93'}
          />
        )}
      </MapView>

      {/* Floating Locate Button */}
      <TouchableOpacity
        style={styles.floatingLocateButton}
        onPress={() => {
          if (currentLocation && mapRef.current) {
            mapRef.current.animateToRegion({
              latitude: currentLocation.latitude,
              longitude: currentLocation.longitude,
              latitudeDelta: 0.0922,
              longitudeDelta: 0.0421,
            }, 500);
          }
        }}
        activeOpacity={0.8}
      >
        <Ionicons name="locate" size={24} color="#000" />
      </TouchableOpacity>

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.headerMenuButton}
          onPress={() => setMenuVisible(!menuVisible)}
        >
          <Ionicons name="menu" size={28} color="#000" />
        </TouchableOpacity>
        <Image
          source={require('../../../assets/worker-icon.png')}
          style={{
            width: 100,
            height: 100,
          }}
          resizeMode="contain"
        />
        <TouchableOpacity
          style={styles.profileButton}
          onPress={() => setShowProfileModal(true)}
        >
          {profilePicture ? (
            <Image
              source={{ uri: profilePicture }}
              style={styles.profileImage}
            />
          ) : (
            <Ionicons name="person-circle" size={44} color="#000" />
          )}
        </TouchableOpacity>
      </View>

      {/* Menu Overlay */}
      {menuVisible && (
        <View style={styles.menuOverlay}>
          <TouchableOpacity
            style={styles.menuOverlayBackground}
            onPress={() => setMenuVisible(false)}
          />
          <View style={styles.menuContent}>
            <View style={styles.menuHeader}>
              <TouchableOpacity
                style={styles.menuHeaderLeft}
                onPress={() => {
                  setMenuVisible(false);
                  setShowProfileModal(true);
                }}
                activeOpacity={0.7}
              >
                {profilePicture ? (
                  <Image source={{ uri: profilePicture }} style={styles.menuAvatar} />
                ) : (
                  <View style={styles.menuAvatar}>
                    <Text style={styles.menuAvatarText}>
                      {worker.name ? worker.name.charAt(0).toUpperCase() : 'W'}
                    </Text>
                  </View>
                )}
                <View style={styles.menuHeaderInfo}>
                  <Text style={styles.menuHeaderText}>{worker.name}</Text>
                  <View style={styles.menuRatingRow}>
                    <Ionicons name="star" size={14} color="#1e9be8" />
                    <Text style={styles.menuRatingText}>
                      {rating.toFixed(1)} ({totalRatings})
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setMenuVisible(false)}>
                <Ionicons name="close" size={28} color="#212121" />
              </TouchableOpacity>
            </View>
            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => {
                setMenuVisible(false);
                navigation.navigate('WorkerProfile');
              }}
            >
              <Ionicons name="person-outline" size={24} color="#212121" />
              <Text style={styles.menuItemText}>Profile</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => {
                setMenuVisible(false);
                navigation.navigate('WorkerEarnings');
              }}
            >
              <Ionicons name="card-outline" size={24} color="#212121" />
              <Text style={styles.menuItemText}>Earnings</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => {
                setMenuVisible(false);
                navigation.navigate('WorkerHistory');
              }}
            >
              <Ionicons name="briefcase-outline" size={24} color="#212121" />
              <Text style={styles.menuItemText}>Work History</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => {
                setMenuVisible(false);
                navigation.navigate('WorkerSettings');
              }}
            >
              <Ionicons name="settings-outline" size={24} color="#212121" />
              <Text style={styles.menuItemText}>Settings</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => {
                setMenuVisible(false);
                Alert.alert('Help', 'Help center coming soon');
              }}
            >
              <Ionicons name="help-circle-outline" size={24} color="#212121" />
              <Text style={styles.menuItemText}>Help</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Earnings Breakdown Modal */}
      <EarningsBreakdownModal
        visible={showEarningsModal}
        workerId={worker.id}
        onClose={() => setShowEarningsModal(false)}
      />

      {/* Worker Profile Modal */}
      <WorkerProfileModal
        visible={showProfileModal}
        worker={worker}
        onClose={() => setShowProfileModal(false)}
      />

      {/* Gigz Ready Required Modal */}
      <GigzReadyRequiredModal
        visible={showGigzReadyModal}
        onClose={() => setShowGigzReadyModal(false)}
        onStartGigzReady={() => {
          setShowGigzReadyModal(false);
          navigation.navigate('GigzReady');
        }}
      />

      {/* Earnings Card (Now Clickable) */}
      <TouchableOpacity
        style={styles.earningsCard}
        onPress={() => setShowEarningsModal(true)}
        activeOpacity={0.7}
      >
        <Text style={styles.earningsLabel}>Today's Earnings</Text>
        <Text style={styles.earningsAmount}>${dailyEarnings.toFixed(2)}</Text>
      </TouchableOpacity>

      {/* Status Card */}
      <TouchableOpacity
        style={styles.statusCard}
        onPress={() => {
          if (!isOnline) {
            setShowGoLivePrompt(true);
          }
        }}
        activeOpacity={0.7}
      >
        <Text style={styles.statusLabel}>Status</Text>
        <View style={styles.statusRow}>
          <View style={[styles.statusDot, isOnline ? styles.statusDotOnline : styles.statusDotOffline]} />
          <Text style={[styles.statusText, isOnline ? styles.statusTextOnline : styles.statusTextOffline]}>
            {isOnline ? 'Online' : 'Offline'}
          </Text>
        </View>
      </TouchableOpacity>

      {/* Go Live Prompt */}
      {showGoLivePrompt && !isOnline && (
        <View style={styles.goLivePromptContainer}>
          <View style={styles.goLivePrompt}>
            <Text style={styles.goLivePromptTitle}>Ready to accept work?</Text>
            <Text style={styles.goLivePromptText}>GO live!</Text>
            <TouchableOpacity
              style={styles.learnMoreButton}
              onPress={() => {
                Alert.alert(
                  'How to Go Online',
                  'Press the GO button below to go online and start accepting jobs.\n\n' +
                  'When you\'re online:\n' +
                  '• You\'ll be visible to customers looking for workers\n' +
                  '• You\'ll receive job requests in real-time\n' +
                  '• Your location will be shared with potential customers\n\n' +
                  'You can go offline anytime by pressing the STOP button.',
                  [{ text: 'Got it', onPress: () => setShowGoLivePrompt(false) }]
                );
              }}
            >
              <Text style={styles.learnMoreText}>Learn more</Text>
            </TouchableOpacity>
            <View style={styles.promptArrow} />
          </View>
          <TouchableOpacity
            style={styles.promptDismiss}
            onPress={() => setShowGoLivePrompt(false)}
          />
        </View>
      )}

      {/* Active Job Card */}
      {activeJob && getActiveJobNavigation() && (
        <TouchableOpacity
          style={styles.activeJobCard}
          onPress={() => {
            const nav = getActiveJobNavigation();
            if (nav) nav();
          }}
          activeOpacity={0.8}
        >
          <View style={styles.activeJobHeader}>
            <View style={styles.activeJobHeaderLeft}>
              <Ionicons name="briefcase" size={24} color="#fff" />
              <View style={styles.activeJobTitleContainer}>
                <Text style={styles.activeJobTitle}>Active Job</Text>
                <View style={styles.activeJobStatusBadge}>
                  <Text style={styles.activeJobStatusText}>{getActiveJobStatusText()}</Text>
                </View>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={24} color="#fff" />
          </View>
          <View style={styles.activeJobDetails}>
            <View style={styles.activeJobDetailRow}>
              <Ionicons name="hammer" size={16} color="#E3F2FD" />
              <Text style={styles.activeJobDetailText}>{activeJob.typeOfWork}</Text>
            </View>
            <View style={styles.activeJobDetailRow}>
              <Ionicons name="time" size={16} color="#E3F2FD" />
              <Text style={styles.activeJobDetailText}>{activeJob.durationOfWork} hours</Text>
            </View>
            <View style={styles.activeJobDetailRow}>
              <Ionicons name="cash" size={16} color="#E3F2FD" />
              <Text style={styles.activeJobDetailText}>${(activeJob.priceBreakdown?.base || 0).toFixed(2)} earnings</Text>
            </View>
            {activeJob.locationOfWork.address && (
              <View style={styles.activeJobDetailRow}>
                <Ionicons name="location" size={16} color="#E3F2FD" />
                <Text style={styles.activeJobDetailText} numberOfLines={1}>
                  {activeJob.locationOfWork.address}
                </Text>
              </View>
            )}
          </View>
        </TouchableOpacity>
      )}

      {/* GO Button */}
      <View style={styles.buttonContainer}>
        <Animated.View
          style={[
            styles.buttonWrapper,
            {
              transform: [
                { scale: isOnline ? pulseAnim : buttonScale },
              ],
            },
          ]}
        >
          <TouchableOpacity
            style={[
              styles.goButton,
              isOnline ? styles.goButtonOnline : styles.goButtonOffline,
            ]}
            onPress={handleGoPress}
            activeOpacity={0.8}
          >
            <Text style={styles.goButtonText}>
              {isOnline ? 'STOP' : 'GO'}
            </Text>
            <Text style={styles.goButtonSubtext}>
              {isOnline ? 'Go Offline' : 'Go Online'}
            </Text>
          </TouchableOpacity>
        </Animated.View>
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
    backgroundColor: '#fff',
  },
  loadingText: {
    fontSize: 18,
    color: '#212121',
    marginBottom: 10,
  },
  errorText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    paddingHorizontal: 40,
    marginBottom: 20,
  },
  signOutButtonLoading: {
    backgroundColor: '#007ac5',
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 8,
    marginTop: 20,
  },
  signOutButtonTextLoading: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  map: {
    width: '100%',
    height: '100%',
  },
  floatingLocateButton: {
    position: 'absolute',
    bottom: 200,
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
    zIndex: 100,
  },
  // Header Styles
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 2,
    backgroundColor: '#fff',
    zIndex: 100,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  headerMenuButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  logo: {
    width: 420,
    height: 105,
  },
  profileButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  profileImage: {
    width: 44,
    height: 44,
    borderRadius: 22,
  },
  menuOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1000,
  },
  menuOverlayBackground: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  menuContent: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: width * 0.75,
    height: '100%',
    backgroundColor: '#fff',
    paddingTop: 60,
  },
  menuHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  menuHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  menuAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#007ac5',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  menuAvatarText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  menuHeaderInfo: {
    flex: 1,
  },
  menuHeaderText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#212121',
    marginBottom: 2,
  },
  menuRatingRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuRatingText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 18,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  menuItemText: {
    fontSize: 16,
    color: '#212121',
    marginLeft: 15,
  },
  earningsCard: {
    position: 'absolute',
    top: 165,
    right: 20,
    backgroundColor: '#fff',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
    minWidth: 140,
  },
  earningsLabel: {
    fontSize: 12,
    color: '#8E8E93',
    marginBottom: 4,
  },
  earningsAmount: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1e9be8',
  },
  statusCard: {
    position: 'absolute',
    top: 165,
    left: 20,
    backgroundColor: '#fff',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
    minWidth: 100,
  },
  statusLabel: {
    fontSize: 12,
    color: '#8E8E93',
    marginBottom: 4,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 8,
  },
  statusDotOnline: {
    backgroundColor: '#34C759',
  },
  statusDotOffline: {
    backgroundColor: '#FF3B30',
  },
  statusText: {
    fontSize: 16,
    fontWeight: '600',
  },
  statusTextOnline: {
    color: '#34C759',
  },
  statusTextOffline: {
    color: '#FF3B30',
  },
  // Go Live Prompt Styles
  goLivePromptContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 200,
  },
  promptDismiss: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  goLivePrompt: {
    position: 'absolute',
    bottom: 260,
    left: 40,
    right: 40,
    backgroundColor: '#000',
    paddingVertical: 20,
    paddingHorizontal: 24,
    borderRadius: 16,
    alignItems: 'center',
    zIndex: 201,
  },
  goLivePromptTitle: {
    fontSize: 16,
    color: '#fff',
    marginBottom: 4,
  },
  goLivePromptText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 12,
  },
  learnMoreButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  learnMoreText: {
    fontSize: 14,
    color: '#1e9be8',
    textDecorationLine: 'underline',
  },
  promptArrow: {
    position: 'absolute',
    bottom: -10,
    width: 0,
    height: 0,
    borderLeftWidth: 12,
    borderRightWidth: 12,
    borderTopWidth: 12,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: '#000',
  },
  activeJobCard: {
    position: 'absolute',
    bottom: 250,
    left: 20,
    right: 20,
    backgroundColor: '#007ac5',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  activeJobHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  activeJobHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  activeJobTitleContainer: {
    marginLeft: 12,
    flex: 1,
  },
  activeJobTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 4,
  },
  activeJobStatusBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  activeJobStatusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#fff',
  },
  activeJobDetails: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    padding: 12,
  },
  activeJobDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  activeJobDetailText: {
    fontSize: 14,
    color: '#fff',
    marginLeft: 8,
    flex: 1,
  },
  buttonContainer: {
    position: 'absolute',
    bottom: 120,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  buttonWrapper: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  goButton: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
  },
  goButtonOffline: {
    backgroundColor: '#162634',
  },
  goButtonOnline: {
    backgroundColor: '#1e9be8',
  },
  goButtonText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    letterSpacing: 2,
  },
  goButtonSubtext: {
    fontSize: 12,
    color: '#fff',
    marginTop: 4,
  },
});
