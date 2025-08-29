import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  TouchableOpacity,
  Alert,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE, Circle } from 'react-native-maps';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';
import { RouteProp, useRoute, useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';

import { RootStackParamList, Issue } from '../types';
import { colors, typography, spacing, shadows } from '../constants/theme';
import { categories } from '../constants/categories';

type RouteProps = RouteProp<RootStackParamList, 'MapView'>;

// Mock nearby issues
const nearbyIssues: Issue[] = [
  {
    id: '1',
    title: 'Pothole on Main Street',
    description: 'Large pothole causing traffic issues',
    category: 'road',
    priority: 'high',
    status: 'new',
    location: { latitude: 40.7128, longitude: -74.0060, address: 'Main St & 5th Ave' },
    reportedBy: 'user1',
    reportedAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
  },
  {
    id: '2',
    title: 'Broken Street Light',
    description: 'Street light not working',
    category: 'lighting',
    priority: 'medium',
    status: 'in-progress',
    location: { latitude: 40.7260, longitude: -73.9960, address: 'Park Avenue' },
    reportedBy: 'user2',
    reportedAt: new Date(Date.now() - 5 * 60 * 60 * 1000),
  },
  {
    id: '3',
    title: 'Graffiti on Building',
    description: 'Graffiti needs cleaning',
    category: 'other',
    priority: 'low',
    status: 'resolved',
    location: { latitude: 40.7180, longitude: -74.0020, address: 'Broadway St' },
    reportedBy: 'user3',
    reportedAt: new Date(Date.now() - 8 * 60 * 60 * 1000),
  },
  {
    id: '4',
    title: 'Damaged Sidewalk',
    description: 'Cracked sidewalk creating hazard',
    category: 'road',
    priority: 'medium',
    status: 'new',
    location: { latitude: 40.7160, longitude: -74.0080, address: 'First Avenue' },
    reportedBy: 'user4',
    reportedAt: new Date(Date.now() - 12 * 60 * 60 * 1000),
  },
];

export default function MapViewScreen() {
  const route = useRoute<RouteProps>();
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const [userLocation, setUserLocation] = useState({
    latitude: 40.7128,
    longitude: -74.0060,
    latitudeDelta: 0.01,
    longitudeDelta: 0.01,
  });
  const [selectedIssue, setSelectedIssue] = useState<Issue | null>(null);

  useEffect(() => {
    getCurrentLocation();
  }, []);

  const getCurrentLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'Location access is required to show nearby issues.');
        return;
      }

      try {
        const location = await Location.getCurrentPositionAsync({});
        setUserLocation({
          ...userLocation,
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
        });
      } catch (locationError) {
        // Device location services may be off - use default location
      }
    } catch (error) {
      // Permission request failed
    }
  };

  const getMarkerColor = (status: string) => {
    switch (status) {
      case 'new': return '#616161';
      case 'in-progress': return '#757575';
      case 'resolved': return '#424242';
      default: return '#9e9e9e';
    }
  };

  const getTimeAgo = (date: Date) => {
    const hours = Math.floor((Date.now() - date.getTime()) / (1000 * 60 * 60));
    if (hours < 1) return 'Just now';
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371; // Earth's radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    const d = R * c;
    return d < 1 ? `${Math.round(d * 1000)}m` : `${d.toFixed(1)}km`;
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.surface} />
      
      <MapView
        style={styles.map}
        provider={PROVIDER_GOOGLE}
        region={userLocation}
        showsUserLocation
        showsMyLocationButton={false}
      >
        {/* User location radius circle */}
        <Circle
          center={userLocation}
          radius={1000} // 1km radius
          strokeColor="rgba(26, 26, 26, 0.3)"
          fillColor="rgba(26, 26, 26, 0.1)"
          strokeWidth={1}
        />
        
        {nearbyIssues.map((issue) => (
          <Marker
            key={issue.id}
            coordinate={issue.location}
            pinColor={getMarkerColor(issue.status)}
            onPress={() => setSelectedIssue(issue)}
          />
        ))}
      </MapView>

      {/* My Location Button */}
      <TouchableOpacity
        style={styles.locationButton}
        onPress={getCurrentLocation}
      >
        <Ionicons name="locate" size={20} color={colors.primary} />
      </TouchableOpacity>

      {/* Filter Button */}
      <TouchableOpacity style={styles.filterButton}>
        <Ionicons name="options" size={20} color={colors.text.primary} />
      </TouchableOpacity>

      {/* Selected Issue Info */}
      {selectedIssue && (
        <View style={styles.issueInfo}>
          <View style={styles.issueHeader}>
            <View style={styles.issueTitleContainer}>
              <Text style={styles.issueTitle}>{selectedIssue.title}</Text>
              <Text style={styles.issueDistance}>
                {calculateDistance(
                  userLocation.latitude,
                  userLocation.longitude,
                  selectedIssue.location.latitude,
                  selectedIssue.location.longitude
                )} away
              </Text>
            </View>
            <TouchableOpacity onPress={() => setSelectedIssue(null)}>
              <Ionicons name="close" size={20} color={colors.text.secondary} />
            </TouchableOpacity>
          </View>
          
          <Text style={styles.issueAddress}>📍 {selectedIssue.location.address}</Text>
          
          <View style={styles.issueDetails}>
            <View style={[styles.statusBadge, { backgroundColor: getMarkerColor(selectedIssue.status) }]}>
              <Text style={styles.statusText}>{selectedIssue.status}</Text>
            </View>
            <Text style={styles.priorityText}>
              {selectedIssue.priority} priority • {getTimeAgo(selectedIssue.reportedAt)}
            </Text>
          </View>

          <TouchableOpacity
            style={styles.viewDetailsButton}
            onPress={() => navigation.navigate('IssueDetails', { issueId: selectedIssue.id })}
          >
            <Text style={styles.viewDetailsText}>View Details</Text>
            <Ionicons name="arrow-forward" size={16} color={colors.primary} />
          </TouchableOpacity>
        </View>
      )}

      {/* Issues Count */}
      <View style={styles.issueCount}>
        <Text style={styles.issueCountText}>
          {nearbyIssues.length} issues within 1km
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  map: {
    flex: 1,
  },
  locationButton: {
    position: 'absolute',
    bottom: 200,
    right: 20,
    backgroundColor: colors.surface,
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.md,
  },
  filterButton: {
    position: 'absolute',
    bottom: 200,
    left: 20,
    backgroundColor: colors.surface,
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.md,
  },
  issueCount: {
    position: 'absolute',
    top: 20,
    left: 20,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.sm,
  },
  issueCountText: {
    fontSize: typography.fontSizes.sm,
    color: colors.text.secondary,
    fontWeight: typography.fontWeights.medium,
  },
  issueInfo: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.lg,
  },
  issueHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  issueTitleContainer: {
    flex: 1,
    marginRight: spacing.sm,
  },
  issueTitle: {
    fontSize: typography.fontSizes.md,
    fontWeight: typography.fontWeights.semibold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  issueDistance: {
    fontSize: typography.fontSizes.xs,
    color: colors.primary,
    fontWeight: typography.fontWeights.medium,
  },
  issueAddress: {
    fontSize: typography.fontSizes.sm,
    color: colors.text.secondary,
    marginBottom: spacing.md,
  },
  issueDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  statusBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 4,
  },
  statusText: {
    fontSize: typography.fontSizes.xs,
    color: colors.surface,
    fontWeight: typography.fontWeights.semibold,
    textTransform: 'uppercase',
  },
  priorityText: {
    fontSize: typography.fontSizes.sm,
    color: colors.text.secondary,
    textTransform: 'capitalize',
  },
  viewDetailsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.sm,
    gap: spacing.xs,
  },
  viewDetailsText: {
    fontSize: typography.fontSizes.sm,
    color: colors.primary,
    fontWeight: typography.fontWeights.medium,
  },
});