import React from 'react';
import { View, StyleSheet, Image } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

// Screens
import CustomerHomeScreen from '../screens/customer/CustomerHomeScreen';
import JobStatusScreen from '../screens/customer/JobStatusScreen';
import ProfileScreen from '../screens/customer/ProfileScreen';
import JobHistoryScreen from '../screens/customer/JobHistoryScreen';
import SettingsScreen from '../screens/customer/SettingsScreen';
import JobBankScreen from '../screens/customer/JobBankScreen';
import GigzLabsScreen from '../screens/customer/GigzLabsScreen';
import AccountScreen from '../screens/customer/AccountScreen';
import JobChatScreen from '../screens/customer/JobChatScreen';

export type CustomerStackParamList = {
  CustomerTabs: undefined;
  CustomerHome: undefined;
  JobStatus: { jobId: string };
  JobChat: { jobId: string; workerId: string };
  Profile: undefined;
  JobHistory: undefined;
  Settings: undefined;
  JobBank: {
    workType?: string;
    location?: { latitude: number; longitude: number; address?: string };
    duration?: string;
    price?: number;
  } | undefined;
};

export type CustomerTabParamList = {
  Home: undefined;
  GigzPool: {
    workType?: string;
    location?: { latitude: number; longitude: number; address?: string };
    duration?: string;
    price?: number;
  } | undefined;
  GigzLabs: undefined;
  Account: undefined;
};

const Stack = createNativeStackNavigator<CustomerStackParamList>();
const Tab = createBottomTabNavigator<CustomerTabParamList>();

function CustomerTabNavigator() {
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
        component={CustomerHomeScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="GigzPool"
        component={JobBankScreen}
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
        component={GigzLabsScreen}
        options={{
          tabBarLabel: 'Gigz Labs',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="flask" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Account"
        component={AccountScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person" size={size} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

export default function CustomerNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerBackTitleVisible: false,
      }}
    >
      <Stack.Screen
        name="CustomerTabs"
        component={CustomerTabNavigator}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="JobStatus"
        component={JobStatusScreen}
        options={{ title: 'Job Status' }}
      />
      <Stack.Screen
        name="JobChat"
        component={JobChatScreen}
        options={{ title: 'Chat' }}
      />
      <Stack.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ title: 'My Profile' }}
      />
      <Stack.Screen
        name="JobHistory"
        component={JobHistoryScreen}
        options={{ title: 'Job History' }}
      />
      <Stack.Screen
        name="Settings"
        component={SettingsScreen}
        options={{ title: 'Settings' }}
      />
      <Stack.Screen
        name="JobBank"
        component={JobBankScreen}
        options={{ title: 'Job Bank' }}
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
