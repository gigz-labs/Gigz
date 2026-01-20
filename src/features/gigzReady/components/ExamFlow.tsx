import React, { useState, useContext, useEffect } from 'react';
import { View, Text, Alert, StyleSheet } from 'react-native';
import { EXAM_QUESTION_BANK } from '../content';
import { ExamQuestion as ExamQuestionType } from '../types';
import ExamQuestion from './ExamQuestion';
import Hearts from './Hearts';
import Timer from './Timer';
import { AuthContext } from '../../../context/AuthContext';
import { updateWorker } from '../../../services/database';
import { Worker } from '../../../types';

const TOTAL_HEARTS = 3;
const EXAM_TIME_SECONDS = 10 * 60; // 10 minutes
const PASSING_SCORE = 80; // 80% to pass
const SAFETY_PASSING_SCORE = 90; // 90% on safety questions

interface ExamFlowProps {
  onExamComplete: () => void;
}

export default function ExamFlow({ onExamComplete }: ExamFlowProps) {
  const authContext = useContext(AuthContext);
  const worker = authContext?.userProfile as Worker;

  // Shuffle and select 13 questions
  const [examQuestions] = useState<ExamQuestionType[]>(() => {
    const shuffled = [...EXAM_QUESTION_BANK].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, 13);
  });

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [hearts, setHearts] = useState(TOTAL_HEARTS);
  const [correctAnswers, setCorrectAnswers] = useState(0);
  const [safetyCorrect, setSafetyCorrect] = useState(0);
  const [safetyTotal, setSafetyTotal] = useState(0);
  const [isExamComplete, setIsExamComplete] = useState(false);
  const [examFailed, setExamFailed] = useState(false);

  const currentQuestion = examQuestions[currentQuestionIndex];
  const totalQuestions = examQuestions.length;

  useEffect(() => {
    // Count total safety questions
    const safetyCount = examQuestions.filter(q => q.safetyRelated).length;
    setSafetyTotal(safetyCount);
  }, [examQuestions]);

  const handleAnswer = (correct: boolean, isCriticalFail: boolean) => {
    // Calculate new scores including this answer
    let newCorrectAnswers = correctAnswers;
    let newSafetyCorrect = safetyCorrect;

    if (correct) {
      newCorrectAnswers = correctAnswers + 1;
      setCorrectAnswers(newCorrectAnswers);

      if (currentQuestion.safetyRelated) {
        newSafetyCorrect = safetyCorrect + 1;
        setSafetyCorrect(newSafetyCorrect);
      }
    } else {
      // Wrong answer - lose a heart
      const newHearts = hearts - 1;
      setHearts(newHearts);

      // Critical fail = instant exam failure
      if (isCriticalFail) {
        handleExamFail('Critical safety or integrity violation');
        return;
      }

      // Out of hearts = exam failure
      if (newHearts <= 0) {
        handleExamFail('Out of hearts');
        return;
      }
    }

    // Move to next question
    if (currentQuestionIndex < totalQuestions - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      // Exam complete - use the updated values
      handleExamComplete(newCorrectAnswers, newSafetyCorrect);
    }
  };

  const handleTimeUp = () => {
    if (!isExamComplete && !examFailed) {
      handleExamFail('Time expired');
    }
  };

  const handleExamFail = (reason: string) => {
    setExamFailed(true);
    setIsExamComplete(true);
    saveExamResult(false);
    Alert.alert(
      'Exam Failed',
      `${reason}. You can retake the exam after reviewing the course material.`,
      [{ text: 'OK', onPress: onExamComplete }]
    );
  };

  const handleExamComplete = async (finalCorrectAnswers: number, finalSafetyCorrect: number) => {
    setIsExamComplete(true);

    const overallScore = Math.round((finalCorrectAnswers / totalQuestions) * 100);
    const safetyScore = safetyTotal > 0 ? Math.round((finalSafetyCorrect / safetyTotal) * 100) : 100;

    const passed = overallScore >= PASSING_SCORE && safetyScore >= SAFETY_PASSING_SCORE;

    await saveExamResult(passed, overallScore, safetyScore);

    if (passed) {
      Alert.alert(
        'Congratulations!',
        `You are now Gigz Ready Certified!\n\nOverall: ${overallScore}%\nSafety: ${safetyScore}%`,
        [{ text: 'Awesome!', onPress: onExamComplete }]
      );
    } else {
      Alert.alert(
        'Not Quite',
        `Overall: ${overallScore}% (need ${PASSING_SCORE}%)\nSafety: ${safetyScore}% (need ${SAFETY_PASSING_SCORE}%)\n\nReview the course and try again!`,
        [{ text: 'OK', onPress: onExamComplete }]
      );
    }
  };

  const saveExamResult = async (
    passed: boolean,
    overallScore?: number,
    safetyScore?: number
  ) => {
    if (!authContext?.user?.uid) return;

    try {
      const currentGigzReady = worker?.gigzReady;
      const previousAttempts = currentGigzReady?.exam?.attempts || 0;

      const finalOverallScore = overallScore ?? Math.round((correctAnswers / totalQuestions) * 100);
      const finalSafetyScore = safetyScore ?? (safetyTotal > 0 ? Math.round((safetyCorrect / safetyTotal) * 100) : 100);

      await updateWorker(authContext.user.uid, {
        gigzReady: {
          courseCompleted: currentGigzReady?.courseCompleted || true,
          courseCompletedAt: currentGigzReady?.courseCompletedAt,
          courseXP: currentGigzReady?.courseXP,
          exam: {
            attempts: previousAttempts + 1,
            lastResult: passed ? 'passed' : 'failed',
            lastScore: finalOverallScore,
            lastSafetyScore: finalSafetyScore,
            lastIntegrityScore: finalOverallScore, // For now, same as overall
            passedAt: passed ? Date.now() : null,
          },
        },
      });

      console.log('[ExamFlow] Exam result saved:', { passed, finalOverallScore, finalSafetyScore });
    } catch (error) {
      console.error('[ExamFlow] Error saving exam result:', error);
    }
  };

  if (isExamComplete) {
    return null; // Alert will handle UI
  }

  return (
    <View style={styles.container}>
      {/* Header with Timer and Hearts */}
      <View style={styles.examHeader}>
        <Timer totalSeconds={EXAM_TIME_SECONDS} onTimeUp={handleTimeUp} />
        <Hearts total={TOTAL_HEARTS} remaining={hearts} />
      </View>

      {/* Current Question */}
      <ExamQuestion
        question={currentQuestion}
        questionNumber={currentQuestionIndex + 1}
        totalQuestions={totalQuestions}
        onAnswer={handleAnswer}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  examHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
});
