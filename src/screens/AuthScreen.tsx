import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { WorkType } from '../types';

interface Props {
  role: 'customer' | 'worker';
  onBack: () => void;
}

export default function AuthScreen({ role, onBack }: Props) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [selectedWorkTypes, setSelectedWorkTypes] = useState<WorkType[]>(['General Labour']);
  const { signUp, signIn } = useAuth();
  const [loading, setLoading] = useState(false);

  const handleAuth = async () => {
    Keyboard.dismiss();

    if (!email || !password) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    if (isSignUp && (!name || !phoneNumber)) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    setLoading(true);
    try {
      if (isSignUp) {
        await signUp(email, password, name, phoneNumber, role, selectedWorkTypes);
      } else {
        await signIn(email, password, role);
      }
    } catch (error: any) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  const toggleWorkType = (workType: WorkType) => {
    if (selectedWorkTypes.includes(workType)) {
      setSelectedWorkTypes(selectedWorkTypes.filter((t) => t !== workType));
    } else {
      setSelectedWorkTypes([...selectedWorkTypes, workType]);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <TouchableOpacity style={styles.backButton} onPress={onBack}>
        <Text style={styles.backButtonText}>← Back</Text>
      </TouchableOpacity>

      <ScrollView contentContainerStyle={styles.scrollContainer} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>
          {isSignUp ? 'Sign Up' : 'Sign In'} as {role === 'customer' ? 'Customer' : 'Worker'}
        </Text>

        {isSignUp && (
          <>
            <TextInput
              style={styles.input}
              placeholder="Name"
              value={name}
              onChangeText={setName}
              autoCapitalize="words"
            />
            <TextInput
              style={styles.input}
              placeholder="Phone Number"
              value={phoneNumber}
              onChangeText={setPhoneNumber}
              keyboardType="phone-pad"
            />
          </>
        )}

        <TextInput
          style={styles.input}
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />
        <TextInput
          style={styles.input}
          placeholder="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        {isSignUp && role === 'worker' && (
          <View style={styles.workTypeContainer}>
            <Text style={styles.label}>Select Work Types:</Text>
            <TouchableOpacity
              style={[
                styles.workTypeButton,
                selectedWorkTypes.includes('Moving help') && styles.workTypeButtonSelected,
              ]}
              onPress={() => toggleWorkType('Moving help')}
            >
              <Text
                style={[
                  styles.workTypeButtonText,
                  selectedWorkTypes.includes('Moving help') && styles.workTypeButtonTextSelected,
                ]}
              >
                Moving help
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.workTypeButton,
                selectedWorkTypes.includes('General Labour') && styles.workTypeButtonSelected,
              ]}
              onPress={() => toggleWorkType('General Labour')}
            >
              <Text
                style={[
                  styles.workTypeButtonText,
                  selectedWorkTypes.includes('General Labour') && styles.workTypeButtonTextSelected,
                ]}
              >
                General Labour
              </Text>
            </TouchableOpacity>
          </View>
        )}

        <TouchableOpacity
          style={styles.button}
          onPress={handleAuth}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            {loading ? 'Loading...' : isSignUp ? 'Sign Up' : 'Sign In'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => setIsSignUp(!isSignUp)}>
          <Text style={styles.toggleText}>
            {isSignUp ? 'Already have an account? Sign In' : "Don't have an account? Sign Up"}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  backButton: {
    position: 'absolute',
    top: 50,
    left: 20,
    padding: 8,
    zIndex: 10,
  },
  backButtonText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '600',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 30,
    textAlign: 'center',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 15,
    borderRadius: 8,
    marginBottom: 15,
    fontSize: 16,
  },
  button: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 8,
    marginTop: 10,
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
  },
  toggleText: {
    color: '#007AFF',
    textAlign: 'center',
    marginTop: 20,
    fontSize: 16,
  },
  workTypeContainer: {
    marginBottom: 15,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
  },
  workTypeButton: {
    borderWidth: 1,
    borderColor: '#007AFF',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  workTypeButtonSelected: {
    backgroundColor: '#007AFF',
  },
  workTypeButtonText: {
    color: '#007AFF',
    fontSize: 16,
    textAlign: 'center',
  },
  workTypeButtonTextSelected: {
    color: '#fff',
  },
});
