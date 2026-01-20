import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  StatusBar,
  Switch,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { WorkerStackParamList } from '../../navigation/WorkerNavigator';
import { Ionicons } from '@expo/vector-icons';
import { Worker } from '../../types';
import { updateWorker } from '../../services/database';
import Slider from '@react-native-community/slider';

type NavigationProp = NativeStackNavigationProp<WorkerStackParamList, 'WorkerSettings'>;

export default function WorkerSettingsScreen() {
  const { signOut, user, userProfile } = useAuth();
  const navigation = useNavigation<NavigationProp>();
  const worker = userProfile as Worker;

  const [autoAcceptJobs, setAutoAcceptJobs] = useState(false);
  const [pushNotifications, setPushNotifications] = useState(true);

  // Availability settings
  const [showAvailabilityModal, setShowAvailabilityModal] = useState(false);
  const [preferredDays, setPreferredDays] = useState<number[]>(worker?.preferredDays || [1, 2, 3, 4, 5]); // Mon-Fri by default
  const [preferredStartHour, setPreferredStartHour] = useState(worker?.preferredStartHour ?? 9);
  const [preferredEndHour, setPreferredEndHour] = useState(worker?.preferredEndHour ?? 17);
  const [maxDistanceKm, setMaxDistanceKm] = useState(worker?.maxDistanceKm ?? 50);

  const handleSaveAvailability = async () => {
    try {
      if (!worker?.id) return;

      // Validation
      if (preferredStartHour >= preferredEndHour) {
        Alert.alert('Invalid Hours', 'Start hour must be before end hour');
        return;
      }

      if (preferredDays.length === 0) {
        Alert.alert('Select Days', 'Please select at least one day');
        return;
      }

      await updateWorker(worker.id, {
        preferredDays,
        preferredStartHour,
        preferredEndHour,
        maxDistanceKm,
      });

      setShowAvailabilityModal(false);
      Alert.alert('Success', 'Availability preferences saved!');
    } catch (error) {
      console.error('Error saving availability:', error);
      Alert.alert('Error', 'Failed to save preferences');
    }
  };

  const toggleDay = (day: number) => {
    if (preferredDays.includes(day)) {
      setPreferredDays(preferredDays.filter(d => d !== day));
    } else {
      setPreferredDays([...preferredDays, day].sort());
    }
  };

  const formatHour = (hour: number): string => {
    if (hour === 0) return '12:00 AM';
    if (hour < 12) return `${hour}:00 AM`;
    if (hour === 12) return '12:00 PM';
    return `${hour - 12}:00 PM`;
  };

  const getDaysLabel = (): string => {
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    if (preferredDays.length === 0) return 'No days selected';
    if (preferredDays.length === 7) return 'Every day';
    if (JSON.stringify(preferredDays) === JSON.stringify([1, 2, 3, 4, 5])) return 'Weekdays';
    if (JSON.stringify(preferredDays) === JSON.stringify([0, 6])) return 'Weekends';
    return preferredDays.map(d => dayNames[d]).join(', ');
  };

  const handleSignOut = async () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            try {
              // Set worker as unavailable before signing out
              if (worker?.id) {
                await updateWorker(worker.id, { available: false });
              }
              await signOut();
              await AsyncStorage.removeItem('userRole');
            } catch (error) {
              console.error('Error signing out:', error);
              Alert.alert('Error', 'Failed to sign out');
            }
          },
        },
      ]
    );
  };

  const SettingItem = ({
    title,
    onPress,
    destructive = false,
    icon,
    showChevron = true,
  }: {
    title: string;
    onPress: () => void;
    destructive?: boolean;
    icon?: string;
    showChevron?: boolean;
  }) => (
    <TouchableOpacity
      style={styles.settingItem}
      onPress={onPress}
    >
      <View style={styles.settingLeft}>
        {icon && (
          <Ionicons
            name={icon as any}
            size={20}
            color={destructive ? '#FF3B30' : '#666'}
            style={styles.settingIcon}
          />
        )}
        <Text style={[styles.settingText, destructive && styles.destructiveText]}>
          {title}
        </Text>
      </View>
      {showChevron && <Text style={styles.chevron}>›</Text>}
    </TouchableOpacity>
  );

  const ToggleSetting = ({
    title,
    value,
    onValueChange,
    icon,
  }: {
    title: string;
    value: boolean;
    onValueChange: (value: boolean) => void;
    icon?: string;
  }) => (
    <View style={styles.settingItem}>
      <View style={styles.settingLeft}>
        {icon && (
          <Ionicons
            name={icon as any}
            size={20}
            color="#666"
            style={styles.settingIcon}
          />
        )}
        <Text style={styles.settingText}>{title}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: '#E5E5EA', true: '#34C759' }}
        thumbColor="#fff"
      />
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#212121" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Settings</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content}>
        {/* Account Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account</Text>
          <View style={styles.card}>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Name</Text>
              <Text style={styles.infoValue}>{worker?.name || 'Not set'}</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Email</Text>
              <Text style={styles.infoValue}>{user?.email}</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Phone</Text>
              <Text style={styles.infoValue}>{worker?.phoneNumber || 'Not set'}</Text>
            </View>
          </View>
        </View>

        {/* Work Preferences */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Work Preferences</Text>
          <View style={styles.card}>
            <SettingItem
              icon="briefcase-outline"
              title="Work Types"
              onPress={() => Alert.alert('Work Types', 'Manage your service offerings. Coming soon.')}
            />
            <View style={styles.divider} />
            <SettingItem
              icon="location-outline"
              title="Service Area"
              onPress={() => Alert.alert('Service Area', 'Set your preferred work radius. Coming soon.')}
            />
            <View style={styles.divider} />
            <TouchableOpacity
              style={styles.settingItem}
              onPress={() => setShowAvailabilityModal(true)}
            >
              <View style={styles.settingLeft}>
                <Ionicons
                  name="time-outline"
                  size={20}
                  color="#666"
                  style={styles.settingIcon}
                />
                <View style={{ flex: 1 }}>
                  <Text style={styles.settingText}>Availability Schedule</Text>
                  <Text style={styles.settingSubtext}>
                    {getDaysLabel()} • {formatHour(preferredStartHour)} - {formatHour(preferredEndHour)} • {maxDistanceKm}km
                  </Text>
                </View>
              </View>
              <Text style={styles.chevron}>›</Text>
            </TouchableOpacity>
            <View style={styles.divider} />
            <ToggleSetting
              icon="flash-outline"
              title="Auto-Accept Jobs"
              value={autoAcceptJobs}
              onValueChange={(value) => {
                setAutoAcceptJobs(value);
                Alert.alert(
                  'Auto-Accept Jobs',
                  value
                    ? 'Jobs will be automatically accepted within your preferences'
                    : 'You will manually review each job offer'
                );
              }}
            />
          </View>
        </View>

        {/* Earnings & Payouts */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Earnings & Payouts</Text>
          <View style={styles.card}>
            <SettingItem
              icon="wallet-outline"
              title="Payout Methods"
              onPress={() => Alert.alert('Payout Methods', 'Set up direct deposit and payment preferences. Coming soon.')}
            />
            <View style={styles.divider} />
            <SettingItem
              icon="document-text-outline"
              title="Tax Information"
              onPress={() => Alert.alert('Tax Info', 'Manage your W-9 and tax documents. Coming soon.')}
            />
            <View style={styles.divider} />
            <SettingItem
              icon="receipt-outline"
              title="Earnings Reports"
              onPress={() => Alert.alert('Reports', 'Download detailed earnings reports. Coming soon.')}
            />
          </View>
        </View>

        {/* Notifications */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Notifications</Text>
          <View style={styles.card}>
            <ToggleSetting
              icon="notifications-outline"
              title="Push Notifications"
              value={pushNotifications}
              onValueChange={setPushNotifications}
            />
            <View style={styles.divider} />
            <SettingItem
              icon="mail-outline"
              title="Email Notifications"
              onPress={() => Alert.alert('Email Notifications', 'Manage email notification preferences. Coming soon.')}
            />
            <View style={styles.divider} />
            <SettingItem
              icon="chatbubble-outline"
              title="SMS Notifications"
              onPress={() => Alert.alert('SMS Notifications', 'Manage text message preferences. Coming soon.')}
            />
          </View>
        </View>

        {/* App Preferences */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>App Preferences</Text>
          <View style={styles.card}>
            <SettingItem
              icon="language-outline"
              title="Language"
              onPress={() => Alert.alert('Language', 'Language settings coming soon')}
            />
            <View style={styles.divider} />
            <SettingItem
              icon="moon-outline"
              title="Dark Mode"
              onPress={() => Alert.alert('Dark Mode', 'Dark mode coming soon')}
            />
          </View>
        </View>

        {/* Support */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Support</Text>
          <View style={styles.card}>
            <SettingItem
              icon="help-circle-outline"
              title="Help Center"
              onPress={() => Alert.alert('Help', 'Help center coming soon')}
            />
            <View style={styles.divider} />
            <SettingItem
              icon="call-outline"
              title="Contact Support"
              onPress={() => Alert.alert('Contact', 'Contact support coming soon')}
            />
            <View style={styles.divider} />
            <SettingItem
              icon="shield-checkmark-outline"
              title="Safety Guidelines"
              onPress={() => Alert.alert('Safety', 'Safety guidelines coming soon')}
            />
            <View style={styles.divider} />
            <SettingItem
              icon="document-outline"
              title="Terms of Service"
              onPress={() => Alert.alert('Terms', 'Terms of service coming soon')}
            />
            <View style={styles.divider} />
            <SettingItem
              icon="lock-closed-outline"
              title="Privacy Policy"
              onPress={() => Alert.alert('Privacy', 'Privacy policy coming soon')}
            />
          </View>
        </View>

        {/* Account Actions */}
        <View style={styles.section}>
          <View style={styles.card}>
            <SettingItem
              icon="log-out-outline"
              title="Sign Out"
              onPress={handleSignOut}
              destructive
              showChevron={false}
            />
          </View>
        </View>

        <View style={styles.version}>
          <Text style={styles.versionText}>GIGZii Worker v1.0.0</Text>
          <Text style={styles.versionSubtext}>Worker ID: {worker?.id.substring(0, 8)}</Text>
        </View>
      </ScrollView>

      {/* Availability Modal */}
      <Modal
        visible={showAvailabilityModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowAvailabilityModal(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowAvailabilityModal(false)}
        >
          <TouchableOpacity activeOpacity={1} onPress={() => {}}>
            <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Availability Schedule</Text>
              <TouchableOpacity onPress={() => setShowAvailabilityModal(false)}>
                <Ionicons name="close" size={28} color="#666" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
              {/* Preferred Days */}
              <View style={styles.settingSection}>
                <Text style={styles.settingLabel}>Preferred Days</Text>
                <Text style={styles.settingDescription}>Select the days you're available to work</Text>
                <View style={styles.daysContainer}>
                  {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day, index) => (
                    <TouchableOpacity
                      key={index}
                      style={[
                        styles.dayButton,
                        preferredDays.includes(index) && styles.dayButtonActive
                      ]}
                      onPress={() => toggleDay(index)}
                    >
                      <Text style={[
                        styles.dayButtonText,
                        preferredDays.includes(index) && styles.dayButtonTextActive
                      ]}>
                        {day}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Preferred Hours */}
              <View style={styles.settingSection}>
                <Text style={styles.settingLabel}>Start Hour</Text>
                <Text style={styles.settingDescription}>Earliest time you want to start work</Text>
                <View style={styles.sliderContainer}>
                  <Text style={styles.sliderValue}>{formatHour(preferredStartHour)}</Text>
                  <Slider
                    style={styles.slider}
                    minimumValue={0}
                    maximumValue={23}
                    step={1}
                    value={preferredStartHour}
                    onValueChange={setPreferredStartHour}
                    minimumTrackTintColor="#10B981"
                    maximumTrackTintColor="#E5E5EA"
                    thumbTintColor="#10B981"
                  />
                </View>
              </View>

              <View style={styles.settingSection}>
                <Text style={styles.settingLabel}>End Hour</Text>
                <Text style={styles.settingDescription}>Latest time you want to finish work</Text>
                <View style={styles.sliderContainer}>
                  <Text style={styles.sliderValue}>{formatHour(preferredEndHour)}</Text>
                  <Slider
                    style={styles.slider}
                    minimumValue={0}
                    maximumValue={23}
                    step={1}
                    value={preferredEndHour}
                    onValueChange={setPreferredEndHour}
                    minimumTrackTintColor="#10B981"
                    maximumTrackTintColor="#E5E5EA"
                    thumbTintColor="#10B981"
                  />
                </View>
              </View>

              {/* Max Distance */}
              <View style={styles.settingSection}>
                <Text style={styles.settingLabel}>Maximum Distance</Text>
                <Text style={styles.settingDescription}>How far you're willing to travel for jobs</Text>
                <View style={styles.sliderContainer}>
                  <Text style={styles.sliderValue}>{maxDistanceKm} km</Text>
                  <Slider
                    style={styles.slider}
                    minimumValue={5}
                    maximumValue={100}
                    step={5}
                    value={maxDistanceKm}
                    onValueChange={setMaxDistanceKm}
                    minimumTrackTintColor="#10B981"
                    maximumTrackTintColor="#E5E5EA"
                    thumbTintColor="#10B981"
                  />
                </View>
              </View>
            </ScrollView>

            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={styles.saveButton}
                onPress={handleSaveAvailability}
              >
                <Text style={styles.saveButtonText}>Save Preferences</Text>
              </TouchableOpacity>
            </View>
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#212121',
  },
  placeholder: {
    width: 40,
  },
  content: {
    flex: 1,
  },
  section: {
    marginTop: 20,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginLeft: 16,
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  card: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  infoLabel: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 16,
    color: '#666',
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingIcon: {
    marginRight: 12,
  },
  settingText: {
    fontSize: 16,
    color: '#333',
  },
  destructiveText: {
    color: '#FF3B30',
    fontWeight: '600',
  },
  chevron: {
    fontSize: 20,
    color: '#C7C7CC',
  },
  divider: {
    height: 1,
    backgroundColor: '#E5E5EA',
    marginLeft: 48,
  },
  version: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  versionText: {
    fontSize: 14,
    color: '#999',
  },
  versionSubtext: {
    fontSize: 12,
    color: '#BBB',
    marginTop: 4,
  },
  settingSubtext: {
    fontSize: 13,
    color: '#999',
    marginTop: 2,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '80%',
    overflow: 'hidden',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#212121',
  },
  modalBody: {
    flex: 1,
    padding: 20,
  },
  settingSection: {
    marginBottom: 28,
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212121',
    marginBottom: 4,
  },
  settingDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
  },
  daysContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  dayButton: {
    flex: 1,
    paddingVertical: 12,
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E5EA',
  },
  dayButtonActive: {
    backgroundColor: '#10B981',
    borderColor: '#10B981',
  },
  dayButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  dayButtonTextActive: {
    color: '#fff',
  },
  sliderContainer: {
    alignItems: 'center',
  },
  sliderValue: {
    fontSize: 18,
    fontWeight: '600',
    color: '#10B981',
    marginBottom: 8,
  },
  slider: {
    width: '100%',
    height: 40,
  },
  modalFooter: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#E5E5EA',
  },
  saveButton: {
    backgroundColor: '#10B981',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
