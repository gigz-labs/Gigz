import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import {
  ServiceSelectionScreen,
  ToolsCheckScreen,
  OnboardingCompleteScreen,
} from '../screens/worker/onboarding';
import { useAuth } from '../context/AuthContext';
import { Worker, OnboardingStep as OnboardingStepType } from '../types';

interface Props {
  onComplete: () => void;
}

// UI step numbers for navigation
type UIStep = 1 | 2 | 3;

// Map database step to UI step
const stepToUI: Record<OnboardingStepType, UIStep> = {
  basic_info: 1,
  services: 2,
  tools: 3,
  complete: 3,
};

export default function OnboardingNavigator({ onComplete }: Props) {
  const { userProfile } = useAuth();
  const worker = userProfile as Worker | null;

  // Determine starting step based on saved progress
  const getInitialStep = (): UIStep => {
    if (!worker?.onboardingStep) return 1;
    return stepToUI[worker.onboardingStep] || 1;
  };

  const [currentStep, setCurrentStep] = useState<UIStep>(getInitialStep);

  const handleServiceSelectionNext = () => {
    setCurrentStep(2);
  };

  const handleToolsCheckNext = () => {
    setCurrentStep(3);
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => (prev - 1) as UIStep);
    }
  };

  return (
    <View style={styles.container}>
      {currentStep === 1 && (
        <ServiceSelectionScreen
          onNext={handleServiceSelectionNext}
          onBack={() => {}} // Can't go back from first step
        />
      )}
      {currentStep === 2 && (
        <ToolsCheckScreen
          onNext={handleToolsCheckNext}
          onBack={handleBack}
        />
      )}
      {currentStep === 3 && (
        <OnboardingCompleteScreen
          onComplete={onComplete}
          onBack={handleBack}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
