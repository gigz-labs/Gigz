import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { initializeFirebase } from './src/config/firebase';
import RoleSelectionScreen from './src/screens/RoleSelectionScreen';
import AuthScreen from './src/screens/AuthScreen';
import CustomerNavigator from './src/navigation/CustomerNavigator';
import WorkerNavigator from './src/navigation/WorkerNavigator';
import OnboardingNavigator from './src/navigation/OnboardingNavigator';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { Worker } from './src/types';

const Stack = createNativeStackNavigator();

// Initialize Firebase
initializeFirebase();

function AppNavigator() {
  const { user, userProfile, userRole: authUserRole, loading } = useAuth();
  const [userRole, setUserRole] = useState<'customer' | 'worker' | null>(null);
  const [roleLoading, setRoleLoading] = useState(true);
  const [showOnboarding, setShowOnboarding] = useState(false);

  useEffect(() => {
    loadRole();
  }, []);

  // Check if worker needs onboarding
  useEffect(() => {
    if (user && authUserRole === 'worker' && userProfile) {
      const worker = userProfile as Worker;
      // Show onboarding if not complete
      setShowOnboarding(!worker.onboardingComplete);
    } else {
      setShowOnboarding(false);
    }
  }, [user, authUserRole, userProfile]);

  const loadRole = async () => {
    try {
      const savedRole = await AsyncStorage.getItem('userRole');
      if (savedRole === 'customer' || savedRole === 'worker') {
        setUserRole(savedRole);
      }
    } catch (error) {
      console.error('Error loading role:', error);
    } finally {
      setRoleLoading(false);
    }
  };

  const handleRoleSelect = async (role: 'customer' | 'worker') => {
    await AsyncStorage.setItem('userRole', role);
    setUserRole(role);
  };

  const handleBackToRoleSelection = async () => {
    await AsyncStorage.removeItem('userRole');
    setUserRole(null);
  };

  const handleOnboardingComplete = () => {
    setShowOnboarding(false);
  };

  if (loading || roleLoading) {
    return null; // Could add a loading screen here
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {!user ? (
        <>
          {!userRole ? (
            <Stack.Screen name="RoleSelection">
              {(props) => <RoleSelectionScreen {...props} onRoleSelect={handleRoleSelect} />}
            </Stack.Screen>
          ) : (
            <Stack.Screen name="Auth">
              {(props) => <AuthScreen {...props} role={userRole} onBack={handleBackToRoleSelection} />}
            </Stack.Screen>
          )}
        </>
      ) : (
        <>
          {userRole === 'customer' || authUserRole === 'customer' ? (
            <Stack.Screen name="CustomerApp" component={CustomerNavigator} />
          ) : showOnboarding ? (
            <Stack.Screen name="Onboarding">
              {() => <OnboardingNavigator onComplete={handleOnboardingComplete} />}
            </Stack.Screen>
          ) : (
            <Stack.Screen name="WorkerApp" component={WorkerNavigator} />
          )}
        </>
      )}
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <NavigationContainer>
        <AppNavigator />
      </NavigationContainer>
    </AuthProvider>
  );
}
