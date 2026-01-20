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
}

export default function ToolsVerificationCard({
  onPress,
  hasBasicKit,
  hasHandyKit,
  verificationStatus,
}: ToolsVerificationCardProps) {
  const getStatusConfig = () => {
    // If no tools claimed, show "Not Applicable"
    if (!hasBasicKit && !hasHandyKit) {
      return {
        label: 'Not Claimed',
        color: COLORS.gray,
        backgroundColor: COLORS.veryLightGray,
        ctaText: 'Add Tools',
        showBonus: false,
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
        };
      case 'pending':
        return {
          label: 'Under Review',
          color: COLORS.warning,
          backgroundColor: COLORS.warningLight,
          ctaText: 'View Status',
          showBonus: false,
        };
      case 'approved':
        return {
          label: 'Verified',
          color: COLORS.success,
          backgroundColor: COLORS.successLight,
          ctaText: 'View Details',
          showBonus: true,
        };
      case 'rejected':
        return {
          label: 'Rejected',
          color: COLORS.error,
          backgroundColor: COLORS.errorLight,
          ctaText: 'Resubmit',
          showBonus: false,
        };
    }
  };

  const statusConfig = getStatusConfig();
  const toolType = hasHandyKit ? 'Handy GigzKit' : hasBasicKit ? 'Basic GigzKit' : 'No Tools';

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.cardContent}>
        <View style={styles.leftContent}>
          <View style={styles.iconContainer}>
            <Ionicons name="construct" size={28} color={COLORS.basicTools} />
          </View>
          <View style={styles.textContainer}>
            <Text style={styles.title}>Tool Verification</Text>
            <Text style={styles.subtitle}>
              {hasBasicKit || hasHandyKit
                ? `Verify your ${toolType} to earn bonus pay.`
                : 'Claim tools during onboarding to earn +$2/hr.'}
            </Text>
          </View>
        </View>

        <View style={[styles.statusPill, { backgroundColor: statusConfig.backgroundColor }]}>
          <Text style={[styles.statusText, { color: statusConfig.color }]}>
            {statusConfig.label}
          </Text>
        </View>
      </View>

      {/* Current tool status */}
      {(hasBasicKit || hasHandyKit) && (
        <View style={styles.toolsContainer}>
          {hasBasicKit && (
            <View style={styles.toolTag}>
              <Ionicons name="construct-outline" size={14} color={COLORS.darkGray} />
              <Text style={styles.toolText}>Basic Kit</Text>
              {hasBasicKit && verificationStatus === 'approved' && (
                <Ionicons name="checkmark-circle" size={14} color={COLORS.success} />
              )}
            </View>
          )}
          {hasHandyKit && (
            <View style={styles.toolTag}>
              <Ionicons name="hammer-outline" size={14} color={COLORS.darkGray} />
              <Text style={styles.toolText}>Handy Kit</Text>
              {hasHandyKit && verificationStatus === 'approved' && (
                <Ionicons name="checkmark-circle" size={14} color={COLORS.success} />
              )}
            </View>
          )}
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
  toolsContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  toolTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.veryLightGray,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 6,
  },
  toolText: {
    fontSize: 12,
    color: COLORS.darkGray,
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
