import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Image,
  ActivityIndicator,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '../../context/AuthContext';
import { updateWorker } from '../../services/database';
import { uploadImage } from '../../services/storage';
import { Worker, WorkType } from '../../types';
import { Ionicons } from '@expo/vector-icons';

export default function WorkerProfileScreen() {
  const { user, userProfile } = useAuth();
  const worker = userProfile as Worker;

  const [jobExperience, setJobExperience] = useState(worker?.jobExperiencesInformation || '');
  const [selectedWorkTypes, setSelectedWorkTypes] = useState<WorkType[]>(worker?.workType || ['General Labour']);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [profilePicture, setProfilePicture] = useState(worker?.profilePicture || '');

  // Sync profilePicture state with worker profile updates
  React.useEffect(() => {
    console.log('[WorkerProfile] Worker profile updated');
    console.log('[WorkerProfile] Profile picture URL:', worker?.profilePicture);

    // Auto-fix invalid local file paths in database
    if (worker?.profilePicture && worker.profilePicture.startsWith('file://')) {
      console.log('[WorkerProfile] ⚠️  INVALID LOCAL FILE PATH DETECTED!');
      console.log('[WorkerProfile] Cleaning up corrupted data...');

      // Clear the invalid profilePicture from Firestore
      if (user) {
        updateWorker(user.uid, { profilePicture: '' })
          .then(() => {
            console.log('[WorkerProfile] ✅ Invalid profilePicture cleared from database');
            setProfilePicture('');
          })
          .catch((error) => {
            console.error('[WorkerProfile] ❌ Error clearing invalid profilePicture:', error);
          });
      }
      return;
    }

    if (worker?.profilePicture) {
      setProfilePicture(worker.profilePicture);
    }
  }, [worker?.profilePicture, user]);

  const handleImageUpload = async (imageUri: string) => {
    if (!user || !worker) return;

    console.log('[WorkerProfile] Starting image upload');
    console.log('[WorkerProfile] Local image URI:', imageUri);

    // Show loading immediately and set temporary local image
    setLoading(true);
    setProfilePicture(imageUri);

    try {
      // Upload image to Firebase Storage
      const storagePath = `workers/${user.uid}/profile.jpg`;
      console.log('[WorkerProfile] Uploading to Firebase Storage path:', storagePath);

      const downloadURL = await uploadImage(imageUri, storagePath);

      console.log('[WorkerProfile] ✅ Upload successful!');
      console.log('[WorkerProfile] Firebase Storage URL:', downloadURL);

      // Verify we have a valid Firebase Storage URL (not a local file path)
      if (!downloadURL || downloadURL.startsWith('file://')) {
        throw new Error('Invalid download URL received from storage');
      }

      console.log('[WorkerProfile] Saving URL to Firestore...');

      // Save download URL to Firestore
      await updateWorker(user.uid, { profilePicture: downloadURL });

      console.log('[WorkerProfile] ✅ Saved to Firestore successfully!');

      // Update local state with the Firebase URL
      setProfilePicture(downloadURL);

      Alert.alert('Success', 'Profile picture updated successfully!');
    } catch (error: any) {
      console.error('[WorkerProfile] ❌ Error updating profile picture:', error);
      console.error('[WorkerProfile] Error message:', error?.message);
      console.error('[WorkerProfile] Error stack:', error?.stack);

      Alert.alert(
        'Upload Failed',
        `Failed to update profile picture: ${error?.message || 'Unknown error'}. Please try again.`
      );

      // Revert to previous profile picture on error
      // Only use worker.profilePicture if it's a valid Firebase URL
      const previousPicture = worker.profilePicture || '';
      if (previousPicture && !previousPicture.startsWith('file://')) {
        setProfilePicture(previousPicture);
      } else {
        setProfilePicture(''); // Clear invalid local file paths
      }
    } finally {
      setLoading(false);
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

  const pickImage = () => {
    Alert.alert(
      'Profile Picture',
      'Choose an option',
      [
        {
          text: 'Take Photo',
          onPress: takePhoto,
        },
        {
          text: 'Choose from Gallery',
          onPress: pickFromGallery,
        },
        {
          text: 'Cancel',
          style: 'cancel',
        },
      ],
      { cancelable: true }
    );
  };

  const toggleWorkType = (workType: WorkType) => {
    if (selectedWorkTypes.includes(workType)) {
      // Don't allow removing all work types
      if (selectedWorkTypes.length === 1) {
        Alert.alert('Error', 'You must have at least one work type selected');
        return;
      }
      setSelectedWorkTypes(selectedWorkTypes.filter((t) => t !== workType));
    } else {
      setSelectedWorkTypes([...selectedWorkTypes, workType]);
    }
  };

  const handleSave = async () => {
    if (!user || !worker) return;

    if (selectedWorkTypes.length === 0) {
      Alert.alert('Error', 'Please select at least one work type');
      return;
    }

    setLoading(true);
    try {
      await updateWorker(user.uid, {
        workType: selectedWorkTypes,
        jobExperiencesInformation: jobExperience.trim(),
      });
      Alert.alert('Success', 'Profile updated successfully');
      setIsEditing(false);
    } catch (error) {
      console.error('Error updating profile:', error);
      Alert.alert('Error', 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleRequestChanges = () => {
    Alert.alert(
      'Request Changes',
      'To change your name, email, or phone number, please contact support at support@gigz.com',
      [{ text: 'OK' }]
    );
  };

  const renderStars = (rating: number) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <Ionicons
          key={i}
          name={i <= rating ? 'star' : 'star-outline'}
          size={20}
          color="#1e9be8"
        />
      );
    }
    return stars;
  };

  if (!worker) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Loading...</Text>
      </View>
    );
  }

  const rating = worker.rating || 0;
  const totalRatings = worker.totalRatings || 0;

  return (
    <ScrollView style={styles.container}>
      {/* Header with Profile Picture */}
      <View style={styles.header}>
        <View style={styles.avatarContainer}>
          <TouchableOpacity onPress={pickImage} disabled={loading}>
            {profilePicture ? (
              <Image source={{ uri: profilePicture }} style={styles.avatar} />
            ) : (
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                  {worker.name ? worker.name.charAt(0).toUpperCase() : 'W'}
                </Text>
              </View>
            )}
            {loading ? (
              <View style={styles.loadingOverlay}>
                <ActivityIndicator size="large" color="#fff" />
              </View>
            ) : (
              <View style={styles.cameraIconContainer}>
                <Ionicons name="camera" size={20} color="#fff" />
              </View>
            )}
          </TouchableOpacity>

          <Text style={styles.nameText}>{worker.name}</Text>

          {/* Rating */}
          <View style={styles.ratingContainer}>
            <View style={styles.starsRow}>
              {renderStars(rating)}
            </View>
            <Text style={styles.ratingText}>
              {rating.toFixed(1)} ({totalRatings} {totalRatings === 1 ? 'rating' : 'ratings'})
            </Text>
          </View>
        </View>
      </View>

      {/* Non-Editable Information */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Account Information</Text>
        <Text style={styles.sectionSubtitle}>These fields cannot be changed</Text>

        <View style={styles.field}>
          <Text style={styles.label}>Email</Text>
          <View style={styles.lockedField}>
            <Text style={styles.lockedText}>{user?.email}</Text>
            <Ionicons name="lock-closed" size={16} color="#999" />
          </View>
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Name</Text>
          <View style={styles.lockedField}>
            <Text style={styles.lockedText}>{worker.name}</Text>
            <Ionicons name="lock-closed" size={16} color="#999" />
          </View>
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Phone Number</Text>
          <View style={styles.lockedField}>
            <Text style={styles.lockedText}>{worker.phoneNumber}</Text>
            <Ionicons name="lock-closed" size={16} color="#999" />
          </View>
        </View>
      </View>

      {/* Editable Information */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Work Information</Text>

        <View style={styles.field}>
          <Text style={styles.label}>Work Types</Text>
          <View style={styles.workTypeContainer}>
            <TouchableOpacity
              style={[
                styles.workTypeButton,
                selectedWorkTypes.includes('Moving help') && styles.workTypeButtonSelected,
                !isEditing && styles.workTypeButtonDisabled,
              ]}
              onPress={() => isEditing && toggleWorkType('Moving help')}
              disabled={!isEditing}
            >
              <Text
                style={[
                  styles.workTypeButtonText,
                  selectedWorkTypes.includes('Moving help') && styles.workTypeButtonTextSelected,
                ]}
              >
                Moving help
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.workTypeButton,
                selectedWorkTypes.includes('General Labour') && styles.workTypeButtonSelected,
                !isEditing && styles.workTypeButtonDisabled,
              ]}
              onPress={() => isEditing && toggleWorkType('General Labour')}
              disabled={!isEditing}
            >
              <Text
                style={[
                  styles.workTypeButtonText,
                  selectedWorkTypes.includes('General Labour') && styles.workTypeButtonTextSelected,
                ]}
              >
                General Labour
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Job Experience (Optional)</Text>
          {isEditing ? (
            <TextInput
              style={[styles.input, styles.textArea]}
              value={jobExperience}
              onChangeText={setJobExperience}
              placeholder="Describe your experience..."
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          ) : (
            <Text style={styles.valueText}>
              {jobExperience || 'No experience added'}
            </Text>
          )}
        </View>
      </View>

      {/* Action Buttons */}
      <View style={styles.buttonContainer}>
        {isEditing ? (
          <>
            <TouchableOpacity
              style={[styles.button, styles.saveButton]}
              onPress={handleSave}
              disabled={loading}
            >
              <Text style={styles.buttonText}>
                {loading ? 'Saving...' : 'Save Changes'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.button, styles.cancelButton]}
              onPress={() => {
                setJobExperience(worker?.jobExperiencesInformation || '');
                setSelectedWorkTypes(worker?.workType || ['General Labour']);
                setIsEditing(false);
              }}
              disabled={loading}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
          </>
        ) : (
          <TouchableOpacity
            style={[styles.button, styles.editButton]}
            onPress={() => setIsEditing(true)}
          >
            <Text style={styles.buttonText}>Edit Work Info</Text>
          </TouchableOpacity>
        )}

        {/* Request Changes Button */}
        <TouchableOpacity
          style={[styles.button, styles.requestButton]}
          onPress={handleRequestChanges}
        >
          <Ionicons name="mail-outline" size={20} color="#007ac5" style={{ marginRight: 8 }} />
          <Text style={styles.requestButtonText}>Request Additional Changes</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    backgroundColor: '#007ac5',
    paddingVertical: 40,
    alignItems: 'center',
  },
  avatarContainer: {
    alignItems: 'center',
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 40,
    fontWeight: 'bold',
    color: '#007ac5',
  },
  cameraIconContainer: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#1e9be8',
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#fff',
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  nameText: {
    marginTop: 16,
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  ratingContainer: {
    marginTop: 8,
    alignItems: 'center',
  },
  starsRow: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  ratingText: {
    color: '#fff',
    fontSize: 14,
  },
  section: {
    backgroundColor: '#fff',
    marginTop: 20,
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#212121',
    marginBottom: 4,
  },
  sectionSubtitle: {
    fontSize: 12,
    color: '#999',
    marginBottom: 20,
  },
  field: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
    fontWeight: '600',
  },
  lockedField: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e5e5',
  },
  lockedText: {
    fontSize: 16,
    color: '#999',
  },
  valueText: {
    fontSize: 16,
    color: '#212121',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#fafafa',
  },
  textArea: {
    height: 100,
    paddingTop: 12,
  },
  workTypeContainer: {
    flexDirection: 'row',
    gap: 10,
  },
  workTypeButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#007ac5',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  workTypeButtonSelected: {
    backgroundColor: '#007ac5',
  },
  workTypeButtonDisabled: {
    opacity: 0.6,
  },
  workTypeButtonText: {
    color: '#007ac5',
    fontSize: 14,
    fontWeight: '600',
  },
  workTypeButtonTextSelected: {
    color: '#fff',
  },
  buttonContainer: {
    padding: 20,
  },
  button: {
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 12,
  },
  editButton: {
    backgroundColor: '#007ac5',
  },
  saveButton: {
    backgroundColor: '#1e9be8',
  },
  cancelButton: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  requestButton: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#007ac5',
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  cancelButtonText: {
    color: '#666',
    fontSize: 16,
    fontWeight: '600',
  },
  requestButtonText: {
    color: '#007ac5',
    fontSize: 16,
    fontWeight: '600',
  },
});
