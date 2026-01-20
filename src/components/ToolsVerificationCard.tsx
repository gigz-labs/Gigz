import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/colors';

type VerificationStatus = 'none' | 'pending' | 'approved' | 'rejected';

interface ToolsVerificationCardProps {
  onPress: () => void;
  hasBasicKit: boolean;
  hasHandyKit: boolean;
  verificationStatus: VerificationStatus;
  rejectionReason?: string;
  toolsCount?: number;
}

export default function ToolsVerificationCard({
  onPress,
  hasBasicKit,
  hasHandyKit,
  verificationStatus,
  rejectionReason,
  toolsCount,
}: ToolsVerificationCardProps) {
  const getStatusConfig = () => {
    // Check if there's a pending submission (toolsCount > 0 but no kit yet)
    const hasPendingSubmission = verificationStatus === 'pending';
    const hasTools = hasBasicKit || hasHandyKit || (toolsCount && toolsCount > 0);

    if (!hasTools && verificationStatus === 'none') {
      return {
        label: 'Not Started',
        color: COLORS.gray,
        backgroundColor: COLORS.veryLightGray,
        ctaText: 'Get Started',
        showBonus: false,
        subtitle: 'Verify your tools to earn +$2/hr bonus.',
      };
    }

    switch (verificationStatus) {
      case 'none':
        return {
          label: 'Not Verified',
          color: COLORS.warning,
          backgroundColor: COLORS.warningLight,
          ctaText: 'Verify Tools',
          showBonus: false,
          subtitle: 'Upload a photo to verify your tools.',
        };
      case 'pending':
        return {
          label: 'Pending Review',
          color: COLORS.warning,
          backgroundColor: COLORS.warningLight,
          ctaText: 'View Status',
          showBonus: false,
          subtitle: 'Your submission is being reviewed.',
        };
      case 'approved':
        return {
          label: 'Approved',
          color: COLORS.success,
          backgroundColor: COLORS.successLight,
          ctaText: 'View Details',
          showBonus: true,
          subtitle: 'Your tools have been verified!',
        };
      case 'rejected':
        return {
          label: 'Rejected',
          color: COLORS.error,
          backgroundColor: COLORS.errorLight,
          ctaText: 'Resubmit',
          showBonus: false,
          subtitle: 'Please address the issue and resubmit.',
        };
    }
  };

  const statusConfig = getStatusConfig();
  const toolType = hasHandyKit ? 'Handy GigzKit' : hasBasicKit ? 'Basic GigzKit' : null;

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.cardContent}>
        <View style={styles.leftContent}>
          <View style={styles.iconContainer}>
            <Ionicons name="construct" size={28} color={COLORS.basicTools} />
          </View>
          <View style={styles.textContainer}>
            <Text style={styles.title}>Tool Verification</Text>
            <Text style={styles.subtitle}>{statusConfig.subtitle}</Text>
          </View>
        </View>

        <View style={[styles.statusPill, { backgroundColor: statusConfig.backgroundColor }]}>
          <Text style={[styles.statusText, { color: statusConfig.color }]}>
            {statusConfig.label}
          </Text>
        </View>
      </View>

      {/* Rejection Reason */}
      {verificationStatus === 'rejected' && rejectionReason && (
        <View style={styles.rejectionContainer}>
          <Ionicons name="alert-circle" size={16} color={COLORS.error} />
          <Text style={styles.rejectionText} numberOfLines={2}>
            {rejectionReason}
          </Text>
        </View>
      )}

      {/* Current tool status - show when approved */}
      {toolType && verificationStatus === 'approved' && (
        <View style={styles.toolsContainer}>
          <View style={styles.toolTag}>
            <Ionicons
              name={hasHandyKit ? "hammer" : "construct"}
              size={14}
              color={COLORS.success}
            />
            <Text style={styles.toolText}>{toolType}</Text>
            <Ionicons name="checkmark-circle" size={14} color={COLORS.success} />
          </View>
        </View>
      )}

      {/* Pending submission info */}
      {verificationStatus === 'pending' && toolsCount && toolsCount > 0 && (
        <View style={styles.pendingInfo}>
          <Ionicons name="time-outline" size={14} color={COLORS.warning} />
          <Text style={styles.pendingText}>{toolsCount} tools submitted</Text>
        </View>
      )}

      {/* Bonus indicator */}
      {statusConfig.showBonus && (
        <View style={styles.bonusContainer}>
          <Ionicons name="cash" size={16} color={COLORS.success} />
          <Text style={styles.bonusText}>+$2/hr bonus active</Text>
        </View>
      )}

      {/* CTA */}
      <View style={styles.ctaContainer}>
        <Text style={[styles.ctaText, { color: COLORS.basicTools }]}>{statusConfig.ctaText}</Text>
        <Ionicons name="chevron-forward" size={18} color={COLORS.basicTools} />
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
    borderColor: COLORS.lightGray,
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
  rejectionContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: COLORS.errorLight,
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
    gap: 8,
  },
  rejectionText: {
    fontSize: 13,
    color: COLORS.error,
    flex: 1,
    fontStyle: 'italic',
  },
  toolsContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  toolTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.successLight,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 6,
  },
  toolText: {
    fontSize: 12,
    color: COLORS.success,
    fontWeight: '600',
  },
  pendingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 12,
  },
  pendingText: {
    fontSize: 13,
    color: COLORS.warning,
    fontWeight: '500',
  },
  bonusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.successLight,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 8,
    marginBottom: 12,
  },
  bonusText: {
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
