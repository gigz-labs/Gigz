import React from 'react';
import { TouchableOpacity, View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../constants/colors';

interface ServiceCardProps {
  name: string;
  icon: keyof typeof Ionicons.glyphMap;
  selected: boolean;
  onPress: () => void;
  onInfoPress?: () => void;
  disabled?: boolean;
  badge?: string;
  hourlyRate?: number;
}

export function ServiceCard({
  name,
  icon,
  selected,
  onPress,
  onInfoPress,
  disabled,
  badge,
  hourlyRate,
}: ServiceCardProps) {
  return (
    <TouchableOpacity
      style={[
        styles.card,
        selected && styles.cardSelected,
        disabled && styles.cardDisabled,
      ]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.7}
    >
      <View style={styles.iconContainer}>
        <Ionicons
          name={icon}
          size={28}
          color={selected ? COLORS.primary : disabled ? COLORS.lightGray : COLORS.dark}
        />
        {badge && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{badge}</Text>
          </View>
        )}
      </View>
      <Text
        style={[
          styles.name,
          selected && styles.nameSelected,
          disabled && styles.nameDisabled,
        ]}
        numberOfLines={2}
      >
        {name}
      </Text>
      {hourlyRate && (
        <Text style={[styles.rate, selected && styles.rateSelected]}>
          ${hourlyRate}/hr
        </Text>
      )}
      {selected && (
        <View style={styles.checkmark}>
          <Ionicons name="checkmark-circle" size={20} color={COLORS.primary} />
        </View>
      )}
      {onInfoPress && (
        <TouchableOpacity
          style={styles.infoButton}
          onPress={onInfoPress}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Ionicons name="information-circle-outline" size={18} color={COLORS.gray} />
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 100,
    height: 110,
    backgroundColor: COLORS.veryLightGray,
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
    margin: 6,
  },
  cardSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryLight,
  },
  cardDisabled: {
    opacity: 0.5,
  },
  iconContainer: {
    marginBottom: 8,
  },
  badge: {
    position: 'absolute',
    top: -5,
    right: -10,
    backgroundColor: COLORS.warning,
    borderRadius: 8,
    paddingHorizontal: 4,
    paddingVertical: 1,
  },
  badgeText: {
    fontSize: 8,
    color: COLORS.white,
    fontWeight: '700',
  },
  name: {
    fontSize: 11,
    color: COLORS.dark,
    textAlign: 'center',
    fontWeight: '500',
  },
  nameSelected: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  nameDisabled: {
    color: COLORS.lightGray,
  },
  rate: {
    fontSize: 10,
    color: COLORS.gray,
    marginTop: 2,
  },
  rateSelected: {
    color: COLORS.primary,
  },
  checkmark: {
    position: 'absolute',
    top: 6,
    right: 6,
  },
  infoButton: {
    position: 'absolute',
    bottom: 6,
    right: 6,
  },
});

export default ServiceCard;
