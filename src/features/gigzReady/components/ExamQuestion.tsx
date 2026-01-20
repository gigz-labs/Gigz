import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ExamQuestion as ExamQuestionType } from '../types';

interface ExamQuestionProps {
  question: ExamQuestionType;
  questionNumber: number;
  totalQuestions: number;
  onAnswer: (correct: boolean, isCriticalFail: boolean) => void;
}

export default function ExamQuestion({
  question,
  questionNumber,
  totalQuestions,
  onAnswer,
}: ExamQuestionProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);

  // Reset state when question changes
  useEffect(() => {
    setSelectedIndex(null);
    setShowResult(false);
  }, [question.id]);

  const handleSelectOption = (index: number) => {
    if (showResult) return;

    setSelectedIndex(index);
    const isCorrect = index === question.correctIndex;
    const isCriticalFail = !isCorrect && question.criticalFail;

    setShowResult(true);

    // Delay before moving to next question
    setTimeout(() => {
      onAnswer(isCorrect, isCriticalFail || false);
    }, 1500);
  };

  const getOptionStyle = (index: number) => {
    if (!showResult) {
      return selectedIndex === index ? styles.optionSelected : styles.option;
    }

    if (index === question.correctIndex) {
      return styles.optionCorrect;
    }
    if (index === selectedIndex && index !== question.correctIndex) {
      return styles.optionIncorrect;
    }
    return styles.optionDisabled;
  };

  const getOptionIconName = (index: number): any => {
    if (!showResult) {
      return selectedIndex === index ? 'radio-button-on' : 'radio-button-off';
    }

    if (index === question.correctIndex) {
      return 'checkmark-circle';
    }
    if (index === selectedIndex && index !== question.correctIndex) {
      return 'close-circle';
    }
    return 'radio-button-off';
  };

  const getOptionIconColor = (index: number) => {
    if (!showResult) {
      return selectedIndex === index ? '#007AFF' : '#999';
    }

    if (index === question.correctIndex) {
      return '#34C759';
    }
    if (index === selectedIndex && index !== question.correctIndex) {
      return '#FF3B30';
    }
    return '#999';
  };

  return (
    <View style={styles.container}>
      {/* Question Header */}
      <View style={styles.header}>
        <Text style={styles.questionNumber}>
          Question {questionNumber} of {totalQuestions}
        </Text>
        {question.safetyRelated && (
          <View style={styles.safetyBadge}>
            <Ionicons name="shield-checkmark" size={14} color="#FF9500" />
            <Text style={styles.safetyText}>Safety</Text>
          </View>
        )}
      </View>

      {/* Question */}
      <Text style={styles.prompt}>{question.prompt}</Text>

      {/* Options */}
      <View style={styles.optionsContainer}>
        {question.options.map((option, index) => (
          <TouchableOpacity
            key={index}
            style={getOptionStyle(index)}
            onPress={() => handleSelectOption(index)}
            activeOpacity={showResult ? 1 : 0.7}
            disabled={showResult}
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

      {/* Critical Fail Warning */}
      {showResult &&
        selectedIndex !== question.correctIndex &&
        question.criticalFail && (
          <View style={styles.criticalWarning}>
            <Ionicons name="warning" size={20} color="#FF3B30" />
            <Text style={styles.criticalText}>
              Critical safety/integrity violation
            </Text>
          </View>
        )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  questionNumber: {
    fontSize: 15,
    fontWeight: '600',
    color: '#666',
  },
  safetyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF4E5',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 4,
  },
  safetyText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FF9500',
  },
  prompt: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
    lineHeight: 28,
    marginBottom: 24,
  },
  optionsContainer: {
    gap: 12,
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
  criticalWarning: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFE5E5',
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#FF3B30',
    gap: 8,
    marginTop: 16,
  },
  criticalText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FF3B30',
  },
});
