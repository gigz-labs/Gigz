import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Modal,
  Animated,
  Platform,
  UIManager,
  GestureResponderEvent,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { StepComponentProps } from '../types';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const ITEM_HEIGHT = 72;
const ITEM_MARGIN = 12;
const TOTAL_ITEM_HEIGHT = ITEM_HEIGHT + ITEM_MARGIN;
const LONG_PRESS_DURATION = 250;

export default function OrderStep({ step, onContinue }: StepComponentProps) {
  const itemCount = step.items?.length || 0;

  // The actual order (only updated on drag end)
  const [order, setOrder] = useState<number[]>(() =>
    Array.from({ length: itemCount }, (_, i) => i)
  );
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [showManual, setShowManual] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  // Refs for drag state
  const draggedIndex = useRef<number | null>(null);
  const currentPositions = useRef<number[]>(Array.from({ length: itemCount }, (_, i) => i));
  const longPressTimer = useRef<NodeJS.Timeout | null>(null);
  const startY = useRef(0);
  const startPageY = useRef(0);
  const lastHapticPosition = useRef<number | null>(null);

  // Animated values for each item
  const translateY = useRef<Animated.Value[]>(
    Array.from({ length: itemCount }, () => new Animated.Value(0))
  ).current;
  const scale = useRef<Animated.Value[]>(
    Array.from({ length: itemCount }, () => new Animated.Value(1))
  ).current;
  const elevation = useRef<Animated.Value[]>(
    Array.from({ length: itemCount }, () => new Animated.Value(0))
  ).current;
  const opacity = useRef<Animated.Value[]>(
    Array.from({ length: itemCount }, () => new Animated.Value(1))
  ).current;

  const clearTimer = () => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
  };

  const getItemAtPosition = useCallback((pos: number): number => {
    return currentPositions.current.indexOf(pos);
  }, []);

  const activateDrag = useCallback((index: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    draggedIndex.current = index;
    lastHapticPosition.current = currentPositions.current[index];
    setIsDragging(true);
    setActiveIndex(index);

    // Lift up the dragged item
    Animated.parallel([
      Animated.spring(scale[index], {
        toValue: 1.02,
        useNativeDriver: true,
        friction: 8,
      }),
      Animated.timing(elevation[index], {
        toValue: 1,
        duration: 150,
        useNativeDriver: true,
      }),
    ]).start();

    // Slightly fade other items
    order.forEach((_, i) => {
      if (i !== index) {
        Animated.timing(opacity[i], {
          toValue: 0.7,
          duration: 150,
          useNativeDriver: true,
        }).start();
      }
    });
  }, [order, scale, elevation, opacity]);

  const handleDragMove = useCallback((pageY: number) => {
    if (draggedIndex.current === null) return;

    const index = draggedIndex.current;
    const dy = pageY - startPageY.current;

    // Move the dragged item visually
    translateY[index].setValue(dy);

    // Calculate which position the dragged item should be at
    const originalPosition = currentPositions.current[index];
    const newPosition = Math.max(0, Math.min(
      itemCount - 1,
      Math.round((startY.current + dy) / TOTAL_ITEM_HEIGHT)
    ));

    if (newPosition !== originalPosition) {
      // Haptic feedback when crossing a threshold
      if (lastHapticPosition.current !== newPosition) {
        Haptics.selectionAsync();
        lastHapticPosition.current = newPosition;
      }

      // Update positions array
      const direction = newPosition > originalPosition ? 1 : -1;

      for (let pos = originalPosition; pos !== newPosition; pos += direction) {
        const nextPos = pos + direction;
        const itemAtNextPos = getItemAtPosition(nextPos);

        if (itemAtNextPos !== -1 && itemAtNextPos !== index) {
          // Move this item to the vacated position
          currentPositions.current[itemAtNextPos] = pos;

          // Animate the displaced item
          const targetY = (pos - order.indexOf(itemAtNextPos)) * TOTAL_ITEM_HEIGHT;
          Animated.spring(translateY[itemAtNextPos], {
            toValue: targetY,
            useNativeDriver: true,
            friction: 20,
            tension: 200,
          }).start();
        }
      }

      currentPositions.current[index] = newPosition;
    }
  }, [itemCount, translateY, order, getItemAtPosition]);

  const endDrag = useCallback(() => {
    clearTimer();

    if (draggedIndex.current === null) {
      setIsDragging(false);
      setActiveIndex(null);
      return;
    }

    // Create new order based on current positions
    const newOrder = [...order];
    const positionToIndex: { [key: number]: number } = {};
    currentPositions.current.forEach((pos, idx) => {
      positionToIndex[pos] = order[idx];
    });

    for (let i = 0; i < itemCount; i++) {
      newOrder[i] = positionToIndex[i];
    }

    // Instantly reset all animated values - no animation
    order.forEach((_, i) => {
      translateY[i].setValue(0);
      scale[i].setValue(1);
      elevation[i].setValue(0);
      opacity[i].setValue(1);
    });

    // Immediately update state
    setOrder(newOrder);
    currentPositions.current = Array.from({ length: itemCount }, (_, i) => i);

    draggedIndex.current = null;
    lastHapticPosition.current = null;
    setIsDragging(false);
    setActiveIndex(null);
  }, [order, itemCount, translateY, scale, elevation, opacity]);

  const handleTouchStart = useCallback((index: number, event: GestureResponderEvent) => {
    if (isSubmitted || isDragging) return;

    startPageY.current = event.nativeEvent.pageY;
    startY.current = currentPositions.current[index] * TOTAL_ITEM_HEIGHT;

    longPressTimer.current = setTimeout(() => {
      activateDrag(index);
    }, LONG_PRESS_DURATION);
  }, [isSubmitted, isDragging, activateDrag]);

  const handleTouchMove = useCallback((event: GestureResponderEvent) => {
    const pageY = event.nativeEvent.pageY;

    if (!isDragging) {
      // Cancel long press if moved too much
      if (Math.abs(pageY - startPageY.current) > 8) {
        clearTimer();
      }
      return;
    }

    handleDragMove(pageY);
  }, [isDragging, handleDragMove]);

  const handleTouchEnd = useCallback(() => {
    clearTimer();
    if (isDragging) {
      endDrag();
    }
  }, [isDragging, endDrag]);

  const handleSubmit = () => {
    if (!step.correctOrder || !step.items) return;

    const currentItems = order.map(i => step.items![i]);
    const correct = step.correctOrder.every((correctIndex, position) => {
      return currentItems[position] === step.items![correctIndex];
    });

    setIsCorrect(correct);
    setIsSubmitted(true);
    Haptics.notificationAsync(
      correct ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error
    );
  };

  const getDisplayedItems = () => {
    return order.map(i => step.items![i]);
  };

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={true}
        scrollEnabled={!isDragging}
        scrollEventThrottle={16}
      >
        {/* Header */}
        <View style={styles.header}>
          {step.title && <Text style={styles.title}>{step.title}</Text>}
          {step.body && <Text style={styles.body}>{step.body}</Text>}
        </View>

        {/* Read Manual Button */}
        {step.manual && (
          <TouchableOpacity
            style={styles.manualButton}
            onPress={() => setShowManual(true)}
            activeOpacity={0.7}
          >
            <Ionicons name="document-text" size={20} color="#007AFF" />
            <Text style={styles.manualButtonText}>Read Manual</Text>
            <Ionicons name="chevron-forward" size={16} color="#007AFF" />
          </TouchableOpacity>
        )}

        {/* Drag Instructions */}
        {!isSubmitted && (
          <View style={styles.dragHint}>
            <Ionicons name="swap-vertical" size={16} color="#666" />
            <Text style={styles.dragHintText}>Hold and drag to reorder</Text>
          </View>
        )}

        {/* Items Container */}
        <View style={[styles.itemsContainer, { height: itemCount * TOTAL_ITEM_HEIGHT - ITEM_MARGIN }]}>
          {order.map((itemIndex, displayIndex) => {
            const item = step.items![itemIndex];
            const isActive = activeIndex === displayIndex;

            return (
              <Animated.View
                key={`item-${itemIndex}`}
                onTouchStart={(e) => handleTouchStart(displayIndex, e)}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
                onTouchCancel={handleTouchEnd}
                style={[
                  styles.itemRow,
                  {
                    position: 'absolute',
                    top: displayIndex * TOTAL_ITEM_HEIGHT,
                    left: 0,
                    right: 0,
                    height: ITEM_HEIGHT,
                    transform: [
                      { translateY: translateY[displayIndex] },
                      { scale: scale[displayIndex] },
                    ],
                    opacity: opacity[displayIndex],
                    zIndex: isActive ? 100 : 1,
                  },
                  isSubmitted && isCorrect && styles.itemRowCorrect,
                  isSubmitted && !isCorrect && styles.itemRowIncorrect,
                  isActive && styles.itemRowActive,
                ]}
              >
                <View style={[
                  styles.itemNumber,
                  isActive && styles.itemNumberActive,
                ]}>
                  <Text style={styles.itemNumberText}>{displayIndex + 1}</Text>
                </View>
                <Text style={[
                  styles.itemText,
                  isActive && styles.itemTextActive,
                ]}>{item}</Text>
                {!isSubmitted && (
                  <View style={styles.dragHandle}>
                    <Ionicons
                      name="reorder-two"
                      size={24}
                      color={isActive ? '#007AFF' : '#C7C7CC'}
                    />
                  </View>
                )}
                {isSubmitted && (
                  <Ionicons
                    name={isCorrect ? 'checkmark-circle' : 'close-circle'}
                    size={24}
                    color={isCorrect ? '#34C759' : '#FF3B30'}
                  />
                )}
              </Animated.View>
            );
          })}
        </View>

        {/* Feedback */}
        {isSubmitted && (
          <View style={isCorrect ? styles.feedbackCorrect : styles.feedbackIncorrect}>
            <View style={styles.feedbackHeader}>
              <Ionicons
                name={isCorrect ? 'checkmark-circle' : 'information-circle'}
                size={20}
                color={isCorrect ? '#34C759' : '#FF9500'}
              />
              <Text style={isCorrect ? styles.feedbackTitleCorrect : styles.feedbackTitleIncorrect}>
                {isCorrect ? 'Perfect!' : 'Not quite right'}
              </Text>
            </View>
            {step.explanation && (
              <Text style={styles.feedbackText}>{step.explanation}</Text>
            )}
            {step.xp && isCorrect && (
              <View style={styles.xpBadge}>
                <Ionicons name="star" size={14} color="#FF9500" />
                <Text style={styles.xpText}>+{step.xp} XP</Text>
              </View>
            )}
          </View>
        )}

        {/* Button */}
        <TouchableOpacity
          style={[styles.button, isDragging && styles.buttonDisabled]}
          onPress={isSubmitted ? onContinue : handleSubmit}
          activeOpacity={0.8}
          disabled={isDragging}
        >
          <Text style={styles.buttonText}>
            {isSubmitted ? 'Continue' : 'Check Answer'}
          </Text>
          <Ionicons
            name={isSubmitted ? 'arrow-forward' : 'checkmark'}
            size={20}
            color="#fff"
          />
        </TouchableOpacity>
      </ScrollView>

      {/* Manual Modal */}
      <Modal
        visible={showManual}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowManual(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setShowManual(false)}
              activeOpacity={0.7}
            >
              <Ionicons name="close" size={24} color="#000" />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Assembly Instructions</Text>
            <View style={{ width: 40 }} />
          </View>

          <ScrollView style={styles.modalScroll} contentContainerStyle={styles.modalContent}>
            {step.manual && (
              <>
                <View style={styles.productHeader}>
                  <View style={styles.productIcon}>
                    <Ionicons name="cube-outline" size={40} color="#007AFF" />
                  </View>
                  <Text style={styles.productName}>{step.manual.productName}</Text>
                  <Text style={styles.manualSubtitle}>{step.manual.title}</Text>
                </View>

                <View style={styles.stepsContainer}>
                  {step.manual.steps.map((manualStep, idx) => (
                    <View key={idx} style={styles.manualStep}>
                      <View style={styles.stepNumberBadge}>
                        <Text style={styles.stepNumberBadgeText}>{manualStep.stepNumber}</Text>
                      </View>
                      <View style={styles.stepContent}>
                        {manualStep.icon && (
                          <Ionicons
                            name={manualStep.icon as any}
                            size={24}
                            color="#007AFF"
                            style={styles.stepIcon}
                          />
                        )}
                        <Text style={styles.stepInstruction}>{manualStep.instruction}</Text>
                      </View>
                    </View>
                  ))}
                </View>

                {step.manual.tips && step.manual.tips.length > 0 && (
                  <View style={styles.tipsContainer}>
                    <View style={styles.tipsHeader}>
                      <Ionicons name="bulb" size={20} color="#FF9500" />
                      <Text style={styles.tipsTitle}>Pro Tips</Text>
                    </View>
                    {step.manual.tips.map((tip, idx) => (
                      <View key={idx} style={styles.tipRow}>
                        <Ionicons name="checkmark-circle" size={16} color="#34C759" />
                        <Text style={styles.tipText}>{tip}</Text>
                      </View>
                    ))}
                  </View>
                )}

                <TouchableOpacity
                  style={styles.modalCloseButton}
                  onPress={() => setShowManual(false)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.modalCloseButtonText}>Got It</Text>
                </TouchableOpacity>
              </>
            )}
          </ScrollView>
        </View>
      </Modal>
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
  manualButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EBF5FF',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#007AFF',
    marginBottom: 16,
    gap: 10,
  },
  manualButtonText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#007AFF',
  },
  dragHint: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 20,
    paddingVertical: 8,
  },
  dragHintText: {
    fontSize: 14,
    color: '#8E8E93',
    fontWeight: '500',
  },
  itemsContainer: {
    position: 'relative',
    marginBottom: 24,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9F9F9',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#E8E8E8',
    gap: 14,
  },
  itemRowActive: {
    backgroundColor: '#fff',
    borderColor: '#007AFF',
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
  itemRowCorrect: {
    backgroundColor: '#F0FDF4',
    borderColor: '#34C759',
  },
  itemRowIncorrect: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FF3B30',
  },
  itemNumber: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#E8E8E8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  itemNumberActive: {
    backgroundColor: '#007AFF',
  },
  itemNumberText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#666',
  },
  itemTextActive: {
    color: '#000',
  },
  itemText: {
    flex: 1,
    fontSize: 15,
    color: '#333',
    lineHeight: 20,
  },
  dragHandle: {
    padding: 2,
  },
  feedbackCorrect: {
    backgroundColor: '#F0FDF4',
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#BBF7D0',
    marginBottom: 24,
  },
  feedbackIncorrect: {
    backgroundColor: '#FFFBEB',
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#FDE68A',
    marginBottom: 24,
  },
  feedbackHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  feedbackTitleCorrect: {
    fontSize: 16,
    fontWeight: '700',
    color: '#16A34A',
  },
  feedbackTitleIncorrect: {
    fontSize: 16,
    fontWeight: '700',
    color: '#D97706',
  },
  feedbackText: {
    fontSize: 15,
    color: '#374151',
    lineHeight: 22,
    marginBottom: 12,
  },
  xpBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: '#fff',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 4,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  xpText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#D97706',
  },
  button: {
    flexDirection: 'row',
    backgroundColor: '#007AFF',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    fontSize: 17,
    fontWeight: '600',
    color: '#fff',
  },
  // Modal Styles
  modalContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#000',
  },
  modalScroll: {
    flex: 1,
  },
  modalContent: {
    padding: 24,
    paddingBottom: 40,
  },
  productHeader: {
    alignItems: 'center',
    marginBottom: 32,
  },
  productIcon: {
    width: 72,
    height: 72,
    borderRadius: 16,
    backgroundColor: '#EBF5FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  productName: {
    fontSize: 22,
    fontWeight: '700',
    color: '#000',
    marginBottom: 4,
    textAlign: 'center',
  },
  manualSubtitle: {
    fontSize: 14,
    color: '#8E8E93',
    textAlign: 'center',
  },
  stepsContainer: {
    gap: 14,
    marginBottom: 28,
  },
  manualStep: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  stepNumberBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepNumberBadgeText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#fff',
  },
  stepContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#F9F9F9',
    padding: 14,
    borderRadius: 12,
    gap: 12,
  },
  stepIcon: {
    marginTop: 2,
  },
  stepInstruction: {
    flex: 1,
    fontSize: 15,
    color: '#333',
    lineHeight: 22,
  },
  tipsContainer: {
    backgroundColor: '#FFFBEB',
    padding: 16,
    borderRadius: 14,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  tipsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  tipsTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#D97706',
  },
  tipRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginBottom: 8,
  },
  tipText: {
    flex: 1,
    fontSize: 14,
    color: '#374151',
    lineHeight: 20,
  },
  modalCloseButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCloseButtonText: {
    fontSize: 17,
    fontWeight: '600',
    color: '#fff',
  },
});
