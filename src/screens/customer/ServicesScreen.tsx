import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

const SERVICES = [
  { id: '1', name: 'Moving Help', icon: 'cube-outline', description: 'Heavy lifting & moving' },
  { id: '2', name: 'Furniture Assembly', icon: 'construct-outline', description: 'Build & assemble furniture' },
  { id: '3', name: 'Yard Work', icon: 'leaf-outline', description: 'Lawn care & gardening' },
  { id: '4', name: 'Cleaning', icon: 'sparkles-outline', description: 'Home & office cleaning' },
  { id: '5', name: 'Delivery', icon: 'car-outline', description: 'Pick up & delivery' },
  { id: '6', name: 'Handyman', icon: 'hammer-outline', description: 'General repairs & fixes' },
  { id: '7', name: 'Packing', icon: 'archive-outline', description: 'Packing & organizing' },
  { id: '8', name: 'Event Help', icon: 'people-outline', description: 'Event setup & staffing' },
];

export default function ServicesScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Services</Text>
        <Text style={styles.subtitle}>What do you need help with?</Text>
      </View>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.grid}>
        {SERVICES.map((service) => (
          <TouchableOpacity key={service.id} style={styles.serviceCard} activeOpacity={0.7}>
            <View style={styles.iconContainer}>
              <Ionicons name={service.icon as any} size={32} color="#000" />
            </View>
            <Text style={styles.serviceName}>{service.name}</Text>
            <Text style={styles.serviceDescription}>{service.description}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#000',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginTop: 4,
  },
  scrollView: {
    flex: 1,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 12,
    paddingBottom: 100,
  },
  serviceCard: {
    width: '46%',
    backgroundColor: '#F8F8F8',
    borderRadius: 16,
    padding: 20,
    margin: '2%',
    alignItems: 'center',
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  serviceName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    textAlign: 'center',
    marginBottom: 4,
  },
  serviceDescription: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
});
