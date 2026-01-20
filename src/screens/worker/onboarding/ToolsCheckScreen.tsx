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
import { TOOL_ICONS } from '../../../constants/serviceIcons';
import { ToolsData, BASIC_GIGZKIT_TOOLS, HANDY_GIGZKIT_ADDITIONAL } from '../../../types';

interface Props {
  onNext: () => void;
  onBack: () => void;
}

type ToolOption = 'none' | 'basic' | 'handy';

export default function ToolsCheckScreen({ onNext, onBack }: Props) {
  const { user } = useAuth();
  const [selectedOption, setSelectedOption] = useState<ToolOption>('none');
  const [loading, setLoading] = useState(false);

  const handleContinue = async () => {
    if (!user) {
      Alert.alert('Error', 'User not found');
      return;
    }

    setLoading(true);
    try {
      const toolsData: ToolsData = {
        hasBasicKit: selectedOption === 'basic' || selectedOption === 'handy',
        hasHandyKit: selectedOption === 'handy',
        verificationStatus: 'none',
      };

      await updateWorker(user.uid, {
        tools: toolsData,
        onboardingStep: 'tools',
      });
      onNext();
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to save preferences');
    } finally {
      setLoading(false);
    }
  };

  const renderToolOption = (
    option: ToolOption,
    title: string,
    description: string,
    tools: readonly string[],
    bonusText?: string
  ) => {
    const isSelected = selectedOption === option;

    return (
      <TouchableOpacity
        key={option}
        style={[styles.optionCard, isSelected && styles.optionCardSelected]}
        onPress={() => setSelectedOption(option)}
      >
        <View style={styles.optionHeader}>
          <View style={[styles.radioOuter, isSelected && styles.radioOuterSelected]}>
            {isSelected && <View style={styles.radioInner} />}
          </View>
          <View style={styles.optionTitleContainer}>
            <Text style={[styles.optionTitle, isSelected && styles.optionTitleSelected]}>
              {title}
            </Text>
            {bonusText && (
              <View style={styles.bonusBadge}>
                <Text style={styles.bonusText}>{bonusText}</Text>
              </View>
            )}
          </View>
        </View>
        <Text style={styles.optionDescription}>{description}</Text>

        {tools.length > 0 && (
          <View style={styles.toolsList}>
            {tools.map((tool) => (
              <View key={tool} style={styles.toolItem}>
                <Ionicons
                  name={(TOOL_ICONS[tool] || 'build-outline') as any}
                  size={16}
                  color={isSelected ? COLORS.primary : COLORS.gray}
                />
                <Text style={[styles.toolName, isSelected && styles.toolNameSelected]}>
                  {tool}
                </Text>
              </View>
            ))}
          </View>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={COLORS.dark} />
        </TouchableOpacity>
        <View style={styles.progressContainer}>
          <View style={[styles.progressDot, styles.progressDotComplete]} />
          <View style={[styles.progressDot, styles.progressDotActive]} />
          <View style={styles.progressDot} />
        </View>
        <View style={styles.spacer} />
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
        <Text style={styles.title}>Do you have your own tools?</Text>
        <Text style={styles.subtitle}>
          Workers with verified tools earn a $2/hour bonus. You can verify your tools later in Gigz Labs.
        </Text>

        {renderToolOption(
          'none',
          'No Tools',
          "I don't have tools or prefer not to use my own.",
          []
        )}

        {renderToolOption(
          'basic',
          'Basic GigzKit',
          'I have these essential tools for furniture assembly and general tasks.',
          BASIC_GIGZKIT_TOOLS,
          '+$2/hr'
        )}

        {renderToolOption(
          'handy',
          'Handy GigzKit',
          'I have the full set of tools including specialized equipment.',
          [...BASIC_GIGZKIT_TOOLS, ...HANDY_GIGZKIT_ADDITIONAL],
          '+$2/hr'
        )}

        <View style={styles.infoBox}>
          <Ionicons name="information-circle" size={20} color={COLORS.info} />
          <Text style={styles.infoText}>
            Tool ownership is self-declared during signup. To earn the bonus, you'll need to verify your tools by submitting photos in Gigz Labs.
          </Text>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.continueButton}
          onPress={handleContinue}
          disabled={loading}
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
  progressDotComplete: {
    backgroundColor: COLORS.success,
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
  optionCard: {
    borderWidth: 2,
    borderColor: COLORS.lightGray,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  optionCardSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryLight,
  },
  optionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  radioOuter: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: COLORS.lightGray,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  radioOuterSelected: {
    borderColor: COLORS.primary,
  },
  radioInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: COLORS.primary,
  },
  optionTitleContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  optionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.dark,
  },
  optionTitleSelected: {
    color: COLORS.primary,
  },
  bonusBadge: {
    backgroundColor: COLORS.success,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  bonusText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '700',
  },
  optionDescription: {
    fontSize: 14,
    color: COLORS.gray,
    marginBottom: 12,
    marginLeft: 36,
  },
  toolsList: {
    marginLeft: 36,
  },
  toolItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
    gap: 8,
  },
  toolName: {
    fontSize: 14,
    color: COLORS.darkGray,
  },
  toolNameSelected: {
    color: COLORS.dark,
  },
  infoBox: {
    flexDirection: 'row',
    backgroundColor: COLORS.infoLight,
    padding: 16,
    borderRadius: 12,
    marginTop: 8,
    gap: 12,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: COLORS.darkGray,
    lineHeight: 20,
  },
  footer: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: COLORS.lightGray,
  },
  continueButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  continueButtonText: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: '600',
  },
});
