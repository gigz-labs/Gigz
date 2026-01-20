import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Modal,
  ScrollView,
  Alert,
  Image,
  ActivityIndicator,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { updateCustomer } from '../services/database';
import { uploadImage } from '../services/storage';
import { Customer } from '../types';

interface CustomerProfileModalProps {
  visible: boolean;
  onClose: () => void;
}

const { width } = Dimensions.get('window');

export default function CustomerProfileModal({
  visible,
  onClose,
}: CustomerProfileModalProps) {
  const { user, userProfile, userRole, loading: authLoading } = useAuth();
  const customer = userProfile as Customer;

  console.log('[CustomerProfile] Modal rendered');
  console.log('[CustomerProfile] Auth loading:', authLoading);
  console.log('[CustomerProfile] User:', user?.uid);
  console.log('[CustomerProfile] UserRole:', userRole);
  console.log('[CustomerProfile] UserProfile:', userProfile);
  console.log('[CustomerProfile] Customer:', customer);

  const [name, setName] = useState(customer?.name || '');
  const [phoneNumber, setPhoneNumber] = useState(customer?.phoneNumber || '');
  const [profilePicture, setProfilePicture] = useState(customer?.profilePicture || '');
  const [loading, setLoading] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [errors, setErrors] = useState<{ name?: boolean; phoneNumber?: boolean }>({});

  // Track original values to detect changes
  const [originalName, setOriginalName] = useState(customer?.name || '');
  const [originalPhoneNumber, setOriginalPhoneNumber] = useState(customer?.phoneNumber || '');

  // Check if any changes were made
  const hasChanges =
    name.trim() !== originalName.trim() ||
    phoneNumber.trim() !== originalPhoneNumber.trim();

  // Update local state when customer data changes
  React.useEffect(() => {
    console.log('[CustomerProfile] UseEffect triggered');
    console.log('[CustomerProfile] User:', user?.uid);
    console.log('[CustomerProfile] UserProfile:', userProfile);
    console.log('[CustomerProfile] Customer profile picture:', customer?.profilePicture);

    if (customer) {
      // Auto-fix invalid local file paths in database
      if (customer.profilePicture && customer.profilePicture.startsWith('file://')) {
        console.log('[CustomerProfile] ⚠️  INVALID LOCAL FILE PATH DETECTED!');
        console.log('[CustomerProfile] Cleaning up corrupted data...');

        // Clear the invalid profilePicture from Firestore
        if (user) {
          updateCustomer(user.uid, { profilePicture: '' })
            .then(() => {
              console.log('[CustomerProfile] ✅ Invalid profilePicture cleared from database');
              setProfilePicture('');
            })
            .catch((error) => {
              console.error('[CustomerProfile] ❌ Error clearing invalid profilePicture:', error);
            });
        }
      } else {
        setProfilePicture(customer.profilePicture || '');
      }

      setName(customer.name || '');
      setPhoneNumber(customer.phoneNumber || '');
      // Update original values when customer data changes
      setOriginalName(customer.name || '');
      setOriginalPhoneNumber(customer.phoneNumber || '');
    }
  }, [customer?.profilePicture, customer?.name, customer?.phoneNumber, user, userProfile]);

  const handleImageUpload = async (imageUri: string) => {
    console.log('[CustomerProfile] handleImageUpload called');
    console.log('[CustomerProfile] User exists:', !!user);
    console.log('[CustomerProfile] User UID:', user?.uid);
    console.log('[CustomerProfile] UserProfile exists:', !!userProfile);
    console.log('[CustomerProfile] Customer exists:', !!customer);
    console.log('[CustomerProfile] Customer data:', customer);

    if (!user) {
      console.log('[CustomerProfile] ERROR: No user found');
      Alert.alert('Error', 'User not authenticated. Please sign in again.');
      return;
    }

    if (!userProfile || !customer) {
      console.log('[CustomerProfile] ERROR: No customer profile found');
      Alert.alert('Error', 'Customer profile not loaded. Please try again.');
      return;
    }

    console.log('[CustomerProfile] Starting image upload...');
    console.log('[CustomerProfile] User ID:', user.uid);
    console.log('[CustomerProfile] Image URI:', imageUri);

    setUploadingImage(true);
    setProfilePicture(imageUri); // Show local image immediately

    try {
      const storagePath = `customers/${user.uid}/profile.jpg`;
      console.log('[CustomerProfile] Uploading to path:', storagePath);

      const downloadURL = await uploadImage(imageUri, storagePath);
      console.log('[CustomerProfile] Upload successful! Download URL:', downloadURL);

      // Verify we have a valid Firebase Storage URL (not a local file path)
      if (!downloadURL || downloadURL.startsWith('file://')) {
        throw new Error('Invalid download URL received from storage');
      }

      console.log('[CustomerProfile] Updating Firestore with URL...');
      await updateCustomer(user.uid, { profilePicture: downloadURL });
      console.log('[CustomerProfile] Firestore updated successfully');

      setProfilePicture(downloadURL);
      Alert.alert('Success', 'Profile picture updated successfully!');
    } catch (error: any) {
      console.error('[CustomerProfile] Error uploading image:', error);
      console.error('[CustomerProfile] Error message:', error?.message);
      console.error('[CustomerProfile] Error stack:', error?.stack);
      Alert.alert(
        'Upload Failed',
        `Failed to update profile picture: ${error?.message || 'Unknown error'}. Please try again.`
      );

      // Revert to previous profile picture on error
      // Only use customer.profilePicture if it's a valid Firebase URL
      const previousPicture = customer.profilePicture || '';
      if (previousPicture && !previousPicture.startsWith('file://')) {
        setProfilePicture(previousPicture);
      } else {
        setProfilePicture(''); // Clear invalid local file paths
      }
    } finally {
      setUploadingImage(false);
    }
  };

  const pickFromGallery = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (permissionResult.granted === false) {
      Alert.alert('Permission Required', 'Permission to access photo library is required!');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      handleImageUpload(result.assets[0].uri);
    }
  };

  const takePhoto = async () => {
    const permissionResult = await ImagePicker.requestCameraPermissionsAsync();

    if (permissionResult.granted === false) {
      Alert.alert('Permission Required', 'Permission to access camera is required!');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      cameraType: ImagePicker.CameraType.front,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      handleImageUpload(result.assets[0].uri);
    }
  };

  const showPhotoOptions = () => {
    Alert.alert(
      'Profile Photo',
      'Choose an option',
      [
        { text: 'Take Photo', onPress: takePhoto },
        { text: 'Choose from Gallery', onPress: pickFromGallery },
        { text: 'Cancel', style: 'cancel' },
      ],
      { cancelable: true }
    );
  };

  const handleSave = async () => {
    if (!user || !customer) return;

    // Validate required fields
    const newErrors: { name?: boolean; phoneNumber?: boolean } = {};
    if (!name.trim()) {
      newErrors.name = true;
    }
    if (!phoneNumber.trim()) {
      newErrors.phoneNumber = true;
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      Alert.alert('Required Fields Missing', 'Please fill in all required fields (marked with *)');
      return;
    }

    setErrors({});
    setLoading(true);
    try {
      await updateCustomer(user.uid, {
        name: name.trim(),
        phoneNumber: phoneNumber.trim(),
      });
      Alert.alert('Success', 'Profile updated successfully');
      onClose();
    } catch (error) {
      console.error('Error updating profile:', error);
      Alert.alert('Error', 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setName(customer?.name || '');
    setPhoneNumber(customer?.phoneNumber || '');
    setProfilePicture(customer?.profilePicture || '');
    setErrors({});
    onClose();
  };

  // Show loading if auth is still loading
  if (authLoading) {
    return (
      <Modal
        visible={visible}
        animationType="slide"
        transparent={true}
        onRequestClose={handleCancel}
      >
        <View style={styles.backdrop}>
          <View style={styles.modal}>
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#000" />
              <Text style={styles.loadingText}>Loading profile...</Text>
            </View>
          </View>
        </View>
      </Modal>
    );
  }

  // Show error if no user profile
  if (!user || !customer) {
    const debugInfo = `
Auth Loading: ${authLoading}
User exists: ${!!user}
User ID: ${user?.uid || 'none'}
UserRole: ${userRole || 'none'}
UserProfile exists: ${!!userProfile}
UserProfile type: ${userProfile ? JSON.stringify(Object.keys(userProfile)) : 'none'}
Customer exists: ${!!customer}
    `.trim();

    return (
      <Modal
        visible={visible}
        animationType="slide"
        transparent={true}
        onRequestClose={handleCancel}
      >
        <View style={styles.backdrop}>
          <View style={styles.modal}>
            <View style={styles.loadingContainer}>
              <Ionicons name="alert-circle" size={48} color="#FF3B30" />
              <Text style={styles.debugErrorText}>Unable to load profile</Text>
              <ScrollView style={styles.debugScroll}>
                <Text style={styles.debugText}>{debugInfo}</Text>
              </ScrollView>
              <TouchableOpacity
                style={styles.retryButton}
                onPress={() => {
                  Alert.alert('Debug Info', debugInfo);
                }}
              >
                <Text style={styles.retryButtonText}>Show Debug Info</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.retryButton, { marginTop: 12, backgroundColor: '#666' }]}
                onPress={handleCancel}
              >
                <Text style={styles.retryButtonText}>Close</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    );
  }

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={handleCancel}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <View style={styles.backdrop}>
          <TouchableOpacity
            style={styles.backdropTouchable}
            activeOpacity={1}
            onPress={handleCancel}
          />
          <View style={styles.modal}>
            {/* Header */}
            <View style={styles.header}>
              <TouchableOpacity onPress={handleCancel}>
                <Ionicons name="close" size={28} color="#000" />
              </TouchableOpacity>
              <Text style={styles.headerTitle}>Edit Profile</Text>
              <View style={{ width: 28 }} />
            </View>

            <ScrollView
              style={styles.content}
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
            {/* Profile Picture Section */}
            <View style={styles.imageSection}>
              <View style={styles.imageContainer}>
                {uploadingImage && (
                  <View style={styles.loadingOverlay}>
                    <ActivityIndicator size="large" color="#fff" />
                  </View>
                )}
                {profilePicture ? (
                  <Image source={{ uri: profilePicture }} style={styles.profileImage} />
                ) : (
                  <View style={[styles.profileImage, styles.placeholderImage]}>
                    <Ionicons name="person" size={60} color="#999" />
                  </View>
                )}
              </View>
              <TouchableOpacity
                style={styles.changePhotoButton}
                onPress={showPhotoOptions}
                disabled={uploadingImage}
              >
                <Ionicons name="camera" size={20} color="#000" />
                <Text style={styles.changePhotoText}>Change Photo</Text>
              </TouchableOpacity>
              <Text style={styles.photoHint}>
                Workers will see this photo when you request their services
              </Text>
            </View>

            {/* Info Section */}
            <View style={styles.infoSection}>
              <Text style={styles.sectionTitle}>Personal Information</Text>

              <View style={styles.field}>
                <Text style={styles.label}>Email</Text>
                <View style={styles.disabledInput}>
                  <Text style={styles.disabledText}>{user?.email}</Text>
                </View>
              </View>

              <View style={styles.field}>
                <Text style={styles.label}>
                  Name <Text style={styles.required}>*</Text>
                </Text>
                <TextInput
                  style={[styles.input, errors.name && styles.inputError]}
                  value={name}
                  onChangeText={(text) => {
                    setName(text);
                    if (errors.name) {
                      setErrors({ ...errors, name: false });
                    }
                  }}
                  placeholder="Enter your name"
                  autoCapitalize="words"
                />
                {errors.name && (
                  <Text style={styles.errorText}>Name is required</Text>
                )}
              </View>

              <View style={styles.field}>
                <Text style={styles.label}>
                  Phone Number <Text style={styles.required}>*</Text>
                </Text>
                <TextInput
                  style={[styles.input, errors.phoneNumber && styles.inputError]}
                  value={phoneNumber}
                  onChangeText={(text) => {
                    setPhoneNumber(text);
                    if (errors.phoneNumber) {
                      setErrors({ ...errors, phoneNumber: false });
                    }
                  }}
                  placeholder="Enter phone number"
                  keyboardType="phone-pad"
                />
                {errors.phoneNumber && (
                  <Text style={styles.errorText}>Phone number is required</Text>
                )}
              </View>
            </View>
            </ScrollView>

            {/* Footer Buttons */}
            <View style={styles.footer}>
            <TouchableOpacity
              style={[
                styles.saveButton,
                (!hasChanges || loading) && styles.saveButtonDisabled
              ]}
              onPress={handleSave}
              disabled={!hasChanges || loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={[
                  styles.saveButtonText,
                  !hasChanges && styles.saveButtonTextDisabled
                ]}>
                  {hasChanges ? 'Save Changes' : 'No Changes'}
                </Text>
              )}
            </TouchableOpacity>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  backdropTouchable: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  modal: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    height: '92%',
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  imageSection: {
    alignItems: 'center',
    paddingVertical: 32,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  imageContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  profileImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#F0F0F0',
  },
  placeholderImage: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  changePhotoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#F0F0F0',
    gap: 8,
  },
  changePhotoText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
  },
  photoHint: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
    marginTop: 12,
    paddingHorizontal: 40,
  },
  infoSection: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 20,
  },
  field: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
    marginBottom: 8,
  },
  required: {
    color: '#FF3B30',
    fontSize: 14,
  },
  input: {
    borderWidth: 2,
    borderColor: '#E0E0E0',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: '#000',
    backgroundColor: '#fff',
  },
  inputError: {
    borderColor: '#FF3B30',
  },
  errorText: {
    fontSize: 12,
    color: '#FF3B30',
    marginTop: 4,
  },
  disabledInput: {
    borderWidth: 2,
    borderColor: '#F0F0F0',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: '#F9F9F9',
  },
  disabledText: {
    fontSize: 16,
    color: '#999',
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 20,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#E5E5E5',
  },
  saveButton: {
    backgroundColor: '#000',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  saveButtonDisabled: {
    backgroundColor: '#E0E0E0',
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  saveButtonTextDisabled: {
    color: '#999',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
    marginTop: 16,
  },
  debugErrorText: {
    fontSize: 16,
    color: '#666',
    marginTop: 16,
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 24,
    paddingHorizontal: 32,
    paddingVertical: 12,
    backgroundColor: '#000',
    borderRadius: 12,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  debugScroll: {
    maxHeight: 200,
    width: '100%',
    marginTop: 16,
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    padding: 12,
  },
  debugText: {
    fontSize: 12,
    fontFamily: 'monospace',
    color: '#000',
  },
});
