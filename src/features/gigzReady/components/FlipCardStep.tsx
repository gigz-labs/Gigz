import React, { useState, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StepComponentProps } from '../types';

interface CardState {
  index: number;
  isFlipped: boolean;
}

export default function FlipCardStep({ step, onContinue }: StepComponentProps) {
  const [cardsState, setCardsState] = useState<CardState[]>(
    step.cards?.map((_, index) => ({ index, isFlipped: false })) || []
  );

  const allCardsFlipped = cardsState.every(card => card.isFlipped);

  const handleFlipCard = (cardIndex: number) => {
    setCardsState(prev =>
      prev.map(card =>
        card.index === cardIndex ? { ...card, isFlipped: !card.isFlipped } : card
      )
    );
  };

  const handleContinue = () => {
    if (!allCardsFlipped) return;
    onContinue();
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        {step.title && <Text style={styles.title}>{step.title}</Text>}
        {step.body && <Text style={styles.body}>{step.body}</Text>}
      </View>

      {/* Cards */}
      <ScrollView
        style={styles.cardsScrollView}
        contentContainerStyle={styles.cardsContainer}
        showsVerticalScrollIndicator={true}
      >
        {step.cards?.map((card, index) => (
          <FlipCard
            key={index}
            front={card.front}
            back={card.back}
            isFlipped={cardsState[index]?.isFlipped || false}
            onFlip={() => handleFlipCard(index)}
          />
        ))}
      </ScrollView>

      {/* XP Badge */}
      {allCardsFlipped && step.xp && (
        <View style={styles.xpBadge}>
          <Ionicons name="star" size={16} color="#FF9500" />
          <Text style={styles.xpText}>+{step.xp} XP</Text>
        </View>
      )}

      {/* Continue Button */}
      {allCardsFlipped && (
        <TouchableOpacity
          style={styles.button}
          onPress={handleContinue}
          activeOpacity={0.8}
        >
          <Text style={styles.buttonText}>Continue</Text>
          <Ionicons name="arrow-forward" size={20} color="#fff" />
        </TouchableOpacity>
      )}
    </View>
  );
}

interface FlipCardProps {
  front: string;
  back: string;
  isFlipped: boolean;
  onFlip: () => void;
}

function FlipCard({ front, back, isFlipped, onFlip }: FlipCardProps) {
  const flipAnimation = useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    Animated.timing(flipAnimation, {
      toValue: isFlipped ? 180 : 0,
      duration: 400,
      useNativeDriver: true,
    }).start();
  }, [isFlipped]);

  const frontInterpolate = flipAnimation.interpolate({
    inputRange: [0, 180],
    outputRange: ['0deg', '180deg'],
  });

  const backInterpolate = flipAnimation.interpolate({
    inputRange: [0, 180],
    outputRange: ['180deg', '360deg'],
  });

  const frontOpacity = flipAnimation.interpolate({
    inputRange: [0, 90, 90, 180],
    outputRange: [1, 1, 0, 0],
  });

  const backOpacity = flipAnimation.interpolate({
    inputRange: [0, 90, 90, 180],
    outputRange: [0, 0, 1, 1],
  });

  return (
    <TouchableOpacity onPress={onFlip} activeOpacity={0.9}>
      <View style={styles.cardWrapper}>
        {/* Front */}
        <Animated.View
          style={[
            styles.card,
            styles.cardFront,
            {
              transform: [{ rotateY: frontInterpolate }],
              opacity: frontOpacity,
            },
          ]}
        >
          <Text style={styles.cardFrontText}>{front}</Text>
          <View style={styles.tapHint}>
            <Ionicons name="hand-left" size={16} color="#007AFF" />
            <Text style={styles.tapHintText}>Tap to flip</Text>
          </View>
        </Animated.View>

        {/* Back */}
        <Animated.View
          style={[
            styles.card,
            styles.cardBack,
            {
              transform: [{ rotateY: backInterpolate }],
              opacity: backOpacity,
            },
          ]}
        >
          <Ionicons name="checkmark-circle" size={24} color="#34C759" />
          <Text style={styles.cardBackText}>{back}</Text>
        </Animated.View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 24,
  },
  header: {
    marginBottom: 24,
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
  cardsScrollView: {
    flex: 1,
  },
  cardsContainer: {
    gap: 16,
    paddingBottom: 16,
  },
  cardWrapper: {
    height: 140,
    position: 'relative',
  },
  card: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    borderRadius: 12,
    padding: 20,
    justifyContent: 'center',
    alignItems: 'center',
    backfaceVisibility: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  cardFront: {
    backgroundColor: '#F0F7FF',
    borderWidth: 2,
    borderColor: '#007AFF',
  },
  cardBack: {
    backgroundColor: '#E5F8EA',
    borderWidth: 2,
    borderColor: '#34C759',
  },
  cardFrontText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#007AFF',
    textAlign: 'center',
    marginBottom: 12,
  },
  tapHint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  tapHintText: {
    fontSize: 13,
    color: '#007AFF',
    fontWeight: '600',
  },
  cardBackText: {
    fontSize: 16,
    color: '#000',
    textAlign: 'center',
    lineHeight: 24,
    marginTop: 8,
  },
  xpBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: '#FFF4E5',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
    marginVertical: 16,
  },
  xpText: {
    fontSize: 15,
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
