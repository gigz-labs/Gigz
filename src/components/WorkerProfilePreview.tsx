import React from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Modal,
  ScrollView,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Worker } from '../types';

interface WorkerProfilePreviewProps {
  worker: Worker;
  visible: boolean;
  onClose: () => void;
  onChatPress: () => void;
}

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export default function WorkerProfilePreview({
  worker,
  visible,
  onClose,
  onChatPress,
}: WorkerProfilePreviewProps) {
  console.log('[WorkerProfilePreview] Rendering with visible:', visible);
  console.log('[WorkerProfilePreview] Worker data:', worker?.name);

  // Format member since date
  const getMemberSince = () => {
    if (!worker.createdAt) return 'New worker';
    const date = new Date(worker.createdAt);
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `Member since ${monthNames[date.getMonth()]} ${date.getFullYear()}`;
  };

  // Get first name for chat button
  const getFirstName = () => {
    return worker.name.split(' ')[0];
  };

  // Render rating stars
  const renderStars = (rating: number) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;

    for (let i = 1; i <= 5; i++) {
      if (i <= fullStars) {
        stars.push(<Ionicons key={i} name="star" size={18} color="#FFD700" />);
      } else if (i === fullStars + 1 && hasHalfStar) {
        stars.push(<Ionicons key={i} name="star-half" size={18} color="#FFD700" />);
      } else {
        stars.push(<Ionicons key={i} name="star-outline" size={18} color="#FFD700" />);
      }
    }
    return stars;
  };

  // Format rating display
  const getRatingDisplay = () => {
    if (!worker.rating || worker.rating === 0) {
      return 'No reviews yet';
    }
    const reviewCount = worker.totalRatings || 0;
    return `${worker.rating.toFixed(1)} (${reviewCount} ${reviewCount === 1 ? 'review' : 'reviews'})`;
  };

  // Get primary work type for subtitle
  const getPrimaryRole = () => {
    if (worker.workType && worker.workType.length > 0) {
      return worker.workType[0];
    }
    return 'Professional Worker';
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          {/* Close button */}
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Ionicons name="close" size={28} color="#fff" />
          </TouchableOpacity>

          <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
            {/* Header with profile picture */}
            <View style={styles.headerContainer}>
              {worker.profilePicture ? (
                <Image
                  source={{ uri: worker.profilePicture }}
                  style={styles.headerImage}
                  resizeMode="cover"
                />
              ) : (
                <View style={[styles.headerImage, styles.headerImagePlaceholder]}>
                  <Ionicons name="person" size={80} color="#007AFF" />
                </View>
              )}
              {/* Gradient overlay replacement - simple dark overlay */}
              <View style={styles.headerOverlay}>
                <Text style={styles.workerName}>{worker.name}</Text>
                <Text style={styles.workerRole}>{getPrimaryRole()}</Text>
              </View>
            </View>

            {/* Content */}
            <View style={styles.content}>
              {/* Rating Section */}
              <View style={styles.ratingSection}>
                <View style={styles.starsRow}>{renderStars(worker.rating || 0)}</View>
                <Text style={styles.ratingText}>{getRatingDisplay()}</Text>
              </View>

              {/* Services Offered */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Services Offered</Text>
                <View style={styles.servicesContainer}>
                  {worker.workType && worker.workType.length > 0 ? (
                    worker.workType.map((service, index) => (
                      <View key={index} style={styles.serviceChip}>
                        <Ionicons name="checkmark-circle" size={16} color="#007AFF" />
                        <Text style={styles.serviceChipText}>{service}</Text>
                      </View>
                    ))
                  ) : (
                    <Text style={styles.noDataText}>No services listed</Text>
                  )}
                </View>
              </View>

              {/* Stats Row */}
              <View style={styles.statsRow}>
                <View style={styles.statCard}>
                  <Ionicons name="briefcase" size={24} color="#007AFF" />
                  <Text style={styles.statValue}>{worker.jobsCompleted || 0}</Text>
                  <Text style={styles.statLabel}>Jobs Completed</Text>
                </View>
                <View style={styles.statCard}>
                  <Ionicons name="calendar" size={24} color="#007AFF" />
                  <Text style={styles.statValue}>
                    {getMemberSince().includes('New') ? 'New' : getMemberSince().split(' ').slice(2).join(' ')}
                  </Text>
                  <Text style={styles.statLabel}>
                    {getMemberSince().includes('New') ? 'Worker' : getMemberSince().split(' ').slice(0, 2).join(' ')}
                  </Text>
                </View>
              </View>

              {/* Bio Section (if exists) */}
              {worker.bio && (
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>About</Text>
                  <Text style={styles.bioText}>{worker.bio}</Text>
                </View>
              )}

              {/* Experience (if exists) */}
              {worker.jobExperiencesInformation && (
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Experience</Text>
                  <Text style={styles.bioText}>{worker.jobExperiencesInformation}</Text>
                </View>
              )}

              {/* Chat Button */}
              <TouchableOpacity style={styles.chatButton} onPress={onChatPress}>
                <Ionicons name="chatbubble" size={20} color="#fff" />
                <Text style={styles.chatButtonText}>Message {getFirstName()}</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: SCREEN_HEIGHT * 0.9,
    height: SCREEN_HEIGHT * 0.9,
    overflow: 'hidden',
  },
  closeButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    zIndex: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 20,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
  },
  headerContainer: {
    position: 'relative',
    width: '100%',
    height: 250,
  },
  headerImage: {
    width: '100%',
    height: '100%',
  },
  headerImagePlaceholder: {
    backgroundColor: '#F0F0F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  workerName: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  workerRole: {
    fontSize: 16,
    color: '#fff',
    opacity: 0.9,
  },
  content: {
    padding: 20,
  },
  ratingSection: {
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  starsRow: {
    flexDirection: 'row',
    marginBottom: 8,
    gap: 4,
  },
  ratingText: {
    fontSize: 15,
    color: '#666',
    fontWeight: '500',
  },
  section: {
    marginTop: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000',
    marginBottom: 12,
  },
  servicesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  serviceChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0F7FF',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },
  serviceChipText: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '600',
  },
  noDataText: {
    fontSize: 14,
    color: '#999',
    fontStyle: 'italic',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 24,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#F8F9FA',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E5EA',
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
    textAlign: 'center',
  },
  bioText: {
    fontSize: 15,
    color: '#333',
    lineHeight: 22,
  },
  chatButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#007AFF',
    paddingVertical: 16,
    borderRadius: 12,
    marginTop: 32,
    marginBottom: 8,
    gap: 8,
  },
  chatButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
  },
});
