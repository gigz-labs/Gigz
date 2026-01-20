import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

interface Props {
  onRoleSelect: (role: 'customer' | 'worker') => void;
}

export default function RoleSelectionScreen({ onRoleSelect }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Welcome to Gigz</Text>
      <Text style={styles.subtitle}>How would you like to continue?</Text>

      <TouchableOpacity
        style={styles.button}
        onPress={() => onRoleSelect('customer')}
      >
        <Text style={styles.buttonText}>Continue as Customer</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.button}
        onPress={() => onRoleSelect('worker')}
      >
        <Text style={styles.buttonText}>Continue as Worker</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 18,
    color: '#666',
    marginBottom: 40,
  },
  button: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 40,
    paddingVertical: 15,
    borderRadius: 10,
    marginVertical: 10,
    width: '80%',
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
  },
});
