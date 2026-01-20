import React from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import HandyGigzFlow from '../../features/handyGigz/HandyGigzFlow';

export default function HandyGigzScreen() {
  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <HandyGigzFlow />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
});
