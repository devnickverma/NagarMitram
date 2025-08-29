import React, { useState, useEffect } from 'react';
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
  Image,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import * as Location from 'expo-location';
import { useCallback } from 'react';

import { RootStackParamList, Issue } from '../types';
import { colors, typography, spacing, shadows } from '../constants/theme';
import { categories } from '../constants/categories';
import { issueService } from '../services/issueService';
import { useAuth } from '../contexts/AuthContext';
import { notificationService } from '../services/notificationService';

type NavigationProp = StackNavigationProp<RootStackParamList>;

const { width } = Dimensions.get('window');

const quickActions = [
  {
    id: 1,
    title: 'Report Issue',
    icon: 'add-circle',
    color: colors.primary,
    screen: 'ReportIssue',
    description: 'समस्या रिपोर्ट करें'
  },
  {
    id: 2,
    title: 'My Reports',
    icon: 'list',
    color: colors.accent,
    screen: 'MainTabs',
    tabScreen: 'MyIssues',
    description: 'मेरी शिकायतें'
  },
  {
    id: 3,
    title: 'Near Me',
    icon: 'location',
    color: colors.primaryLight,
    screen: 'MapView',
    description: 'आस-पास की समस्याएं'
  },
  {
    id: 4,
    title: 'Search',
    icon: 'search',
    color: colors.accent,
    screen: 'SearchIssues',
    description: 'समस्याएं खोजें'
  },
];

export default function HomeScreen() {
  const navigation = useNavigation<NavigationProp>();
  const { user } = useAuth();
  const [userName, setUserName] = useState('');
  const [userInitials, setUserInitials] = useState('');
  const [issues, setIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);
  const [userLocation, setUserLocation] = useState<any>(null);
  const [notificationCount, setNotificationCount] = useState(0);
  const [stats, setStats] = useState({
    myReports: 0,
    resolved: 0,
    inProgress: 0,
  });

  useEffect(() => {
    loadData();
    loadNotificationCount();
    requestLocationPermission();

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
  
  // Refresh notification count when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      if (user?.uid) {
        loadNotificationCount();
      }
      return () => {};
    }, [user])
  );

  const loadNotificationCount = async () => {
    if (!user?.uid) return;
    const count = await notificationService.getUnreadCount(user.uid);
    setNotificationCount(count);
  };

  const requestLocationPermission = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        try {
          const location = await Location.getCurrentPositionAsync({});
          setUserLocation({
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
          });
        } catch (locationError) {
          // Device location services may be off - this is expected and non-critical
        }
      }
    } catch (error) {
      // Permission request failed - non-critical for app functionality
    }
  };

  const loadData = async () => {
    try {
      setLoading(true);
      if (user) {
        // Load user's issues for stats
        const userIssues = await issueService.getIssues({ userId: user.uid });

        // Load recent issues in the area
        const allIssues = await issueService.getIssues({});

        // Calculate stats
        setStats({
          myReports: userIssues.length,
          resolved: userIssues.filter((i: any) => i.status === 'resolved').length,
          inProgress: userIssues.filter((i: any) => i.status === 'in_progress').length,
        });

        // Show recent issues (limit to 5)
        setIssues(allIssues.slice(0, 5));

        // Set user name and initials if available
        let name = '';
        if (user.displayName) {
          name = user.displayName;
        } else if (user.email) {
          name = user.email.split('@')[0];
        }
        setUserName(name);

        // Generate initials
        const nameParts = name.trim().split(' ');
        let initials = '';
        if (nameParts.length >= 2) {
          initials = nameParts[0].charAt(0) + nameParts[1].charAt(0);
        } else if (nameParts.length === 1 && nameParts[0]) {
          initials = nameParts[0].substring(0, 2);
        } else {
          initials = 'U';
        }
        setUserInitials(initials.toUpperCase());
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderQuickAction = ({ item }: { item: typeof quickActions[0] }) => (
    <TouchableOpacity
      style={styles.actionCard}
      onPress={() => {
        if (item.tabScreen) {
          navigation.navigate('MainTabs', { screen: item.tabScreen } as any);
        } else {
          navigation.navigate(item.screen as any);
        }
      }}
      activeOpacity={0.8}
    >
      <LinearGradient
        colors={[item.color, item.color + '80']}
        style={styles.actionGradient}
      >
        <View style={styles.actionIcon}>
          <Ionicons name={item.icon as any} size={28} color="white" />
        </View>
        <Text style={styles.actionTitle}>{item.title}</Text>
        <Text style={styles.actionDescription}>{item.description}</Text>
      </LinearGradient>
    </TouchableOpacity>
  );

  const renderIssueCard = ({ item }: { item: Issue }) => {
    const getPriorityColor = (priority: string) => {
      switch (priority) {
        case 'high': return colors.error;
        case 'medium': return colors.warning;
        case 'low': return colors.success;
        default: return colors.text.secondary;
      }
    };

    const getStatusIcon = (status: string) => {
      switch (status) {
        case 'pending': return 'time-outline';
        case 'in_progress': return 'construct-outline';
        case 'resolved': return 'checkmark-circle-outline';
        default: return 'help-circle-outline';
      }
    };

    return (
      <TouchableOpacity 
        style={styles.issueCard}
        onPress={() => navigation.navigate('IssueDetails', { issueId: item.id })}
        activeOpacity={0.9}
      >
        <View style={styles.issueHeader}>
          <View style={styles.issueMeta}>
            <View style={[styles.priorityBadge, { backgroundColor: getPriorityColor(item.priority) }]}>
              <Text style={styles.priorityText}>{item.priority.toUpperCase()}</Text>
            </View>
            <View style={styles.statusContainer}>
              <Ionicons name={getStatusIcon(item.status) as any} size={14} color={colors.text.secondary} />
              <Text style={styles.statusText}>{item.status}</Text>
            </View>
          </View>
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryText}>{item.category}</Text>
          </View>
        </View>
        
        <Text style={styles.issueTitle}>{item.title}</Text>
        <Text style={styles.issueDescription} numberOfLines={2}>{item.description}</Text>
        
        <View style={styles.issueFooter}>
          <View style={styles.locationContainer}>
            <Ionicons name="location-outline" size={14} color={colors.text.secondary} />
            <Text style={styles.locationText} numberOfLines={1}>
              {item.location?.address || 'Location not available'}
            </Text>
          </View>
          <Text style={styles.timeText}>
            {item.created_at ?
              Math.floor((Date.now() - new Date(item.created_at).getTime()) / (1000 * 60 * 60)) + 'h ago'
              : 'Recently'}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.background} />
      
      {/* Header */}
      <LinearGradient
        colors={[colors.primary, colors.primaryDark]}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <View style={styles.greetingSection}>
            <View style={styles.greetingRow}>
              <View style={styles.logoMini}>
                <Image
                  source={require('../../assets/logo-transparent.png')}
                  style={styles.logoMiniImage}
                  resizeMode="contain"
                />
              </View>
              <Text style={styles.greeting}>नमस्ते!</Text>
            </View>
            <Text style={styles.userName}>{userName}</Text>
          </View>

          <View style={styles.headerActions}>
            <TouchableOpacity
              style={styles.notificationButton}
              onPress={() => navigation.navigate('Notifications')}
            >
              <Ionicons name="notifications-outline" size={24} color="white" />
              {notificationCount > 0 && (
                <View style={styles.notificationBadge}>
                  <Text style={styles.notificationText}>
                    {notificationCount > 99 ? '99+' : notificationCount}
                  </Text>
                </View>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.profileButton}
              onPress={() => navigation.navigate('Profile')}
            >
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{userInitials || 'U'}</Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Quick Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{stats.myReports}</Text>
            <Text style={styles.statLabel}>मेरी रिपोर्ट्स</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{stats.resolved}</Text>
            <Text style={styles.statLabel}>हल हुई</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{stats.inProgress}</Text>
            <Text style={styles.statLabel}>प्रगति में</Text>
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>तुरंत कार्रवाई</Text>
            <Text style={styles.sectionSubtitle}>Quick Actions</Text>
          </View>
          <FlatList
            data={quickActions}
            renderItem={renderQuickAction}
            keyExtractor={(item) => item.id.toString()}
            numColumns={2}
            scrollEnabled={false}
            columnWrapperStyle={styles.actionsRow}
            contentContainerStyle={styles.actionsContainer}
          />
        </View>

        {/* Recent Issues */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>हाल की समस्याएं</Text>
            <Text style={styles.sectionSubtitle}>Recent Issues in Your Area</Text>
          </View>
          
          <FlatList
            data={issues}
            renderItem={renderIssueCard}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
            contentContainerStyle={styles.issuesContainer}
          />
          
          <TouchableOpacity
            style={styles.viewAllButton}
            onPress={() => navigation.navigate('SearchIssues')}
          >
            <Text style={styles.viewAllText}>सभी देखें / View All</Text>
            <Ionicons name="arrow-forward" size={16} color={colors.primary} />
          </TouchableOpacity>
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
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  greetingSection: {
    flex: 1,
  },
  greetingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 0,
  },
  logoMini: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  logoMiniImage: {
    width: 34,
    height: 34,
    marginLeft: -1,
  },
  greeting: {
    fontSize: 20,
    fontWeight: '700',
    color: 'white',
    marginBottom: 1,
  },
  userName: {
    fontSize: 14,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.8)',
  },
  location: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.7)',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  notificationButton: {
    position: 'relative',
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileButton: {
    position: 'relative',
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  avatarText: {
    fontSize: 16,
    fontWeight: '700',
    color: 'white',
  },
  notificationBadge: {
    position: 'absolute',
    top: -5,
    right: -5,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.error,
    justifyContent: 'center',
    alignItems: 'center',
  },
  notificationText: {
    fontSize: 12,
    fontWeight: '700',
    color: 'white',
  },
  content: {
    flex: 1,
    backgroundColor: colors.background,
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
    gap: spacing.md,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: 12,
    alignItems: 'center',
    borderLeftWidth: 4,
    borderLeftColor: colors.primary,
    ...shadows.sm,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.primary,
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 12,
    color: colors.text.secondary,
    textAlign: 'center',
  },
  sectionContainer: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.lg,
  },
  sectionHeader: {
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text.primary,
    marginBottom: 2,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: colors.text.secondary,
  },
  actionsContainer: {
    gap: spacing.md,
  },
  actionsRow: {
    justifyContent: 'space-between',
  },
  actionCard: {
    width: (width - spacing.lg * 3) / 2,
    height: 120,
    borderRadius: 16,
    overflow: 'hidden',
    ...shadows.md,
  },
  actionGradient: {
    flex: 1,
    padding: spacing.md,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  actionIcon: {
    marginBottom: spacing.sm,
  },
  actionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: 'white',
    textAlign: 'center',
    marginBottom: 2,
  },
  actionDescription: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'center',
  },
  issuesContainer: {
    gap: spacing.md,
  },
  issueCard: {
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.sm,
  },
  issueHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  issueMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  priorityText: {
    fontSize: 10,
    fontWeight: '700',
    color: 'white',
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statusText: {
    fontSize: 11,
    color: colors.text.secondary,
    textTransform: 'capitalize',
  },
  categoryBadge: {
    backgroundColor: colors.surfaceVariant,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  categoryText: {
    fontSize: 10,
    color: colors.primary,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  issueTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  issueDescription: {
    fontSize: 13,
    color: colors.text.secondary,
    lineHeight: 18,
    marginBottom: spacing.sm,
  },
  issueFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 4,
  },
  locationText: {
    fontSize: 12,
    color: colors.text.secondary,
    flex: 1,
  },
  timeText: {
    fontSize: 11,
    color: colors.text.light,
    fontWeight: '500',
  },
  viewAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.md,
    marginTop: spacing.md,
    backgroundColor: colors.surfaceVariant,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  viewAllText: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: '600',
  },
});