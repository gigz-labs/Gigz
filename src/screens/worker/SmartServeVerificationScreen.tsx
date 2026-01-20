import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  Image,
  ActivityIndicator,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import { useAuth } from '../../context/AuthContext';
import { COLORS } from '../../constants/colors';
import { submitSmartServeVerification } from '../../services/verificationService';

interface Props {
  navigation: any;
}

export default function SmartServeVerificationScreen({ navigation }: Props) {
  const { user, userProfile } = useAuth();
  const [documentUri, setDocumentUri] = useState<string | null>(null);
  const [documentType, setDocumentType] = useState<'image' | 'pdf' | null>(null);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleTakePhoto = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Required', 'Camera access is required to take a photo of your license.');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setDocumentUri(result.assets[0].uri);
        setDocumentType('image');
      }
    } catch (error) {
      console.error('Camera error:', error);
      Alert.alert('Error', 'Failed to open camera.');
    }
  };

  const handleChooseFromGallery = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Required', 'Photo library access is required.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setDocumentUri(result.assets[0].uri);
        setDocumentType('image');
      }
    } catch (error) {
      console.error('Gallery error:', error);
      Alert.alert('Error', 'Failed to open photo library.');
    }
  };

  const handleUploadFile = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['image/*', 'application/pdf'],
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets[0]) {
        setDocumentUri(result.assets[0].uri);
        const isPdf = result.assets[0].mimeType?.includes('pdf') ||
                      result.assets[0].name?.toLowerCase().endsWith('.pdf');
        setDocumentType(isPdf ? 'pdf' : 'image');
      }
    } catch (error) {
      console.error('File picker error:', error);
      Alert.alert('Error', 'Failed to select file.');
    }
  };

  const handleSubmit = async () => {
    if (!documentUri || !user || !userProfile) {
      Alert.alert('Error', 'Please upload your SmartServe license first.');
      return;
    }

    setLoading(true);
    try {
      await submitSmartServeVerification({
        workerId: user.uid,
        workerName: userProfile.name,
        workerEmail: userProfile.email,
        documentUri,
      });

      setSubmitted(true);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to submit. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const openSmartServeWebsite = () => {
    Linking.openURL('https://smartserve.ca');
  };

  if (submitted) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.submittedContainer}>
          <View style={styles.submittedIcon}>
            <Ionicons name="checkmark-circle" size={80} color={COLORS.success} />
          </View>
          <Text style={styles.submittedTitle}>Submitted!</Text>
          <Text style={styles.submittedText}>
            Your SmartServe verification has been submitted for review. We'll notify you once it's been verified.
          </Text>

          <View style={styles.submittedInfo}>
            <View style={styles.submittedInfoRow}>
              <Text style={styles.submittedLabel}>Status:</Text>
              <View style={styles.pendingBadge}>
                <Text style={styles.pendingText}>Pending Review</Text>
              </View>
            </View>
          </View>

          <Text style={styles.submittedNote}>
            We verify with the Alcohol and Gaming Commission of Ontario. Review typically takes 1-2 business days.
          </Text>

          <TouchableOpacity
            style={styles.doneButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.doneButtonText}>Done</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.headerBack}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={COLORS.dark} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>SmartServe Verification</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.iconContainer}>
          <View style={styles.iconBg}>
            <Ionicons name="wine" size={40} color={COLORS.smartServe} />
          </View>
        </View>

        <Text style={styles.title}>Upload Your SmartServe</Text>
        <Text style={styles.subtitle}>
          Upload your SmartServe license to work Hospitality jobs on Gigz.
        </Text>

        {/* Requirements Box */}
        <View style={styles.requirementsBox}>
          <Text style={styles.requirementsTitle}>Requirements</Text>
          <View style={styles.requirementItem}>
            <Ionicons name="checkmark-circle" size={18} color={COLORS.success} />
            <Text style={styles.requirementText}>Valid, non-expired license</Text>
          </View>
          <View style={styles.requirementItem}>
            <Ionicons name="checkmark-circle" size={18} color={COLORS.success} />
            <Text style={styles.requirementText}>Name must match your profile</Text>
          </View>
          <View style={styles.requirementItem}>
            <Ionicons name="checkmark-circle" size={18} color={COLORS.success} />
            <Text style={styles.requirementText}>Clearly readable photo/scan</Text>
          </View>
          <View style={styles.verifyNote}>
            <Ionicons name="shield-checkmark" size={16} color={COLORS.primary} />
            <Text style={styles.verifyNoteText}>
              We verify with the Alcohol and Gaming Commission of Ontario
            </Text>
          </View>
        </View>

        {/* Don't have SmartServe */}
        <TouchableOpacity style={styles.getSmartServe} onPress={openSmartServeWebsite}>
          <Text style={styles.getSmartServeText}>Don't have SmartServe?</Text>
          <View style={styles.getSmartServeLink}>
            <Text style={styles.getSmartServeLinkText}>Get yours at smartserve.ca</Text>
            <Ionicons name="open-outline" size={16} color={COLORS.primary} />
          </View>
        </TouchableOpacity>

        {/* Document Preview */}
        <View style={styles.documentContainer}>
          {documentUri ? (
            documentType === 'image' ? (
              <Image source={{ uri: documentUri }} style={styles.documentPreview} />
            ) : (
              <View style={styles.pdfPreview}>
                <Ionicons name="document" size={48} color={COLORS.primary} />
                <Text style={styles.pdfText}>PDF Document</Text>
              </View>
            )
          ) : (
            <View style={styles.documentPlaceholder}>
              <Ionicons name="document-outline" size={48} color={COLORS.gray} />
              <Text style={styles.documentPlaceholderText}>No document uploaded</Text>
            </View>
          )}
        </View>

        {/* Upload Options */}
        <View style={styles.uploadOptions}>
          <TouchableOpacity style={styles.uploadButton} onPress={handleTakePhoto}>
            <Ionicons name="camera" size={24} color={COLORS.primary} />
            <Text style={styles.uploadButtonText}>Take Photo</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.uploadButton} onPress={handleUploadFile}>
            <Ionicons name="folder" size={24} color={COLORS.primary} />
            <Text style={styles.uploadButtonText}>Upload from Files</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.uploadButton} onPress={handleChooseFromGallery}>
            <Ionicons name="images" size={24} color={COLORS.primary} />
            <Text style={styles.uploadButtonText}>Choose from Gallery</Text>
          </TouchableOpacity>
        </View>

        {/* Submit Button */}
        <TouchableOpacity
          style={[styles.submitButton, (!documentUri || loading) && styles.buttonDisabled]}
          onPress={handleSubmit}
          disabled={!documentUri || loading}
        >
          {loading ? (
            <ActivityIndicator color={COLORS.white} />
          ) : (
            <>
              <Text style={styles.submitButtonText}>Submit for Review</Text>
              <Ionicons name="send" size={20} color={COLORS.white} />
            </>
          )}
        </TouchableOpacity>

        <View style={styles.bottomSpacer} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.lightGray,
  },
  headerBack: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.dark,
  },
  headerSpacer: {
    width: 40,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  iconContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  iconBg: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#F5E6FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.dark,
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    color: COLORS.gray,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 22,
  },
  requirementsBox: {
    backgroundColor: COLORS.veryLightGray,
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  requirementsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.dark,
    marginBottom: 12,
  },
  requirementItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    gap: 10,
  },
  requirementText: {
    fontSize: 14,
    color: COLORS.darkGray,
  },
  verifyNote: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.lightGray,
    gap: 8,
  },
  verifyNoteText: {
    fontSize: 13,
    color: COLORS.primary,
    flex: 1,
  },
  getSmartServe: {
    padding: 16,
    backgroundColor: COLORS.primaryLight,
    borderRadius: 12,
    marginBottom: 24,
  },
  getSmartServeText: {
    fontSize: 14,
    color: COLORS.darkGray,
    marginBottom: 4,
  },
  getSmartServeLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  getSmartServeLinkText: {
    fontSize: 15,
    color: COLORS.primary,
    fontWeight: '600',
  },
  documentContainer: {
    aspectRatio: 4 / 3,
    backgroundColor: COLORS.veryLightGray,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 20,
    borderWidth: 2,
    borderColor: COLORS.lightGray,
    borderStyle: 'dashed',
  },
  documentPreview: {
    width: '100%',
    height: '100%',
    resizeMode: 'contain',
  },
  pdfPreview: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pdfText: {
    fontSize: 14,
    color: COLORS.primary,
    marginTop: 8,
    fontWeight: '500',
  },
  documentPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  documentPlaceholderText: {
    fontSize: 14,
    color: COLORS.gray,
    marginTop: 8,
  },
  uploadOptions: {
    gap: 12,
    marginBottom: 24,
  },
  uploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.primary,
    gap: 10,
  },
  uploadButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.primary,
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.success,
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.white,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  bottomSpacer: {
    height: 40,
  },
  // Submitted styles
  submittedContainer: {
    flex: 1,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submittedIcon: {
    marginBottom: 24,
  },
  submittedTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.dark,
    marginBottom: 12,
  },
  submittedText: {
    fontSize: 15,
    color: COLORS.gray,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 32,
  },
  submittedInfo: {
    width: '100%',
    backgroundColor: COLORS.veryLightGray,
    padding: 20,
    borderRadius: 16,
    marginBottom: 20,
  },
  submittedInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  submittedLabel: {
    fontSize: 14,
    color: COLORS.gray,
  },
  pendingBadge: {
    backgroundColor: COLORS.warningLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  pendingText: {
    fontSize: 12,
    color: COLORS.warning,
    fontWeight: '600',
  },
  submittedNote: {
    fontSize: 13,
    color: COLORS.gray,
    textAlign: 'center',
    marginBottom: 32,
  },
  doneButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 16,
    paddingHorizontal: 48,
    borderRadius: 12,
  },
  doneButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.white,
  },
});
