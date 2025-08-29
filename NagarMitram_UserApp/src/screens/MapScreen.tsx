import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  Text,
  TouchableOpacity,
  Alert,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';

import { colors, typography, spacing, shadows } from '../constants/theme';
import { Issue } from '../types';

// Mock issues for map display
const mapIssues: Issue[] = [
  {
    id: '1',
    title: 'Pothole on Main Street',
    description: 'Large pothole',
    category: 'road',
    priority: 'high',
    status: 'new',
    location: { latitude: 40.7128, longitude: -74.0060, address: 'Main St & 5th Ave' },
    reportedBy: 'user1',
    reportedAt: new Date(),
  },
  {
    id: '2',
    title: 'Broken Street Light',
    description: 'Not working',
    category: 'lighting',
    priority: 'medium',
    status: 'in-progress',
    location: { latitude: 40.7260, longitude: -73.9960, address: 'Park Avenue' },
    reportedBy: 'user2',
    reportedAt: new Date(),
  },
];

export default function MapScreen() {
  const [location, setLocation] = useState({
    latitude: 40.7128,
    longitude: -74.0060,
    latitudeDelta: 0.0922,
    longitudeDelta: 0.0421,
  });
  const [selectedIssue, setSelectedIssue] = useState<Issue | null>(null);

  useEffect(() => {
    getCurrentLocation();
  }, []);

  const getCurrentLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return;

      try {
        const currentLocation = await Location.getCurrentPositionAsync({});
        setLocation({
          ...location,
          latitude: currentLocation.coords.latitude,
          longitude: currentLocation.coords.longitude,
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
      case 'new': return '#EF4444';
      case 'in-progress': return '#F59E0B';
      case 'resolved': return '#10B981';
      default: return '#6B7280';
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.background} />
      
      <MapView
        style={styles.map}
        provider={PROVIDER_GOOGLE}
        region={location}
        showsUserLocation
        showsMyLocationButton={false}
      >
        {mapIssues.map((issue) => (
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
        <Ionicons name="locate" size={24} color={colors.primary} />
      </TouchableOpacity>

      {/* Selected Issue Info */}
      {selectedIssue && (
        <View style={styles.issueInfo}>
          <View style={styles.issueHeader}>
            <Text style={styles.issueTitle}>{selectedIssue.title}</Text>
            <TouchableOpacity onPress={() => setSelectedIssue(null)}>
              <Ionicons name="close" size={24} color={colors.text.secondary} />
            </TouchableOpacity>
          </View>
          <Text style={styles.issueAddress}>📍 {selectedIssue.location.address}</Text>
          <View style={styles.issueDetails}>
            <View style={[styles.statusBadge, { backgroundColor: getMarkerColor(selectedIssue.status) }]}>
              <Text style={styles.statusText}>{selectedIssue.status}</Text>
            </View>
            <Text style={styles.priorityText}>Priority: {selectedIssue.priority}</Text>
          </View>
        </View>
      )}

      {/* Legend */}
      <View style={styles.legend}>
        <Text style={styles.legendTitle}>Issue Status</Text>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: '#EF4444' }]} />
          <Text style={styles.legendText}>New</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: '#F59E0B' }]} />
          <Text style={styles.legendText}>In Progress</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: '#10B981' }]} />
          <Text style={styles.legendText}>Resolved</Text>
        </View>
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
    bottom: 120,
    right: 20,
    backgroundColor: colors.surface,
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.md,
  },
  issueInfo: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: 12,
    ...shadows.lg,
  },
  issueHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  issueTitle: {
    fontSize: typography.fontSizes.lg,
    fontWeight: typography.fontWeights.semibold,
    color: colors.text.primary,
    flex: 1,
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
  },
  statusBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 12,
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
  legend: {
    position: 'absolute',
    top: 20,
    left: 20,
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: 12,
    ...shadows.md,
  },
  legendTitle: {
    fontSize: typography.fontSizes.sm,
    fontWeight: typography.fontWeights.semibold,
    color: colors.text.primary,
    marginBottom: spacing.sm,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: spacing.sm,
  },
  legendText: {
    fontSize: typography.fontSizes.xs,
    color: colors.text.secondary,
  },
});