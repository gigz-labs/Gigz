import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StepComponentProps } from '../types';

export default function QuizStep({ step, onContinue, onAnswer }: StepComponentProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);

  const handleOptionPress = (index: number) => {
    if (showExplanation) return; // Already answered

    setSelectedIndex(index);
    const isCorrect = index === step.correctIndex;

    if (onAnswer) {
      onAnswer(isCorrect);
    }

    // Show explanation after a brief moment
    setTimeout(() => {
      setShowExplanation(true);
    }, 400);
  };

  const handleContinue = () => {
    if (!showExplanation) return;
    onContinue();
  };

  const getOptionStyle = (index: number) => {
    if (!showExplanation) {
      return selectedIndex === index ? styles.optionSelected : styles.option;
    }

    // After answer revealed
    if (index === step.correctIndex) {
      return styles.optionCorrect;
    }
    if (index === selectedIndex && index !== step.correctIndex) {
      return styles.optionIncorrect;
    }
    return styles.optionDisabled;
  };

  const getOptionIconName = (index: number): any => {
    if (!showExplanation) {
      return selectedIndex === index ? 'radio-button-on' : 'radio-button-off';
    }

    if (index === step.correctIndex) {
      return 'checkmark-circle';
    }
    if (index === selectedIndex && index !== step.correctIndex) {
      return 'close-circle';
    }
    return 'radio-button-off';
  };

  const getOptionIconColor = (index: number) => {
    if (!showExplanation) {
      return selectedIndex === index ? '#007AFF' : '#999';
    }

    if (index === step.correctIndex) {
      return '#34C759';
    }
    if (index === selectedIndex && index !== step.correctIndex) {
      return '#FF3B30';
    }
    return '#999';
  };

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={true}
      >
        {/* Header */}
        <View style={styles.header}>
          {step.title && <Text style={styles.title}>{step.title}</Text>}
          {step.question && <Text style={styles.question}>{step.question}</Text>}
        </View>

        {/* Options */}
        <View style={styles.optionsContainer}>
          {step.options?.map((option, index) => (
            <TouchableOpacity
              key={index}
              style={getOptionStyle(index)}
              onPress={() => handleOptionPress(index)}
              activeOpacity={showExplanation ? 1 : 0.7}
              disabled={showExplanation}
            >
              <Ionicons
                name={getOptionIconName(index)}
                size={24}
                color={getOptionIconColor(index)}
              />
              <Text style={styles.optionText}>{option}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Explanation */}
        {showExplanation && step.explanation && (
          <View
            style={
              selectedIndex === step.correctIndex
                ? styles.explanationCorrect
                : styles.explanationIncorrect
            }
          >
            <View style={styles.explanationHeader}>
              <Ionicons
                name={
                  selectedIndex === step.correctIndex
                    ? 'checkmark-circle'
                    : 'information-circle'
                }
                size={20}
                color={
                  selectedIndex === step.correctIndex ? '#34C759' : '#FF9500'
                }
              />
              <Text
                style={
                  selectedIndex === step.correctIndex
                    ? styles.explanationTitleCorrect
                    : styles.explanationTitleIncorrect
                }
              >
                {selectedIndex === step.correctIndex ? 'Correct!' : 'Good try!'}
              </Text>
            </View>
            <Text style={styles.explanationText}>{step.explanation}</Text>
            {step.xp && (
              <View style={styles.xpBadge}>
                <Ionicons name="star" size={14} color="#FF9500" />
                <Text style={styles.xpText}>+{step.xp} XP</Text>
              </View>
            )}
          </View>
        )}

        {/* Continue Button */}
        {showExplanation && (
          <TouchableOpacity
            style={styles.button}
            onPress={handleContinue}
            activeOpacity={0.8}
          >
            <Text style={styles.buttonText}>Continue</Text>
            <Ionicons name="arrow-forward" size={20} color="#fff" />
          </TouchableOpacity>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#000',
    marginBottom: 12,
  },
  question: {
    fontSize: 17,
    color: '#000',
    lineHeight: 26,
    fontWeight: '600',
  },
  optionsContainer: {
    gap: 12,
    marginBottom: 24,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#E5E5EA',
    gap: 12,
  },
  optionSelected: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0F7FF',
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#007AFF',
    gap: 12,
  },
  optionCorrect: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E5F8EA',
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#34C759',
    gap: 12,
  },
  optionIncorrect: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFE5E5',
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#FF3B30',
    gap: 12,
  },
  optionDisabled: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#E5E5EA',
    gap: 12,
    opacity: 0.5,
  },
  optionText: {
    flex: 1,
    fontSize: 16,
    color: '#000',
    lineHeight: 22,
  },
  explanationCorrect: {
    backgroundColor: '#E5F8EA',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#34C759',
    marginBottom: 24,
  },
  explanationIncorrect: {
    backgroundColor: '#FFF4E5',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FF9500',
    marginBottom: 24,
  },
  explanationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  explanationTitleCorrect: {
    fontSize: 16,
    fontWeight: '700',
    color: '#34C759',
  },
  explanationTitleIncorrect: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FF9500',
  },
  explanationText: {
    fontSize: 15,
    color: '#000',
    lineHeight: 22,
    marginBottom: 12,
  },
  xpBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: '#fff',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 4,
  },
  xpText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FF9500',
  },
  button: {
    flexDirection: 'row',
    backgroundColor: '#007AFF',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonText: {
    fontSize: 17,
    fontWeight: '700',
    color: '#fff',
  },
});
