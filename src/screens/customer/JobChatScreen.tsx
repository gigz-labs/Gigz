import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRoute, RouteProp } from '@react-navigation/native';
import { CustomerStackParamList } from '../../navigation/CustomerNavigator';
import { Ionicons } from '@expo/vector-icons';

type JobChatRouteProp = RouteProp<CustomerStackParamList, 'JobChat'>;

export default function JobChatScreen() {
  const route = useRoute<JobChatRouteProp>();
  const { jobId, workerId } = route.params;

  return (
    <View style={styles.container}>
      <View style={styles.iconContainer}>
        <Ionicons name="chatbubbles-outline" size={80} color="#007AFF" />
      </View>
      <Text style={styles.title}>Chat Coming Soon</Text>
      <Text style={styles.subtitle}>
        This feature is currently under development.
      </Text>
      <Text style={styles.detailText}>Job ID: {jobId}</Text>
      <Text style={styles.detailText}>Worker ID: {workerId}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  iconContainer: {
    marginBottom: 24,
    opacity: 0.6,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
  },
  detailText: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
});
