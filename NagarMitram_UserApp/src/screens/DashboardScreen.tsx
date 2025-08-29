import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  ScrollView,
  FlatList,
  Dimensions,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';

import { RootStackParamList } from '../types';
import { colors, typography, spacing, shadows } from '../constants/theme';
import { issueService } from '../services/issueService';
import { notificationService } from '../services/notificationService';
import { userService } from '../services/userService';
import { useAuth } from '../contexts/AuthContext';

type NavigationProp = StackNavigationProp<RootStackParamList>;

const { width } = Dimensions.get('window');

const quickInsights = [
  {
    id: 1,
    title: 'तेज़ सेवा',
    subtitle: 'Fast Service',
    description: 'आपकी रिपोर्ट्स औसतन 2.3 दिन में हल होती हैं',
    icon: 'speedometer',
    color: colors.success,
    value: '2.3 दिन',
  },
  {
    id: 2,
    title: 'सक्रिय भागीदारी',
    subtitle: 'Active Participation',
    description: 'आप अपने क्षेत्र के टॉप 10% रिपोर्टर्स में हैं',
    icon: 'star',
    color: colors.warning,
    value: 'टॉप 10%',
  },
  {
    id: 3,
    title: 'समुदायिक प्रभाव',
    subtitle: 'Community Impact',
    description: 'आपकी रिपोर्ट्स से 500+ लोगों को फायदा हुआ',
    icon: 'people',
    color: colors.accent,
    value: '500+ लोग',
  },
];

const categoryProgress = [
  { category: 'सड़क', english: 'Roads', reported: 8, resolved: 6, color: colors.primary },
  { category: 'रोशनी', english: 'Lighting', reported: 4, resolved: 3, color: colors.accent },
  { category: 'सफाई', english: 'Sanitation', reported: 2, resolved: 2, color: colors.success },
  { category: 'पानी', english: 'Water', reported: 1, resolved: 0, color: colors.secondary },
];

export default function DashboardScreen() {
  const navigation = useNavigation<NavigationProp>();
  const { user } = useAuth();
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [notificationCount, setNotificationCount] = useState(0);
  const [leaderboardData, setLeaderboardData] = useState<any[]>([]);
  const [userRank, setUserRank] = useState({ rank: 0, totalReports: 0 });
  const [stats, setStats] = useState([
    {
      title: 'कुल रिपोर्ट्स',
      subtitle: 'Total Reports',
      value: '0',
      change: '+0 इस माह',
      icon: 'document-text',
      color: colors.primary,
      trend: 'up'
    },
    {
      title: 'हल हुई समस्याएं',
      subtitle: 'Resolved Issues',
      value: '0',
      change: '0% सफलता दर',
      icon: 'checkmark-circle',
      color: colors.success,
      trend: 'up'
    },
    {
      title: 'प्रगति में',
      subtitle: 'In Progress',
      value: '0',
      change: 'औसत 0 दिन',
      icon: 'construct',
      color: colors.warning,
      trend: 'down'
    },
    {
      title: 'लंबित',
      subtitle: 'Pending',
      value: '0',
      change: 'नया',
      icon: 'time',
      color: colors.accent,
      trend: 'up'
    },
  ]);
  const [activity, setActivity] = useState<any[]>([]);

  useEffect(() => {
    loadData();
    loadNotificationCount();
    loadLeaderboardData();
    
    // Subscribe to real-time notifications
    if (user?.uid) {
      const subscription = notificationService.subscribeToNotifications(
        user.uid,
        () => {
          loadNotificationCount();
        }
      );

      return () => {
        subscription.unsubscribe();
      };
    }
  }, [user]);
  
  // Refresh data when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      if (user?.uid) {
        loadNotificationCount();
        loadLeaderboardData();
      }
      return () => {};
    }, [user])
  );

  const loadNotificationCount = async () => {
    if (!user?.uid) return;
    const count = await notificationService.getUnreadCount(user.uid);
    setNotificationCount(count);
  };

  const loadLeaderboardData = async () => {
    if (!user?.uid) return;
    try {
      // Get community leaderboard data
      const leaderboard = await userService.getCommunityLeaderboard(5);
      setLeaderboardData(leaderboard);
      
      // Get user's rank in the community
      const rank = await userService.getUserRank(user.uid);
      setUserRank(rank);
    } catch (error) {
      console.error('Error loading leaderboard data:', error);
    }
  };

  const loadData = async () => {
    try {
      setLoading(true);
      if (user) {
        const allIssues = await issueService.getIssues({});
        const userIssues = await issueService.getIssues({ userId: user.uid });

        const totalCount = userIssues.length;
        const resolvedCount = userIssues.filter((i: any) => i.status === 'resolved').length;
        const inProgressCount = userIssues.filter((i: any) => i.status === 'in_progress').length;
        const pendingCount = userIssues.filter((i: any) => i.status === 'pending').length;
        const successRate = totalCount > 0 ? ((resolvedCount / totalCount) * 100).toFixed(0) : 0;

        setStats([
          {
            title: 'कुल रिपोर्ट्स',
            subtitle: 'Total Reports',
            value: totalCount.toString(),
            change: `+${totalCount} इस माह`,
            icon: 'document-text',
            color: colors.primary,
            trend: 'up'
          },
          {
            title: 'हल हुई समस्याएं',
            subtitle: 'Resolved Issues',
            value: resolvedCount.toString(),
            change: `${successRate}% सफलता दर`,
            icon: 'checkmark-circle',
            color: colors.success,
            trend: 'up'
          },
          {
            title: 'प्रगति में',
            subtitle: 'In Progress',
            value: inProgressCount.toString(),
            change: 'औसत 2 दिन',
            icon: 'construct',
            color: colors.warning,
            trend: 'down'
          },
          {
            title: 'लंबित',
            subtitle: 'Pending',
            value: pendingCount.toString(),
            change: 'नया',
            icon: 'time',
            color: colors.accent,
            trend: 'up'
          },
        ]);

        // Get recent activities from all issues
        const recentActivities = allIssues.slice(0, 5).map((issue: any) => ({
          id: issue.id,
          type: issue.status,
          icon: issue.status === 'resolved' ? 'checkmark-circle' :
                issue.status === 'in_progress' ? 'construct' : 'time',
          title: issue.status === 'resolved' ? 'समस्या हल हुई' :
                 issue.status === 'in_progress' ? 'कार्य शुरू' : 'नई समस्या',
          subtitle: issue.status === 'resolved' ? 'Issue Resolved' :
                    issue.status === 'in_progress' ? 'Work Started' : 'New Issue',
          description: issue.title,
          location: issue.location?.address || 'Location not available',
          time: getTimeAgo(issue.created_at),
          color: issue.status === 'resolved' ? colors.success :
                 issue.status === 'in_progress' ? colors.primary : colors.accent,
        }));
        setActivity(recentActivities);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffHours / 24);

    if (diffDays > 0) return `${diffDays} दिन पहले`;
    if (diffHours > 0) return `${diffHours} घंटे पहले`;
    return 'अभी';
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const renderStatCard = ({ item }: { item: typeof stats[0] }) => (
    <View style={[styles.statCard, { borderLeftColor: item.color }]}>
      <View style={styles.statHeader}>
        <View style={[styles.statIcon, { backgroundColor: item.color + '20' }]}>
          <Ionicons name={item.icon as any} size={20} color={item.color} />
        </View>
        <View style={styles.trendContainer}>
          <Ionicons 
            name={item.trend === 'up' ? 'trending-up' : 'trending-down'} 
            size={12} 
            color={item.trend === 'up' ? colors.success : colors.error} 
          />
        </View>
      </View>
      
      <Text style={styles.statValue}>{item.value}</Text>
      <Text style={styles.statTitle}>{item.title}</Text>
      <Text style={styles.statSubtitle}>{item.subtitle}</Text>
      <Text style={styles.statChange}>{item.change}</Text>
    </View>
  );

  const renderActivityItem = ({ item }: { item: typeof activity[0] }) => (
    <View style={styles.activityItem}>
      <View style={[styles.activityIcon, { backgroundColor: item.color + '20' }]}>
        <Ionicons name={item.icon as any} size={18} color={item.color} />
      </View>
      
      <View style={styles.activityContent}>
        <View style={styles.activityHeader}>
          <Text style={styles.activityTitle}>{item.title}</Text>
          <Text style={styles.activityTime}>{item.time}</Text>
        </View>
        <Text style={styles.activitySubtitle}>{item.subtitle}</Text>
        <Text style={styles.activityDescription} numberOfLines={2}>
          {item.description}
        </Text>
        <View style={styles.activityLocation}>
          <Ionicons name="location-outline" size={12} color={colors.text.secondary} />
          <Text style={styles.activityLocationText}>{item.location}</Text>
        </View>
      </View>
    </View>
  );

  const renderInsightCard = ({ item }: { item: typeof quickInsights[0] }) => (
    <View style={styles.insightCard}>
      <LinearGradient
        colors={[item.color + '10', item.color + '05']}
        style={styles.insightGradient}
      >
        <View style={styles.insightHeader}>
          <View style={[styles.insightIcon, { backgroundColor: item.color }]}>
            <Ionicons name={item.icon as any} size={16} color="white" />
          </View>
          <Text style={[styles.insightValue, { color: item.color }]}>{item.value}</Text>
        </View>
        
        <Text style={styles.insightTitle}>{item.title}</Text>
        <Text style={styles.insightSubtitle}>{item.subtitle}</Text>
        <Text style={styles.insightDescription} numberOfLines={2}>
          {item.description}
        </Text>
      </LinearGradient>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.surface} />
      
      {/* Header */}
      <LinearGradient
        colors={[colors.primary, colors.primaryDark]}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <View style={styles.headerLeft}>
            <Text style={styles.greeting}>डैशबोर्ड</Text>
            <Text style={styles.headerSubtitle}>Personal Analytics Dashboard</Text>
          </View>
          
          <TouchableOpacity 
            style={styles.notificationButton}
            onPress={() => navigation.navigate('Notifications')}
          >
            <Ionicons name="notifications" size={24} color="white" />
            {notificationCount > 0 && (
              <View style={styles.notificationBadge}>
                <Text style={styles.notificationText}>
                  {notificationCount > 99 ? '99+' : notificationCount}
                </Text>
              </View>
            )}  
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <ScrollView 
        style={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
      >
        {/* Stats Grid */}
        <View style={styles.statsSection}>
          <Text style={styles.sectionTitle}>आपके आंकड़े / Your Statistics</Text>
          <FlatList
            data={stats}
            renderItem={renderStatCard}
            keyExtractor={(item) => item.title}
            numColumns={2}
            columnWrapperStyle={styles.statsRow}
            scrollEnabled={false}
            contentContainerStyle={styles.statsContainer}
          />
        </View>

        {/* Quick Insights */}
        <View style={styles.insightsSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>त्वरित अंतर्दृष्टि / Quick Insights</Text>
            <TouchableOpacity>
              <Text style={styles.viewAllLink}>सभी देखें</Text>
            </TouchableOpacity>
          </View>
          
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.insightsContainer}
          >
            {quickInsights.map((item) => (
              <View key={item.id} style={{ width: width * 0.7 }}>
                {renderInsightCard({ item })}
              </View>
            ))}
          </ScrollView>
        </View>

        {/* Category Progress */}
        <View style={styles.categorySection}>
          <Text style={styles.sectionTitle}>श्रेणी अनुसार प्रगति / Progress by Category</Text>
          
          {categoryProgress.map((cat, index) => (
            <View key={index} style={styles.categoryItem}>
              <View style={styles.categoryHeader}>
                <View style={styles.categoryInfo}>
                  <View style={[styles.categoryDot, { backgroundColor: cat.color }]} />
                  <View>
                    <Text style={styles.categoryName}>{cat.category}</Text>
                    <Text style={styles.categoryEnglish}>{cat.english}</Text>
                  </View>
                </View>
                <View style={styles.categoryStats}>
                  <Text style={styles.categoryCount}>{cat.resolved}/{cat.reported}</Text>
                </View>
              </View>
              
              <View style={styles.progressBarContainer}>
                <View style={styles.progressBarBg} />
                <View style={[
                  styles.progressBarFill, 
                  { 
                    width: `${(cat.resolved / cat.reported) * 100}%`,
                    backgroundColor: cat.color 
                  }
                ]} />
              </View>
            </View>
          ))}
        </View>

        {/* Recent Activity */}
        <View style={styles.activitySection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>हाल की गतिविधि / Recent Activity</Text>
            <TouchableOpacity onPress={() => navigation.navigate('MainTabs', { screen: 'MyIssues' })}>
              <Text style={styles.viewAllLink}>सभी देखें</Text>
            </TouchableOpacity>
          </View>
          
          <FlatList
            data={activity}
            renderItem={renderActivityItem}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
            contentContainerStyle={styles.activityContainer}
          />
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActionsSection}>
          <Text style={styles.sectionTitle}>त्वरित कार्रवाई / Quick Actions</Text>
          
          <View style={styles.quickActionsGrid}>
            <TouchableOpacity 
              style={styles.quickActionCard}
              onPress={() => navigation.navigate('ReportIssue')}
            >
              <LinearGradient
                colors={[colors.primary, colors.primaryDark]}
                style={styles.quickActionGradient}
              >
                <Ionicons name="add-circle" size={28} color="white" />
                <Text style={styles.quickActionText}>नई रिपोर्ट</Text>
                <Text style={styles.quickActionSubtext}>New Report</Text>
              </LinearGradient>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.quickActionCard}
              onPress={() => navigation.navigate('MapView' as any)}
            >
              <LinearGradient
                colors={[colors.accent, colors.primaryLight]}
                style={styles.quickActionGradient}
              >
                <Ionicons name="map" size={28} color="white" />
                <Text style={styles.quickActionText}>मैप देखें</Text>
                <Text style={styles.quickActionSubtext}>View Map</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>

        {/* Community Leaderboard */}
        <View style={styles.leaderboardSection}>
          <Text style={styles.sectionTitle}>सामुदायिक लीडरबोर्ड / Community Leaders</Text>
          
          <View style={styles.leaderboardCard}>
            <Text style={styles.leaderboardSubtitle}>टॉप रिपोर्टर्स / Top Reporters</Text>
            
            {loading ? (
              <View style={styles.loadingContainer}>
                <Text>Loading leaderboard data...</Text>
              </View>
            ) : leaderboardData.length > 0 ? (
              <>
                {leaderboardData.slice(0, 2).map((leader, index) => (
                  <View key={leader.userId} style={styles.leaderItem}>
                    <View style={styles.leaderRank}>
                      <Text style={styles.rankNumber}>{leader.rank}</Text>
                    </View>
                    <View style={styles.leaderInfo}>
                      <Text style={styles.leaderName}>{leader.name}</Text>
                      <Text style={styles.leaderReports}>{leader.reportCount} रिपोर्ट्स</Text>
                    </View>
                    <View style={styles.leaderBadge}>
                      <Text style={styles.leaderBadgeText}>
                        {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : '🏅'}
                      </Text>
                    </View>
                  </View>
                ))}

                {/* Current user's rank */}
                {userRank.rank > 0 && (
                  <View style={[styles.leaderItem, styles.currentUser]}>
                    <View style={styles.leaderRank}>
                      <Text style={styles.rankNumber}>{userRank.rank}</Text>
                    </View>
                    <View style={styles.leaderInfo}>
                      <Text style={styles.leaderName}>{user?.displayName || 'You'} (आप)</Text>
                      <Text style={styles.leaderReports}>{userRank.totalReports} रिपोर्ट्स</Text>
                    </View>
                    <View style={styles.leaderBadge}>
                      <Text style={styles.leaderBadgeText}>👤</Text>
                    </View>
                  </View>
                )}
              </>
            ) : (
              <View style={styles.noDataContainer}>
                <Text>No leaderboard data available</Text>
              </View>
            )}
          </View>
        </View>

        {/* Bottom Padding */}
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
    paddingTop: 50,
    paddingBottom: spacing.lg,
    paddingHorizontal: spacing.lg,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerLeft: {
    flex: 1,
  },
  greeting: {
    fontSize: 20,
    fontWeight: '700',
    color: 'white',
    marginBottom: 2,
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
  },
  notificationButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  notificationBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.error,
    justifyContent: 'center',
    alignItems: 'center',
  },
  notificationText: {
    fontSize: 10,
    fontWeight: '700',
    color: 'white',
  },
  content: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text.primary,
    marginBottom: spacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  viewAllLink: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: '600',
  },
  statsSection: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
  },
  statsContainer: {
    gap: spacing.md,
  },
  statsRow: {
    justifyContent: 'space-between',
  },
  statCard: {
    backgroundColor: colors.surface,
    padding: spacing.lg,
    borderRadius: 16,
    borderLeftWidth: 4,
    width: (width - spacing.lg * 3) / 2,
    ...shadows.sm,
  },
  statHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  statIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  trendContainer: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.text.primary,
    marginBottom: 4,
  },
  statTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 2,
  },
  statSubtitle: {
    fontSize: 10,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  statChange: {
    fontSize: 10,
    color: colors.text.light,
  },
  insightsSection: {
    paddingVertical: spacing.lg,
  },
  insightsContainer: {
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
  },
  insightCard: {
    borderRadius: 16,
    overflow: 'hidden',
    ...shadows.md,
  },
  insightGradient: {
    padding: spacing.lg,
  },
  insightHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  insightIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  insightValue: {
    fontSize: 16,
    fontWeight: '800',
  },
  insightTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.text.primary,
    marginBottom: 2,
  },
  insightSubtitle: {
    fontSize: 12,
    color: colors.text.secondary,
    marginBottom: spacing.sm,
  },
  insightDescription: {
    fontSize: 11,
    color: colors.text.secondary,
    lineHeight: 16,
  },
  categorySection: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
  },
  categoryItem: {
    backgroundColor: colors.surface,
    padding: spacing.lg,
    borderRadius: 12,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.sm,
  },
  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  categoryInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  categoryDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  categoryName: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text.primary,
  },
  categoryEnglish: {
    fontSize: 11,
    color: colors.text.secondary,
  },
  categoryStats: {
    alignItems: 'center',
  },
  categoryCount: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text.primary,
  },
  progressBarContainer: {
    position: 'relative',
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBarBg: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    backgroundColor: colors.border,
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  activitySection: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
  },
  activityContainer: {
    gap: spacing.md,
  },
  activityItem: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    padding: spacing.lg,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.sm,
  },
  activityIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  activityContent: {
    flex: 1,
  },
  activityHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 2,
  },
  activityTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text.primary,
  },
  activityTime: {
    fontSize: 11,
    color: colors.text.light,
  },
  activitySubtitle: {
    fontSize: 12,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  activityDescription: {
    fontSize: 12,
    color: colors.text.secondary,
    lineHeight: 16,
    marginBottom: spacing.xs,
  },
  activityLocation: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  activityLocationText: {
    fontSize: 11,
    color: colors.text.light,
  },
  quickActionsSection: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
  },
  quickActionsGrid: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  quickActionCard: {
    flex: 1,
    height: 100,
    borderRadius: 16,
    overflow: 'hidden',
    ...shadows.md,
  },
  quickActionGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.xs,
  },
  quickActionText: {
    fontSize: 14,
    fontWeight: '700',
    color: 'white',
    textAlign: 'center',
  },
  quickActionSubtext: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'center',
  },
  leaderboardSection: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
  },
  leaderboardCard: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.sm,
  },
  leaderboardSubtitle: {
    fontSize: 12,
    color: colors.text.secondary,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  leaderItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  currentUser: {
    backgroundColor: colors.surfaceVariant,
    borderRadius: 12,
    paddingHorizontal: spacing.md,
    borderBottomWidth: 0,
  },
  leaderRank: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.primary + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  rankNumber: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.primary,
  },
  leaderInfo: {
    flex: 1,
  },
  leaderName: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 2,
  },
  leaderReports: {
    fontSize: 11,
    color: colors.text.secondary,
  },
  leaderBadge: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  leaderBadgeText: {
    fontSize: 16,
  },
  loadingContainer: {
    padding: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noDataContainer: {
    padding: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
});