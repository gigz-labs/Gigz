import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../../context/AuthContext';
import { updateWorker } from '../../../services/database';
import { COLORS } from '../../../constants/colors';
import { CATEGORY_ICONS, CATEGORY_TITLES, CATEGORY_DESCRIPTIONS } from '../../../constants/serviceIcons';
import {
  ServiceCategory,
  WorkerServiceCategories,
  AVAILABLE_SERVICES,
  StandardService,
  SkilledService,
  HospitalityService,
  QuickGigzService,
} from '../../../types';

interface Props {
  onNext: () => void;
  onBack: () => void;
}

// Map from ServiceCategory to WorkerServiceCategories key
type CategoryKeyMap = {
  standard: 'standardLabour';
  skilled: 'skilledLabour';
  hospitality: 'hospitality';
  quickGigz: 'quickGigz';
};

const CATEGORY_KEY_MAP: CategoryKeyMap = {
  standard: 'standardLabour',
  skilled: 'skilledLabour',
  hospitality: 'hospitality',
  quickGigz: 'quickGigz',
};

const CATEGORY_COLORS: Record<ServiceCategory, string> = {
  standard: COLORS.standardLabour,
  skilled: COLORS.skilledLabour,
  hospitality: COLORS.hospitality,
  quickGigz: COLORS.quickGigz,
};

const CATEGORY_LIGHT_COLORS: Record<ServiceCategory, string> = {
  standard: COLORS.standardLabourLight,
  skilled: COLORS.skilledLabourLight,
  hospitality: COLORS.hospitalityLight,
  quickGigz: COLORS.quickGigzLight,
};

export default function ServiceSelectionScreen({ onNext, onBack }: Props) {
  const { user } = useAuth();
  const [selectedCategories, setSelectedCategories] = useState<WorkerServiceCategories>({
    standardLabour: [],
    skilledLabour: [],
    hospitality: [],
    quickGigz: [],
  });
  const [loading, setLoading] = useState(false);

  const toggleService = (category: ServiceCategory, serviceName: string) => {
    const key = CATEGORY_KEY_MAP[category];
    setSelectedCategories((prev) => {
      const categoryServices = prev[key] as string[];
      if (categoryServices.includes(serviceName)) {
        return {
          ...prev,
          [key]: categoryServices.filter((s) => s !== serviceName),
        };
      } else {
        return {
          ...prev,
          [key]: [...categoryServices, serviceName],
        };
      }
    });
  };

  const getTotalSelected = () => {
    return (
      selectedCategories.standardLabour.length +
      selectedCategories.skilledLabour.length +
      selectedCategories.hospitality.length +
      selectedCategories.quickGigz.length
    );
  };

  const handleContinue = async () => {
    if (getTotalSelected() === 0) {
      Alert.alert('Select Services', 'Please select at least one service type to continue.');
      return;
    }

    if (!user) {
      Alert.alert('Error', 'User not found');
      return;
    }

    setLoading(true);
    try {
      await updateWorker(user.uid, {
        serviceCategories: selectedCategories,
        onboardingStep: 'services',
      });
      onNext();
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to save preferences');
    } finally {
      setLoading(false);
    }
  };

  const isServiceSelected = (category: ServiceCategory, serviceName: string): boolean => {
    const key = CATEGORY_KEY_MAP[category];
    return (selectedCategories[key] as string[]).includes(serviceName);
  };

  const renderCategory = (categoryKey: ServiceCategory) => {
    const services = AVAILABLE_SERVICES.filter((s) => s.category === categoryKey);

    return (
      <View key={categoryKey} style={styles.categoryContainer}>
        <View style={[styles.categoryHeader, { backgroundColor: CATEGORY_LIGHT_COLORS[categoryKey] }]}>
          <View style={[styles.categoryIconContainer, { backgroundColor: CATEGORY_COLORS[categoryKey] }]}>
            <Ionicons
              name={CATEGORY_ICONS[categoryKey] as any}
              size={24}
              color={COLORS.white}
            />
          </View>
          <View style={styles.categoryInfo}>
            <Text style={styles.categoryTitle}>{CATEGORY_TITLES[categoryKey]}</Text>
            <Text style={styles.categoryDescription}>{CATEGORY_DESCRIPTIONS[categoryKey]}</Text>
          </View>
        </View>

        <View style={styles.servicesGrid}>
          {services.map((service) => {
            const selected = isServiceSelected(categoryKey, service.name);
            return (
              <TouchableOpacity
                key={service.id}
                style={[
                  styles.serviceChip,
                  selected && { backgroundColor: CATEGORY_COLORS[categoryKey] },
                ]}
                onPress={() => toggleService(categoryKey, service.name)}
              >
                <Text
                  style={[
                    styles.serviceChipText,
                    selected && styles.serviceChipTextSelected,
                  ]}
                >
                  {service.name}
                </Text>
                {selected && (
                  <Ionicons name="checkmark" size={16} color={COLORS.white} style={styles.checkIcon} />
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={COLORS.dark} />
        </TouchableOpacity>
        <View style={styles.progressContainer}>
          <View style={[styles.progressDot, styles.progressDotActive]} />
          <View style={styles.progressDot} />
          <View style={styles.progressDot} />
        </View>
        <View style={styles.spacer} />
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
        <Text style={styles.title}>What services can you provide?</Text>
        <Text style={styles.subtitle}>
          Select all the service types you're interested in. You can change these later.
        </Text>

        {(['standard', 'skilled', 'hospitality', 'quickGigz'] as ServiceCategory[]).map(renderCategory)}
      </ScrollView>

      <View style={styles.footer}>
        <Text style={styles.selectedCount}>
          {getTotalSelected()} service{getTotalSelected() !== 1 ? 's' : ''} selected
        </Text>
        <TouchableOpacity
          style={[styles.continueButton, getTotalSelected() === 0 && styles.continueButtonDisabled]}
          onPress={handleContinue}
          disabled={loading || getTotalSelected() === 0}
        >
          <Text style={styles.continueButtonText}>
            {loading ? 'Saving...' : 'Continue'}
          </Text>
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
  spacer: {
    width: 40,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.dark,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: COLORS.gray,
    marginBottom: 24,
    lineHeight: 22,
  },
  categoryContainer: {
    marginBottom: 20,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.lightGray,
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  categoryIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  categoryInfo: {
    flex: 1,
  },
  categoryTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.dark,
    marginBottom: 2,
  },
  categoryDescription: {
    fontSize: 13,
    color: COLORS.darkGray,
  },
  servicesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 12,
    paddingTop: 0,
    gap: 8,
  },
  serviceChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: COLORS.veryLightGray,
    borderWidth: 1,
    borderColor: COLORS.lightGray,
  },
  serviceChipText: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.darkGray,
  },
  serviceChipTextSelected: {
    color: COLORS.white,
  },
  checkIcon: {
    marginLeft: 6,
  },
  footer: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: COLORS.lightGray,
  },
  selectedCount: {
    fontSize: 14,
    color: COLORS.gray,
    textAlign: 'center',
    marginBottom: 12,
  },
  continueButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  continueButtonDisabled: {
    backgroundColor: COLORS.lightGray,
  },
  continueButtonText: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: '600',
  },
});
