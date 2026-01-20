import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../../context/AuthContext';
import { updateWorker } from '../../../services/database';
import { COLORS } from '../../../constants/colors';
import { calculateWorkerTier, calculateWorkerBadges } from '../../../services/tierCalculation';
import { Worker } from '../../../types';

interface Props {
  onComplete: () => void;
  onBack: () => void;
}

export default function OnboardingCompleteScreen({ onComplete, onBack }: Props) {
  const { user, userProfile } = useAuth();
  const [loading, setLoading] = useState(false);

  const handleComplete = async () => {
    if (!user) {
      Alert.alert('Error', 'User not found');
      return;
    }

    setLoading(true);
    try {
      // Calculate initial tier and badges
      const worker = userProfile as Worker;
      const tier = calculateWorkerTier(worker);
      const badges = calculateWorkerBadges(worker);

      await updateWorker(user.uid, {
        onboardingComplete: true,
        onboardingStep: 'complete',
        tier,
        badges,
      });
      onComplete();
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to complete setup');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={COLORS.dark} />
        </TouchableOpacity>
        <View style={styles.progressContainer}>
          <View style={[styles.progressDot, styles.progressDotComplete]} />
          <View style={[styles.progressDot, styles.progressDotComplete]} />
          <View style={[styles.progressDot, styles.progressDotActive]} />
        </View>
        <View style={styles.spacer} />
      </View>

      <View style={styles.content}>
        <View style={styles.iconContainer}>
          <View style={styles.iconBackground}>
            <Ionicons name="checkmark-circle" size={80} color={COLORS.success} />
          </View>
        </View>

        <Text style={styles.title}>You're almost ready!</Text>
        <Text style={styles.subtitle}>
          Just one more step before you can start accepting jobs.
        </Text>

        <View style={styles.nextStepCard}>
          <View style={styles.stepIconContainer}>
            <Ionicons name="ribbon" size={32} color={COLORS.primary} />
          </View>
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Complete Gigz Ready</Text>
            <Text style={styles.stepDescription}>
              A quick safety course and exam to ensure you're prepared for the job. Takes about 15 minutes.
            </Text>
          </View>
        </View>

        <View style={styles.benefitsList}>
          <Text style={styles.benefitsTitle}>After completing Gigz Ready, you can:</Text>

          <View style={styles.benefitItem}>
            <Ionicons name="flash" size={20} color={COLORS.success} />
            <Text style={styles.benefitText}>Accept instant job requests</Text>
          </View>

          <View style={styles.benefitItem}>
            <Ionicons name="calendar" size={20} color={COLORS.success} />
            <Text style={styles.benefitText}>Browse and claim jobs from GigzPool</Text>
          </View>

          <View style={styles.benefitItem}>
            <Ionicons name="cash" size={20} color={COLORS.success} />
            <Text style={styles.benefitText}>Start earning money immediately</Text>
          </View>
        </View>
      </View>

      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.completeButton}
          onPress={handleComplete}
          disabled={loading}
        >
          <Text style={styles.completeButtonText}>
            {loading ? 'Setting up...' : 'Continue to Gigz Ready'}
          </Text>
          <Ionicons name="arrow-forward" size={20} color={COLORS.white} />
        </TouchableOpacity>
      </View>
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
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  progressDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.lightGray,
  },
  progressDotActive: {
    backgroundColor: COLORS.primary,
    width: 24,
  },
  progressDotComplete: {
    backgroundColor: COLORS.success,
  },
  spacer: {
    width: 40,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  iconContainer: {
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 24,
  },
  iconBackground: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: COLORS.successLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.dark,
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: COLORS.gray,
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 22,
  },
  nextStepCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.primaryLight,
    padding: 16,
    borderRadius: 16,
    marginBottom: 24,
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  stepIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  stepContent: {
    flex: 1,
  },
  stepTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.dark,
    marginBottom: 4,
  },
  stepDescription: {
    fontSize: 14,
    color: COLORS.darkGray,
    lineHeight: 20,
  },
  benefitsList: {
    backgroundColor: COLORS.veryLightGray,
    padding: 20,
    borderRadius: 16,
  },
  benefitsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.dark,
    marginBottom: 16,
  },
  benefitItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 12,
  },
  benefitText: {
    fontSize: 15,
    color: COLORS.darkGray,
  },
  footer: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: COLORS.lightGray,
  },
  completeButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 16,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  completeButtonText: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: '600',
  },
});
