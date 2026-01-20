import React, { useState, useContext, useEffect } from 'react';
import { View, Alert, StyleSheet, TouchableOpacity, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { HANDY_COURSE_STEPS } from './content';
import { CourseStep } from './types';
// Reuse existing components from gigzReady
import InfoStep from '../gigzReady/components/InfoStep';
import QuizStep from '../gigzReady/components/QuizStep';
import FlipCardStep from '../gigzReady/components/FlipCardStep';
import OrderStep from '../gigzReady/components/OrderStep';
import TapHazardStep from '../gigzReady/components/TapHazardStep';
import ProgressBar from '../gigzReady/components/ProgressBar';
import HandyExamFlow from './components/HandyExamFlow';
import { AuthContext } from '../../context/AuthContext';
import { updateWorker } from '../../services/database';
import { Worker } from '../../types';

type FlowMode = 'course' | 'exam' | 'menu';

export default function HandyGigzFlow() {
  const authContext = useContext(AuthContext);
  const worker = authContext?.userProfile as Worker;

  const [mode, setMode] = useState<FlowMode>('menu');
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [earnedXP, setEarnedXP] = useState(0);

  const currentStep = HANDY_COURSE_STEPS[currentStepIndex];
  const totalSteps = HANDY_COURSE_STEPS.length;

  const courseCompleted = worker?.handyGigz?.courseCompleted || false;
  const examPassed = worker?.handyGigz?.exam?.lastResult === 'passed';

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

      const currentHandyGigz = worker?.handyGigz;

      await updateWorker(authContext.user.uid, {
        handyGigz: {
          courseCompleted: true,
          courseCompletedAt,
          courseXP: totalXP,
          exam: currentHandyGigz?.exam || {
            attempts: 0,
            lastResult: null,
            lastScore: null,
            lastProblemSolvingScore: null,
            lastSafetyScore: null,
            passedAt: null,
          },
        },
      });

      Alert.alert(
        'Course Complete!',
        `Excellent work! You earned ${totalXP} XP.\n\nYou can now take the Handy Gigz Certification Exam.\n\nNote: This exam is more challenging - it tests your problem-solving abilities and practical knowledge.`,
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
    // Cast to the expected type since we're reusing gigzReady components
    const stepForComponent = currentStep as any;

    switch (currentStep.type) {
      case 'info':
        return <InfoStep step={stepForComponent} onContinue={handleContinue} />;
      case 'quiz':
        return (
          <QuizStep
            step={stepForComponent}
            onContinue={handleContinue}
            onAnswer={handleAnswer}
          />
        );
      case 'flipcard':
        return <FlipCardStep step={stepForComponent} onContinue={handleContinue} />;
      case 'order':
        return <OrderStep step={stepForComponent} onContinue={handleContinue} />;
      case 'tap':
        return <TapHazardStep step={stepForComponent} onContinue={handleContinue} />;
      default:
        return <InfoStep step={stepForComponent} onContinue={handleContinue} />;
    }
  };

  // Menu screen
  if (mode === 'menu') {
    return (
      <View style={styles.menuContainer}>
        <View style={styles.menuHeader}>
          <Ionicons name="construct" size={64} color="#FF9500" />
          <Text style={styles.menuTitle}>Handy Gigz</Text>
          <Text style={styles.menuSubtitle}>
            {examPassed
              ? 'You are Handy Gigz Certified!'
              : courseCompleted
              ? 'Complete the exam to unlock Furniture Assembly & Handyman jobs'
              : 'Complete the course to unlock the certification exam'}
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
            <Ionicons name="school" size={32} color="#FF9500" />
            <View style={styles.menuButtonText}>
              <Text style={styles.menuButtonTitle}>
                {courseCompleted ? 'Review Course' : 'Start Course'}
              </Text>
              <Text style={styles.menuButtonSubtitle}>
                {totalSteps} interactive steps · Tools, Assembly & Safety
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
                15 questions · 12 minutes · 3 hearts
              </Text>
            </View>
            {examPassed && (
              <Ionicons name="checkmark-circle" size={24} color="#34C759" />
            )}
          </TouchableOpacity>
        </View>

        {/* Info Box */}
        <View style={styles.infoBox}>
          <Ionicons name="information-circle" size={20} color="#FF9500" />
          <Text style={styles.infoText}>
            This certification unlocks Furniture Assembly and Handyman job types. The exam requires 80% overall, 85% on problem-solving questions, and 100% on safety questions.
          </Text>
        </View>

        {worker?.handyGigz?.exam && worker.handyGigz.exam.attempts > 0 && (
          <View style={styles.statsContainer}>
            <Text style={styles.statsTitle}>Your Stats</Text>
            <View style={styles.statsRow}>
              <Text style={styles.statsLabel}>Attempts:</Text>
              <Text style={styles.statsValue}>{worker.handyGigz.exam.attempts}</Text>
            </View>
            {worker.handyGigz.exam.lastScore !== null && (
              <>
                <View style={styles.statsRow}>
                  <Text style={styles.statsLabel}>Last Overall Score:</Text>
                  <Text style={styles.statsValue}>{worker.handyGigz.exam.lastScore}%</Text>
                </View>
                {worker.handyGigz.exam.lastProblemSolvingScore !== null && (
                  <View style={styles.statsRow}>
                    <Text style={styles.statsLabel}>Problem-Solving:</Text>
                    <Text style={styles.statsValue}>{worker.handyGigz.exam.lastProblemSolvingScore}%</Text>
                  </View>
                )}
                {worker.handyGigz.exam.lastSafetyScore !== null && (
                  <View style={styles.statsRow}>
                    <Text style={styles.statsLabel}>Safety Score:</Text>
                    <Text style={styles.statsValue}>{worker.handyGigz.exam.lastSafetyScore}%</Text>
                  </View>
                )}
              </>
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
    return <HandyExamFlow onExamComplete={handleExamComplete} />;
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
    marginBottom: 32,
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
    paddingHorizontal: 16,
  },
  menuButtons: {
    gap: 16,
    marginBottom: 24,
  },
  menuButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF8F0',
    padding: 20,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#FFE0C0',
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
  infoBox: {
    flexDirection: 'row',
    backgroundColor: '#FFF8F0',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FFE0C0',
    marginBottom: 24,
    gap: 12,
  },
  infoText: {
    flex: 1,
    fontSize: 13,
    color: '#666',
    lineHeight: 20,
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
