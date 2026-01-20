import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface HeartsProps {
  total: number;
  remaining: number;
}

export default function Hearts({ total, remaining }: HeartsProps) {
  return (
    <View style={styles.container}>
      {Array.from({ length: total }).map((_, index) => (
        <Ionicons
          key={index}
          name={index < remaining ? 'heart' : 'heart-outline'}
          size={24}
          color={index < remaining ? '#FF3B30' : '#CCC'}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: 6,
  },
});
