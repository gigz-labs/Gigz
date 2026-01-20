import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface TimerProps {
  totalSeconds: number;
  onTimeUp: () => void;
}

export default function Timer({ totalSeconds, onTimeUp }: TimerProps) {
  const [secondsRemaining, setSecondsRemaining] = useState(totalSeconds);

  useEffect(() => {
    if (secondsRemaining <= 0) {
      onTimeUp();
      return;
    }

    const interval = setInterval(() => {
      setSecondsRemaining(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [secondsRemaining, onTimeUp]);

  const minutes = Math.floor(secondsRemaining / 60);
  const seconds = secondsRemaining % 60;
  const isLowTime = secondsRemaining <= 60;

  return (
    <View style={[styles.container, isLowTime && styles.containerWarning]}>
      <Ionicons
        name="time"
        size={20}
        color={isLowTime ? '#FF3B30' : '#007AFF'}
      />
      <Text style={[styles.time, isLowTime && styles.timeWarning]}>
        {minutes}:{seconds.toString().padStart(2, '0')}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0F7FF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
    borderWidth: 1,
    borderColor: '#007AFF',
  },
  containerWarning: {
    backgroundColor: '#FFE5E5',
    borderColor: '#FF3B30',
  },
  time: {
    fontSize: 16,
    fontWeight: '700',
    color: '#007AFF',
  },
  timeWarning: {
    color: '#FF3B30',
  },
});
