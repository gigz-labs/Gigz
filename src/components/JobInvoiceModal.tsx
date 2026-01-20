import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  TextInput,
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
} from 'react-native';
import { Work, Worker } from '../types';
import { getWorker, updateWork, updateWorkerEarnings } from '../services/database';

interface JobInvoiceModalProps {
  visible: boolean;
  job: Work | null;
  onClose: () => void;
}

export default function JobInvoiceModal({ visible, job, onClose }: JobInvoiceModalProps) {
  const [worker, setWorker] = useState<Worker | null>(null);
  const [showAddTip, setShowAddTip] = useState(false);
  const [additionalTip, setAdditionalTip] = useState<number>(0);
  const [customTipInput, setCustomTipInput] = useState('');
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

  const handleAddTipPress = () => {
    setShowAddTip(true);
  };

  const handleTipPresetSelect = (percentage: number) => {
    if (!job) return;
    const tipAmount = job.price * percentage;
    setAdditionalTip(tipAmount);
    setCustomTipInput('');
  };

  const handleCustomTipChange = (text: string) => {
    setCustomTipInput(text);
    const amount = parseFloat(text);
    if (!isNaN(amount) && amount >= 0) {
      setAdditionalTip(amount);
    } else {
      setAdditionalTip(0);
    }
  };

  const handleSubmitAdditionalTip = async () => {
    if (!job || !worker || additionalTip <= 0) {
      Alert.alert('Invalid Tip', 'Please enter a valid tip amount.');
      return;
    }

    setSubmitting(true);
    try {
      const currentTip = job.tipAmount || 0;
      const newTotalTip = currentTip + additionalTip;

      // Update job with new total tip
      await updateWork(job.id, {
        tipAmount: newTotalTip,
      });

      // Update worker earnings
      await updateWorkerEarnings(worker.id, additionalTip);

      Alert.alert('Thank you!', `Additional tip of $${additionalTip.toFixed(2)} has been added.`, [
        {
          text: 'OK',
          onPress: () => {
            setShowAddTip(false);
            setAdditionalTip(0);
            setCustomTipInput('');
            onClose();
          },
        },
      ]);
    } catch (error) {
      console.error('Error adding tip:', error);
      Alert.alert('Error', 'Failed to add tip. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!job || !worker) return null;

  const originalTip = job.tipAmount || 0;
  const totalPaid = job.price + originalTip + additionalTip;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.backdrop}>
          <TouchableWithoutFeedback onPress={() => {}}>
            <KeyboardAvoidingView
              behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
              style={styles.modalContainer}
            >
              <View style={styles.modal}>
                {/* Header */}
                <View style={styles.header}>
                  <Text style={styles.headerTitle}>Job Invoice</Text>
                  <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                    <Text style={styles.closeButtonText}>✕</Text>
                  </TouchableOpacity>
                </View>

                <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                  {/* Worker Info */}
                  <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Worker</Text>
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

                  {/* Job Details */}
                  <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Job Details</Text>
                    <View style={styles.invoiceRow}>
                      <Text style={styles.invoiceLabel}>Type:</Text>
                      <Text style={styles.invoiceValue}>{job.typeOfWork}</Text>
                    </View>
                    <View style={styles.invoiceRow}>
                      <Text style={styles.invoiceLabel}>Duration:</Text>
                      <Text style={styles.invoiceValue}>{job.durationOfWork} hours</Text>
                    </View>
                    <View style={styles.invoiceRow}>
                      <Text style={styles.invoiceLabel}>Date:</Text>
                      <Text style={styles.invoiceValue}>
                        {new Date(job.date).toLocaleDateString()}
                      </Text>
                    </View>
                    {job.locationOfWork.address && (
                      <View style={styles.invoiceRow}>
                        <Text style={styles.invoiceLabel}>Location:</Text>
                        <Text style={styles.invoiceValue}>{job.locationOfWork.address}</Text>
                      </View>
                    )}
                  </View>

                  {/* Your Rating */}
                  {job.rating && (
                    <View style={styles.section}>
                      <Text style={styles.sectionTitle}>Your Rating</Text>
                      <View style={styles.starsDisplay}>
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Text
                            key={star}
                            style={[
                              styles.star,
                              star <= (job.rating || 0) ? styles.starFilled : styles.starEmpty,
                            ]}
                          >
                            ★
                          </Text>
                        ))}
                      </View>
                      {job.review && (
                        <Text style={styles.reviewText}>{job.review}</Text>
                      )}
                    </View>
                  )}

                  {/* Price Breakdown */}
                  <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Payment Summary</Text>

                    {job.priceBreakdown && (
                      <>
                        <View style={styles.invoiceRow}>
                          <Text style={styles.invoiceLabel}>
                            Base ({job.priceBreakdown.baseHourlyRate}/hr × {job.durationOfWork} hrs)
                          </Text>
                          <Text style={styles.invoiceValue}>
                            ${job.priceBreakdown.base.toFixed(2)}
                          </Text>
                        </View>
                        <View style={styles.invoiceRow}>
                          <Text style={styles.invoiceLabel}>Service Fee (15%)</Text>
                          <Text style={styles.invoiceValue}>
                            ${job.priceBreakdown.serviceFee.toFixed(2)}
                          </Text>
                        </View>
                        <View style={styles.invoiceRow}>
                          <Text style={styles.invoiceLabel}>Booking Fee</Text>
                          <Text style={styles.invoiceValue}>
                            ${job.priceBreakdown.bookingFee.toFixed(2)}
                          </Text>
                        </View>
                        <View style={styles.invoiceRow}>
                          <Text style={styles.invoiceLabel}>Tax (13%)</Text>
                          <Text style={styles.invoiceValue}>
                            ${job.priceBreakdown.tax.toFixed(2)}
                          </Text>
                        </View>
                      </>
                    )}

                    <View style={[styles.invoiceRow, styles.subtotalRow]}>
                      <Text style={styles.subtotalLabel}>Job Total</Text>
                      <Text style={styles.subtotalValue}>${job.price.toFixed(2)}</Text>
                    </View>

                    {originalTip > 0 && (
                      <View style={styles.invoiceRow}>
                        <Text style={styles.invoiceLabel}>Original Tip</Text>
                        <Text style={styles.tipValue}>+${originalTip.toFixed(2)}</Text>
                      </View>
                    )}

                    {showAddTip && additionalTip > 0 && (
                      <View style={styles.invoiceRow}>
                        <Text style={styles.invoiceLabel}>Additional Tip</Text>
                        <Text style={styles.tipValue}>+${additionalTip.toFixed(2)}</Text>
                      </View>
                    )}

                    <View style={[styles.invoiceRow, styles.totalRow]}>
                      <Text style={styles.totalLabel}>Total Paid</Text>
                      <Text style={styles.totalValue}>${totalPaid.toFixed(2)}</Text>
                    </View>
                  </View>

                  {/* Add Additional Tip Section */}
                  {!showAddTip ? (
                    <TouchableOpacity
                      style={styles.addTipButton}
                      onPress={handleAddTipPress}
                    >
                      <Text style={styles.addTipButtonText}>+ Add Additional Tip</Text>
                    </TouchableOpacity>
                  ) : (
                    <View style={styles.addTipSection}>
                      <Text style={styles.addTipTitle}>Add Additional Tip for {worker.name}</Text>

                      <View style={styles.tipPresets}>
                        <TouchableOpacity
                          style={styles.tipPresetButton}
                          onPress={() => handleTipPresetSelect(0.15)}
                        >
                          <Text style={styles.tipPresetText}>15%</Text>
                          <Text style={styles.tipPresetAmount}>
                            ${(job.price * 0.15).toFixed(2)}
                          </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={styles.tipPresetButton}
                          onPress={() => handleTipPresetSelect(0.20)}
                        >
                          <Text style={styles.tipPresetText}>20%</Text>
                          <Text style={styles.tipPresetAmount}>
                            ${(job.price * 0.20).toFixed(2)}
                          </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={styles.tipPresetButton}
                          onPress={() => handleTipPresetSelect(0.25)}
                        >
                          <Text style={styles.tipPresetText}>25%</Text>
                          <Text style={styles.tipPresetAmount}>
                            ${(job.price * 0.25).toFixed(2)}
                          </Text>
                        </TouchableOpacity>
                      </View>

                      <Text style={styles.orText}>or enter custom amount</Text>

                      <TextInput
                        style={styles.customTipInput}
                        placeholder="$0.00"
                        keyboardType="decimal-pad"
                        value={customTipInput}
                        onChangeText={handleCustomTipChange}
                      />

                      <View style={styles.tipActions}>
                        <TouchableOpacity
                          style={styles.cancelButton}
                          onPress={() => {
                            setShowAddTip(false);
                            setAdditionalTip(0);
                            setCustomTipInput('');
                          }}
                        >
                          <Text style={styles.cancelButtonText}>Cancel</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={[
                            styles.submitTipButton,
                            (additionalTip <= 0 || submitting) && styles.submitTipButtonDisabled,
                          ]}
                          onPress={handleSubmitAdditionalTip}
                          disabled={additionalTip <= 0 || submitting}
                        >
                          {submitting ? (
                            <ActivityIndicator color="#fff" />
                          ) : (
                            <Text style={styles.submitTipButtonText}>
                              Add ${additionalTip.toFixed(2)}
                            </Text>
                          )}
                        </TouchableOpacity>
                      </View>
                    </View>
                  )}
                </ScrollView>
              </View>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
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
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#333',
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
  invoiceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  invoiceLabel: {
    fontSize: 14,
    color: '#666',
    flex: 1,
  },
  invoiceValue: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  starsDisplay: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  star: {
    fontSize: 24,
    marginRight: 4,
  },
  starFilled: {
    color: '#FFD700',
  },
  starEmpty: {
    color: '#E0E0E0',
  },
  reviewText: {
    fontSize: 14,
    color: '#333',
    fontStyle: 'italic',
    backgroundColor: '#F5F5F5',
    padding: 12,
    borderRadius: 8,
  },
  subtotalRow: {
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    paddingTop: 8,
    marginTop: 8,
  },
  subtotalLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
  },
  subtotalValue: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
  },
  tipValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#34C759',
  },
  totalRow: {
    borderTopWidth: 2,
    borderTopColor: '#333',
    paddingTop: 12,
    marginTop: 12,
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  totalValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  addTipButton: {
    backgroundColor: '#F0F0F0',
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 20,
  },
  addTipButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#007AFF',
  },
  addTipSection: {
    backgroundColor: '#F9F9F9',
    padding: 16,
    borderRadius: 12,
    marginTop: 8,
    marginBottom: 20,
  },
  addTipTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 16,
    textAlign: 'center',
  },
  tipPresets: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  tipPresetButton: {
    flex: 1,
    backgroundColor: '#fff',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#007AFF',
    alignItems: 'center',
  },
  tipPresetText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#007AFF',
    marginBottom: 4,
  },
  tipPresetAmount: {
    fontSize: 12,
    color: '#666',
  },
  orText: {
    textAlign: 'center',
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
  },
  customTipInput: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 16,
  },
  tipActions: {
    flexDirection: 'row',
    gap: 10,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#fff',
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  submitTipButton: {
    flex: 1,
    backgroundColor: '#007AFF',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  submitTipButtonDisabled: {
    backgroundColor: '#999',
    opacity: 0.4,
  },
  submitTipButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
});
