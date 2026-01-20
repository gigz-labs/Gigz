import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../constants/colors';

interface CategorySectionProps {
  title: string;
  icon: keyof typeof Ionicons.glyphMap;
  children: React.ReactNode;
  onInfoPress?: () => void;
  badge?: string;
  rateRange?: string;
  collapsed?: boolean;
  onToggle?: () => void;
}

export function CategorySection({
  title,
  icon,
  children,
  onInfoPress,
  badge,
  rateRange,
  collapsed,
  onToggle,
}: CategorySectionProps) {
  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.header}
        onPress={onToggle}
        activeOpacity={onToggle ? 0.7 : 1}
        disabled={!onToggle}
      >
        <View style={styles.titleContainer}>
          <View style={styles.iconWrapper}>
            <Ionicons name={icon} size={20} color={COLORS.primary} />
          </View>
          <View style={styles.titleWrapper}>
            <Text style={styles.title}>{title}</Text>
            {rateRange && (
              <Text style={styles.rateRange}>{rateRange}</Text>
            )}
          </View>
          {badge && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{badge}</Text>
            </View>
          )}
        </View>
        <View style={styles.actions}>
          {onInfoPress && (
            <TouchableOpacity
              onPress={onInfoPress}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons name="information-circle-outline" size={22} color={COLORS.gray} />
            </TouchableOpacity>
          )}
          {onToggle && (
            <Ionicons
              name={collapsed ? 'chevron-down' : 'chevron-up'}
              size={22}
              color={COLORS.gray}
              style={styles.chevron}
            />
          )}
        </View>
      </TouchableOpacity>
      {!collapsed && <View style={styles.content}>{children}</View>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconWrapper: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  titleWrapper: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.dark,
  },
  rateRange: {
    fontSize: 12,
    color: COLORS.gray,
    marginTop: 2,
  },
  badge: {
    backgroundColor: COLORS.warning,
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginLeft: 8,
  },
  badgeText: {
    fontSize: 10,
    color: COLORS.white,
    fontWeight: '700',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  chevron: {
    marginLeft: 8,
  },
  content: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -6,
  },
});

export default CategorySection;
