import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StepComponentProps } from '../types';

export default function InfoStep({ step, onContinue }: StepComponentProps) {
  const getVisualIcon = () => {
    switch (step.visual) {
      case 'intro':
        return 'ribbon';
      case 'safety':
        return 'shield-checkmark';
      case 'communication':
        return 'chatbubbles';
      case 'professionalism':
        return 'briefcase';
      case 'integrity':
        return 'heart';
      case 'quality':
        return 'star';
      case 'service':
        return 'people';
      case 'trophy':
        return 'trophy';
      default:
        return 'information-circle';
    }
  };

  return (
    <View style={styles.container}>
      {/* Scrollable Content */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          {step.visual && (
            <View style={styles.iconContainer}>
              <Ionicons name={getVisualIcon()} size={64} color="#007AFF" />
            </View>
          )}

          {step.title && <Text style={styles.title}>{step.title}</Text>}
          {step.body && <Text style={styles.body}>{step.body}</Text>}

          {step.xp && (
            <View style={styles.xpBadge}>
              <Ionicons name="star" size={16} color="#FF9500" />
              <Text style={styles.xpText}>+{step.xp} XP</Text>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Continue Button */}
      <TouchableOpacity
        style={styles.button}
        onPress={onContinue}
        activeOpacity={0.8}
      >
        <Text style={styles.buttonText}>Continue</Text>
        <Ionicons name="arrow-forward" size={20} color="#fff" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 24,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  content: {
    alignItems: 'center',
  },
  iconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#F0F7FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 32,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#000',
    marginBottom: 16,
    textAlign: 'center',
  },
  body: {
    fontSize: 17,
    color: '#666',
    lineHeight: 26,
    textAlign: 'center',
    marginBottom: 24,
    paddingHorizontal: 16,
  },
  xpBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF4E5',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },
  xpText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FF9500',
  },
  button: {
    flexDirection: 'row',
    backgroundColor: '#007AFF',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonText: {
    fontSize: 17,
    fontWeight: '700',
    color: '#fff',
  },
});
