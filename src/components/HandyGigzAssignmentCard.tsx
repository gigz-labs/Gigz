import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

type Status = 'required' | 'in_progress' | 'certified';

interface HandyGigzAssignmentCardProps {
  onPress: () => void;
  status?: Status;
  progress?: number;
}

export default function HandyGigzAssignmentCard({
  onPress,
  status = 'required',
  progress = 0,
}: HandyGigzAssignmentCardProps) {
  const getStatusConfig = () => {
    switch (status) {
      case 'required':
        return {
          label: 'Optional',
          color: '#FF9500',
          backgroundColor: '#FFF4E5',
          ctaText: 'Start',
          progressPercent: 0,
        };
      case 'in_progress':
        return {
          label: 'In Progress',
          color: '#FF9500',
          backgroundColor: '#FFF4E5',
          ctaText: 'Continue',
          progressPercent: progress,
        };
      case 'certified':
        return {
          label: 'Certified',
          color: '#34C759',
          backgroundColor: '#E5F8EA',
          ctaText: 'Review',
          progressPercent: 100,
        };
    }
  };

  const statusConfig = getStatusConfig();

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.cardContent}>
        {/* Left side: Icon and Text */}
        <View style={styles.leftContent}>
          <View style={styles.iconContainer}>
            <Ionicons name="construct" size={28} color="#FF9500" />
          </View>
          <View style={styles.textContainer}>
            <Text style={styles.title}>Handy Gigz Certification</Text>
            <Text style={styles.subtitle}>
              Unlock Furniture Assembly & Handyman jobs with this advanced certification.
            </Text>
          </View>
        </View>

        {/* Right side: Status pill */}
        <View
          style={[
            styles.statusPill,
            { backgroundColor: statusConfig.backgroundColor },
          ]}
        >
          <Text style={[styles.statusText, { color: statusConfig.color }]}>
            {statusConfig.label}
          </Text>
        </View>
      </View>

      {/* Job types preview */}
      <View style={styles.jobTypesContainer}>
        <View style={styles.jobTypeTag}>
          <Ionicons name="construct-outline" size={14} color="#666" />
          <Text style={styles.jobTypeText}>Furniture Assembly</Text>
        </View>
        <View style={styles.jobTypeTag}>
          <Ionicons name="hammer-outline" size={14} color="#666" />
          <Text style={styles.jobTypeText}>Handyman</Text>
        </View>
      </View>

      {/* Progress bar */}
      <View style={styles.progressContainer}>
        <View style={styles.progressBarBackground}>
          <View
            style={[
              styles.progressBarFill,
              { width: `${statusConfig.progressPercent}%` },
            ]}
          />
        </View>
        <Text style={styles.progressText}>
          {statusConfig.progressPercent}% Complete
        </Text>
      </View>

      {/* CTA */}
      <View style={styles.ctaContainer}>
        <Text style={styles.ctaText}>{statusConfig.ctaText}</Text>
        <Ionicons name="chevron-forward" size={18} color="#FF9500" />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginHorizontal: 20,
    marginVertical: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#FFE0C0',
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
    backgroundColor: '#FFF8F0',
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
    color: '#000',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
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
  jobTypesContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  jobTypeTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 6,
  },
  jobTypeText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  progressContainer: {
    marginBottom: 16,
  },
  progressBarBackground: {
    height: 8,
    backgroundColor: '#E5E5EA',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#FF9500',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 13,
    color: '#666',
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
    color: '#FF9500',
    marginRight: 4,
  },
});
