import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import GigzReadyAssignmentCard from '../../components/GigzReadyAssignmentCard';
import HandyGigzAssignmentCard from '../../components/HandyGigzAssignmentCard';
import { WorkerStackParamList } from '../../navigation/WorkerNavigator';
import { useGigzReadyStatus } from '../../hooks/useGigzReadyStatus';
import { useHandyGigzStatus } from '../../hooks/useHandyGigzStatus';

type NavigationProp = NativeStackNavigationProp<WorkerStackParamList>;

export default function WorkerGigzLabsScreen() {
  const navigation = useNavigation<NavigationProp>();
  const { status: gigzReadyStatus, progress: gigzReadyProgress } = useGigzReadyStatus();
  const { status: handyGigzStatus, progress: handyGigzProgress } = useHandyGigzStatus();

  const handleGigzReadyPress = () => {
    navigation.navigate('GigzReady');
  };

  const handleHandyGigzPress = () => {
    navigation.navigate('HandyGigz');
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <View style={styles.iconContainer}>
            <Ionicons name="flask" size={48} color="#007AFF" />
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

        {/* Section: Optional Certifications */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Skill Certifications</Text>
          <Text style={styles.sectionSubtitle}>Unlock specialized job types</Text>
        </View>
        <HandyGigzAssignmentCard
          onPress={handleHandyGigzPress}
          status={handyGigzStatus}
          progress={handyGigzProgress}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  scrollContent: {
    paddingTop: 20,
    paddingBottom: 100, // Account for absolute-positioned tab bar (85px height + extra padding)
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
    backgroundColor: '#F0F7FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 8,
  },
  description: {
    fontSize: 15,
    color: '#666',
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
    color: '#000',
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
});
