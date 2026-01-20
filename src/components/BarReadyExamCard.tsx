import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/colors';

interface BarReadyExamCardProps {
  onPress: () => void;
  examPassed: boolean;
  attempts: number;
  lastScore?: number;
}

export default function BarReadyExamCard({
  onPress,
  examPassed,
  attempts,
  lastScore,
}: BarReadyExamCardProps) {
  const getStatusConfig = () => {
    if (examPassed) {
      return {
        label: 'Passed',
        color: COLORS.success,
        backgroundColor: COLORS.successLight,
        ctaText: 'View Certificate',
      };
    }

    if (attempts > 0) {
      return {
        label: `Attempt ${attempts}`,
        color: COLORS.warning,
        backgroundColor: COLORS.warningLight,
        ctaText: 'Retry Exam',
      };
    }

    return {
      label: 'Not Started',
      color: COLORS.gray,
      backgroundColor: COLORS.veryLightGray,
      ctaText: 'Start Exam',
    };
  };

  const statusConfig = getStatusConfig();

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.cardContent}>
        <View style={styles.leftContent}>
          <View style={styles.iconContainer}>
            <Ionicons name="beer" size={28} color={COLORS.barReady} />
          </View>
          <View style={styles.textContainer}>
            <Text style={styles.title}>Bar Ready Exam</Text>
            <Text style={styles.subtitle}>
              Test your bartending knowledge and cocktail skills.
            </Text>
          </View>
        </View>

        <View style={[styles.statusPill, { backgroundColor: statusConfig.backgroundColor }]}>
          <Text style={[styles.statusText, { color: statusConfig.color }]}>
            {statusConfig.label}
          </Text>
        </View>
      </View>

      {/* Requirements info */}
      <View style={styles.requirementsContainer}>
        <View style={styles.requirementItem}>
          <Ionicons name="wine" size={16} color={COLORS.smartServe} />
          <Text style={styles.requirementText}>Requires SmartServe license</Text>
        </View>
      </View>

      {/* Last attempt score */}
      {!examPassed && attempts > 0 && lastScore !== undefined && (
        <View style={styles.scoreContainer}>
          <Text style={styles.scoreLabel}>Last Score:</Text>
          <Text style={[styles.scoreValue, { color: lastScore >= 80 ? COLORS.success : COLORS.error }]}>
            {lastScore}%
          </Text>
          <Text style={styles.passingNote}>(80% required to pass)</Text>
        </View>
      )}

      {/* What it unlocks */}
      <View style={styles.unlocksContainer}>
        <Ionicons name="lock-open-outline" size={16} color={COLORS.gray} />
        <Text style={styles.unlocksText}>Unlocks premium Bartender jobs</Text>
      </View>

      {/* Passed indicator */}
      {examPassed && (
        <View style={styles.passedContainer}>
          <Ionicons name="checkmark-circle" size={20} color={COLORS.success} />
          <Text style={styles.passedText}>You're Bar Ready!</Text>
        </View>
      )}

      {/* CTA */}
      <View style={styles.ctaContainer}>
        <Text style={[styles.ctaText, { color: COLORS.barReady }]}>{statusConfig.ctaText}</Text>
        <Ionicons name="chevron-forward" size={18} color={COLORS.barReady} />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 20,
    marginHorizontal: 20,
    marginVertical: 12,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#E8D4FF',
  },
  cardContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  leftContent: {
    flexDirection: 'row',
    flex: 1,
    marginRight: 12,
  },
  iconContainer: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#F8F0FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.dark,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.gray,
    lineHeight: 20,
  },
  statusPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '700',
  },
  requirementsContainer: {
    marginBottom: 12,
  },
  requirementItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  requirementText: {
    fontSize: 13,
    color: COLORS.gray,
  },
  scoreContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.veryLightGray,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 8,
    marginBottom: 12,
  },
  scoreLabel: {
    fontSize: 13,
    color: COLORS.gray,
  },
  scoreValue: {
    fontSize: 15,
    fontWeight: '700',
  },
  passingNote: {
    fontSize: 12,
    color: COLORS.gray,
    fontStyle: 'italic',
  },
  unlocksContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  unlocksText: {
    fontSize: 13,
    color: COLORS.gray,
  },
  passedContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.successLight,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 8,
    marginBottom: 12,
  },
  passedText: {
    fontSize: 14,
    color: COLORS.success,
    fontWeight: '600',
  },
  ctaContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  ctaText: {
    fontSize: 15,
    fontWeight: '700',
    marginRight: 4,
  },
});
