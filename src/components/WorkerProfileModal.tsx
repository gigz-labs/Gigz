import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  Image,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Worker, Work } from '../types';
import { db } from '../services/database';
import ReviewsModal from './ReviewsModal';
import { fixCompletedJobsWithoutTimestamp } from '../utils/fixCompletedJobs';

interface WorkerProfileModalProps {
  visible: boolean;
  worker: Worker;
  onClose: () => void;
}

const { width } = Dimensions.get('window');

export default function WorkerProfileModal({
  visible,
  worker,
  onClose,
}: WorkerProfileModalProps) {
  const [showReviewsModal, setShowReviewsModal] = useState(false);
  const [actualJobsCompleted, setActualJobsCompleted] = useState(0);
  const [actualTotalEarnings, setActualTotalEarnings] = useState(0);

  // Calculate actual jobs completed and earnings from completed jobs
  useEffect(() => {
    if (visible && worker.id) {
      fixAndLoadStats();
    }
  }, [visible, worker.id]);

  const fixAndLoadStats = async () => {
    // First, fix any jobs missing completedAt timestamp
    await fixCompletedJobsWithoutTimestamp(worker.id);
    // Then load stats
    await loadActualStats();
  };

  const loadActualStats = async () => {
    try {
      console.log('[WorkerProfile] Loading stats for worker:', worker.id);

      // Query all completed jobs
      const querySnapshot = await db
        .collection('work')
        .where('workerId', '==', worker.id)
        .where('status', '==', 'completed')
        .get();

      let totalEarnings = 0;
      const jobsCount = querySnapshot.size;

      console.log('[WorkerProfile] Found', jobsCount, 'completed jobs (all-time)');

      querySnapshot.forEach((doc) => {
        const job = doc.data() as Work;
        const baseEarnings = job.priceBreakdown?.base || 0;
        const tipAmount = job.tipAmount || 0;
        const jobTotal = baseEarnings + tipAmount;
        totalEarnings += jobTotal;

        console.log('[WorkerProfile] Job:', {
          id: job.id,
          type: job.typeOfWork,
          completedAt: job.completedAt ? new Date(job.completedAt).toLocaleString() : 'NO TIMESTAMP',
          hasCompletedAt: !!job.completedAt,
          baseEarnings,
          tipAmount,
          jobTotal,
        });
      });

      setActualJobsCompleted(jobsCount);
      setActualTotalEarnings(totalEarnings);

      console.log('[WorkerProfile] All-time stats calculated:', {
        jobsCompleted: jobsCount,
        totalEarnings,
      });
    } catch (error) {
      console.error('[WorkerProfile] Error loading stats:', error);
    }
  };

  return (
    <>
      <Modal
        visible={visible && !showReviewsModal}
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
            {/* Profile Image Section */}
            <View style={styles.imageContainer}>
              {worker.profilePicture ? (
                <Image
                  source={{ uri: worker.profilePicture }}
                  style={styles.profileImage}
                />
              ) : (
                <View style={[styles.profileImage, styles.placeholderImage]}>
                  <Ionicons name="person" size={80} color="#fff" />
                </View>
              )}

              {/* Close Button */}
              <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                <Ionicons name="close-circle" size={36} color="#fff" />
              </TouchableOpacity>

              {/* Name Overlay */}
              <View style={styles.nameOverlay}>
                <Text style={styles.name}>{worker.name}</Text>
                <Text style={styles.nameSubtext}>Professional Worker</Text>
              </View>
            </View>

            <ScrollView
              style={styles.content}
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={false}
            >
              {/* Rating Card */}
              <TouchableOpacity
                style={styles.ratingCard}
                onPress={() => {
                  console.log('[WorkerProfile] Rating card pressed, opening reviews modal');
                  setShowReviewsModal(true);
                }}
                activeOpacity={0.7}
              >
                <View style={styles.ratingContent}>
                  <View style={styles.ratingLeft}>
                    <View style={styles.starContainer}>
                      <Ionicons name="star" size={32} color="#FFD700" />
                      <Text style={styles.ratingValue}>
                        {worker.rating ? worker.rating.toFixed(1) : 'New'}
                      </Text>
                    </View>
                    <Text style={styles.ratingCount}>
                      {worker.totalRatings || 0} {worker.totalRatings === 1 ? 'review' : 'reviews'}
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={24} color="#999" />
                </View>
              </TouchableOpacity>

              {/* Job Preferences */}
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Ionicons name="briefcase" size={20} color="#1e9be8" />
                  <Text style={styles.sectionTitle}>Services Offered</Text>
                </View>
                <View style={styles.tagsContainer}>
                  {worker.workType?.map((type, index) => (
                    <View key={index} style={styles.tag}>
                      <Text style={styles.tagText}>{type}</Text>
                    </View>
                  ))}
                </View>
              </View>

              {/* Bio Section */}
              {worker.bio && (
                <View style={styles.section}>
                  <View style={styles.sectionHeader}>
                    <Ionicons name="document-text" size={20} color="#1e9be8" />
                    <Text style={styles.sectionTitle}>About</Text>
                  </View>
                  <Text style={styles.bioText}>{worker.bio}</Text>
                </View>
              )}

              {/* Stats Grid */}
              <View style={styles.statsGrid}>
                <View style={styles.statCard}>
                  <Ionicons name="checkmark-circle" size={28} color="#34C759" />
                  <Text style={styles.statValue}>{actualJobsCompleted}</Text>
                  <Text style={styles.statLabel}>Jobs Completed</Text>
                </View>
                <View style={styles.statCard}>
                  <Ionicons name="cash" size={28} color="#1e9be8" />
                  <Text style={styles.statValue}>
                    ${actualTotalEarnings.toFixed(0)}
                  </Text>
                  <Text style={styles.statLabel}>Total Earned</Text>
                </View>
              </View>

              {/* Joined Date */}
              <View style={styles.footerInfo}>
                <Ionicons name="calendar" size={16} color="#999" />
                <Text style={styles.footerText}>
                  Member since {new Date(worker.createdAt || Date.now()).toLocaleDateString('en-US', {
                    month: 'short',
                    year: 'numeric',
                  })}
                </Text>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {visible && (
        <ReviewsModal
          visible={showReviewsModal}
          workerId={worker.id}
          onClose={() => {
            console.log('[WorkerProfile] Closing reviews modal, returning to profile');
            setShowReviewsModal(false);
          }}
        />
      )}
    </>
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
    height: '92%',
    overflow: 'hidden',
  },
  imageContainer: {
    height: 280,
    position: 'relative',
  },
  profileImage: {
    width: '100%',
    height: '100%',
    backgroundColor: '#E0E0E0',
  },
  placeholderImage: {
    backgroundColor: '#1e9be8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  nameOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    padding: 20,
    paddingBottom: 24,
  },
  name: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  nameSubtext: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
    marginTop: 4,
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  ratingCard: {
    backgroundColor: '#F9F9F9',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#E5E5E5',
  },
  ratingContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  ratingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  starContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  },
  ratingValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#212121',
    marginLeft: 8,
  },
  ratingCount: {
    fontSize: 14,
    color: '#666',
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#212121',
    marginLeft: 8,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tag: {
    backgroundColor: '#E3F2FD',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#1e9be8',
  },
  tagText: {
    color: '#1e9be8',
    fontSize: 14,
    fontWeight: '600',
  },
  bioText: {
    fontSize: 15,
    lineHeight: 22,
    color: '#444',
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#F9F9F9',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E5E5',
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#212121',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
    textAlign: 'center',
  },
  footerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingTop: 12,
  },
  footerText: {
    fontSize: 13,
    color: '#999',
  },
});
