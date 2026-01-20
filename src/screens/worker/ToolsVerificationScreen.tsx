import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  Image,
  ActivityIndicator,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '../../context/AuthContext';
import { COLORS } from '../../constants/colors';
import { BASIC_GIGZKIT_TOOLS, HANDY_GIGZKIT_ADDITIONAL, ToolKitLevel, Worker } from '../../types';
import { submitToolsVerification } from '../../services/verificationService';

// All tools combined for the checklist
const ALL_TOOLS = [
  ...BASIC_GIGZKIT_TOOLS.map(t => ({ name: t, required: 'basic' as const })),
  ...HANDY_GIGZKIT_ADDITIONAL.map(t => ({ name: t, required: 'handy' as const })),
];

type Step = 'summary' | 'checklist' | 'results' | 'photo';

interface Props {
  navigation: any;
}

export default function ToolsVerificationScreen({ navigation }: Props) {
  const { user, userProfile } = useAuth();
  const worker = userProfile as Worker | null;

  // Get existing submission data
  const existingStatus = worker?.tools?.verificationStatus ?? 'none';
  const existingToolsList = worker?.tools?.toolsList ?? [];
  const existingPhotoUrls = worker?.tools?.toolsPhotoUrls ?? [];
  const existingRejectionReason = worker?.tools?.rejectionReason;
  const hasBasicKit = worker?.tools?.hasBasicKit ?? false;
  const hasHandyKit = worker?.tools?.hasHandyKit ?? false;

  // Determine initial step based on existing status
  const getInitialStep = (): Step => {
    if (existingStatus === 'pending' || existingStatus === 'approved' || existingStatus === 'rejected') {
      return 'summary';
    }
    return 'checklist';
  };

  const [step, setStep] = useState<Step>(getInitialStep());
  const [selectedTools, setSelectedTools] = useState<string[]>(existingToolsList);
  const [qualification, setQualification] = useState<ToolKitLevel>('none');
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showExampleModal, setShowExampleModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  // Update step when status changes
  useEffect(() => {
    if (!isEditing) {
      setStep(getInitialStep());
      setSelectedTools(existingToolsList);
    }
  }, [existingStatus]);

  // Calculate qualification based on selected tools
  const calculateQualification = (tools: string[]): ToolKitLevel => {
    const hasAllBasic = BASIC_GIGZKIT_TOOLS.every(tool =>
      tools.some(t => t.toLowerCase().includes(tool.toLowerCase().split(' ')[0]) ||
                     tool.toLowerCase().includes(t.toLowerCase().split(' ')[0]))
    );

    if (!hasAllBasic) {
      return 'none';
    }

    const hasAllHandy = HANDY_GIGZKIT_ADDITIONAL.every(tool =>
      tools.includes(tool)
    );

    return hasAllHandy ? 'handy' : 'basic';
  };

  const handleToolToggle = (tool: string) => {
    setSelectedTools(prev => {
      if (prev.includes(tool)) {
        return prev.filter(t => t !== tool);
      }
      return [...prev, tool];
    });
  };

  const handleContinueToResults = () => {
    const qual = calculateQualification(selectedTools);
    setQualification(qual);
    setStep('results');
  };

  const handleTakePhoto = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Required', 'Camera access is required to verify your tools.');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.8,
        aspect: [4, 3],
      });

      if (!result.canceled && result.assets[0]) {
        setPhotoUri(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Camera error:', error);
      Alert.alert('Error', 'Failed to open camera. Please try again.');
    }
  };

  const handleSubmit = async () => {
    if (!photoUri || !user || !userProfile) {
      Alert.alert('Error', 'Please take a photo of your tools first.');
      return;
    }

    if (qualification === 'none') {
      Alert.alert('Error', 'You need all Basic GigzKit tools to submit for verification.');
      return;
    }

    setLoading(true);
    try {
      await submitToolsVerification({
        workerId: user.uid,
        workerName: userProfile.name,
        workerEmail: userProfile.email,
        toolsList: selectedTools,
        photoUri,
        qualifiesFor: qualification,
      });

      // Show success and navigate back
      Alert.alert(
        'Submitted!',
        'Your tools verification has been submitted for review. You\'ll be notified when it\'s reviewed.',
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to submit verification. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleEditSubmission = () => {
    setIsEditing(true);
    setPhotoUri(null); // Require new photo for resubmission
    setStep('checklist');
  };

  const getStatusColor = () => {
    switch (existingStatus) {
      case 'approved': return COLORS.success;
      case 'rejected': return COLORS.error;
      case 'pending': return COLORS.warning;
      default: return COLORS.gray;
    }
  };

  const getStatusText = () => {
    switch (existingStatus) {
      case 'approved': return 'Approved';
      case 'rejected': return 'Rejected';
      case 'pending': return 'Pending Review';
      default: return 'Not Submitted';
    }
  };

  const renderSummary = () => (
    <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
      <Text style={styles.title}>Tools Verification</Text>

      {/* Status Badge */}
      <View style={[styles.statusBanner, { backgroundColor: getStatusColor() + '20' }]}>
        <Ionicons
          name={existingStatus === 'approved' ? 'checkmark-circle' : existingStatus === 'rejected' ? 'close-circle' : 'time'}
          size={28}
          color={getStatusColor()}
        />
        <View style={styles.statusTextContainer}>
          <Text style={[styles.statusTitle, { color: getStatusColor() }]}>{getStatusText()}</Text>
          {existingStatus === 'pending' && (
            <Text style={styles.statusSubtitle}>We're reviewing your submission</Text>
          )}
          {existingStatus === 'approved' && (
            <Text style={styles.statusSubtitle}>You're earning +$2/hr on eligible jobs!</Text>
          )}
        </View>
      </View>

      {/* Rejection Reason */}
      {existingStatus === 'rejected' && existingRejectionReason && (
        <View style={styles.rejectionBox}>
          <View style={styles.rejectionHeader}>
            <Ionicons name="alert-circle" size={20} color={COLORS.error} />
            <Text style={styles.rejectionTitle}>Reason for Rejection</Text>
          </View>
          <Text style={styles.rejectionReason}>{existingRejectionReason}</Text>
          <Text style={styles.rejectionHelp}>
            Please address this issue and resubmit your verification.
          </Text>
        </View>
      )}

      {/* Qualification */}
      <View style={styles.summarySection}>
        <Text style={styles.summarySectionTitle}>Qualification</Text>
        <View style={styles.qualificationBadge}>
          <Ionicons name="construct" size={20} color={COLORS.basicTools} />
          <Text style={styles.qualificationText}>
            {hasHandyKit ? 'Handy GigzKit' : hasBasicKit ? 'Basic GigzKit' :
              existingToolsList.length > 0 ? 'Pending verification' : 'Not verified'}
          </Text>
        </View>
      </View>

      {/* Submitted Tools */}
      <View style={styles.summarySection}>
        <Text style={styles.summarySectionTitle}>Tools Submitted ({existingToolsList.length})</Text>
        <View style={styles.toolsGrid}>
          {existingToolsList.map((tool, index) => (
            <View key={index} style={styles.toolChip}>
              <Ionicons name="checkmark-circle" size={14} color={COLORS.success} />
              <Text style={styles.toolChipText}>{tool}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Photo Preview */}
      {existingPhotoUrls.length > 0 && (
        <View style={styles.summarySection}>
          <Text style={styles.summarySectionTitle}>Photo Submitted</Text>
          <Image
            source={{ uri: existingPhotoUrls[0] }}
            style={styles.summaryPhoto}
            resizeMode="cover"
          />
        </View>
      )}

      {/* Edit Button */}
      {(existingStatus === 'rejected' || existingStatus === 'pending') && (
        <TouchableOpacity
          style={styles.editButton}
          onPress={handleEditSubmission}
        >
          <Ionicons name="create-outline" size={20} color={COLORS.white} />
          <Text style={styles.editButtonText}>
            {existingStatus === 'rejected' ? 'Resubmit Verification' : 'Edit & Resubmit'}
          </Text>
        </TouchableOpacity>
      )}

      <View style={styles.bottomSpacer} />
    </ScrollView>
  );

  const renderChecklist = () => (
    <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
      <Text style={styles.title}>
        {isEditing ? 'Edit Tools Selection' : 'Tools Verification'}
      </Text>
      <Text style={styles.subtitle}>
        Select all the tools you have. You'll need to take a photo of them.
      </Text>

      {/* Bonus banner */}
      <View style={styles.bonusBanner}>
        <Ionicons name="cash" size={24} color={COLORS.success} />
        <View style={styles.bonusText}>
          <Text style={styles.bonusTitle}>Earn +$2/hr extra!</Text>
          <Text style={styles.bonusSubtitle}>Workers with verified tools earn more per job.</Text>
        </View>
      </View>

      {/* Basic GigzKit Section */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Basic GigzKit</Text>
          <View style={styles.requiredBadge}>
            <Text style={styles.requiredText}>Required</Text>
          </View>
        </View>
        <Text style={styles.sectionSubtitle}>All items below are required for Basic qualification</Text>

        {BASIC_GIGZKIT_TOOLS.map((tool) => (
          <TouchableOpacity
            key={tool}
            style={styles.toolItem}
            onPress={() => handleToolToggle(tool)}
            activeOpacity={0.7}
          >
            <View style={[
              styles.checkbox,
              selectedTools.includes(tool) && styles.checkboxChecked
            ]}>
              {selectedTools.includes(tool) && (
                <Ionicons name="checkmark" size={16} color={COLORS.white} />
              )}
            </View>
            <Text style={styles.toolText}>{tool}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Handy GigzKit Section */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Handy GigzKit (Additional)</Text>
          <View style={styles.optionalBadge}>
            <Text style={styles.optionalText}>Optional</Text>
          </View>
        </View>
        <Text style={styles.sectionSubtitle}>
          Add these for Handy qualification (required for Handyman jobs)
        </Text>

        {HANDY_GIGZKIT_ADDITIONAL.map((tool) => (
          <TouchableOpacity
            key={tool}
            style={styles.toolItem}
            onPress={() => handleToolToggle(tool)}
            activeOpacity={0.7}
          >
            <View style={[
              styles.checkbox,
              selectedTools.includes(tool) && styles.checkboxChecked
            ]}>
              {selectedTools.includes(tool) && (
                <Ionicons name="checkmark" size={16} color={COLORS.white} />
              )}
            </View>
            <Text style={styles.toolText}>{tool}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.buttonContainer}>
        {isEditing && (
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => {
              setIsEditing(false);
              setStep('summary');
            }}
          >
            <Text style={styles.backButtonText}>Cancel</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          style={[styles.continueButton, selectedTools.length < 3 && styles.buttonDisabled, isEditing && { flex: 1 }]}
          onPress={handleContinueToResults}
          disabled={selectedTools.length < 3}
        >
          <Text style={styles.continueButtonText}>Continue</Text>
          <Ionicons name="arrow-forward" size={20} color={COLORS.white} />
        </TouchableOpacity>
      </View>
    </ScrollView>
  );

  const renderResults = () => {
    const missingBasic = BASIC_GIGZKIT_TOOLS.filter(tool => !selectedTools.includes(tool));
    const missingHandy = HANDY_GIGZKIT_ADDITIONAL.filter(tool => !selectedTools.includes(tool));

    return (
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Your Results</Text>
        <Text style={styles.subtitle}>Based on your tools, here's what you qualify for:</Text>

        {/* Basic GigzKit Result */}
        <View style={[
          styles.resultCard,
          qualification !== 'none' ? styles.resultCardSuccess : styles.resultCardFail
        ]}>
          <View style={styles.resultHeader}>
            <Ionicons
              name={qualification !== 'none' ? 'checkmark-circle' : 'close-circle'}
              size={28}
              color={qualification !== 'none' ? COLORS.success : COLORS.error}
            />
            <Text style={styles.resultTitle}>Basic GigzKit</Text>
          </View>

          {qualification !== 'none' ? (
            <View style={styles.resultContent}>
              <Text style={styles.resultText}>You can work:</Text>
              <Text style={styles.resultBullet}>  Standard jobs with tools (+$2/hr)</Text>
              <Text style={styles.resultBullet}>  Furniture Assembly with tools (+$2/hr)</Text>
            </View>
          ) : (
            <View style={styles.resultContent}>
              <Text style={styles.missingTitle}>Missing tools:</Text>
              {missingBasic.map(tool => (
                <Text key={tool} style={styles.missingBullet}>  {tool}</Text>
              ))}
            </View>
          )}
        </View>

        {/* Handy GigzKit Result */}
        <View style={[
          styles.resultCard,
          qualification === 'handy' ? styles.resultCardSuccess : styles.resultCardFail
        ]}>
          <View style={styles.resultHeader}>
            <Ionicons
              name={qualification === 'handy' ? 'checkmark-circle' : 'close-circle'}
              size={28}
              color={qualification === 'handy' ? COLORS.success : COLORS.error}
            />
            <Text style={styles.resultTitle}>Handy GigzKit</Text>
          </View>

          {qualification === 'handy' ? (
            <View style={styles.resultContent}>
              <Text style={styles.resultText}>You can work:</Text>
              <Text style={styles.resultBullet}>  All Basic GigzKit jobs</Text>
              <Text style={styles.resultBullet}>  Handyman jobs (+$2/hr)</Text>
            </View>
          ) : (
            <View style={styles.resultContent}>
              {qualification === 'none' ? (
                <Text style={styles.missingTitle}>Complete Basic GigzKit first</Text>
              ) : (
                <>
                  <Text style={styles.missingTitle}>Missing tools:</Text>
                  {missingHandy.map(tool => (
                    <Text key={tool} style={styles.missingBullet}>  {tool}</Text>
                  ))}
                </>
              )}
            </View>
          )}
        </View>

        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => setStep('checklist')}
          >
            <Ionicons name="arrow-back" size={20} color={COLORS.dark} />
            <Text style={styles.backButtonText}>Back</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.continueButton, qualification === 'none' && styles.buttonDisabled]}
            onPress={() => setStep('photo')}
            disabled={qualification === 'none'}
          >
            <Text style={styles.continueButtonText}>Take Photo</Text>
            <Ionicons name="camera" size={20} color={COLORS.white} />
          </TouchableOpacity>
        </View>
      </ScrollView>
    );
  };

  const renderPhotoUpload = () => (
    <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
      <Text style={styles.title}>Photo Verification</Text>
      <Text style={styles.subtitle}>
        Take a photo of your tools laid out clearly so we can verify them.
      </Text>

      {/* Photo Preview */}
      <View style={styles.photoContainer}>
        {photoUri ? (
          <Image source={{ uri: photoUri }} style={styles.photoPreview} />
        ) : (
          <View style={styles.photoPlaceholder}>
            <Ionicons name="camera-outline" size={48} color={COLORS.gray} />
            <Text style={styles.photoPlaceholderText}>No photo taken</Text>
          </View>
        )}
      </View>

      {/* Requirements */}
      <View style={styles.requirementsBox}>
        <Text style={styles.requirementsTitle}>Photo Requirements:</Text>
        <View style={styles.requirementItem}>
          <Ionicons name="checkmark-circle-outline" size={18} color={COLORS.darkGray} />
          <Text style={styles.requirementText}>All tools visible in one shot</Text>
        </View>
        <View style={styles.requirementItem}>
          <Ionicons name="checkmark-circle-outline" size={18} color={COLORS.darkGray} />
          <Text style={styles.requirementText}>Good lighting</Text>
        </View>
        <View style={styles.requirementItem}>
          <Ionicons name="checkmark-circle-outline" size={18} color={COLORS.darkGray} />
          <Text style={styles.requirementText}>Tools laid out neatly</Text>
        </View>
        <View style={styles.requirementItem}>
          <Ionicons name="checkmark-circle-outline" size={18} color={COLORS.darkGray} />
          <Text style={styles.requirementText}>High quality, clear photo</Text>
        </View>
      </View>

      {/* Example Photo Button */}
      <TouchableOpacity
        style={styles.exampleButton}
        onPress={() => setShowExampleModal(true)}
      >
        <Ionicons name="image-outline" size={20} color={COLORS.primary} />
        <Text style={styles.exampleButtonText}>View Example Photo</Text>
      </TouchableOpacity>

      {/* Warning */}
      <View style={styles.warningBox}>
        <Ionicons name="warning" size={20} color={COLORS.warning} />
        <Text style={styles.warningText}>
          You must take a new photo. Camera roll photos are not allowed.
        </Text>
      </View>

      {/* Buttons */}
      <View style={styles.photoButtons}>
        <TouchableOpacity
          style={styles.takePhotoButton}
          onPress={handleTakePhoto}
        >
          <Ionicons name="camera" size={24} color={COLORS.white} />
          <Text style={styles.takePhotoButtonText}>
            {photoUri ? 'Retake Photo' : 'Take Photo'}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => setStep('results')}
        >
          <Ionicons name="arrow-back" size={20} color={COLORS.dark} />
          <Text style={styles.backButtonText}>Back</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.submitButton, (!photoUri || loading) && styles.buttonDisabled]}
          onPress={handleSubmit}
          disabled={!photoUri || loading}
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
      </View>
    </ScrollView>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.headerBack}
          onPress={() => {
            if (isEditing && step !== 'checklist') {
              setStep('checklist');
            } else if (isEditing) {
              setIsEditing(false);
              setStep('summary');
            } else if (step === 'summary' || step === 'checklist') {
              navigation.goBack();
            } else {
              setStep('checklist');
            }
          }}
        >
          <Ionicons name="arrow-back" size={24} color={COLORS.dark} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Tools Verification</Text>
        <View style={styles.headerSpacer} />
      </View>

      {/* Progress Indicator - only show during flow */}
      {step !== 'summary' && (
        <View style={styles.progressContainer}>
          <View style={[styles.progressDot, step === 'checklist' && styles.progressDotActive]} />
          <View style={styles.progressLine} />
          <View style={[styles.progressDot, step === 'results' && styles.progressDotActive]} />
          <View style={styles.progressLine} />
          <View style={[styles.progressDot, step === 'photo' && styles.progressDotActive]} />
        </View>
      )}

      {/* Content based on step */}
      {step === 'summary' && renderSummary()}
      {step === 'checklist' && renderChecklist()}
      {step === 'results' && renderResults()}
      {step === 'photo' && renderPhotoUpload()}

      {/* Example Photo Modal */}
      <Modal
        visible={showExampleModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowExampleModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Example Photo</Text>
            <View style={styles.exampleImageContainer}>
              <Image
                source={require('../../../assets/Images/toolExamplePhoto.jpeg')}
                style={styles.exampleImage}
                resizeMode="contain"
              />
              <Text style={styles.exampleImageText}>
                Lay out all your tools on a flat surface with good lighting.
                Make sure every item is clearly visible.
              </Text>
            </View>
            <TouchableOpacity
              style={styles.modalCloseButton}
              onPress={() => setShowExampleModal(false)}
            >
              <Text style={styles.modalCloseText}>Got It</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 40,
  },
  progressDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: COLORS.lightGray,
  },
  progressDotActive: {
    backgroundColor: COLORS.primary,
    width: 16,
    height: 16,
    borderRadius: 8,
  },
  progressLine: {
    flex: 1,
    height: 2,
    backgroundColor: COLORS.lightGray,
    marginHorizontal: 8,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.dark,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    color: COLORS.gray,
    marginBottom: 20,
    lineHeight: 22,
  },
  // Summary styles
  statusBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
  },
  statusTextContainer: {
    marginLeft: 12,
    flex: 1,
  },
  statusTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  statusSubtitle: {
    fontSize: 13,
    color: COLORS.darkGray,
    marginTop: 2,
  },
  rejectionBox: {
    backgroundColor: COLORS.errorLight,
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: COLORS.error,
  },
  rejectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 8,
  },
  rejectionTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.error,
  },
  rejectionReason: {
    fontSize: 14,
    color: COLORS.dark,
    marginBottom: 8,
    fontStyle: 'italic',
  },
  rejectionHelp: {
    fontSize: 13,
    color: COLORS.gray,
  },
  summarySection: {
    marginBottom: 20,
  },
  summarySectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.dark,
    marginBottom: 12,
  },
  qualificationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.veryLightGray,
    padding: 12,
    borderRadius: 10,
    gap: 10,
  },
  qualificationText: {
    fontSize: 15,
    fontWeight: '500',
    color: COLORS.dark,
  },
  toolsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  toolChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.veryLightGray,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    gap: 6,
  },
  toolChipText: {
    fontSize: 13,
    color: COLORS.darkGray,
  },
  summaryPhoto: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    backgroundColor: COLORS.veryLightGray,
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    paddingVertical: 16,
    borderRadius: 12,
    marginTop: 12,
    gap: 8,
  },
  editButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.white,
  },
  bottomSpacer: {
    height: 40,
  },
  // Checklist styles
  bonusBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.successLight,
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
  },
  bonusText: {
    marginLeft: 12,
    flex: 1,
  },
  bonusTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.success,
  },
  bonusSubtitle: {
    fontSize: 13,
    color: COLORS.darkGray,
    marginTop: 2,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.dark,
    marginRight: 8,
  },
  requiredBadge: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  requiredText: {
    fontSize: 11,
    color: COLORS.white,
    fontWeight: '600',
  },
  optionalBadge: {
    backgroundColor: COLORS.lightGray,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  optionalText: {
    fontSize: 11,
    color: COLORS.darkGray,
    fontWeight: '600',
  },
  sectionSubtitle: {
    fontSize: 13,
    color: COLORS.gray,
    marginBottom: 12,
  },
  toolItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    backgroundColor: COLORS.veryLightGray,
    borderRadius: 10,
    marginBottom: 8,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: COLORS.lightGray,
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  toolText: {
    fontSize: 15,
    color: COLORS.dark,
    flex: 1,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 24,
    marginBottom: 40,
  },
  continueButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
  },
  continueButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.white,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.lightGray,
    marginRight: 12,
    gap: 4,
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.dark,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  // Results styles
  resultCard: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 2,
  },
  resultCardSuccess: {
    backgroundColor: COLORS.successLight,
    borderColor: COLORS.success,
  },
  resultCardFail: {
    backgroundColor: COLORS.veryLightGray,
    borderColor: COLORS.lightGray,
  },
  resultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  resultTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.dark,
    marginLeft: 8,
  },
  resultContent: {
    marginLeft: 36,
  },
  resultText: {
    fontSize: 14,
    color: COLORS.darkGray,
    marginBottom: 4,
  },
  resultBullet: {
    fontSize: 14,
    color: COLORS.success,
    fontWeight: '500',
  },
  missingTitle: {
    fontSize: 14,
    color: COLORS.error,
    fontWeight: '500',
    marginBottom: 4,
  },
  missingBullet: {
    fontSize: 14,
    color: COLORS.gray,
  },
  // Photo upload styles
  photoContainer: {
    aspectRatio: 4 / 3,
    backgroundColor: COLORS.veryLightGray,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 20,
    borderWidth: 2,
    borderColor: COLORS.lightGray,
    borderStyle: 'dashed',
  },
  photoPreview: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  photoPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  photoPlaceholderText: {
    fontSize: 14,
    color: COLORS.gray,
    marginTop: 8,
  },
  requirementsBox: {
    backgroundColor: COLORS.veryLightGray,
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  requirementsTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.dark,
    marginBottom: 12,
  },
  requirementItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 8,
  },
  requirementText: {
    fontSize: 14,
    color: COLORS.darkGray,
  },
  exampleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    gap: 8,
  },
  exampleButtonText: {
    fontSize: 15,
    color: COLORS.primary,
    fontWeight: '500',
  },
  warningBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.warningLight,
    padding: 12,
    borderRadius: 10,
    marginBottom: 20,
    gap: 10,
  },
  warningText: {
    fontSize: 13,
    color: COLORS.darkGray,
    flex: 1,
  },
  photoButtons: {
    marginBottom: 16,
  },
  takePhotoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
  },
  takePhotoButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.white,
  },
  submitButton: {
    flex: 1,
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
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalContent: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 24,
    width: '100%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.dark,
    textAlign: 'center',
    marginBottom: 20,
  },
  exampleImageContainer: {
    backgroundColor: COLORS.veryLightGray,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 20,
  },
  exampleImage: {
    width: '100%',
    height: 200,
    borderRadius: 8,
  },
  exampleImageText: {
    fontSize: 14,
    color: COLORS.gray,
    textAlign: 'center',
    marginTop: 16,
    lineHeight: 20,
  },
  modalCloseButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  modalCloseText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.white,
  },
});
