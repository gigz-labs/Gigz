import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { WorkerStackParamList } from '../../navigation/WorkerNavigator';
import { Ionicons } from '@expo/vector-icons';

type CancellationDetailsRouteProp = RouteProp<WorkerStackParamList, 'CancellationDetails'>;
type NavigationProp = NativeStackNavigationProp<WorkerStackParamList, 'CancellationDetails'>;

export default function CancellationDetailsScreen() {
  const route = useRoute<CancellationDetailsRouteProp>();
  const navigation = useNavigation<NavigationProp>();
  const { job } = route.params;

  const handleDispute = () => {
    Alert.alert(
      'Submit Dispute',
      'Please contact support at support@gigz.com with your job details and reason for dispute.\n\nInclude:\n• Job ID: ' + job.id + '\n• Job Type: ' + job.typeOfWork + '\n• Date: ' + new Date(job.date).toLocaleDateString(),
      [{ text: 'OK' }]
    );
  };

  const handleGoHome = () => {
    navigation.navigate('WorkerTabs');
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.iconContainer}>
          <Ionicons name="close-circle" size={80} color="#FF3B30" />
        </View>

        <Text style={styles.title}>Job Cancelled</Text>
        <Text style={styles.subtitle}>
          The customer has cancelled this job
        </Text>

        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Job Type:</Text>
            <Text style={styles.infoValue}>{job.typeOfWork}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Duration:</Text>
            <Text style={styles.infoValue}>{job.durationOfWork} hours</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Your Earnings:</Text>
            <Text style={styles.infoValue}>${(job.priceBreakdown?.base || 0).toFixed(2)}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Cancelled At:</Text>
            <Text style={styles.infoValue}>
              {job.cancelledAt ? new Date(job.cancelledAt).toLocaleString() : new Date().toLocaleString()}
            </Text>
          </View>
        </View>

        <View style={styles.messageCard}>
          <Ionicons name="information-circle" size={24} color="#666" />
          <Text style={styles.messageText}>
            The customer changed their mind and cancelled this job. You were on your way but they no longer need help.
          </Text>
        </View>

        <View style={styles.noteCard}>
          <Text style={styles.noteTitle}>What does this mean?</Text>
          <Text style={styles.noteText}>
            • You won't be paid for this job{'\n'}
            • This doesn't affect your rating{'\n'}
            • You can continue accepting new jobs{'\n'}
            • If you believe this was unfair, you can dispute
          </Text>
        </View>

        <TouchableOpacity style={styles.disputeButton} onPress={handleDispute}>
          <Ionicons name="flag-outline" size={20} color="#FF9500" />
          <Text style={styles.disputeButtonText}>Submit a Dispute</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.homeButton} onPress={handleGoHome}>
          <Text style={styles.homeButtonText}>Return to Home</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  content: {
    padding: 20,
    alignItems: 'center',
  },
  iconContainer: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: '#FFF3F0',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 30,
    textAlign: 'center',
  },
  infoCard: {
    width: '100%',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  infoLabel: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 14,
    color: '#000',
    fontWeight: '600',
  },
  messageCard: {
    width: '100%',
    backgroundColor: '#FFF8E1',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  messageText: {
    flex: 1,
    fontSize: 14,
    color: '#666',
    marginLeft: 12,
    lineHeight: 20,
  },
  noteCard: {
    width: '100%',
    backgroundColor: '#E3F2FD',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
  },
  noteTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginBottom: 8,
  },
  noteText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 22,
  },
  disputeButton: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF8E1',
    paddingVertical: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#FF9500',
  },
  disputeButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FF9500',
    marginLeft: 8,
  },
  homeButton: {
    width: '100%',
    backgroundColor: '#000',
    paddingVertical: 16,
    borderRadius: 12,
    marginBottom: 20,
  },
  homeButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    textAlign: 'center',
  },
});
