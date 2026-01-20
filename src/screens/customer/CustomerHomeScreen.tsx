import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  ActivityIndicator,
  FlatList,
  Keyboard,
  Animated,
  Dimensions,
  Modal,
  Image,
  Platform,
  InputAccessoryView,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import * as Location from 'expo-location';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CustomerStackParamList } from '../../navigation/CustomerNavigator';
import { useAuth } from '../../context/AuthContext';
import { WorkType, ServiceType, ServiceCategory, Location as LocationType, Work, AVAILABLE_SERVICES } from '../../types';
import { calculatePrice, calculateNewPrice, SERVICE_HOURLY_RATES, STANDARD_DURATION_OPTIONS, DurationOption, TOOL_BONUS_PER_HOUR } from '../../services/pricing';
import { COLORS } from '../../constants/colors';
import { SERVICE_ICONS, CATEGORY_ICONS, CATEGORY_TITLES } from '../../constants/serviceIcons';
import { findClosestWorker } from '../../services/matching';
import { calculateETA } from '../../services/eta';
import { createWork, updateWork, getLastCompletedJobForCustomer } from '../../services/database';
import { initiateJobOffer } from '../../services/jobOfferManagement';
import { GOOGLE_MAPS_API_KEY, db } from '../../config/firebase';
import PostJobSummaryModal from '../../components/PostJobSummaryModal';
import CustomerProfileModal from '../../components/CustomerProfileModal';
import { Ionicons } from '@expo/vector-icons';
import { Customer } from '../../types';

const { width, height } = Dimensions.get('window');

type NavigationProp = NativeStackNavigationProp<CustomerStackParamList>;

interface PlacePrediction {
  description: string;
  place_id: string;
}

export default function CustomerHomeScreen() {
  const navigation = useNavigation<NavigationProp>();
  const { user, userProfile } = useAuth();
  const [currentLocation, setCurrentLocation] = useState<LocationType | null>(null);
  const [workLocation, setWorkLocation] = useState<LocationType | null>(null);
  const [workType, setWorkType] = useState<WorkType>('General Labour');
  const [serviceType, setServiceType] = useState<ServiceType>('General Labour');
  const [serviceCategory, setServiceCategory] = useState<ServiceCategory>('standard');
  const [duration, setDuration] = useState('2');
  const [workerCount, setWorkerCount] = useState(1);
  const [showServicePicker, setShowServicePicker] = useState(false);
  const [showQuote, setShowQuote] = useState(false);
  const [quote, setQuote] = useState<any>(null);
  const [eta, setEta] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [mapRegion, setMapRegion] = useState({
    latitude: 43.6532,
    longitude: -79.3832,
    latitudeDelta: 0.0922,
    longitudeDelta: 0.0421,
  });

  // Location search state
  const [searchQuery, setSearchQuery] = useState('');
  const [predictions, setPredictions] = useState<PlacePrediction[]>([]);
  const [showPredictions, setShowPredictions] = useState(false);
  const [selectedAddress, setSelectedAddress] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Post-job summary state
  const [showSummaryModal, setShowSummaryModal] = useState(false);
  const [lastCompletedJob, setLastCompletedJob] = useState<Work | null>(null);

  // Active job state
  const [activeJob, setActiveJob] = useState<Work | null>(null);

  // Bottom sheet and animation state
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [menuVisible, setMenuVisible] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const slideAnim = useRef(new Animated.Value(height)).current;
  const buttonPulse = useRef(new Animated.Value(1)).current;
  const mapRef = useRef<MapView>(null);

  // Modal address search state
  const [modalAddressSearch, setModalAddressSearch] = useState('');
  const [modalPredictions, setModalPredictions] = useState<PlacePrediction[]>([]);
  const [showModalPredictions, setShowModalPredictions] = useState(false);
  const [isEditingAddress, setIsEditingAddress] = useState(false);
  const modalSearchTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const modalScrollViewRef = useRef<ScrollView>(null);
  const durationInputRef = useRef<TextInput>(null);

  // Keyboard state for modal adjustment
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const [isDurationFieldFocused, setIsDurationFieldFocused] = useState(false);

  const customer = userProfile as Customer;

  useEffect(() => {
    requestLocationPermission();
    startPulseAnimation();

    // Keyboard event listeners for modal height adjustment
    const keyboardWillShow = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
      (e) => {
        setKeyboardHeight(e.endCoordinates.height);
      }
    );

    const keyboardWillHide = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
      () => {
        setKeyboardHeight(0);
        setIsDurationFieldFocused(false);
      }
    );

    return () => {
      keyboardWillShow.remove();
      keyboardWillHide.remove();
    };
  }, []);

  // Pulse animation for Request Worker button
  const startPulseAnimation = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(buttonPulse, {
          toValue: 1.05,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.timing(buttonPulse, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: true,
        }),
      ])
    ).start();
  };

  // Open/close request modal with animation
  const openRequestModal = () => {
    // Dismiss any open keyboard before opening modal
    Keyboard.dismiss();
    setKeyboardHeight(0);
    setIsDurationFieldFocused(false);

    setShowRequestModal(true);
    Animated.spring(slideAnim, {
      toValue: 0,
      useNativeDriver: true,
      tension: 50,
      friction: 8,
    }).start();
  };

  const closeRequestModal = () => {
    // Dismiss keyboard when closing modal
    Keyboard.dismiss();
    setKeyboardHeight(0);
    setIsDurationFieldFocused(false);

    Animated.timing(slideAnim, {
      toValue: height,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      setShowRequestModal(false);
      setShowQuote(false);
    });
  };

  // Check for completed jobs on focus
  useFocusEffect(
    React.useCallback(() => {
      if (user) {
        checkForCompletedJob();
      }
    }, [user])
  );

  // Real-time subscription for active jobs
  useEffect(() => {
    if (!user) return;

    console.log('[CustomerHome] Setting up active job subscription');

    const unsubscribe = db
      .collection('work')
      .where('customerId', '==', user.uid)
      .where('status', 'in', ['requested', 'pending_worker_response', 'en_route', 'arrived', 'in_progress'])
      .onSnapshot((snapshot) => {
        if (!snapshot.empty) {
          // Get the most recent job manually since we can't use orderBy without index
          const jobs = snapshot.docs.map(doc => doc.data() as Work);
          const mostRecentJob = jobs.sort((a, b) => b.date - a.date)[0];
          console.log('[CustomerHome] Active job found:', mostRecentJob.id, 'Status:', mostRecentJob.status);
          setActiveJob(mostRecentJob);
        } else {
          console.log('[CustomerHome] No active jobs found');
          setActiveJob(null);
        }
      }, (error) => {
        console.error('[CustomerHome] Error in active job subscription:', error);
      });

    return () => {
      console.log('[CustomerHome] Cleaning up active job subscription');
      unsubscribe();
    };
  }, [user]);

  const checkForCompletedJob = async () => {
    if (!user) return;

    try {
      const job = await getLastCompletedJobForCustomer(user.uid);
      // Show modal if job is completed but hasn't been rated yet
      if (job && job.completedAt && !job.rating) {
        // Check if user dismissed this job's summary
        const dismissedJobsKey = `dismissedJobSummaries_${user.uid}`;
        const dismissedJobsJson = await AsyncStorage.getItem(dismissedJobsKey);
        const dismissedJobs: string[] = dismissedJobsJson ? JSON.parse(dismissedJobsJson) : [];

        // Only show modal if this job hasn't been dismissed
        if (!dismissedJobs.includes(job.id)) {
          setLastCompletedJob(job);
          setShowSummaryModal(true);
        }
      }
    } catch (error) {
      console.error('Error checking for completed job:', error);
    }
  };

  const handleCloseModal = async () => {
    // Mark this job as dismissed so modal doesn't show again
    if (lastCompletedJob && user) {
      const dismissedJobsKey = `dismissedJobSummaries_${user.uid}`;
      const dismissedJobsJson = await AsyncStorage.getItem(dismissedJobsKey);
      const dismissedJobs: string[] = dismissedJobsJson ? JSON.parse(dismissedJobsJson) : [];

      if (!dismissedJobs.includes(lastCompletedJob.id)) {
        dismissedJobs.push(lastCompletedJob.id);
        await AsyncStorage.setItem(dismissedJobsKey, JSON.stringify(dismissedJobs));
      }
    }

    setShowSummaryModal(false);
    setLastCompletedJob(null);
  };

  const requestLocationPermission = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'Location permission is required to use this app');
      return;
    }

    try {
      // Get initial location with fast accuracy for quick map initialization
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High, // Fast and accurate enough
      });
      const currentLoc = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      };
      setCurrentLocation(currentLoc);
      setMapRegion({
        ...currentLoc,
        latitudeDelta: 0.0922,
        longitudeDelta: 0.0421,
      });
    } catch (error) {
      console.error('Error getting initial location:', error);
    }
  };

  const handleMapPress = (event: any) => {
    // If search is focused, dismiss keyboard instead of dropping pin
    if (isSearchFocused) {
      Keyboard.dismiss();
      setIsSearchFocused(false);
      setShowPredictions(false);
      return;
    }

    const { latitude, longitude } = event.nativeEvent.coordinate;
    setWorkLocation({ latitude, longitude });
    setShowQuote(false);
    reverseGeocode(latitude, longitude);
  };

  const reverseGeocode = async (latitude: number, longitude: number) => {
    try {
      // Use result_type to prefer rooftop/street_address results for better accuracy
      const response = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&result_type=street_address|premise|subpremise&key=${GOOGLE_MAPS_API_KEY}`
      );
      const data = await response.json();

      if (data.results && data.results.length > 0) {
        // Use the first result (most specific)
        const address = data.results[0].formatted_address;
        console.log('[Geocode] Got address:', address);
        console.log('[Geocode] Location type:', data.results[0].geometry?.location_type);
        setSelectedAddress(address);
        setSearchQuery(address);
        // Update workLocation to include the address
        setWorkLocation({ latitude, longitude, address });
      } else {
        // Fallback: try without result_type filter
        console.log('[Geocode] No specific results, trying broader search...');
        const fallbackResponse = await fetch(
          `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${GOOGLE_MAPS_API_KEY}`
        );
        const fallbackData = await fallbackResponse.json();
        if (fallbackData.results && fallbackData.results.length > 0) {
          const address = fallbackData.results[0].formatted_address;
          console.log('[Geocode] Fallback address:', address);
          setSelectedAddress(address);
          setSearchQuery(address);
          // Update workLocation to include the address
          setWorkLocation({ latitude, longitude, address });
        }
      }
    } catch (error) {
      console.error('Error reverse geocoding:', error);
    }
  };

  const useMyLocation = async () => {
    // Dismiss search UI
    Keyboard.dismiss();
    setIsSearchFocused(false);
    setShowPredictions(false);

    try {
      // If we have a cached location, use it immediately for instant response
      if (currentLocation) {
        setWorkLocation(currentLocation);
        setMapRegion({
          latitude: currentLocation.latitude,
          longitude: currentLocation.longitude,
          latitudeDelta: 0.0922,
          longitudeDelta: 0.0421,
        });
        reverseGeocode(currentLocation.latitude, currentLocation.longitude);

        // Still get fresh location in background to update if position changed
        Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.High,
        }).then((location) => {
          const latitude = location.coords.latitude;
          const longitude = location.coords.longitude;

          // Only update if position changed significantly (more than ~10 meters)
          const distance = Math.sqrt(
            Math.pow(latitude - currentLocation.latitude, 2) +
            Math.pow(longitude - currentLocation.longitude, 2)
          ) * 111000; // rough conversion to meters

          if (distance > 10) {
            setCurrentLocation({ latitude, longitude });
            setWorkLocation({ latitude, longitude });
            setMapRegion({
              latitude,
              longitude,
              latitudeDelta: 0.0922,
              longitudeDelta: 0.0421,
            });
            reverseGeocode(latitude, longitude);
          }
        }).catch((error) => {
          console.error('Error refreshing location:', error);
        });

        return;
      }

      // No cached location - get fresh location with fast accuracy
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Permission Denied',
          'Location permission is required to use your current location'
        );
        return;
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High, // Fast accuracy (1-2 seconds)
      });

      const latitude = location.coords.latitude;
      const longitude = location.coords.longitude;

      setCurrentLocation({ latitude, longitude });
      setWorkLocation({ latitude, longitude });
      setMapRegion({
        latitude,
        longitude,
        latitudeDelta: 0.0922,
        longitudeDelta: 0.0421,
      });

      reverseGeocode(latitude, longitude);

    } catch (error) {
      console.error('Error getting current location:', error);
      Alert.alert('Error', 'Failed to get your current location. Please try again.');
    }
  };

  // Center map on user's current location (without affecting work location or search)
  const centerMapOnUserLocation = async () => {
    try {
      // Use cached location if available for instant response
      if (currentLocation && mapRef.current) {
        mapRef.current.animateToRegion({
          latitude: currentLocation.latitude,
          longitude: currentLocation.longitude,
          latitudeDelta: 0.0922,
          longitudeDelta: 0.0421,
        }, 500);
        return;
      }

      // Get fresh location if no cached location
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Permission Denied',
          'Location permission is required to center the map on your location'
        );
        return;
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const latitude = location.coords.latitude;
      const longitude = location.coords.longitude;

      if (mapRef.current) {
        mapRef.current.animateToRegion({
          latitude,
          longitude,
          latitudeDelta: 0.0922,
          longitudeDelta: 0.0421,
        }, 500);
      }
    } catch (error) {
      console.error('Error centering map on location:', error);
    }
  };

  const searchPlaces = async (query: string) => {
    if (query.length < 3) {
      setPredictions([]);
      return;
    }

    try {
      console.log('Searching for:', query);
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
            includedRegionCodes: ['CA'],
          }),
        }
      );
      const data = await response.json();

      console.log('Places API (New) response:', data);

      if (data.error) {
        Alert.alert('API Error', data.error.message + '\n\nPlease enable Places API (New) in Google Cloud Console');
        return;
      }

      if (data.suggestions && data.suggestions.length > 0) {
        const predictions = data.suggestions.map((suggestion: any) => ({
          description: suggestion.placePrediction.text.text,
          place_id: suggestion.placePrediction.placeId,
        }));
        setPredictions(predictions);
        setShowPredictions(true);
      } else {
        setPredictions([]);
        setShowPredictions(false);
      }
    } catch (error) {
      console.error('Error searching places:', error);
      Alert.alert('Error', 'Failed to search places: ' + error);
    }
  };

  const handleSearchFocus = () => {
    setIsSearchFocused(true);
    setShowPredictions(true);
  };

  const handleSearchChange = (text: string) => {
    setSearchQuery(text);
    setShowPredictions(true);

    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    if (text.length >= 3) {
      searchTimeoutRef.current = setTimeout(() => {
        searchPlaces(text);
      }, 500);
    } else {
      setPredictions([]);
    }
  };

  const selectPlace = async (placeId: string, description: string) => {
    setShowPredictions(false);
    setIsSearchFocused(false);
    setSearchQuery(description);
    setSelectedAddress(description);
    Keyboard.dismiss();

    try {
      console.log('Getting place details for:', placeId);
      const response = await fetch(
        `https://places.googleapis.com/v1/places/${placeId}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'X-Goog-Api-Key': GOOGLE_MAPS_API_KEY,
            'X-Goog-FieldMask': 'location',
          },
        }
      );
      const data = await response.json();

      console.log('Place Details API (New) response:', data);

      if (data.error) {
        Alert.alert('API Error', data.error.message);
        return;
      }

      if (data.location) {
        const { latitude, longitude } = data.location;
        const location = { latitude, longitude, address: description };

        setWorkLocation(location);
        setMapRegion({
          latitude,
          longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        });
        setShowQuote(false);
      }
    } catch (error) {
      console.error('Error getting place details:', error);
      Alert.alert('Error', 'Failed to get location details: ' + error);
    }
  };

  const clearSearch = () => {
    setSearchQuery('');
    setSelectedAddress('');
    setPredictions([]);
    setShowPredictions(false);
  };

  // Modal address search handlers
  const handleModalAddressSearch = (text: string) => {
    setModalAddressSearch(text);

    if (modalSearchTimeoutRef.current) {
      clearTimeout(modalSearchTimeoutRef.current);
    }

    if (text.length >= 3) {
      modalSearchTimeoutRef.current = setTimeout(() => {
        searchModalPlaces(text);
      }, 500);
    } else {
      setModalPredictions([]);
      setShowModalPredictions(false);
    }
  };

  const searchModalPlaces = async (query: string) => {
    if (query.length < 3) {
      setModalPredictions([]);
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
            includedRegionCodes: ['CA'],
          }),
        }
      );
      const data = await response.json();

      if (data.error) {
        Alert.alert('API Error', data.error.message);
        return;
      }

      if (data.suggestions && data.suggestions.length > 0) {
        const predictions = data.suggestions.map((suggestion: any) => ({
          description: suggestion.placePrediction.text.text,
          place_id: suggestion.placePrediction.placeId,
        }));
        setModalPredictions(predictions);
        setShowModalPredictions(true);
      } else {
        setModalPredictions([]);
        setShowModalPredictions(false);
      }
    } catch (error) {
      console.error('Error searching places in modal:', error);
    }
  };

  const selectModalPlace = async (placeId: string, description: string) => {
    setShowModalPredictions(false);
    setIsEditingAddress(false);
    setModalAddressSearch('');
    setSelectedAddress(description);
    setSearchQuery(description);

    try {
      const response = await fetch(
        `https://places.googleapis.com/v1/places/${placeId}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'X-Goog-Api-Key': GOOGLE_MAPS_API_KEY,
            'X-Goog-FieldMask': 'location',
          },
        }
      );
      const data = await response.json();

      if (data.error) {
        Alert.alert('API Error', data.error.message);
        return;
      }

      if (data.location) {
        const { latitude, longitude } = data.location;
        const location = { latitude, longitude, address: description };

        setWorkLocation(location);
        setMapRegion({
          latitude,
          longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        });
        setShowQuote(false);
      }
    } catch (error) {
      console.error('Error getting place details in modal:', error);
    }
  };

  const useMyLocationInModal = async () => {
    try {
      // If we have a cached location, use it immediately for instant response
      if (currentLocation) {
        setWorkLocation(currentLocation);
        setMapRegion({
          latitude: currentLocation.latitude,
          longitude: currentLocation.longitude,
          latitudeDelta: 0.0922,
          longitudeDelta: 0.0421,
        });
        reverseGeocode(currentLocation.latitude, currentLocation.longitude);
        setIsEditingAddress(false);
        setModalAddressSearch('');
        setShowModalPredictions(false);

        // Get fresh location in background
        Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.High,
        }).then((location) => {
          const latitude = location.coords.latitude;
          const longitude = location.coords.longitude;

          const distance = Math.sqrt(
            Math.pow(latitude - currentLocation.latitude, 2) +
            Math.pow(longitude - currentLocation.longitude, 2)
          ) * 111000;

          if (distance > 10) {
            setCurrentLocation({ latitude, longitude });
            setWorkLocation({ latitude, longitude });
            setMapRegion({
              latitude,
              longitude,
              latitudeDelta: 0.0922,
              longitudeDelta: 0.0421,
            });
            reverseGeocode(latitude, longitude);
          }
        }).catch((error) => {
          console.error('Error refreshing location:', error);
        });

        return;
      }

      // No cached location - get fresh location
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Permission Denied',
          'Location permission is required to use your current location'
        );
        return;
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High, // Fast accuracy
      });

      const latitude = location.coords.latitude;
      const longitude = location.coords.longitude;

      setCurrentLocation({ latitude, longitude });
      setWorkLocation({ latitude, longitude });
      setMapRegion({
        latitude,
        longitude,
        latitudeDelta: 0.0922,
        longitudeDelta: 0.0421,
      });

      reverseGeocode(latitude, longitude);

      setIsEditingAddress(false);
      setModalAddressSearch('');
      setShowModalPredictions(false);
    } catch (error) {
      console.error('Error getting current location:', error);
      Alert.alert('Error', 'Failed to get your current location. Please try again.');
    }
  };

  const startEditingAddress = () => {
    setIsEditingAddress(true);
    setModalAddressSearch(selectedAddress);
    setShowModalPredictions(false);
  };

  const cancelEditingAddress = () => {
    setIsEditingAddress(false);
    setModalAddressSearch('');
    setModalPredictions([]);
    setShowModalPredictions(false);
  };

  const clearAddress = () => {
    // Clear all address-related fields but stay in editing mode
    setSelectedAddress('');
    setSearchQuery('');
    setModalAddressSearch('');
    setWorkLocation(null);
    setModalPredictions([]);
    setShowModalPredictions(false);
    setShowQuote(false);
  };

  const handleGetQuote = async () => {
    console.log('[CustomerHome] Get Quote pressed');
    console.log('[CustomerHome] Work Location:', workLocation);
    console.log('[CustomerHome] Duration:', duration);
    console.log('[CustomerHome] Service Type:', serviceType);
    console.log('[CustomerHome] Worker Count:', workerCount);

    if (!workLocation) {
      console.log('[CustomerHome] ERROR: No work location selected');
      Alert.alert('Error', 'Please select a work location on the map');
      return;
    }

    const durationNum = parseFloat(duration);
    if (isNaN(durationNum) || durationNum <= 0) {
      console.log('[CustomerHome] ERROR: Invalid duration');
      Alert.alert('Error', 'Please enter a valid duration');
      return;
    }

    console.log('[CustomerHome] Starting quote calculation...');
    setLoading(true);
    try {
      // Calculate price using new pricing engine
      const priceCalc = calculateNewPrice({
        serviceType,
        serviceCategory,
        durationHours: durationNum,
        workerCount,
        requiresTools: false, // Tools bonus applied based on matched worker
      });

      // Find closest worker and calculate ETA (still use legacy workType for matching)
      const closestWorker = await findClosestWorker(workType, workLocation);
      let estimatedETA = null;

      if (closestWorker) {
        const etaResult = await calculateETA(closestWorker.worker.location, workLocation);
        estimatedETA = etaResult?.durationMinutes || null;
      }

      setQuote(priceCalc);
      setEta(estimatedETA);
      setShowQuote(true);

      // Auto-scroll to bottom to show price breakdown after quote is displayed
      setTimeout(() => {
        modalScrollViewRef.current?.scrollToEnd({ animated: true });
      }, 100);
    } catch (error) {
      console.error('Error getting quote:', error);
      Alert.alert('Error', 'Failed to get quote. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmAndPay = async () => {
    if (!user || !workLocation || !quote) return;

    setLoading(true);
    try {
      // Create work request with new fields
      const workData: any = {
        customerId: user.uid,
        typeOfWork: workType, // Legacy field for backwards compatibility
        serviceType: serviceType, // New field
        serviceCategory: serviceCategory, // New field
        locationOfWork: workLocation,
        durationOfWork: parseFloat(duration),
        workerCount: workerCount, // New field
        price: quote.total,
        priceBreakdown: quote,
        status: 'requested',
        date: Date.now(),
      };

      // Only add estimatedETA if it has a value (Firestore doesn't accept undefined)
      if (eta !== null) {
        workData.estimatedETA = eta;
      }

      const workId = await createWork(workData);

      // Close the bottom sheet
      closeRequestModal();

      // Automatically find worker and navigate to job status
      await matchWorker(workId);
    } catch (error) {
      console.error('Error creating work:', error);
      Alert.alert('Payment Failed', 'Failed to process your request. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const matchWorker = async (workId: string) => {
    if (!workLocation) return;

    try {
      // Use new job offer management system
      const result = await initiateJobOffer(workId, workType, workLocation);

      if (!result.success) {
        // No workers available - offer to add to GigzPool
        Alert.alert(
          'No Workers Available Right Now',
          `We couldn't find available workers for ${workType} at this time.\n\nSchedule your job in GigzPool and workers can claim it for your preferred date and time!`,
          [
            {
              text: 'Add to GigzPool',
              onPress: async () => {
                // Update work status to declined
                await updateWork(workId, { status: 'declined' });

                // Navigate to GigzPool with pre-filled data
                navigation.navigate('CustomerTabs', {
                  screen: 'GigzPool',
                  params: {
                    workType: workType,
                    location: workLocation,
                    duration: duration,
                    price: quote?.total,
                  },
                } as any);
              },
            },
            {
              text: 'Try Again Later',
              style: 'cancel',
              onPress: async () => {
                await updateWork(workId, { status: 'declined' });
              },
            },
          ],
          { cancelable: false }
        );
        return;
      }

      // Navigate to job status screen
      navigation.navigate('JobStatus', { jobId: workId });
    } catch (error) {
      console.error('Error matching worker:', error);
      Alert.alert('Error', 'Failed to find a worker. Please try again.');
    }
  };

  const inputAccessoryViewID = 'durationKeyboardAccessory';

  return (
    <View style={styles.container}>
      {/* Keyboard Accessory View for iOS - Done button above number pad */}
      {Platform.OS === 'ios' && (
        <InputAccessoryView nativeID={inputAccessoryViewID}>
          <View style={styles.inputAccessory}>
            <TouchableOpacity
              style={styles.doneButton}
              onPress={() => {
                Keyboard.dismiss();
                durationInputRef.current?.blur();
              }}
            >
              <Text style={styles.doneButtonText}>Done</Text>
            </TouchableOpacity>
          </View>
        </InputAccessoryView>
      )}
      {/* Post-Job Summary Modal */}
      <PostJobSummaryModal
        visible={showSummaryModal}
        job={lastCompletedJob}
        onClose={handleCloseModal}
      />

      {/* Customer Profile Modal */}
      <CustomerProfileModal
        visible={showProfileModal}
        onClose={() => setShowProfileModal(false)}
      />

      {/* Full Screen Map */}
      <MapView
        ref={mapRef}
        provider={PROVIDER_GOOGLE}
        style={styles.map}
        region={mapRegion}
        onPress={handleMapPress}
        showsUserLocation
        showsMyLocationButton={false}
      >
        {workLocation && (
          <Marker
            coordinate={workLocation}
            title="Work Location"
            description={selectedAddress}
            pinColor="#000"
          />
        )}
      </MapView>

      {/* Header with gigz logo */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.menuButton}
          onPress={() => setMenuVisible(!menuVisible)}
        >
          <Ionicons name="menu" size={28} color="#000" />
        </TouchableOpacity>
        <Image
          source={require('../../../assets/icon.png')}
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
          {customer?.profilePicture ? (
            <Image
              source={{ uri: customer.profilePicture }}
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
              <Text style={styles.menuHeaderText}>Menu</Text>
              <TouchableOpacity onPress={() => setMenuVisible(false)}>
                <Ionicons name="close" size={28} color="#000" />
              </TouchableOpacity>
            </View>
            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => {
                setMenuVisible(false);
                navigation.navigate('Profile');
              }}
            >
              <Ionicons name="person-outline" size={24} color="#000" />
              <Text style={styles.menuItemText}>My Profile</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => {
                setMenuVisible(false);
                navigation.navigate('JobHistory');
              }}
            >
              <Ionicons name="briefcase-outline" size={24} color="#000" />
              <Text style={styles.menuItemText}>Job History</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => {
                setMenuVisible(false);
                navigation.navigate('Settings');
              }}
            >
              <Ionicons name="settings-outline" size={24} color="#000" />
              <Text style={styles.menuItemText}>Settings</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Active Job Banner */}
      {activeJob && (
        <TouchableOpacity
          style={styles.activeJobBanner}
          onPress={() => navigation.navigate('JobStatus', { jobId: activeJob.id })}
          activeOpacity={0.8}
        >
          <View style={styles.activeJobContent}>
            <Ionicons
              name={
                activeJob.status === 'requested' ? 'search-outline' :
                activeJob.status === 'pending_worker_response' ? 'time-outline' :
                activeJob.status === 'en_route' ? 'car-outline' :
                activeJob.status === 'arrived' ? 'checkmark-circle-outline' :
                'hourglass-outline'
              }
              size={24}
              color="#007AFF"
            />
            <View style={styles.activeJobText}>
              <Text style={styles.activeJobTitle}>
                {activeJob.status === 'requested' ? 'Finding Worker' :
                 activeJob.status === 'pending_worker_response' ? 'Worker Notified' :
                 activeJob.status === 'en_route' ? 'Worker En Route' :
                 activeJob.status === 'arrived' ? 'Worker Arrived' :
                 'Job in Progress'}
              </Text>
              <Text style={styles.activeJobSubtitle}>
                {activeJob.typeOfWork} • {activeJob.durationOfWork}h • ${activeJob.price.toFixed(2)}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#007AFF" />
          </View>
        </TouchableOpacity>
      )}

      {/* Search Bar Overlay */}
      <View style={[styles.searchContainer, activeJob && { top: 245 }]}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={20} color="#666" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Where do you need help?"
            placeholderTextColor="#999"
            value={searchQuery}
            onChangeText={handleSearchChange}
            onFocus={handleSearchFocus}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={clearSearch} style={styles.clearButton}>
              <Ionicons name="close-circle" size={20} color="#666" />
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={styles.scheduleLaterButton}
            onPress={() => navigation.navigate('JobBank')}
          >
            <Ionicons name="calendar-outline" size={14} color="#000" />
            <Text style={styles.scheduleLaterText}>Schedule Later?</Text>
          </TouchableOpacity>
        </View>

        {/* Predictions Dropdown */}
        {showPredictions && isSearchFocused && (
          <View style={styles.predictionsContainer}>
            {/* Use My Location option - always show first */}
            <TouchableOpacity
              style={styles.predictionItem}
              onPress={useMyLocation}
            >
              <Ionicons name="locate" size={20} color="#007AFF" style={styles.predictionIcon} />
              <Text style={[styles.predictionText, { color: '#007AFF', fontWeight: '600' }]}>
                Use my location
              </Text>
            </TouchableOpacity>

            {/* Search predictions */}
            {predictions.length > 0 && (
              <FlatList
                data={predictions}
                keyExtractor={(item) => item.place_id}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={styles.predictionItem}
                    onPress={() => selectPlace(item.place_id, item.description)}
                  >
                    <Ionicons name="location" size={20} color="#666" style={styles.predictionIcon} />
                    <Text style={styles.predictionText}>{item.description}</Text>
                  </TouchableOpacity>
                )}
                style={styles.predictionsList}
                keyboardShouldPersistTaps="handled"
              />
            )}
          </View>
        )}
      </View>

      {/* Selected Address Badge */}
      {selectedAddress && (
        <View style={[styles.selectedAddressBadge, activeJob && { top: 305 }]}>
          <Ionicons name="location" size={16} color="#000" />
          <Text style={styles.selectedAddressBadgeText} numberOfLines={1}>
            {selectedAddress}
          </Text>
        </View>
      )}

      {/* Floating Locate Button */}
      <TouchableOpacity
        style={styles.floatingLocateButton}
        onPress={centerMapOnUserLocation}
        disabled={loading}
        activeOpacity={0.8}
      >
        <Ionicons name="locate" size={24} color={loading ? '#999' : '#000'} />
      </TouchableOpacity>

      {/* Request Worker Button */}
      <View style={styles.requestButtonContainer}>
        <Animated.View style={{ transform: [{ scale: buttonPulse }] }}>
          <TouchableOpacity
            style={styles.requestButton}
            onPress={openRequestModal}
            activeOpacity={0.9}
          >
            <Ionicons name="person-add" size={24} color="#fff" style={styles.requestButtonIcon} />
            <Text style={styles.requestButtonText}>Request a Worker</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>

      {/* Request Details Bottom Sheet Modal */}
      <Modal
        visible={showRequestModal}
        transparent
        animationType="none"
        onRequestClose={closeRequestModal}
      >
        <View style={styles.modalOverlay}>
          <TouchableOpacity
            style={styles.modalBackground}
            activeOpacity={1}
            onPress={closeRequestModal}
          />
          <Animated.View
            style={[
              styles.bottomSheet,
              {
                transform: [{ translateY: slideAnim }],
                // When keyboard opens, push modal up to sit above it
                marginBottom: isDurationFieldFocused && keyboardHeight > 0 ? keyboardHeight : 0,
                // Keep modal at normal height so it grows upward
                maxHeight: height * 0.85,
              },
            ]}
          >
            {/* Bottom Sheet Handle */}
            <View style={styles.sheetHandle} />

            <ScrollView
              ref={modalScrollViewRef}
              style={styles.sheetContent}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={styles.sheetContentContainer}
            >
              <Text style={styles.sheetTitle}>Request Details</Text>

              {/* Job Location Section */}
              <Text style={styles.sheetLabel}>Job Location</Text>

              {!isEditingAddress && !selectedAddress && (
                <TouchableOpacity
                  style={styles.addLocationButton}
                  onPress={() => setIsEditingAddress(true)}
                  activeOpacity={0.7}
                >
                  <Ionicons name="add-circle-outline" size={24} color="#007AFF" />
                  <Text style={styles.addLocationButtonText}>Add job location</Text>
                </TouchableOpacity>
              )}

              {!isEditingAddress && selectedAddress && (
                <TouchableOpacity
                  style={styles.editableLocationContainer}
                  onPress={startEditingAddress}
                  activeOpacity={0.7}
                >
                  <Ionicons name="location" size={20} color="#000" style={styles.locationIcon} />
                  <Text style={styles.editableLocationText}>{selectedAddress}</Text>
                  <Ionicons name="pencil" size={18} color="#007AFF" />
                </TouchableOpacity>
              )}

              {isEditingAddress && (
                <View style={styles.modalAddressSearchContainer}>
                  <View style={styles.modalSearchInputContainer}>
                    <Ionicons name="search" size={20} color="#666" style={styles.modalSearchIcon} />
                    <TextInput
                      style={styles.modalSearchInput}
                      placeholder="Search for address..."
                      placeholderTextColor="#999"
                      value={modalAddressSearch}
                      onChangeText={handleModalAddressSearch}
                      autoFocus
                    />
                    {modalAddressSearch.length > 0 && (
                      <TouchableOpacity onPress={clearAddress} style={styles.modalClearButton}>
                        <Ionicons name="close-circle" size={20} color="#666" />
                      </TouchableOpacity>
                    )}
                  </View>

                  {/* Use My Location option */}
                  <TouchableOpacity
                    style={styles.modalUseLocationButton}
                    onPress={useMyLocationInModal}
                  >
                    <Ionicons name="locate" size={20} color="#007AFF" />
                    <Text style={styles.modalUseLocationText}>Use my current location</Text>
                  </TouchableOpacity>

                  {/* Modal Predictions */}
                  {showModalPredictions && modalPredictions.length > 0 && (
                    <View style={styles.modalPredictionsContainer}>
                      <FlatList
                        data={modalPredictions}
                        keyExtractor={(item) => item.place_id}
                        renderItem={({ item }) => (
                          <TouchableOpacity
                            style={styles.modalPredictionItem}
                            onPress={() => selectModalPlace(item.place_id, item.description)}
                          >
                            <Ionicons name="location-outline" size={18} color="#666" />
                            <Text style={styles.modalPredictionText}>{item.description}</Text>
                          </TouchableOpacity>
                        )}
                        keyboardShouldPersistTaps="handled"
                        scrollEnabled={false}
                      />
                    </View>
                  )}
                </View>
              )}

              <Text style={styles.sheetLabel}>Type of Service</Text>
              <TouchableOpacity
                style={styles.serviceSelector}
                onPress={() => setShowServicePicker(!showServicePicker)}
              >
                <Ionicons
                  name={(SERVICE_ICONS[serviceType] || 'help-outline') as any}
                  size={24}
                  color={COLORS.primary}
                />
                <View style={styles.serviceSelectorText}>
                  <Text style={styles.serviceSelectorTitle}>{serviceType}</Text>
                  <Text style={styles.serviceSelectorSubtitle}>
                    ${SERVICE_HOURLY_RATES[serviceType]}/hr
                  </Text>
                </View>
                <Ionicons
                  name={showServicePicker ? 'chevron-up' : 'chevron-down'}
                  size={20}
                  color={COLORS.gray}
                />
              </TouchableOpacity>

              {showServicePicker && (
                <View style={styles.servicePickerContainer}>
                  {(['standard', 'skilled', 'hospitality', 'quickGigz'] as ServiceCategory[]).map((category) => {
                    const services = AVAILABLE_SERVICES.filter((s) => s.category === category);
                    return (
                      <View key={category} style={styles.serviceCategorySection}>
                        <View style={styles.serviceCategoryHeader}>
                          <Ionicons
                            name={CATEGORY_ICONS[category] as any}
                            size={16}
                            color={COLORS.gray}
                          />
                          <Text style={styles.serviceCategoryTitle}>{CATEGORY_TITLES[category]}</Text>
                        </View>
                        <View style={styles.serviceOptionsRow}>
                          {services.map((service) => (
                            <TouchableOpacity
                              key={service.id}
                              style={[
                                styles.serviceOption,
                                serviceType === service.name && styles.serviceOptionSelected,
                              ]}
                              onPress={() => {
                                setServiceType(service.name);
                                setServiceCategory(category);
                                setWorkType(service.workType); // Keep legacy field in sync
                                setShowServicePicker(false);
                                setShowQuote(false);
                              }}
                            >
                              <Text
                                style={[
                                  styles.serviceOptionText,
                                  serviceType === service.name && styles.serviceOptionTextSelected,
                                ]}
                              >
                                {service.name}
                              </Text>
                            </TouchableOpacity>
                          ))}
                        </View>
                      </View>
                    );
                  })}
                </View>
              )}

              {/* Worker Count Selector */}
              <Text style={styles.sheetLabel}>Number of Workers</Text>
              <View style={styles.workerCountContainer}>
                {[1, 2, 3, 4].map((count) => (
                  <TouchableOpacity
                    key={count}
                    style={[
                      styles.workerCountButton,
                      workerCount === count && styles.workerCountButtonSelected,
                    ]}
                    onPress={() => {
                      setWorkerCount(count);
                      setShowQuote(false);
                    }}
                  >
                    <Text
                      style={[
                        styles.workerCountText,
                        workerCount === count && styles.workerCountTextSelected,
                      ]}
                    >
                      {count}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Duration Presets */}
              <Text style={styles.sheetLabel}>Duration</Text>
              <View style={styles.durationPresetsContainer}>
                {STANDARD_DURATION_OPTIONS.map((opt: DurationOption) => (
                  <TouchableOpacity
                    key={opt.value}
                    style={[
                      styles.durationPresetButton,
                      parseFloat(duration) === opt.value && styles.durationPresetButtonSelected,
                    ]}
                    onPress={() => {
                      setDuration(String(opt.value));
                      setShowQuote(false);
                    }}
                  >
                    <Text
                      style={[
                        styles.durationPresetText,
                        parseFloat(duration) === opt.value && styles.durationPresetTextSelected,
                      ]}
                    >
                      {opt.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Custom Duration Input - only show if none of the presets are selected */}
              {!STANDARD_DURATION_OPTIONS.some((opt: DurationOption) => opt.value === parseFloat(duration)) && (
                <>
                  <Text style={styles.sheetLabel}>Custom Duration (hours)</Text>
                  <TextInput
                    ref={durationInputRef}
                    style={styles.sheetInput}
                    value={duration}
                    onChangeText={(text) => {
                      setDuration(text);
                      setShowQuote(false);
                    }}
                    onFocus={() => {
                      setIsDurationFieldFocused(true);
                      setTimeout(() => {
                        modalScrollViewRef.current?.scrollToEnd({ animated: true });
                      }, 100);
                    }}
                    onBlur={() => {
                      setIsDurationFieldFocused(false);
                    }}
                    keyboardType="decimal-pad"
                    placeholder="e.g., 3"
                    placeholderTextColor="#999"
                    inputAccessoryViewID={Platform.OS === 'ios' ? inputAccessoryViewID : undefined}
                  />
                </>
              )}

              <TouchableOpacity
                style={[
                  styles.getQuoteButton,
                  (loading || !workLocation) && styles.getQuoteButtonDisabled
                ]}
                onPress={handleGetQuote}
                disabled={loading || !workLocation}
                activeOpacity={0.8}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <>
                    <Text style={styles.getQuoteButtonText}>Get Quote</Text>
                    {!workLocation && (
                      <Text style={styles.disabledHint}>Select a location first</Text>
                    )}
                  </>
                )}
              </TouchableOpacity>

              {showQuote && quote && (
                <View style={styles.quoteContainer}>
                  <Text style={styles.quoteTitle}>Price Breakdown</Text>

                  {/* Service details */}
                  <View style={styles.quoteHeaderRow}>
                    <Text style={styles.quoteServiceName}>{serviceType}</Text>
                    <Text style={styles.quoteRateText}>${SERVICE_HOURLY_RATES[serviceType]}/hr</Text>
                  </View>

                  <View style={styles.quoteRow}>
                    <Text style={styles.quoteLabel}>
                      Base ({workerCount} worker{workerCount > 1 ? 's' : ''} × {duration}h)
                    </Text>
                    <Text style={styles.quoteValue}>${quote.base.toFixed(2)}</Text>
                  </View>

                  {quote.overtimeHours > 0 && (
                    <View style={styles.quoteRow}>
                      <Text style={styles.quoteLabel}>
                        Overtime ({quote.overtimeHours}h × 1.5x)
                      </Text>
                      <Text style={styles.quoteValue}>${quote.overtimePay.toFixed(2)}</Text>
                    </View>
                  )}

                  {quote.toolsBonus > 0 && (
                    <View style={styles.quoteRow}>
                      <Text style={[styles.quoteLabel, { color: COLORS.success }]}>
                        Tools Bonus (+${TOOL_BONUS_PER_HOUR}/hr)
                      </Text>
                      <Text style={[styles.quoteValue, { color: COLORS.success }]}>
                        +${quote.toolsBonus.toFixed(2)}
                      </Text>
                    </View>
                  )}

                  <View style={styles.quoteRow}>
                    <Text style={styles.quoteLabel}>Service Fee (15%)</Text>
                    <Text style={styles.quoteValue}>${quote.serviceFee.toFixed(2)}</Text>
                  </View>
                  <View style={styles.quoteRow}>
                    <Text style={styles.quoteLabel}>Booking Fee</Text>
                    <Text style={styles.quoteValue}>${quote.bookingFee.toFixed(2)}</Text>
                  </View>
                  <View style={styles.quoteRow}>
                    <Text style={styles.quoteLabel}>Subtotal</Text>
                    <Text style={styles.quoteValue}>${quote.subTotal.toFixed(2)}</Text>
                  </View>
                  <View style={styles.quoteRow}>
                    <Text style={styles.quoteLabel}>Tax (13%)</Text>
                    <Text style={styles.quoteValue}>${quote.tax.toFixed(2)}</Text>
                  </View>
                  <View style={[styles.quoteRow, styles.totalRow]}>
                    <Text style={styles.totalLabel}>Total</Text>
                    <Text style={styles.totalValue}>${quote.total.toFixed(2)}</Text>
                  </View>

                  {eta && (
                    <View style={styles.etaContainer}>
                      <Ionicons name="time-outline" size={16} color="#000" />
                      <Text style={styles.etaText}>Estimated arrival: {eta} minutes</Text>
                    </View>
                  )}

                  <TouchableOpacity
                    style={styles.confirmButton}
                    onPress={handleConfirmAndPay}
                    disabled={loading}
                  >
                    {loading ? (
                      <ActivityIndicator color="#fff" />
                    ) : (
                      <Text style={styles.confirmButtonText}>
                        Confirm and Pay
                      </Text>
                    )}
                  </TouchableOpacity>
                </View>
              )}
            </ScrollView>
          </Animated.View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  map: {
    width: '100%',
    height: '100%',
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
  menuButton: {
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
  // Menu Overlay Styles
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
  menuHeaderText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000',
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
    color: '#000',
    marginLeft: 15,
  },
  // Active Job Banner
  activeJobBanner: {
    position: 'absolute',
    top: 165,
    left: 20,
    right: 20,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
    zIndex: 101,
    borderWidth: 2,
    borderColor: '#007AFF',
  },
  activeJobContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  activeJobText: {
    flex: 1,
    marginLeft: 12,
  },
  activeJobTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginBottom: 4,
  },
  activeJobSubtitle: {
    fontSize: 13,
    color: '#666',
  },
  // Search Bar Styles
  searchContainer: {
    position: 'absolute',
    top: 165,
    left: 20,
    right: 20,
    zIndex: 100,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#000',
  },
  clearButton: {
    padding: 4,
  },
  scheduleLaterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    marginLeft: 8,
  },
  scheduleLaterText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#000',
    marginLeft: 4,
  },
  predictionsContainer: {
    marginTop: 8,
    backgroundColor: '#fff',
    borderRadius: 12,
    maxHeight: 300,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  predictionsList: {
    maxHeight: 300,
  },
  predictionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  predictionIcon: {
    marginRight: 12,
  },
  predictionText: {
    flex: 1,
    fontSize: 15,
    color: '#000',
  },
  // Selected Address Badge
  selectedAddressBadge: {
    position: 'absolute',
    top: 235,
    left: 20,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    zIndex: 90,
  },
  selectedAddressBadgeText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
    marginLeft: 8,
  },
  // Floating Locate Button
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
  // Request Worker Button
  requestButtonContainer: {
    position: 'absolute',
    bottom: 110,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 100,
  },
  requestButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#000',
    paddingHorizontal: 32,
    paddingVertical: 18,
    borderRadius: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  requestButtonIcon: {
    marginRight: 10,
  },
  requestButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
    letterSpacing: 0.5,
  },
  // Bottom Sheet Modal Styles
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  bottomSheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: height * 0.85,
    paddingBottom: 40,
  },
  sheetHandle: {
    width: 40,
    height: 5,
    backgroundColor: '#E0E0E0',
    borderRadius: 3,
    alignSelf: 'center',
    marginTop: 12,
    marginBottom: 8,
  },
  sheetContent: {
    paddingHorizontal: 24,
  },
  sheetContentContainer: {
    paddingBottom: 40,
    flexGrow: 1,
  },
  sheetTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000',
    marginTop: 16,
    marginBottom: 20,
  },
  sheetLocationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    marginBottom: 20,
  },
  sheetLocationText: {
    flex: 1,
    fontSize: 14,
    color: '#000',
    marginLeft: 8,
  },
  sheetLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: '#000',
    marginBottom: 12,
    marginTop: 8,
  },
  workTypeButtons: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  workTypeButton: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E0E0E0',
    paddingVertical: 20,
    paddingHorizontal: 16,
    borderRadius: 16,
    backgroundColor: '#fff',
  },
  workTypeButtonSelected: {
    backgroundColor: '#000',
    borderColor: '#000',
  },
  workTypeIcon: {
    marginBottom: 8,
  },
  workTypeButtonText: {
    color: '#000',
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  workTypeButtonTextSelected: {
    color: '#fff',
  },
  sheetInput: {
    borderWidth: 2,
    borderColor: '#E0E0E0',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
    fontSize: 16,
    color: '#000',
    marginBottom: 20,
  },
  getQuoteButton: {
    backgroundColor: '#000',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 20,
  },
  getQuoteButtonDisabled: {
    backgroundColor: '#999',
    opacity: 0.6,
  },
  getQuoteButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  disabledHint: {
    color: '#fff',
    fontSize: 12,
    marginTop: 4,
    opacity: 0.8,
  },
  // Quote Container Styles
  quoteContainer: {
    backgroundColor: '#F8F8F8',
    padding: 20,
    borderRadius: 16,
    marginBottom: 20,
  },
  quoteTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 16,
  },
  quoteRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  quoteLabel: {
    fontSize: 14,
    color: '#666',
  },
  quoteValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    paddingTop: 12,
    marginTop: 8,
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
  },
  totalValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
  },
  etaContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    marginTop: 12,
  },
  etaText: {
    fontSize: 14,
    color: '#000',
    marginLeft: 6,
    fontWeight: '600',
  },
  confirmButton: {
    backgroundColor: '#000',
    paddingVertical: 18,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 16,
  },
  confirmButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  // Address Section Styles
  addLocationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F0F8FF',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#007AFF',
    borderStyle: 'dashed',
    marginBottom: 20,
  },
  addLocationButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#007AFF',
    marginLeft: 8,
  },
  editableLocationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  locationIcon: {
    marginRight: 8,
  },
  editableLocationText: {
    flex: 1,
    fontSize: 14,
    color: '#000',
    fontWeight: '500',
  },
  modalAddressSearchContainer: {
    marginBottom: 20,
  },
  modalSearchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 2,
    borderColor: '#007AFF',
  },
  modalSearchIcon: {
    marginRight: 10,
  },
  modalSearchInput: {
    flex: 1,
    fontSize: 16,
    color: '#000',
  },
  modalClearButton: {
    padding: 4,
  },
  modalUseLocationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  modalUseLocationText: {
    fontSize: 15,
    color: '#007AFF',
    fontWeight: '600',
    marginLeft: 8,
  },
  modalPredictionsContainer: {
    backgroundColor: '#fff',
    borderRadius: 8,
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    maxHeight: 250,
  },
  modalPredictionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  modalPredictionText: {
    flex: 1,
    fontSize: 14,
    color: '#000',
    marginLeft: 10,
  },
  // Input Accessory View Styles (iOS keyboard toolbar)
  inputAccessory: {
    backgroundColor: '#F7F7F7',
    borderTopWidth: 1,
    borderTopColor: '#DCDCDC',
    paddingHorizontal: 16,
    paddingVertical: 8,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  doneButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  doneButtonText: {
    color: '#007AFF',
    fontSize: 17,
    fontWeight: '600',
  },
  // Service Picker Styles
  serviceSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: '#E0E0E0',
  },
  serviceSelectorText: {
    flex: 1,
    marginLeft: 12,
  },
  serviceSelectorTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
  },
  serviceSelectorSubtitle: {
    fontSize: 13,
    color: '#666',
    marginTop: 2,
  },
  servicePickerContainer: {
    backgroundColor: '#F8F8F8',
    borderRadius: 12,
    padding: 12,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  serviceCategorySection: {
    marginBottom: 12,
  },
  serviceCategoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 6,
  },
  serviceCategoryTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#666',
  },
  serviceOptionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  serviceOption: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  serviceOptionSelected: {
    backgroundColor: '#000',
    borderColor: '#000',
  },
  serviceOptionText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#000',
  },
  serviceOptionTextSelected: {
    color: '#fff',
  },
  // Worker Count Styles
  workerCountContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  workerCountButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#E0E0E0',
    backgroundColor: '#fff',
  },
  workerCountButtonSelected: {
    backgroundColor: '#000',
    borderColor: '#000',
  },
  workerCountText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000',
  },
  workerCountTextSelected: {
    color: '#fff',
  },
  // Duration Preset Styles
  durationPresetsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 20,
  },
  durationPresetButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#E0E0E0',
    backgroundColor: '#fff',
  },
  durationPresetButtonSelected: {
    backgroundColor: '#000',
    borderColor: '#000',
  },
  durationPresetText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
  },
  durationPresetTextSelected: {
    color: '#fff',
  },
  // Quote Header Styles
  quoteHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  quoteServiceName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#000',
  },
  quoteRateText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
});
