import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/colors';

type CertificationStatus = 'none' | 'pending' | 'approved' | 'rejected';

type CertificationType = 'smartServe' | 'forklift';

interface CertificationUploadCardProps {
  type: CertificationType;
  onPress: () => void;
  status: CertificationStatus;
  expiryDate?: number;
}

const CERTIFICATION_CONFIG: Record<CertificationType, {
  title: string;
  subtitle: string;
  icon: string;
  color: string;
  bgColor: string;
  unlocksText: string;
}> = {
  smartServe: {
    title: 'SmartServe License',
    subtitle: 'Required for alcohol service jobs',
    icon: 'wine',
    color: COLORS.smartServe,
    bgColor: '#F5E6FF',
    unlocksText: 'Unlocks Bartender & Waitstaff jobs',
  },
  forklift: {
    title: 'Forklift Certification',
    subtitle: 'Provincial forklift operator license',
    icon: 'car',
    color: COLORS.forklift,
    bgColor: '#E8F8ED',
    unlocksText: 'Unlocks Forklift Driver jobs',
  },
};

export default function CertificationUploadCard({
  type,
  onPress,
  status,
  expiryDate,
}: CertificationUploadCardProps) {
  const config = CERTIFICATION_CONFIG[type];

  const getStatusConfig = () => {
    switch (status) {
      case 'none':
        return {
          label: 'Not Uploaded',
          color: COLORS.gray,
          backgroundColor: COLORS.veryLightGray,
          ctaText: 'Upload',
        };
      case 'pending':
        return {
          label: 'Under Review',
          color: COLORS.warning,
          backgroundColor: COLORS.warningLight,
          ctaText: 'View Status',
        };
      case 'approved':
        return {
          label: 'Verified',
          color: COLORS.success,
          backgroundColor: COLORS.successLight,
          ctaText: 'View Details',
        };
      case 'rejected':
        return {
          label: 'Rejected',
          color: COLORS.error,
          backgroundColor: COLORS.errorLight,
          ctaText: 'Resubmit',
        };
    }
  };

  const statusConfig = getStatusConfig();
  const isExpiringSoon = expiryDate && expiryDate - Date.now() < 30 * 24 * 60 * 60 * 1000; // 30 days

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.cardContent}>
        <View style={styles.leftContent}>
          <View style={[styles.iconContainer, { backgroundColor: config.bgColor }]}>
            <Ionicons name={config.icon as any} size={28} color={config.color} />
          </View>
          <View style={styles.textContainer}>
            <Text style={styles.title}>{config.title}</Text>
            <Text style={styles.subtitle}>{config.subtitle}</Text>
          </View>
        </View>

        <View style={[styles.statusPill, { backgroundColor: statusConfig.backgroundColor }]}>
          <Text style={[styles.statusText, { color: statusConfig.color }]}>
            {statusConfig.label}
          </Text>
        </View>
      </View>

      {/* What it unlocks */}
      <View style={styles.unlocksContainer}>
        <Ionicons name="lock-open-outline" size={16} color={COLORS.gray} />
        <Text style={styles.unlocksText}>{config.unlocksText}</Text>
      </View>

      {/* Expiry warning */}
      {status === 'approved' && isExpiringSoon && (
        <View style={styles.warningContainer}>
          <Ionicons name="warning" size={16} color={COLORS.warning} />
          <Text style={styles.warningText}>
            Expires soon - please renew
          </Text>
        </View>
      )}

      {/* CTA */}
      <View style={styles.ctaContainer}>
        <Text style={[styles.ctaText, { color: config.color }]}>{statusConfig.ctaText}</Text>
        <Ionicons name="chevron-forward" size={18} color={config.color} />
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
  warningContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.warningLight,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 8,
    marginBottom: 12,
  },
  warningText: {
    fontSize: 13,
    color: COLORS.warning,
    fontWeight: '500',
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
