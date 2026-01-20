import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Image,
  Alert,
  ActivityIndicator,
  Keyboard,
  TouchableWithoutFeedback,
} from 'react-native';
import { Work, Worker } from '../types';
import {
  updateWork,
  updateWorkerRating,
  updateWorkerEarnings,
  createSupportCase,
  getWorker,
} from '../services/database';

interface PostJobSummaryModalProps {
  visible: boolean;
  job: Work | null;
  onClose: () => void;
}

const TIP_PRESETS = [
  { label: '15%', value: 0.15 },
  { label: '20%', value: 0.20 },
  { label: '25%', value: 0.25 },
];

const RATING_ISSUES = [
  'Worker not polite',
  'Damages caused by worker',
  'Suspected theft',
  "Job wasn't completed properly",
  'Poor communication',
  'Worker was late',
  "Didn't follow instructions",
];

const MORE_ISSUES = [
  'Damages caused by worker',
  'Suspected theft or illegal activity',
];

export default function PostJobSummaryModal({ visible, job, onClose }: PostJobSummaryModalProps) {
  const [worker, setWorker] = useState<Worker | null>(null);
  const [selectedTipPreset, setSelectedTipPreset] = useState<number | null>(null);
  const [customTipAmount, setCustomTipAmount] = useState<number>(0);
  const [showKeypad, setShowKeypad] = useState(false);
  const [rating, setRating] = useState<number>(0);
  const [review, setReview] = useState('');
  const [selectedIssues, setSelectedIssues] = useState<string[]>([]);
  const [showMoreIssues, setShowMoreIssues] = useState(false);
  const [caseStatement, setCaseStatement] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (job?.workerId && visible) {
      loadWorker();
    }
  }, [job?.workerId, visible]);

  const loadWorker = async () => {
    if (!job?.workerId) return;
    const workerData = await getWorker(job.workerId);
    setWorker(workerData);
  };

  const getTipAmount = () => {
    if (selectedTipPreset !== null && job?.price) {
      return job.price * selectedTipPreset;
    }
    return customTipAmount;
  };

  const handleTipPresetSelect = (value: number) => {
    setSelectedTipPreset(selectedTipPreset === value ? null : value);
    setCustomTipAmount(0);
    setShowKeypad(false);
  };

  const handleCustomTipPress = () => {
    setSelectedTipPreset(null);
    setShowKeypad(true);
  };

  const handleKeypadInput = (digit: string) => {
    if (digit === 'backspace') {
      setCustomTipAmount((prev) => Math.floor(prev / 10) / 100);
    } else if (digit === 'enter') {
      setShowKeypad(false);
      Keyboard.dismiss();
    } else {
      const newValue = customTipAmount * 10 + parseInt(digit);
      setCustomTipAmount(newValue / 100);
    }
  };

  const handleStarPress = (starIndex: number) => {
    setRating(starIndex + 1);
  };

  const toggleIssue = (issue: string) => {
    if (selectedIssues.includes(issue)) {
      setSelectedIssues(selectedIssues.filter((i) => i !== issue));
    } else {
      if (selectedIssues.length < 5) {
        setSelectedIssues([...selectedIssues, issue]);
      } else {
        Alert.alert('Maximum Issues', 'You can select up to 5 issues.');
      }
    }
  };

  const handleSubmit = async () => {
    if (rating === 0) {
      Alert.alert('Rating Required', 'Please rate the worker before submitting.');
      return;
    }

    if (!job || !worker) return;

    setSubmitting(true);
    try {
      const tipAmount = getTipAmount();

      // Build updates object, only including fields with values (Firebase doesn't accept undefined)
      const updates: any = {
        rating,
        tipAmount,
      };

      // Only add review if it has content
      if (review.trim()) {
        updates.review = review.trim();
      }

      // Only add reviewIssues if there are issues selected
      if (selectedIssues.length > 0) {
        updates.reviewIssues = selectedIssues;
      }

      // Create support case if there are serious issues
      if (selectedIssues.some((issue) =>
        issue.includes('Damages') || issue.includes('theft') || issue.includes('illegal')
      )) {
        const severity = selectedIssues.some((issue) =>
          issue.includes('theft') || issue.includes('illegal')
        ) ? 'high' : 'medium';

        const caseData: any = {
          jobId: job.id,
          workerId: worker.id,
          customerId: job.customerId,
          issues: selectedIssues,
          severity,
          status: 'Under Review',
          createdAt: Date.now(),
        };

        // Only add statement if it has content
        if (caseStatement.trim()) {
          caseData.statement = caseStatement.trim();
        }

        const caseId = await createSupportCase(caseData);
        updates.caseId = caseId;
      }

      // Update job with tip and rating
      await updateWork(job.id, updates);

      // Update worker rating
      await updateWorkerRating(worker.id, rating);

      // Update worker earnings if tip was given
      if (tipAmount > 0) {
        await updateWorkerEarnings(worker.id, tipAmount);
      }

      Alert.alert('Thank you!', 'Your feedback has been submitted.', [
        {
          text: 'OK',
          onPress: () => {
            resetForm();
            onClose();
          },
        },
      ]);
    } catch (error) {
      console.error('Error submitting feedback:', error);
      Alert.alert('Error', 'Failed to submit feedback. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setSelectedTipPreset(null);
    setCustomTipAmount(0);
    setShowKeypad(false);
    setRating(0);
    setReview('');
    setSelectedIssues([]);
    setShowMoreIssues(false);
    setCaseStatement('');
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  if (!job || !worker) return null;

  const tipAmount = getTipAmount();
  const canSubmit = rating > 0 && !submitting;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={handleClose}
    >
      <TouchableWithoutFeedback onPress={handleClose}>
        <View style={styles.backdrop}>
          <TouchableWithoutFeedback onPress={() => {}}>
            <KeyboardAvoidingView
              behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
              style={styles.modalContainer}
            >
              <View style={styles.modal}>
                {/* Header */}
                <View style={styles.header}>
                  <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
                    <Text style={styles.closeButtonText}>✕</Text>
                  </TouchableOpacity>
                </View>

                <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                  {/* Section 1: Trip Summary */}
                  <View style={styles.section}>
                    <Text style={styles.sectionTitle}>
                      How was your trip with {worker.name}?
                    </Text>
                    <View style={styles.workerInfo}>
                      <View style={styles.workerPhotoContainer}>
                        {worker.profilePicture ? (
                          <Image
                            source={{ uri: worker.profilePicture }}
                            style={styles.workerPhoto}
                          />
                        ) : (
                          <View style={[styles.workerPhoto, styles.workerPhotoPlaceholder]}>
                            <Text style={styles.workerPhotoText}>
                              {worker.name.charAt(0).toUpperCase()}
                            </Text>
                          </View>
                        )}
                      </View>
                      <View style={styles.workerDetails}>
                        <Text style={styles.workerName}>{worker.name}</Text>
                        <Text style={styles.workerRating}>
                          ★ {worker.rating?.toFixed(1) || 'New'}{' '}
                          {worker.totalRatings ? `(${worker.totalRatings} ratings)` : ''}
                        </Text>
                      </View>
                    </View>
                  </View>

                  {/* Section 2: Tip Flow */}
                  <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Add a tip for {worker.name}</Text>

                    <View style={styles.tipPresets}>
                      {TIP_PRESETS.map((preset) => (
                        <TouchableOpacity
                          key={preset.label}
                          style={[
                            styles.tipPresetButton,
                            selectedTipPreset === preset.value && styles.tipPresetButtonSelected,
                          ]}
                          onPress={() => handleTipPresetSelect(preset.value)}
                        >
                          <Text
                            style={[
                              styles.tipPresetText,
                              selectedTipPreset === preset.value && styles.tipPresetTextSelected,
                            ]}
                          >
                            {preset.label}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>

                    <TouchableOpacity
                      style={styles.customTipRow}
                      onPress={handleCustomTipPress}
                    >
                      <Text style={styles.customTipIcon}>✎</Text>
                      <Text style={styles.customTipLabel}>Enter Custom Amount</Text>
                      <Text style={styles.customTipAmount}>${tipAmount.toFixed(2)}</Text>
                    </TouchableOpacity>

                    <Text style={styles.tripCostText}>
                      Total trip cost: ${job.price.toFixed(2)} (already paid)
                    </Text>
                  </View>

                  {/* Section 3: Ratings & Review */}
                  <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Rate {worker.name}'s work</Text>

                    <View style={styles.starsContainer}>
                      {[0, 1, 2, 3, 4].map((index) => (
                        <TouchableOpacity
                          key={index}
                          onPress={() => handleStarPress(index)}
                          style={styles.starButton}
                        >
                          <Text style={[
                            styles.star,
                            index < rating && styles.starFilled,
                          ]}>
                            ★
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>

                    <TextInput
                      style={styles.reviewInput}
                      placeholder="Leave a review (Optional)"
                      placeholderTextColor="#999"
                      value={review}
                      onChangeText={setReview}
                      multiline
                      maxLength={500}
                    />

                    {rating < 5 && rating > 0 && (
                      <View style={styles.issuesContainer}>
                        <Text style={styles.issuesTitle}>Select one or more issues</Text>
                        <Text style={styles.issuesHelper}>Select up to 5 issues</Text>

                        {RATING_ISSUES.map((issue) => (
                          <TouchableOpacity
                            key={issue}
                            style={styles.issueRow}
                            onPress={() => toggleIssue(issue)}
                          >
                            <View style={[
                              styles.checkbox,
                              selectedIssues.includes(issue) && styles.checkboxSelected,
                            ]}>
                              {selectedIssues.includes(issue) && (
                                <Text style={styles.checkmark}>✓</Text>
                              )}
                            </View>
                            <Text style={styles.issueText}>{issue}</Text>
                          </TouchableOpacity>
                        ))}

                        <TouchableOpacity
                          style={styles.moreIssuesButton}
                          onPress={() => setShowMoreIssues(true)}
                        >
                          <Text style={styles.moreIssuesText}>More issues</Text>
                        </TouchableOpacity>

                        {selectedIssues.some((issue) =>
                          issue.includes('Damages') || issue.includes('theft')
                        ) && (
                          <View style={styles.caseContainer}>
                            <Text style={styles.caseTitle}>Describe the issue</Text>
                            <TextInput
                              style={styles.caseInput}
                              placeholder="Please provide details..."
                              placeholderTextColor="#999"
                              value={caseStatement}
                              onChangeText={setCaseStatement}
                              multiline
                              maxLength={1000}
                            />
                            <Text style={styles.caseHelper}>
                              A case will be submitted to our review team.
                            </Text>
                          </View>
                        )}
                      </View>
                    )}
                  </View>
                </ScrollView>

                {/* Submit Button */}
                <View style={styles.footer}>
                  <TouchableOpacity
                    style={[styles.submitButton, !canSubmit && styles.submitButtonDisabled]}
                    onPress={handleSubmit}
                    disabled={!canSubmit}
                  >
                    {submitting ? (
                      <ActivityIndicator color="#fff" />
                    ) : (
                      <Text style={styles.submitButtonText}>Submit</Text>
                    )}
                  </TouchableOpacity>
                </View>
              </View>

              {/* Custom Keypad */}
              {showKeypad && (
                <View style={styles.keypadContainer}>
                  <View style={styles.keypad}>
                    {[['1', '2', '3'], ['4', '5', '6'], ['7', '8', '9'], ['', '0', '⌫']].map(
                      (row, rowIndex) => (
                        <View key={rowIndex} style={styles.keypadRow}>
                          {row.map((key) => (
                            <TouchableOpacity
                              key={key}
                              style={[styles.keypadButton, !key && styles.keypadButtonEmpty]}
                              onPress={() => {
                                if (key === '⌫') {
                                  handleKeypadInput('backspace');
                                } else if (key) {
                                  handleKeypadInput(key);
                                }
                              }}
                              disabled={!key}
                            >
                              <Text style={styles.keypadButtonText}>{key}</Text>
                            </TouchableOpacity>
                          ))}
                        </View>
                      )
                    )}
                    <TouchableOpacity
                      style={styles.keypadEnterButton}
                      onPress={() => handleKeypadInput('enter')}
                    >
                      <Text style={styles.keypadEnterButtonText}>Enter</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}

              {/* More Issues Modal */}
              <Modal
                visible={showMoreIssues}
                animationType="slide"
                transparent={true}
                onRequestClose={() => setShowMoreIssues(false)}
              >
                <TouchableWithoutFeedback onPress={() => setShowMoreIssues(false)}>
                  <View style={styles.backdrop}>
                    <TouchableWithoutFeedback onPress={() => {}}>
                      <View style={styles.moreIssuesModal}>
                        <View style={styles.moreIssuesHeader}>
                          <Text style={styles.moreIssuesTitle}>More job-related issues</Text>
                          <TouchableOpacity onPress={() => setShowMoreIssues(false)}>
                            <Text style={styles.closeButtonText}>✕</Text>
                          </TouchableOpacity>
                        </View>

                        {MORE_ISSUES.map((issue) => (
                          <TouchableOpacity
                            key={issue}
                            style={styles.issueRow}
                            onPress={() => {
                              if (issue.includes('illegal')) {
                                Alert.alert(
                                  'Emergency Assistance',
                                  'If you are in immediate danger, please call 911. For non-emergencies, file a police report before continuing.',
                                  [
                                    { text: 'Cancel', style: 'cancel' },
                                    { text: "I've Filed a Report", onPress: () => toggleIssue(issue) },
                                  ]
                                );
                              } else {
                                toggleIssue(issue);
                              }
                              setShowMoreIssues(false);
                            }}
                          >
                            <View style={[
                              styles.checkbox,
                              selectedIssues.includes(issue) && styles.checkboxSelected,
                            ]}>
                              {selectedIssues.includes(issue) && (
                                <Text style={styles.checkmark}>✓</Text>
                              )}
                            </View>
                            <Text style={styles.issueText}>{issue}</Text>
                          </TouchableOpacity>
                        ))}
                      </View>
                    </TouchableWithoutFeedback>
                  </View>
                </TouchableWithoutFeedback>
              </Modal>
            </KeyboardAvoidingView>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    height: '90%',
  },
  modal: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    height: '100%',
    flexDirection: 'column',
  },
  header: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  closeButton: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: 24,
    color: '#666',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  workerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  workerPhotoContainer: {
    marginRight: 12,
  },
  workerPhoto: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 2,
    borderColor: '#007AFF',
  },
  workerPhotoPlaceholder: {
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  workerPhotoText: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
  },
  workerDetails: {
    flex: 1,
  },
  workerName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  workerRating: {
    fontSize: 14,
    color: '#FFD700',
  },
  tipPresets: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  tipPresetButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#007AFF',
    alignItems: 'center',
  },
  tipPresetButtonSelected: {
    backgroundColor: '#007AFF',
  },
  tipPresetText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#007AFF',
  },
  tipPresetTextSelected: {
    color: '#fff',
  },
  customTipRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    marginBottom: 8,
  },
  customTipIcon: {
    fontSize: 20,
    color: '#666',
    marginRight: 12,
  },
  customTipLabel: {
    flex: 1,
    fontSize: 14,
    color: '#666',
  },
  customTipAmount: {
    fontSize: 16,
    fontWeight: '600',
    color: '#007AFF',
  },
  tripCostText: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  starsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 16,
    gap: 8,
  },
  starButton: {
    padding: 4,
  },
  star: {
    fontSize: 48,
    color: '#E0E0E0',
  },
  starFilled: {
    color: '#FFD700',
  },
  reviewInput: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  issuesContainer: {
    marginTop: 16,
  },
  issuesTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  issuesHelper: {
    fontSize: 12,
    color: '#DC2626',
    marginBottom: 12,
  },
  issueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: '#007AFF',
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxSelected: {
    backgroundColor: '#007AFF',
  },
  checkmark: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  issueText: {
    fontSize: 14,
    color: '#333',
  },
  moreIssuesButton: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  moreIssuesText: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '600',
  },
  caseContainer: {
    marginTop: 16,
    padding: 12,
    backgroundColor: '#FFF3E0',
    borderRadius: 8,
  },
  caseTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  caseInput: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    minHeight: 80,
    textAlignVertical: 'top',
    backgroundColor: '#fff',
  },
  caseHelper: {
    fontSize: 12,
    color: '#666',
    marginTop: 8,
  },
  footer: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E5E5',
  },
  submitButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  submitButtonDisabled: {
    backgroundColor: '#999',
    opacity: 0.4,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  keypadContainer: {
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#E5E5E5',
  },
  keypad: {
    padding: 16,
  },
  keypadRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 12,
  },
  keypadButton: {
    width: 70,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
  },
  keypadButtonEmpty: {
    backgroundColor: 'transparent',
  },
  keypadButtonText: {
    fontSize: 24,
    fontWeight: '600',
    color: '#333',
  },
  keypadEnterButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  keypadEnterButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  moreIssuesModal: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    padding: 20,
    maxHeight: '50%',
  },
  moreIssuesHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  moreIssuesTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
});
