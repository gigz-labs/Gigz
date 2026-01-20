import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { CustomerStackParamList } from '../../navigation/CustomerNavigator';

type NavigationProp = NativeStackNavigationProp<CustomerStackParamList>;

interface AccountRowProps {
  icon: string;
  title: string;
  subtitle?: string;
  onPress: () => void;
}

function AccountRow({ icon, title, subtitle, onPress }: AccountRowProps) {
  return (
    <TouchableOpacity style={styles.row} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.rowIcon}>
        <Ionicons name={icon as any} size={24} color="#000" />
      </View>
      <View style={styles.rowContent}>
        <Text style={styles.rowTitle}>{title}</Text>
        {subtitle && <Text style={styles.rowSubtitle}>{subtitle}</Text>}
      </View>
      <Ionicons name="chevron-forward" size={20} color="#999" />
    </TouchableOpacity>
  );
}

export default function AccountScreen() {
  const navigation = useNavigation<NavigationProp>();

  const handlePress = (item: string) => {
    Alert.alert(item, `${item} feature coming soon!`);
  };

  const ACCOUNT_SECTIONS = [
    {
      title: 'Account',
      items: [
        { icon: 'person-outline', title: 'My Profile', subtitle: 'Edit your profile info', screen: 'Profile' },
        { icon: 'card-outline', title: 'Payment Options', subtitle: 'Manage payment methods' },
        { icon: 'briefcase-outline', title: 'Job History', subtitle: 'View past jobs', screen: 'JobHistory' },
      ],
    },
    {
      title: 'Support',
      items: [
        { icon: 'shield-checkmark-outline', title: 'Safety', subtitle: 'Safety tools & resources' },
        { icon: 'chatbubbles-outline', title: 'Disputes & Support', subtitle: 'Get help with issues' },
      ],
    },
    {
      title: 'Preferences',
      items: [
        { icon: 'settings-outline', title: 'Settings', subtitle: 'App preferences', screen: 'Settings' },
        { icon: 'lock-closed-outline', title: 'Privacy', subtitle: 'Privacy controls' },
        { icon: 'notifications-outline', title: 'Notifications', subtitle: 'Manage notifications' },
      ],
    },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Account</Text>
      </View>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        {ACCOUNT_SECTIONS.map((section, sectionIndex) => (
          <View key={sectionIndex} style={styles.section}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <View style={styles.sectionContent}>
              {section.items.map((item, itemIndex) => (
                <AccountRow
                  key={itemIndex}
                  icon={item.icon}
                  title={item.title}
                  subtitle={item.subtitle}
                  onPress={() => {
                    if (item.screen) {
                      navigation.navigate(item.screen as any);
                    } else {
                      handlePress(item.title);
                    }
                  }}
                />
              ))}
            </View>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#000',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingBottom: 100,
  },
  section: {
    marginTop: 24,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    paddingHorizontal: 20,
    marginBottom: 8,
  },
  sectionContent: {
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#E5E5EA',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  rowIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  rowContent: {
    flex: 1,
  },
  rowTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#000',
  },
  rowSubtitle: {
    fontSize: 13,
    color: '#666',
    marginTop: 2,
  },
});
