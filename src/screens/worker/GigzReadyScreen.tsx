import React from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import GigzReadyFlow from '../../features/gigzReady/GigzReadyFlow';

// Dev flag: Set to true to use WebView fallback
const USE_WEBVIEW_FALLBACK = false;

export default function GigzReadyScreen() {
  // WebView implementation moved to GigzReadyScreen.webview.tsx (fallback only)
  if (USE_WEBVIEW_FALLBACK) {
    // TODO: Import and render WebView version if needed for dev/testing
    throw new Error('WebView fallback not configured. Set USE_WEBVIEW_FALLBACK to false.');
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <GigzReadyFlow />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
});
