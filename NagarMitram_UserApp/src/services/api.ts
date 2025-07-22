import AsyncStorage from '@react-native-async-storage/async-storage';
import { Issue, User, Location } from '../types';

// Base URL for the backend API
const BASE_URL = 'http://localhost:8080/api';

class ApiService {
  private async getAuthHeaders() {
    const token = await AsyncStorage.getItem('authToken');
    return {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    };
  }

  // Authentication
  async login(email: string, password: string): Promise<{ user: User; token: string }> {
    // TEMPORARY MOCK FOR TESTING - Remove when backend is ready
    if (email && password) {
      const mockData = {
        user: {
          id: '1',
          name: 'Test User',
          email: email,
          phone: '+1234567890',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        token: 'mock-jwt-token-for-testing',
      };
      await AsyncStorage.setItem('authToken', mockData.token);
      return mockData;
    }
    
    try {
      const response = await fetch(`${BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        throw new Error('Login failed');
      }

      const data = await response.json();
      await AsyncStorage.setItem('authToken', data.token);
      return data;
    } catch (error) {
      console.error('Login error:', error);
      // Fall back to mock if backend is unavailable
      const mockData = {
        user: {
          id: '1',
          name: 'Test User',
          email: email,
          phone: '+1234567890',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        token: 'mock-jwt-token-for-testing',
      };
      await AsyncStorage.setItem('authToken', mockData.token);
      return mockData;
    }
  }

  async register(userData: {
    name: string;
    email: string;
    phone: string;
    password: string;
  }): Promise<{ user: User; token: string }> {
    try {
      const response = await fetch(`${BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData),
      });

      if (!response.ok) {
        throw new Error('Registration failed');
      }

      const data = await response.json();
      await AsyncStorage.setItem('authToken', data.token);
      return data;
    } catch (error) {
      console.error('Registration error:', error);
      throw error;
    }
  }

  async logout(): Promise<void> {
    await AsyncStorage.removeItem('authToken');
  }

  // Issues
  async getIssues(filters?: {
    status?: string;
    category?: string;
    priority?: string;
  }): Promise<Issue[]> {
    try {
      const queryParams = new URLSearchParams();
      if (filters?.status) queryParams.append('status', filters.status);
      if (filters?.category) queryParams.append('category', filters.category);
      if (filters?.priority) queryParams.append('priority', filters.priority);

      const response = await fetch(
        `${BASE_URL}/issues?${queryParams.toString()}`,
        {
          headers: await this.getAuthHeaders(),
        }
      );

      if (!response.ok) {
        throw new Error('Failed to fetch issues');
      }

      return await response.json();
    } catch (error) {
      console.error('Get issues error:', error);
      throw error;
    }
  }

  async getUserIssues(): Promise<Issue[]> {
    try {
      const response = await fetch(`${BASE_URL}/issues/my-issues`, {
        headers: await this.getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error('Failed to fetch user issues');
      }

      return await response.json();
    } catch (error) {
      console.error('Get user issues error:', error);
      throw error;
    }
  }

  async getIssueById(id: string): Promise<Issue> {
    try {
      const response = await fetch(`${BASE_URL}/issues/${id}`, {
        headers: await this.getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error('Failed to fetch issue details');
      }

      return await response.json();
    } catch (error) {
      console.error('Get issue by ID error:', error);
      throw error;
    }
  }

  async createIssue(issueData: {
    title: string;
    description: string;
    category: string;
    priority: string;
    location: Location;
    images?: string[];
  }): Promise<Issue> {
    try {
      const response = await fetch(`${BASE_URL}/issues`, {
        method: 'POST',
        headers: await this.getAuthHeaders(),
        body: JSON.stringify(issueData),
      });

      if (!response.ok) {
        throw new Error('Failed to create issue');
      }

      return await response.json();
    } catch (error) {
      console.error('Create issue error:', error);
      throw error;
    }
  }

  async uploadImage(imageUri: string): Promise<{ url: string }> {
    try {
      const formData = new FormData();
      formData.append('image', {
        uri: imageUri,
        type: 'image/jpeg',
        name: 'issue-image.jpg',
      } as any);

      const response = await fetch(`${BASE_URL}/upload`, {
        method: 'POST',
        headers: {
          ...(await this.getAuthHeaders()),
        },
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Failed to upload image');
      }

      return await response.json();
    } catch (error) {
      console.error('Upload image error:', error);
      throw error;
    }
  }

  // User Profile
  async getUserProfile(): Promise<User> {
    try {
      const response = await fetch(`${BASE_URL}/user/profile`, {
        headers: await this.getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error('Failed to fetch user profile');
      }

      return await response.json();
    } catch (error) {
      console.error('Get user profile error:', error);
      throw error;
    }
  }

  async updateUserProfile(profileData: Partial<User>): Promise<User> {
    try {
      const response = await fetch(`${BASE_URL}/user/profile`, {
        method: 'PUT',
        headers: await this.getAuthHeaders(),
        body: JSON.stringify(profileData),
      });

      if (!response.ok) {
        throw new Error('Failed to update user profile');
      }

      return await response.json();
    } catch (error) {
      console.error('Update user profile error:', error);
      throw error;
    }
  }

  // Statistics
  async getStats(): Promise<{
    totalIssues: number;
    resolvedIssues: number;
    inProgressIssues: number;
    newIssues: number;
    userIssues: number;
  }> {
    try {
      const response = await fetch(`${BASE_URL}/stats`, {
        headers: await this.getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error('Failed to fetch stats');
      }

      return await response.json();
    } catch (error) {
      console.error('Get stats error:', error);
      throw error;
    }
  }
}

export default new ApiService();