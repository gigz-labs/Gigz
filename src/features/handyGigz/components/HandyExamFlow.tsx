import React, { useState, useContext, useEffect } from 'react';
import { View, Text, Alert, StyleSheet } from 'react-native';
import { HANDY_EXAM_QUESTIONS, HANDY_EXAM_CONFIG } from '../content';
import { ExamQuestion as ExamQuestionType } from '../types';
// Reuse components from gigzReady
import ExamQuestion from '../../gigzReady/components/ExamQuestion';
import Hearts from '../../gigzReady/components/Hearts';
import Timer from '../../gigzReady/components/Timer';
import { AuthContext } from '../../../context/AuthContext';
import { updateWorker } from '../../../services/database';
import { Worker } from '../../../types';

const TOTAL_HEARTS = HANDY_EXAM_CONFIG.lives;
const EXAM_TIME_SECONDS = HANDY_EXAM_CONFIG.timeLimit / 1000; // Convert from ms to seconds
const PASSING_SCORE = HANDY_EXAM_CONFIG.passingScore;
const PROBLEM_SOLVING_PASSING_SCORE = HANDY_EXAM_CONFIG.passingProblemSolvingScore;
const SAFETY_PASSING_SCORE = HANDY_EXAM_CONFIG.passingSafetyScore;

interface HandyExamFlowProps {
  onExamComplete: () => void;
}

export default function HandyExamFlow({ onExamComplete }: HandyExamFlowProps) {
  const authContext = useContext(AuthContext);
  const worker = authContext?.userProfile as Worker;

  // Shuffle and select questions
  const [examQuestions] = useState<ExamQuestionType[]>(() => {
    const shuffled = [...HANDY_EXAM_QUESTIONS].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, HANDY_EXAM_CONFIG.totalQuestions);
  });

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [hearts, setHearts] = useState(TOTAL_HEARTS);
  const [correctAnswers, setCorrectAnswers] = useState(0);
  const [problemSolvingCorrect, setProblemSolvingCorrect] = useState(0);
  const [problemSolvingTotal, setProblemSolvingTotal] = useState(0);
  const [safetyCorrect, setSafetyCorrect] = useState(0);
  const [safetyTotal, setSafetyTotal] = useState(0);
  const [isExamComplete, setIsExamComplete] = useState(false);
  const [examFailed, setExamFailed] = useState(false);

  const currentQuestion = examQuestions[currentQuestionIndex];
  const totalQuestions = examQuestions.length;

  useEffect(() => {
    // Count total problem-solving and safety questions
    const psCount = examQuestions.filter(q => q.problemSolving).length;
    const safetyCount = examQuestions.filter(q => q.safetyRelated).length;
    setProblemSolvingTotal(psCount);
    setSafetyTotal(safetyCount);
  }, [examQuestions]);

  const handleAnswer = (correct: boolean, isCriticalFail: boolean) => {
    // Calculate new scores including this answer
    let newCorrectAnswers = correctAnswers;
    let newProblemSolvingCorrect = problemSolvingCorrect;
    let newSafetyCorrect = safetyCorrect;

    if (correct) {
      newCorrectAnswers = correctAnswers + 1;
      setCorrectAnswers(newCorrectAnswers);

      if (currentQuestion.problemSolving) {
        newProblemSolvingCorrect = problemSolvingCorrect + 1;
        setProblemSolvingCorrect(newProblemSolvingCorrect);
      }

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
        handleExamFail('Critical safety or integrity violation - you must understand the importance of these principles');
        return;
      }

      // Out of hearts = exam failure
      if (newHearts <= 0) {
        handleExamFail('Out of hearts - review the course material and try again');
        return;
      }
    }

    // Move to next question
    if (currentQuestionIndex < totalQuestions - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      // Exam complete - use the updated values
      handleExamComplete(newCorrectAnswers, newProblemSolvingCorrect, newSafetyCorrect);
    }
  };

  const handleTimeUp = () => {
    if (!isExamComplete && !examFailed) {
      handleExamFail('Time expired - you need to be able to think quickly on the job');
    }
  };

  const handleExamFail = (reason: string) => {
    setExamFailed(true);
    setIsExamComplete(true);
    saveExamResult(false);
    Alert.alert(
      'Exam Failed',
      `${reason}.\n\nYou can retake the exam after reviewing the course material.`,
      [{ text: 'OK', onPress: onExamComplete }]
    );
  };

  const handleExamComplete = async (
    finalCorrectAnswers: number,
    finalProblemSolvingCorrect: number,
    finalSafetyCorrect: number
  ) => {
    setIsExamComplete(true);

    const overallScore = Math.round((finalCorrectAnswers / totalQuestions) * 100);
    const problemSolvingScore = problemSolvingTotal > 0
      ? Math.round((finalProblemSolvingCorrect / problemSolvingTotal) * 100)
      : 100;
    const safetyScore = safetyTotal > 0
      ? Math.round((finalSafetyCorrect / safetyTotal) * 100)
      : 100;

    const passed = overallScore >= PASSING_SCORE &&
                   problemSolvingScore >= PROBLEM_SOLVING_PASSING_SCORE &&
                   safetyScore >= SAFETY_PASSING_SCORE;

    await saveExamResult(passed, overallScore, problemSolvingScore, safetyScore);

    if (passed) {
      Alert.alert(
        'Congratulations!',
        `You are now Handy Gigz Certified!\n\nOverall: ${overallScore}%\nProblem-Solving: ${problemSolvingScore}%\nSafety: ${safetyScore}%\n\nYou can now accept Furniture Assembly and Handyman jobs.`,
        [{ text: 'Awesome!', onPress: onExamComplete }]
      );
    } else {
      let failureReason = '';
      if (overallScore < PASSING_SCORE) {
        failureReason += `\nOverall: ${overallScore}% (need ${PASSING_SCORE}%)`;
      }
      if (problemSolvingScore < PROBLEM_SOLVING_PASSING_SCORE) {
        failureReason += `\nProblem-Solving: ${problemSolvingScore}% (need ${PROBLEM_SOLVING_PASSING_SCORE}%)`;
      }
      if (safetyScore < SAFETY_PASSING_SCORE) {
        failureReason += `\nSafety: ${safetyScore}% (need ${SAFETY_PASSING_SCORE}%)`;
      }

      Alert.alert(
        'Not Quite There',
        `You didn\'t meet all the requirements:${failureReason}\n\nReview the course material and try again. These standards exist because our customers deserve qualified help.`,
        [{ text: 'OK', onPress: onExamComplete }]
      );
    }
  };

  const saveExamResult = async (
    passed: boolean,
    overallScore?: number,
    problemSolvingScore?: number,
    safetyScore?: number
  ) => {
    if (!authContext?.user?.uid) return;

    try {
      const currentHandyGigz = worker?.handyGigz;
      const previousAttempts = currentHandyGigz?.exam?.attempts || 0;

      const finalOverallScore = overallScore ?? Math.round((correctAnswers / totalQuestions) * 100);
      const finalProblemSolvingScore = problemSolvingScore ??
        (problemSolvingTotal > 0 ? Math.round((problemSolvingCorrect / problemSolvingTotal) * 100) : 100);
      const finalSafetyScore = safetyScore ??
        (safetyTotal > 0 ? Math.round((safetyCorrect / safetyTotal) * 100) : 100);

      await updateWorker(authContext.user.uid, {
        handyGigz: {
          courseCompleted: currentHandyGigz?.courseCompleted || true,
          courseCompletedAt: currentHandyGigz?.courseCompletedAt,
          courseXP: currentHandyGigz?.courseXP,
          exam: {
            attempts: previousAttempts + 1,
            lastResult: passed ? 'passed' : 'failed',
            lastScore: finalOverallScore,
            lastProblemSolvingScore: finalProblemSolvingScore,
            lastSafetyScore: finalSafetyScore,
            passedAt: passed ? Date.now() : null,
          },
        },
      });

      console.log('[HandyExamFlow] Exam result saved:', {
        passed,
        finalOverallScore,
        finalProblemSolvingScore,
        finalSafetyScore
      });
    } catch (error) {
      console.error('[HandyExamFlow] Error saving exam result:', error);
    }
  };

  if (isExamComplete) {
    return null; // Alert will handle UI
  }

  // Convert our ExamQuestion type to gigzReady's expected type
  const questionForComponent = {
    ...currentQuestion,
    // Map problemSolving to safetyRelated for the badge display in ExamQuestion component
    // The component shows a badge for safetyRelated questions
  };

  return (
    <View style={styles.container}>
      {/* Header with Timer and Hearts */}
      <View style={styles.examHeader}>
        <Timer totalSeconds={EXAM_TIME_SECONDS} onTimeUp={handleTimeUp} />
        <View style={styles.headerCenter}>
          {currentQuestion.problemSolving && (
            <View style={styles.problemSolvingBadge}>
              <Text style={styles.problemSolvingText}>Problem-Solving</Text>
            </View>
          )}
        </View>
        <Hearts total={TOTAL_HEARTS} remaining={hearts} />
      </View>

      {/* Current Question */}
      <ExamQuestion
        question={questionForComponent as any}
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
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  problemSolvingBadge: {
    backgroundColor: '#FF9500',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  problemSolvingText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
});
