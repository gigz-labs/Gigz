import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Dimensions, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StepComponentProps } from '../types';

const SCENE_WIDTH = Dimensions.get('window').width - 48;
const SCENE_HEIGHT = 300;

export default function TapHazardStep({ step, onContinue }: StepComponentProps) {
  const [tappedHotspots, setTappedHotspots] = useState<number[]>([]);
  const [isComplete, setIsComplete] = useState(false);

  const hotspots = step.hotspots || [];
  const hazardsFound = hotspots.filter((h, i) => !h.safe && tappedHotspots.includes(i)).length;
  const totalHazards = hotspots.filter(h => !h.safe).length;
  const allHazardsFound = hazardsFound === totalHazards;

  const handleTapHotspot = (index: number) => {
    if (tappedHotspots.includes(index)) return;

    const hotspot = hotspots[index];
    setTappedHotspots(prev => [...prev, index]);

    // Check if all hazards are found
    const newTappedHotspots = [...tappedHotspots, index];
    const newHazardsFound = hotspots.filter(
      (h, i) => !h.safe && newTappedHotspots.includes(i)
    ).length;

    if (newHazardsFound === totalHazards) {
      setIsComplete(true);
    }
  };

  const handleContinue = () => {
    if (!isComplete) return;
    onContinue();
  };

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={true}
      >
        {/* Header */}
        <View style={styles.header}>
          {step.title && <Text style={styles.title}>{step.title}</Text>}
          {step.body && <Text style={styles.body}>{step.body}</Text>}
        </View>

        {/* Progress */}
        <View style={styles.progress}>
          <Ionicons name="warning" size={20} color="#FF9500" />
          <Text style={styles.progressText}>
            Found {hazardsFound} of {totalHazards} hazards
          </Text>
        </View>

        {/* Scene */}
        <View style={styles.scene}>
          {/* Work Area Visual Elements */}
          <View style={styles.workArea}>
            {/* Floor */}
            <View style={styles.floor} />

            {/* Wall */}
            <View style={styles.wall}>
              <View style={styles.electricalBox}>
                <Ionicons name="flash" size={16} color="#FF9500" />
              </View>
            </View>

            {/* Items in the workspace */}
            <View style={styles.workItem} pointerEvents="none">
              <Ionicons name="cube" size={40} color="#8B7355" />
            </View>

            <View style={[styles.workItem, { left: '60%', top: '45%' }]} pointerEvents="none">
              <Ionicons name="construct" size={32} color="#666" />
            </View>

            {/* Wet floor area (visual indicator) */}
            <View style={styles.wetFloor} pointerEvents="none" />

            {/* Ladder */}
            <View style={[styles.ladder, { right: '15%', top: '25%' }]} pointerEvents="none">
              <View style={styles.ladderRung} />
              <View style={styles.ladderRung} />
              <View style={styles.ladderRung} />
            </View>
          </View>

          {/* Hotspots */}
          {hotspots.map((hotspot, index) => {
            const isTapped = tappedHotspots.includes(index);
            const isHazard = !hotspot.safe;
            const left = (hotspot.x / 100) * SCENE_WIDTH - 25;
            const top = (hotspot.y / 100) * SCENE_HEIGHT - 25;

            return (
              <TouchableOpacity
                key={index}
                style={[
                  styles.hotspot,
                  { left, top },
                  isTapped && isHazard && styles.hotspotHazardTapped,
                  isTapped && !isHazard && styles.hotspotSafeTapped,
                ]}
                onPress={() => handleTapHotspot(index)}
                activeOpacity={0.7}
              >
                {!isTapped ? (
                  <View style={styles.hotspotPulse}>
                    <View style={styles.hotspotDot} />
                  </View>
                ) : (
                  <Ionicons
                    name={isHazard ? 'warning' : 'checkmark-circle'}
                    size={32}
                    color={isHazard ? '#FF3B30' : '#34C759'}
                  />
                )}
                {isTapped && hotspot.label && (
                  <View style={styles.labelBubble}>
                    <Text style={styles.labelText}>{hotspot.label}</Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Completion Badge */}
        {isComplete && (
          <View style={styles.completeBadge}>
            <Ionicons name="shield-checkmark" size={24} color="#34C759" />
            <Text style={styles.completeText}>All hazards identified!</Text>
            {step.xp && (
              <View style={styles.xpBadge}>
                <Ionicons name="star" size={14} color="#FF9500" />
                <Text style={styles.xpText}>+{step.xp} XP</Text>
              </View>
            )}
          </View>
        )}

        {/* Continue Button */}
        {isComplete && (
          <TouchableOpacity
            style={styles.button}
            onPress={handleContinue}
            activeOpacity={0.8}
          >
            <Text style={styles.buttonText}>Continue</Text>
            <Ionicons name="arrow-forward" size={20} color="#fff" />
          </TouchableOpacity>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#000',
    marginBottom: 8,
  },
  body: {
    fontSize: 16,
    color: '#666',
    lineHeight: 24,
  },
  progress: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF4E5',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    gap: 8,
    marginBottom: 16,
  },
  progressText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FF9500',
  },
  scene: {
    width: SCENE_WIDTH,
    height: SCENE_HEIGHT,
    backgroundColor: '#E8E5E0',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#999',
    marginBottom: 16,
    position: 'relative',
    overflow: 'hidden',
  },
  workArea: {
    width: '100%',
    height: '100%',
    position: 'relative',
  },
  floor: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '40%',
    backgroundColor: '#C8C3BC',
    borderTopWidth: 2,
    borderTopColor: '#999',
  },
  wall: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '60%',
    backgroundColor: '#D4D0C8',
  },
  electricalBox: {
    position: 'absolute',
    top: '30%',
    right: '20%',
    width: 40,
    height: 40,
    backgroundColor: '#FFE5CC',
    borderWidth: 2,
    borderColor: '#FF9500',
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  workItem: {
    position: 'absolute',
    left: '20%',
    top: '55%',
    zIndex: 5,
  },
  wetFloor: {
    position: 'absolute',
    left: '25%',
    bottom: '5%',
    width: 80,
    height: 60,
    backgroundColor: 'rgba(135, 206, 250, 0.4)',
    borderRadius: 40,
    borderWidth: 2,
    borderColor: 'rgba(135, 206, 250, 0.6)',
    borderStyle: 'dashed',
  },
  ladder: {
    position: 'absolute',
    width: 30,
    height: 80,
    borderLeftWidth: 3,
    borderRightWidth: 3,
    borderColor: '#8B7355',
    justifyContent: 'space-around',
    paddingVertical: 10,
  },
  ladderRung: {
    width: '100%',
    height: 3,
    backgroundColor: '#8B7355',
  },
  hotspot: {
    position: 'absolute',
    width: 50,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  hotspotPulse: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(255, 149, 0, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  hotspotDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#FF9500',
  },
  hotspotHazardTapped: {
    width: 50,
    height: 50,
  },
  hotspotSafeTapped: {
    width: 50,
    height: 50,
  },
  labelBubble: {
    position: 'absolute',
    top: -40,
    backgroundColor: '#000',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    minWidth: 100,
  },
  labelText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#fff',
    textAlign: 'center',
  },
  completeBadge: {
    backgroundColor: '#E5F8EA',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#34C759',
    alignItems: 'center',
    marginBottom: 16,
    gap: 8,
  },
  completeText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#34C759',
  },
  xpBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 4,
  },
  xpText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FF9500',
  },
  button: {
    flexDirection: 'row',
    backgroundColor: '#007AFF',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonText: {
    fontSize: 17,
    fontWeight: '700',
    color: '#fff',
  },
});
