import React, { useState, useContext, useEffect } from 'react';
import { View, Alert, StyleSheet, TouchableOpacity, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { READY_COURSE_STEPS } from './content';
import { CourseStep } from './types';
import InfoStep from './components/InfoStep';
import QuizStep from './components/QuizStep';
import FlipCardStep from './components/FlipCardStep';
import OrderStep from './components/OrderStep';
import TapHazardStep from './components/TapHazardStep';
import ProgressBar from './components/ProgressBar';
import ExamFlow from './components/ExamFlow';
import { AuthContext } from '../../context/AuthContext';
import { updateWorker } from '../../services/database';
import { Worker } from '../../types';

type FlowMode = 'course' | 'exam' | 'menu';

export default function GigzReadyFlow() {
  const authContext = useContext(AuthContext);
  const worker = authContext?.userProfile as Worker;

  const [mode, setMode] = useState<FlowMode>('menu');
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [earnedXP, setEarnedXP] = useState(0);

  const currentStep = READY_COURSE_STEPS[currentStepIndex];
  const totalSteps = READY_COURSE_STEPS.length;

  const courseCompleted = worker?.gigzReady?.courseCompleted || false;
  const examPassed = worker?.gigzReady?.exam?.lastResult === 'passed';

  useEffect(() => {
    // If course not completed, start with course
    if (!courseCompleted) {
      setMode('course');
    }
    // If course completed but exam not passed, show menu
    else if (!examPassed) {
      setMode('menu');
    }
    // If both completed, show menu (can review)
    else {
      setMode('menu');
    }
  }, [courseCompleted, examPassed]);

  const handleContinue = async () => {
    // Award XP for this step
    if (currentStep.xp) {
      setEarnedXP(prev => prev + (currentStep.xp || 0));
    }

    // Check if this is the last step
    if (currentStepIndex === totalSteps - 1) {
      // Course complete
      await handleCourseComplete();
    } else {
      // Move to next step
      setCurrentStepIndex(prev => prev + 1);
    }
  };

  const handleAnswer = (correct: boolean) => {
    // Optional: track quiz performance if needed
  };

  const handleCourseComplete = async () => {
    if (!authContext?.user?.uid) {
      Alert.alert('Error', 'User not authenticated');
      return;
    }

    try {
      const courseCompletedAt = Date.now();
      const totalXP = earnedXP + (currentStep.xp || 0);

      const currentGigzReady = worker?.gigzReady;

      await updateWorker(authContext.user.uid, {
        gigzReady: {
          courseCompleted: true,
          courseCompletedAt,
          courseXP: totalXP,
          exam: currentGigzReady?.exam || {
            attempts: 0,
            lastResult: null,
            lastScore: null,
            lastSafetyScore: null,
            lastIntegrityScore: null,
            passedAt: null,
          },
        },
      });

      Alert.alert(
        'Course Complete!',
        `Congratulations! You earned ${totalXP} XP.\n\nYou can now take the Certification Exam.`,
        [{ text: 'OK', onPress: () => setMode('menu') }]
      );
    } catch (error) {
      console.error('Error saving course completion:', error);
      Alert.alert('Error', 'Failed to save course progress. Please try again.');
    }
  };

  const handleExamComplete = () => {
    // Return to menu after exam
    setMode('menu');
  };

  const renderStep = () => {
    switch (currentStep.type) {
      case 'info':
        return <InfoStep step={currentStep} onContinue={handleContinue} />;
      case 'quiz':
        return (
          <QuizStep
            step={currentStep}
            onContinue={handleContinue}
            onAnswer={handleAnswer}
          />
        );
      case 'flipcard':
        return <FlipCardStep step={currentStep} onContinue={handleContinue} />;
      case 'order':
        return <OrderStep step={currentStep} onContinue={handleContinue} />;
      case 'tap':
        return <TapHazardStep step={currentStep} onContinue={handleContinue} />;
      default:
        return <InfoStep step={currentStep} onContinue={handleContinue} />;
    }
  };

  // Menu screen
  if (mode === 'menu') {
    return (
      <View style={styles.menuContainer}>
        <View style={styles.menuHeader}>
          <Ionicons name="ribbon" size={64} color="#007AFF" />
          <Text style={styles.menuTitle}>Gigz Ready</Text>
          <Text style={styles.menuSubtitle}>
            {examPassed
              ? 'You are Gigz Ready Certified!'
              : courseCompleted
              ? 'Complete the exam to get certified'
              : 'Complete the course to unlock the exam'}
          </Text>
        </View>

        <View style={styles.menuButtons}>
          {/* Course Button */}
          <TouchableOpacity
            style={styles.menuButton}
            onPress={() => {
              setCurrentStepIndex(0);
              setEarnedXP(0);
              setMode('course');
            }}
            activeOpacity={0.8}
          >
            <Ionicons name="school" size={32} color="#007AFF" />
            <View style={styles.menuButtonText}>
              <Text style={styles.menuButtonTitle}>
                {courseCompleted ? 'Review Course' : 'Start Course'}
              </Text>
              <Text style={styles.menuButtonSubtitle}>
                {totalSteps} interactive steps
              </Text>
            </View>
            {courseCompleted && (
              <Ionicons name="checkmark-circle" size={24} color="#34C759" />
            )}
          </TouchableOpacity>

          {/* Exam Button */}
          <TouchableOpacity
            style={[styles.menuButton, !courseCompleted && styles.menuButtonDisabled]}
            onPress={() => setMode('exam')}
            disabled={!courseCompleted}
            activeOpacity={0.8}
          >
            <Ionicons
              name="trophy"
              size={32}
              color={courseCompleted ? '#FF9500' : '#CCC'}
            />
            <View style={styles.menuButtonText}>
              <Text
                style={[
                  styles.menuButtonTitle,
                  !courseCompleted && styles.menuButtonTitleDisabled,
                ]}
              >
                {examPassed ? 'Retake Exam' : 'Take Certification Exam'}
              </Text>
              <Text
                style={[
                  styles.menuButtonSubtitle,
                  !courseCompleted && styles.menuButtonSubtitleDisabled,
                ]}
              >
                13 questions · 10 minutes · 3 hearts
              </Text>
            </View>
            {examPassed && (
              <Ionicons name="checkmark-circle" size={24} color="#34C759" />
            )}
          </TouchableOpacity>
        </View>

        {worker?.gigzReady?.exam && worker.gigzReady.exam.attempts > 0 && (
          <View style={styles.statsContainer}>
            <Text style={styles.statsTitle}>Your Stats</Text>
            <View style={styles.statsRow}>
              <Text style={styles.statsLabel}>Attempts:</Text>
              <Text style={styles.statsValue}>{worker.gigzReady.exam.attempts}</Text>
            </View>
            {worker.gigzReady.exam.lastScore !== null && (
              <View style={styles.statsRow}>
                <Text style={styles.statsLabel}>Last Score:</Text>
                <Text style={styles.statsValue}>{worker.gigzReady.exam.lastScore}%</Text>
              </View>
            )}
          </View>
        )}
      </View>
    );
  }

  // Course mode
  if (mode === 'course') {
    return (
      <View style={styles.container}>
        <ProgressBar current={currentStepIndex + 1} total={totalSteps} />
        {renderStep()}
      </View>
    );
  }

  // Exam mode
  if (mode === 'exam') {
    return <ExamFlow onExamComplete={handleExamComplete} />;
  }

  return null;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  menuContainer: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 24,
    justifyContent: 'center',
  },
  menuHeader: {
    alignItems: 'center',
    marginBottom: 48,
  },
  menuTitle: {
    fontSize: 32,
    fontWeight: '700',
    color: '#000',
    marginTop: 16,
    marginBottom: 8,
  },
  menuSubtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
  },
  menuButtons: {
    gap: 16,
    marginBottom: 32,
  },
  menuButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    padding: 20,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#E5E5EA',
    gap: 16,
  },
  menuButtonDisabled: {
    opacity: 0.5,
  },
  menuButtonText: {
    flex: 1,
  },
  menuButtonTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000',
    marginBottom: 4,
  },
  menuButtonTitleDisabled: {
    color: '#999',
  },
  menuButtonSubtitle: {
    fontSize: 14,
    color: '#666',
  },
  menuButtonSubtitleDisabled: {
    color: '#999',
  },
  statsContainer: {
    backgroundColor: '#F8F9FA',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E5EA',
  },
  statsTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#000',
    marginBottom: 12,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  statsLabel: {
    fontSize: 15,
    color: '#666',
  },
  statsValue: {
    fontSize: 15,
    fontWeight: '600',
    color: '#000',
  },
});
