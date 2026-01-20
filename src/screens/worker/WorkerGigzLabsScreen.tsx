import React from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import GigzReadyAssignmentCard from '../../components/GigzReadyAssignmentCard';
import HandyGigzAssignmentCard from '../../components/HandyGigzAssignmentCard';
import ToolsVerificationCard from '../../components/ToolsVerificationCard';
import CertificationUploadCard from '../../components/CertificationUploadCard';
import BarReadyExamCard from '../../components/BarReadyExamCard';
import { WorkerStackParamList } from '../../navigation/WorkerNavigator';
import { useGigzReadyStatus } from '../../hooks/useGigzReadyStatus';
import { useHandyGigzStatus } from '../../hooks/useHandyGigzStatus';
import { useAuth } from '../../context/AuthContext';
import { Worker } from '../../types';
import { COLORS } from '../../constants/colors';

type NavigationProp = NativeStackNavigationProp<WorkerStackParamList>;

export default function WorkerGigzLabsScreen() {
  const navigation = useNavigation<NavigationProp>();
  const { userProfile } = useAuth();
  const worker = userProfile as Worker | null;
  const { status: gigzReadyStatus, progress: gigzReadyProgress } = useGigzReadyStatus();
  const { status: handyGigzStatus, progress: handyGigzProgress } = useHandyGigzStatus();

  const handleGigzReadyPress = () => {
    navigation.navigate('GigzReady');
  };

  const handleHandyGigzPress = () => {
    navigation.navigate('HandyGigz');
  };

  const handleToolsVerificationPress = () => {
    // TODO: Navigate to tools verification screen
    Alert.alert(
      'Tool Verification',
      'Upload photos of your tools to verify ownership and earn the $2/hr bonus.',
      [{ text: 'OK' }]
    );
  };

  const handleSmartServePress = () => {
    // TODO: Navigate to SmartServe upload screen
    Alert.alert(
      'SmartServe Upload',
      'Upload your SmartServe certificate to unlock hospitality jobs.',
      [{ text: 'OK' }]
    );
  };

  const handleForkliftPress = () => {
    // TODO: Navigate to Forklift certification upload screen
    Alert.alert(
      'Forklift Certification',
      'Upload your forklift operator certification to unlock forklift jobs.',
      [{ text: 'OK' }]
    );
  };

  const handleBarReadyPress = () => {
    // TODO: Navigate to BarReady exam screen
    if (worker?.certifications?.smartServe?.status !== 'approved') {
      Alert.alert(
        'SmartServe Required',
        'You need a verified SmartServe license before taking the Bar Ready exam.',
        [{ text: 'OK' }]
      );
      return;
    }
    Alert.alert(
      'Bar Ready Exam',
      'Test your bartending knowledge to unlock premium bartender jobs.',
      [{ text: 'OK' }]
    );
  };

  // Get worker data with defaults
  const hasBasicKit = worker?.tools?.hasBasicKit ?? false;
  const hasHandyKit = worker?.tools?.hasHandyKit ?? false;
  const toolsVerificationStatus = worker?.tools?.verificationStatus ?? 'none';
  const smartServeStatus = worker?.certifications?.smartServe?.status ?? 'none';
  const smartServeExpiry = worker?.certifications?.smartServe?.expiryDate;
  const forkliftStatus = worker?.certifications?.forklift?.status ?? 'none';
  const forkliftExpiry = worker?.certifications?.forklift?.expiryDate;
  const barReadyPassed = worker?.certifications?.barReady?.examPassed ?? false;
  const barReadyAttempts = worker?.certifications?.barReady?.attempts ?? 0;
  const barReadyLastScore = worker?.certifications?.barReady?.lastScore;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <View style={styles.iconContainer}>
            <Ionicons name="flask" size={48} color={COLORS.primary} />
          </View>
          <Text style={styles.title}>Gigz Labs</Text>
          <Text style={styles.description}>
            Complete certifications to unlock more job types and earn more.
          </Text>
        </View>

        {/* Section: Required Certifications */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Required Certification</Text>
        </View>
        <GigzReadyAssignmentCard
          onPress={handleGigzReadyPress}
          status={gigzReadyStatus}
          progress={gigzReadyProgress}
        />

        {/* Section: Tool & Kit Verification */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Tool Verification</Text>
          <Text style={styles.sectionSubtitle}>Verify your tools to earn +$2/hr</Text>
        </View>
        <ToolsVerificationCard
          onPress={handleToolsVerificationPress}
          hasBasicKit={hasBasicKit}
          hasHandyKit={hasHandyKit}
          verificationStatus={toolsVerificationStatus}
        />

        {/* Section: Skill Certifications */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Skill Certifications</Text>
          <Text style={styles.sectionSubtitle}>Unlock specialized job types</Text>
        </View>
        <HandyGigzAssignmentCard
          onPress={handleHandyGigzPress}
          status={handyGigzStatus}
          progress={handyGigzProgress}
        />

        {/* Section: License Uploads */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>License Uploads</Text>
          <Text style={styles.sectionSubtitle}>Upload official certifications</Text>
        </View>
        <CertificationUploadCard
          type="smartServe"
          onPress={handleSmartServePress}
          status={smartServeStatus}
          expiryDate={smartServeExpiry}
        />
        <CertificationUploadCard
          type="forklift"
          onPress={handleForkliftPress}
          status={forkliftStatus}
          expiryDate={forkliftExpiry}
        />

        {/* Section: Additional Exams */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Additional Exams</Text>
          <Text style={styles.sectionSubtitle}>Prove your specialized skills</Text>
        </View>
        <BarReadyExamCard
          onPress={handleBarReadyPress}
          examPassed={barReadyPassed}
          attempts={barReadyAttempts}
          lastScore={barReadyLastScore}
        />

        {/* Bottom padding for tab bar */}
        <View style={styles.bottomPadding} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    paddingTop: 20,
  },
  header: {
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.dark,
    marginBottom: 8,
  },
  description: {
    fontSize: 15,
    color: COLORS.gray,
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: 20,
  },
  sectionHeader: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.dark,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: COLORS.gray,
    marginTop: 4,
  },
  bottomPadding: {
    height: 100, // Account for absolute-positioned tab bar
  },
});
