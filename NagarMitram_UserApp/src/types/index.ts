export interface Issue {
  id: string;
  title: string;
  description: string;
  category: string;
  priority: 'high' | 'medium' | 'low';
  status: 'new' | 'in-progress' | 'resolved';
  location: {
    latitude: number;
    longitude: number;
    address: string;
  };
  images?: string[];
  reportedBy: string;
  reportedAt: Date;
  created_at?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
}

export interface Location {
  latitude: number;
  longitude: number;
  address?: string;
}

export type RootStackParamList = {
  Welcome: undefined;
  Login: undefined;
  Register: undefined;
  MainTabs: { screen?: keyof TabParamList } | undefined;
  ReportIssue: undefined;
  IssueDetails: { issueId: string };
  Profile: undefined;
  SearchIssues: undefined;
  MapView: { showNearby?: boolean };
  Notifications: undefined;
};

export type TabParamList = {
  Home: undefined;
  Dashboard: undefined;
  MyIssues: undefined;
  Settings: undefined;
};