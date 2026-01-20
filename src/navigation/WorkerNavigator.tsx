import React from 'react';
import { StyleSheet, Image } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

// Screens
import WorkerHomeScreen from '../screens/worker/WorkerHomeScreen';
import IncomingJobScreen from '../screens/worker/IncomingJobScreen';
import WorkerEnRouteScreen from '../screens/worker/WorkerEnRouteScreen';
import ActiveJobScreen from '../screens/worker/ActiveJobScreen';
import WorkerProfileScreen from '../screens/worker/WorkerProfileScreen';
import WorkerEarningsScreen from '../screens/worker/WorkerEarningsScreen';
import WorkerHistoryScreen from '../screens/worker/WorkerHistoryScreen';
import WorkerSettingsScreen from '../screens/worker/WorkerSettingsScreen';
import WorkerGigzLabsScreen from '../screens/worker/WorkerGigzLabsScreen';
import WorkerJobBankScreen from '../screens/worker/WorkerJobBankScreen';
import CancellationDetailsScreen from '../screens/worker/CancellationDetailsScreen';
import GigzReadyScreen from '../screens/worker/GigzReadyScreen';
import HandyGigzScreen from '../screens/worker/HandyGigzScreen';
import ToolsVerificationScreen from '../screens/worker/ToolsVerificationScreen';
import SmartServeVerificationScreen from '../screens/worker/SmartServeVerificationScreen';
import ForkliftVerificationScreen from '../screens/worker/ForkliftVerificationScreen';
import { Work } from '../types';

export type WorkerStackParamList = {
  WorkerTabs: undefined;
  WorkerHome: undefined;
  IncomingJob: { jobId: string };
  EnRoute: { jobId: string };
  ActiveJob: { jobId: string };
  WorkerProfile: undefined;
  WorkerEarnings: undefined;
  WorkerHistory: undefined;
  WorkerSettings: undefined;
  CancellationDetails: { job: Work };
  GigzReady: undefined;
  HandyGigz: undefined;
  ToolsVerification: undefined;
  SmartServeVerification: undefined;
  ForkliftVerification: undefined;
};

export type WorkerTabParamList = {
  Home: undefined;
  GigzLabs: undefined;
  JobBank: undefined;
};

const Stack = createNativeStackNavigator<WorkerStackParamList>();
const Tab = createBottomTabNavigator<WorkerTabParamList>();

function WorkerTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor: '#000',
        tabBarInactiveTintColor: '#999',
        tabBarLabelStyle: styles.tabLabel,
      }}
    >
      <Tab.Screen
        name="Home"
        component={WorkerHomeScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="JobBank"
        component={WorkerJobBankScreen}
        options={{
          tabBarLabel: 'GigzPool',
          tabBarIcon: ({ color, focused }) => (
            <Image
              source={require('../../assets/calendarIcon.png')}
              style={{
                width: 40,
                height: 40,
                tintColor: color,
                marginBottom: -6,
              }}
              resizeMode="contain"
            />
          ),
        }}
      />
      <Tab.Screen
        name="GigzLabs"
        component={WorkerGigzLabsScreen}
        options={{
          tabBarLabel: 'Gigz Labs',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="flask" size={size} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

export default function WorkerNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerBackTitleVisible: false,
      }}
    >
      <Stack.Screen
        name="WorkerTabs"
        component={WorkerTabNavigator}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="IncomingJob"
        component={IncomingJobScreen}
        options={{ title: 'New Job Offer' }}
      />
      <Stack.Screen
        name="EnRoute"
        component={WorkerEnRouteScreen}
        options={{ title: 'En Route to Job' }}
      />
      <Stack.Screen
        name="ActiveJob"
        component={ActiveJobScreen}
        options={{ title: 'Active Job' }}
      />
      <Stack.Screen
        name="WorkerProfile"
        component={WorkerProfileScreen}
        options={{ title: 'Profile' }}
      />
      <Stack.Screen
        name="WorkerEarnings"
        component={WorkerEarningsScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="WorkerHistory"
        component={WorkerHistoryScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="WorkerSettings"
        component={WorkerSettingsScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="CancellationDetails"
        component={CancellationDetailsScreen}
        options={{ title: 'Job Cancelled' }}
      />
      <Stack.Screen
        name="GigzReady"
        component={GigzReadyScreen}
        options={{ title: 'Gigz Ready Assignment' }}
      />
      <Stack.Screen
        name="HandyGigz"
        component={HandyGigzScreen}
        options={{ title: 'Handy Gigz Certification' }}
      />
      <Stack.Screen
        name="ToolsVerification"
        component={ToolsVerificationScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="SmartServeVerification"
        component={SmartServeVerificationScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="ForkliftVerification"
        component={ForkliftVerificationScreen}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    height: 85,
    paddingTop: 8,
    paddingBottom: 28,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 10,
    position: 'absolute',
    borderTopWidth: 0,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '600',
  },
});
