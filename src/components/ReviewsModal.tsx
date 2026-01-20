import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { db } from '../services/database';
import { Work } from '../types';

interface ReviewsModalProps {
  visible: boolean;
  workerId: string;
  onClose: () => void;
}

interface ReviewEntry {
  job: Work;
  customerName: string;
  date: number;
}

export default function ReviewsModal({
  visible,
  workerId,
  onClose,
}: ReviewsModalProps) {
  const [reviews, setReviews] = useState<ReviewEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [averageRating, setAverageRating] = useState(0);

  useEffect(() => {
    console.log('[ReviewsModal] Visibility changed:', visible, 'workerId:', workerId);
    if (visible && workerId) {
      loadReviews();
    }
  }, [visible, workerId]);

  const loadReviews = async () => {
    setLoading(true);
    try {
      console.log('[ReviewsModal] Loading reviews for worker:', workerId);

      const querySnapshot = await db
        .collection('work')
        .where('workerId', '==', workerId)
        .where('status', '==', 'completed')
        .orderBy('completedAt', 'desc')
        .get();

      const reviewsData: ReviewEntry[] = [];
      let totalRating = 0;
      let ratingCount = 0;

      for (const doc of querySnapshot.docs) {
        const job = doc.data() as Work;

        // Only include jobs with ratings
        if (job.rating && job.rating > 0) {
          // Use "Customer" for all reviews to protect customer privacy
          const customerName = 'Customer';

          reviewsData.push({
            job,
            customerName,
            date: job.completedAt || job.date,
          });

          totalRating += job.rating;
          ratingCount++;
        }
      }

      setReviews(reviewsData);
      setAverageRating(ratingCount > 0 ? totalRating / ratingCount : 0);

      console.log('[ReviewsModal] Loaded', reviewsData.length, 'reviews');
    } catch (error) {
      console.error('[ReviewsModal] Error loading reviews:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderStars = (rating: number) => {
    return (
      <View style={styles.starsRow}>
        {[1, 2, 3, 4, 5].map((star) => (
          <Ionicons
            key={star}
            name={star <= rating ? 'star' : 'star-outline'}
            size={16}
            color="#FFD700"
          />
        ))}
      </View>
    );
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <TouchableOpacity
          style={styles.backdropTouchable}
          activeOpacity={1}
          onPress={onClose}
        />
        <View style={styles.modal}>
          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.headerTitle}>Reviews</Text>
              {!loading && (
                <View style={styles.headerSubtitle}>
                  <Ionicons name="star" size={16} color="#FFD700" />
                  <Text style={styles.avgRatingText}>
                    {averageRating.toFixed(1)} average • {reviews.length}{' '}
                    {reviews.length === 1 ? 'review' : 'reviews'}
                  </Text>
                </View>
              )}
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={28} color="#666" />
            </TouchableOpacity>
          </View>

          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#1e9be8" />
              <Text style={styles.loadingText}>Loading reviews...</Text>
            </View>
          ) : (
            <ScrollView
              style={styles.scrollView}
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={true}
            >
              {reviews.length > 0 ? (
                reviews.map((entry, index) => (
                  <View key={entry.job.id} style={styles.reviewCard}>
                    <View style={styles.reviewHeader}>
                      <View style={styles.reviewLeft}>
                        <View style={styles.avatarPlaceholder}>
                          <Ionicons name="person" size={20} color="#fff" />
                        </View>
                        <View>
                          <Text style={styles.customerName}>{entry.customerName}</Text>
                          <Text style={styles.reviewDate}>
                            {new Date(entry.date).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                            })}
                          </Text>
                        </View>
                      </View>
                      {renderStars(entry.job.rating || 0)}
                    </View>

                    <View style={styles.jobInfo}>
                      <Ionicons name="briefcase-outline" size={14} color="#999" />
                      <Text style={styles.jobType}>{entry.job.typeOfWork}</Text>
                    </View>

                    {entry.job.review && (
                      <Text style={styles.reviewText}>"{entry.job.review}"</Text>
                    )}

                    {entry.job.reviewIssues && entry.job.reviewIssues.length > 0 && (
                      <View style={styles.issuesContainer}>
                        <Text style={styles.issuesLabel}>Issues reported:</Text>
                        {entry.job.reviewIssues.map((issue, idx) => (
                          <View key={idx} style={styles.issueTag}>
                            <Ionicons name="warning" size={12} color="#FF9500" />
                            <Text style={styles.issueText}>{issue}</Text>
                          </View>
                        ))}
                      </View>
                    )}

                    {entry.job.tipAmount && entry.job.tipAmount > 0 && (
                      <View style={styles.tipBadge}>
                        <Ionicons name="cash" size={14} color="#34C759" />
                        <Text style={styles.tipText}>
                          Tipped ${entry.job.tipAmount.toFixed(2)}
                        </Text>
                      </View>
                    )}
                  </View>
                ))
              ) : (
                <View style={styles.emptyContainer}>
                  <Ionicons name="star-outline" size={64} color="#E0E0E0" />
                  <Text style={styles.emptyTitle}>No Reviews Yet</Text>
                  <Text style={styles.emptySubtext}>
                    Complete jobs and receive ratings to build your reputation
                  </Text>
                </View>
              )}
            </ScrollView>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  backdropTouchable: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  modal: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    height: '85%',
    flexDirection: 'column',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#212121',
  },
  headerSubtitle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 6,
  },
  avgRatingText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 4,
  },
  closeButton: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#666',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  reviewCard: {
    backgroundColor: '#F9F9F9',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E5E5E5',
  },
  reviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  reviewLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatarPlaceholder: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#1e9be8',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  customerName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212121',
  },
  reviewDate: {
    fontSize: 13,
    color: '#999',
    marginTop: 2,
  },
  starsRow: {
    flexDirection: 'row',
    gap: 2,
  },
  jobInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 12,
  },
  jobType: {
    fontSize: 13,
    color: '#999',
  },
  reviewText: {
    fontSize: 15,
    lineHeight: 22,
    color: '#444',
    marginBottom: 12,
  },
  issuesContainer: {
    marginBottom: 12,
  },
  issuesLabel: {
    fontSize: 13,
    color: '#666',
    marginBottom: 6,
    fontWeight: '600',
  },
  issueTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFF3E0',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    marginTop: 4,
    alignSelf: 'flex-start',
  },
  issueText: {
    fontSize: 12,
    color: '#FF9500',
    fontWeight: '500',
  },
  tipBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  tipText: {
    fontSize: 13,
    color: '#34C759',
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 80,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#212121',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    paddingHorizontal: 40,
  },
});
