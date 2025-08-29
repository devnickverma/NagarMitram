import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  ScrollView,
  Image,
  Share,
  Alert,
  Dimensions,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation, useRoute } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';

import { RootStackParamList, Issue } from '../types';
import { colors, typography, spacing, shadows } from '../constants/theme';
import { issueService } from '../services/issueService';
import { useAuth } from '../contexts/AuthContext';

type NavigationProp = StackNavigationProp<RootStackParamList>;
type RouteProp = {
  params: {
    issueId: string;
  };
};

export default function IssueDetailsScreen() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteProp>();
  const { user } = useAuth();
  const [issue, setIssue] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [comments, setComments] = useState<any[]>([]);
  const [newComment, setNewComment] = useState('');
  const [hasVoted, setHasVoted] = useState(false);

  useEffect(() => {
    loadIssueDetails();
    loadComments();
    checkIfVoted();
  }, [route.params.issueId]);

  const loadIssueDetails = async () => {
    try {
      setLoading(true);
      const issueData = await issueService.getIssueById(route.params.issueId);
      setIssue(issueData);
    } catch (error) {
      console.error('Error loading issue:', error);
      Alert.alert('Error', 'Failed to load issue details');
    } finally {
      setLoading(false);
    }
  };

  const loadComments = async () => {
    try {
      const commentsData = await issueService.getComments(route.params.issueId);
      setComments(commentsData);
    } catch (error) {
      console.error('Error loading comments:', error);
    }
  };

  const checkIfVoted = async () => {
    if (!user) return;
    try {
      const voted = await issueService.hasUserVoted(route.params.issueId, user.uid);
      setHasVoted(voted);
    } catch (error) {
      console.error('Error checking vote:', error);
    }
  };

  const handleVote = async () => {
    if (!user || !issue) return;
    try {
      const result = await issueService.voteIssue(issue.id, user.uid);
      setHasVoted(result.voted);
      setIssue({
        ...issue,
        votes: result.voted ? (issue.votes || 0) + 1 : (issue.votes || 0) - 1
      });
    } catch (error) {
      console.error('Error voting:', error);
      Alert.alert('Error', 'Failed to vote');
    }
  };

  const handleAddComment = async () => {
    if (!user || !newComment.trim() || !issue) return;
    try {
      const comment = await issueService.addComment({
        issue_id: issue.id,
        user_id: user.uid,
        user_name: user.displayName || user.email || 'Anonymous',
        content: newComment.trim(),
      });
      setComments([comment, ...comments]);
      setNewComment('');
      setIssue({
        ...issue,
        comments_count: (issue.comments_count || 0) + 1
      });
    } catch (error) {
      console.error('Error adding comment:', error);
      Alert.alert('Error', 'Failed to add comment');
    }
  };

  if (loading || !issue) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const getTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffHours / 24);

    if (diffDays > 0) return `${diffDays} days ago`;
    if (diffHours > 0) return `${diffHours} hours ago`;
    return 'Just now';
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return 'time-outline';
      case 'in_progress': return 'construct';
      case 'resolved': return 'checkmark-circle';
      default: return 'help-circle-outline';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return colors.warning;
      case 'in_progress': return colors.primary;
      case 'resolved': return colors.success;
      default: return colors.text.secondary;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return colors.error;
      case 'medium': return colors.warning;
      case 'low': return colors.success;
      default: return colors.text.secondary;
    }
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('hi-IN', {
      year: 'numeric',
      month: 'long', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `मुझे NagarMitram पर एक समस्या मिली: "${issue.title}" - ${issue.location.address}. ऐप डाउनलोड करें और अपने क्षेत्र की समस्याओं की रिपोर्ट करें।`,
        title: 'NagarMitram Issue',
      });
    } catch (error) {
      Alert.alert('Error', 'शेयर नहीं कर सके / Could not share');
    }
  };

  const handleReport = () => {
    Alert.alert(
      'रिपोर्ट करें / Report Issue',
      'क्या आप इस समस्या को अनुपयुक्त के रूप में रिपोर्ट करना चाहते हैं?\nDo you want to report this issue as inappropriate?',
      [
        { text: 'रद्द करें / Cancel', style: 'cancel' },
        { text: 'रिपोर्ट करें / Report', style: 'destructive' },
      ]
    );
  };

  const getStatusUpdates = () => {
    const updates = [];
    const createdDate = issue.created_at ? new Date(issue.created_at) : new Date();

    updates.push({
      id: 1,
      title: 'रिपोर्ट बनाई गई',
      subtitle: 'Issue Reported',
      description: 'समस्या की रिपोर्ट बनाई गई है',
      timestamp: createdDate,
      icon: 'flag',
      color: colors.primary,
    });

    if (issue.status === 'in_progress' || issue.status === 'resolved') {
      updates.push({
        id: 2,
        title: 'जांच में',
        subtitle: 'Under Investigation',
        description: 'समस्या की जांच की जा रही है',
        timestamp: new Date(createdDate.getTime() + 24 * 60 * 60 * 1000),
        icon: 'construct',
        color: colors.warning,
        assignedTo: issue.assigned_to || 'Municipal Team',
      });
    }

    if (issue.status === 'resolved') {
      updates.push({
        id: 3,
        title: 'हल हो गई',
        subtitle: 'Resolved',
        description: 'समस्या का समाधान हो गया है',
        timestamp: issue.resolved_at ? new Date(issue.resolved_at) : new Date(),
        icon: 'checkmark-circle',
        color: colors.success,
      });
    }

    return updates;
  };

  const statusUpdates = getStatusUpdates();

  const renderStatusUpdate = ({ item }: { item: any }) => (
    <View style={styles.statusUpdateItem}>
      <View style={styles.statusTimeline}>
        <View style={[styles.statusDot, { backgroundColor: item.color }]}>
          <Ionicons name={item.icon as any} size={16} color="white" />
        </View>
      </View>

      <View style={styles.statusContent}>
        <View style={styles.statusHeader}>
          <Text style={styles.statusTitle}>{item.title}</Text>
          <Text style={styles.statusTime}>{getTimeAgo(item.timestamp.toISOString())}</Text>
        </View>
        <Text style={styles.statusSubtitle}>{item.subtitle}</Text>
        <Text style={styles.statusDescription}>{item.description}</Text>
        {item.assignedTo && (
          <View style={styles.assignedToContainer}>
            <Ionicons name="person-outline" size={12} color={colors.text.secondary} />
            <Text style={styles.assignedToText}>{item.assignedTo}</Text>
          </View>
        )}
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.surface} />
      
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
          </TouchableOpacity>
          
          <Text style={styles.headerTitle}>समस्या विवरण</Text>
          
          <View style={styles.headerActions}>
            <TouchableOpacity style={styles.headerAction} onPress={handleShare}>
              <Ionicons name="share-social" size={20} color={colors.text.secondary} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.headerAction} onPress={handleReport}>
              <Ionicons name="flag" size={20} color={colors.text.secondary} />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Issue Header Card */}
        <View style={styles.issueHeaderCard}>
          <View style={styles.issueMetadata}>
            <View style={styles.badges}>
              <View style={[styles.statusBadge, { backgroundColor: getStatusColor(issue.status) }]}>
                <Ionicons name={getStatusIcon(issue.status) as any} size={14} color="white" />
                <Text style={styles.badgeText}>{issue.status}</Text>
              </View>
              <View style={[styles.priorityBadge, { backgroundColor: getPriorityColor(issue.priority) }]}>
                <Text style={styles.badgeText}>{issue.priority.toUpperCase()}</Text>
              </View>
              <View style={styles.categoryBadge}>
                <Text style={styles.categoryBadgeText}>{issue.category}</Text>
              </View>
            </View>
          </View>

          <Text style={styles.issueId}>#{issue.id.substring(0, 8)}</Text>
          
          <Text style={styles.issueTitle}>{issue.title}</Text>
          <Text style={styles.issueDescription}>{issue.description}</Text>
          
          {/* Location */}
          {issue.location && (
            <View style={styles.locationCard}>
              <View style={styles.locationIcon}>
                <Ionicons name="location" size={18} color={colors.primary} />
              </View>
              <Text style={styles.locationAddress}>{issue.location.address || 'Location not available'}</Text>
            </View>
          )}

          {/* Report Info */}
          <View style={styles.reportInfo}>
            <View style={styles.reportInfoItem}>
              <Ionicons name="calendar-outline" size={16} color={colors.text.secondary} />
              <Text style={styles.reportInfoText}>
                रिपोर्ट की तारीख: {issue.created_at ? formatDate(new Date(issue.created_at)) : 'N/A'}
              </Text>
            </View>
            <View style={styles.reportInfoItem}>
              <Ionicons name="person-outline" size={16} color={colors.text.secondary} />
              <Text style={styles.reportInfoText}>
                रिपोर्टर: {issue.user_name || 'Anonymous'}
              </Text>
            </View>
            {issue.votes !== undefined && (
              <View style={styles.reportInfoItem}>
                <Ionicons name="arrow-up-circle-outline" size={16} color={colors.text.secondary} />
                <Text style={styles.reportInfoText}>
                  वोट: {issue.votes || 0}
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* Images Section */}
        {issue.images && issue.images.length > 0 && (
          <View style={styles.imagesSection}>
            <Text style={styles.sectionTitle}>संलग्न तस्वीरें / Attached Images</Text>
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.imagesContainer}
            >
              {issue.images.map((uri, index) => (
                <TouchableOpacity key={index} style={styles.imageContainer}>
                  <View style={styles.imagePlaceholder}>
                    <Ionicons name="image" size={32} color={colors.text.light} />
                    <Text style={styles.imagePlaceholderText}>फोटो {index + 1}</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Status Timeline */}
        <View style={styles.timelineSection}>
          <Text style={styles.sectionTitle}>स्थिति अपडेट / Status Updates</Text>
          
          <View style={styles.timeline}>
            {statusUpdates.map((update, index) => (
              <View key={update.id}>
                {renderStatusUpdate({ item: update })}
                {index < statusUpdates.length - 1 && <View style={styles.timelineConnector} />}
              </View>
            ))}
          </View>
        </View>

        {/* Vote Section */}
        <View style={styles.voteSection}>
          <Text style={styles.sectionTitle}>समर्थन / Support</Text>
          <TouchableOpacity
            style={[styles.voteButton, hasVoted && styles.voteButtonActive]}
            onPress={handleVote}
          >
            <Ionicons
              name={hasVoted ? "arrow-up-circle" : "arrow-up-circle-outline"}
              size={24}
              color={hasVoted ? 'white' : colors.primary}
            />
            <Text style={[styles.voteButtonText, hasVoted && styles.voteButtonTextActive]}>
              {hasVoted ? 'समर्थन दिया' : 'समर्थन दें'} • {issue.votes || 0} votes
            </Text>
          </TouchableOpacity>
        </View>

        {/* Comments Section */}
        <View style={styles.commentsSection}>
          <Text style={styles.sectionTitle}>टिप्पणियाँ / Comments ({comments.length})</Text>

          {user && (
            <View style={styles.addCommentContainer}>
              <TextInput
                style={styles.commentInput}
                placeholder="अपनी टिप्पणी लिखें / Add your comment..."
                placeholderTextColor={colors.text.light}
                value={newComment}
                onChangeText={setNewComment}
                multiline
              />
              <TouchableOpacity
                style={[styles.sendButton, !newComment.trim() && styles.sendButtonDisabled]}
                onPress={handleAddComment}
                disabled={!newComment.trim()}
              >
                <Ionicons name="send" size={20} color={newComment.trim() ? colors.primary : colors.text.light} />
              </TouchableOpacity>
            </View>
          )}

          <View style={styles.commentsList}>
            {comments.map((comment) => (
              <View key={comment.id} style={styles.commentItem}>
                <View style={styles.commentHeader}>
                  <View style={styles.commentAvatar}>
                    <Text style={styles.commentAvatarText}>
                      {comment.user_name?.charAt(0).toUpperCase() || 'A'}
                    </Text>
                  </View>
                  <View style={styles.commentHeaderText}>
                    <Text style={styles.commentUserName}>{comment.user_name || 'Anonymous'}</Text>
                    <Text style={styles.commentTime}>
                      {comment.created_at ? getTimeAgo(comment.created_at) : 'Just now'}
                    </Text>
                  </View>
                </View>
                <Text style={styles.commentContent}>{comment.content}</Text>
              </View>
            ))}

            {comments.length === 0 && (
              <View style={styles.noComments}>
                <Ionicons name="chatbubbles-outline" size={48} color={colors.text.light} />
                <Text style={styles.noCommentsText}>कोई टिप्पणी नहीं</Text>
                <Text style={styles.noCommentsSubtext}>पहले टिप्पणी करें</Text>
              </View>
            )}
          </View>
        </View>

        <View style={{ height: spacing.xl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surfaceVariant,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.sm,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text.primary,
  },
  headerActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  headerAction: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surfaceVariant,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
  },
  issueHeaderCard: {
    backgroundColor: colors.surface,
    margin: spacing.lg,
    borderRadius: 20,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.md,
  },
  issueMetadata: {
    marginBottom: spacing.sm,
  },
  badges: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 4,
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  categoryBadge: {
    backgroundColor: colors.surfaceVariant,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: 'white',
    textTransform: 'capitalize',
  },
  categoryBadgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.primary,
    textTransform: 'uppercase',
  },
  issueId: {
    fontSize: 11,
    color: colors.text.light,
    fontFamily: 'monospace',
    marginBottom: spacing.md,
  },
  issueTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.text.primary,
    marginBottom: spacing.md,
    lineHeight: 28,
  },
  issueDescription: {
    fontSize: 15,
    color: colors.text.secondary,
    lineHeight: 22,
    marginBottom: spacing.lg,
  },
  locationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceVariant,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  locationIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  locationAddress: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
    color: colors.text.primary,
    lineHeight: 20,
  },
  reportInfo: {
    gap: spacing.sm,
  },
  reportInfoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  reportInfoText: {
    fontSize: 12,
    color: colors.text.secondary,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text.primary,
    marginBottom: spacing.lg,
    paddingHorizontal: spacing.lg,
  },
  imagesSection: {
    marginBottom: spacing.lg,
  },
  imagesContainer: {
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
  },
  imageContainer: {
    borderRadius: 12,
    overflow: 'hidden',
    ...shadows.sm,
  },
  imagePlaceholder: {
    width: 120,
    height: 90,
    backgroundColor: colors.surfaceVariant,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 12,
  },
  imagePlaceholderText: {
    fontSize: 11,
    color: colors.text.secondary,
    marginTop: 4,
  },
  timelineSection: {
    marginBottom: spacing.lg,
  },
  timeline: {
    paddingHorizontal: spacing.lg,
  },
  statusUpdateItem: {
    flexDirection: 'row',
    marginBottom: spacing.lg,
  },
  statusTimeline: {
    alignItems: 'center',
    marginRight: spacing.md,
    paddingTop: spacing.xs,
  },
  statusDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: colors.surface,
    ...shadows.sm,
  },
  timelineConnector: {
    width: 2,
    height: 40,
    backgroundColor: colors.border,
    marginLeft: 15,
    marginBottom: spacing.md,
  },
  statusContent: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.sm,
  },
  statusHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  statusTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text.primary,
  },
  statusTime: {
    fontSize: 11,
    color: colors.text.light,
  },
  statusSubtitle: {
    fontSize: 12,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  statusDescription: {
    fontSize: 12,
    color: colors.text.secondary,
    lineHeight: 16,
    marginBottom: spacing.sm,
  },
  assignedToContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  assignedToText: {
    fontSize: 11,
    color: colors.primary,
    fontWeight: '500',
  },
  actionsSection: {
    marginBottom: spacing.lg,
  },
  actionButtons: {
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
  },
  primaryActionButton: {
    borderRadius: 12,
    overflow: 'hidden',
    ...shadows.md,
  },
  primaryActionGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: spacing.sm,
  },
  primaryActionText: {
    fontSize: 16,
    fontWeight: '700',
    color: 'white',
  },
  secondaryActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.border,
    paddingVertical: 14,
    borderRadius: 12,
    gap: spacing.sm,
  },
  secondaryActionText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
  },
  relatedSection: {
    marginBottom: spacing.lg,
  },
  relatedItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    marginHorizontal: spacing.lg,
    padding: spacing.lg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.sm,
    ...shadows.sm,
  },
  relatedIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surfaceVariant,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  relatedContent: {
    flex: 1,
  },
  relatedTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 2,
  },
  relatedSubtitle: {
    fontSize: 12,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  relatedLocation: {
    fontSize: 11,
    color: colors.text.light,
  },
  viewMoreRelated: {
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  viewMoreText: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  voteSection: {
    marginBottom: spacing.lg,
  },
  voteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    marginHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.primary,
    gap: spacing.sm,
  },
  voteButtonActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  voteButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.primary,
  },
  voteButtonTextActive: {
    color: 'white',
  },
  commentsSection: {
    marginBottom: spacing.lg,
  },
  addCommentContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginHorizontal: spacing.lg,
    marginBottom: spacing.lg,
    gap: spacing.sm,
  },
  commentInput: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontSize: 14,
    color: colors.text.primary,
    maxHeight: 100,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
  commentsList: {
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
  },
  commentItem: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  commentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
    gap: spacing.sm,
  },
  commentAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  commentAvatarText: {
    fontSize: 14,
    fontWeight: '700',
    color: 'white',
  },
  commentHeaderText: {
    flex: 1,
  },
  commentUserName: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text.primary,
  },
  commentTime: {
    fontSize: 11,
    color: colors.text.light,
  },
  commentContent: {
    fontSize: 14,
    color: colors.text.secondary,
    lineHeight: 20,
  },
  noComments: {
    alignItems: 'center',
    paddingVertical: spacing.xl * 2,
  },
  noCommentsText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text.secondary,
    marginTop: spacing.md,
  },
  noCommentsSubtext: {
    fontSize: 14,
    color: colors.text.light,
    marginTop: spacing.xs,
  },
});