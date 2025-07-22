import { supabase } from '../config/supabase';

export interface UserProfile {
  id?: string;
  user_id: string;
  name: string;
  email: string;
  phone?: string;
  role?: 'admin' | 'staff' | 'citizen';
  status?: 'active' | 'inactive';
  location?: string;
  avatar?: string;
  created_at?: string;
  updated_at?: string;
}

class UserService {
  /**
   * Create or update user profile in Supabase
   */
  async saveUserProfile(userData: UserProfile): Promise<boolean> {
    try {
      // Check if user already exists
      const { data: existingUser } = await supabase
        .from('users')
        .select('*')
        .eq('user_id', userData.user_id)
        .single();

      if (existingUser) {
        // Update existing user
        const { error } = await supabase
          .from('users')
          .update({
            name: userData.name,
            email: userData.email,
            phone: userData.phone,
            location: userData.location,
            avatar: userData.avatar,
          })
          .eq('user_id', userData.user_id);

        if (error) throw error;
      } else {
        // Insert new user
        const { error } = await supabase
          .from('users')
          .insert({
            user_id: userData.user_id,
            name: userData.name,
            email: userData.email,
            phone: userData.phone,
            role: userData.role || 'citizen',
            status: userData.status || 'active',
            location: userData.location,
            avatar: userData.avatar,
          });

        if (error) throw error;
      }

      return true;
    } catch (error) {
      console.error('Error saving user profile:', error);
      return false;
    }
  }

  /**
   * Get user profile by user_id
   */
  async getUserProfile(userId: string): Promise<UserProfile | null> {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error getting user profile:', error);
      return null;
    }
  }

  /**
   * Update user profile
   */
  async updateUserProfile(userId: string, updates: Partial<UserProfile>): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('users')
        .update(updates)
        .eq('user_id', userId);

      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Error updating user profile:', error);
      return false;
    }
  }

  /**
   * Get community leaderboard data
   */
  async getCommunityLeaderboard(limit: number = 10): Promise<any[]> {
    try {
      // First get all users
      const { data: users, error: usersError } = await supabase
        .from('users')
        .select('user_id, name, location');

      if (usersError) throw usersError;

      // Then get issue counts for each user
      const { data: issues, error: issuesError } = await supabase
        .from('issues')
        .select('user_id, id');

      if (issuesError) throw issuesError;

      // Count issues per user
      const userReportCounts = users.map(user => {
        const userIssues = issues.filter(issue => issue.user_id === user.user_id);
        return {
          userId: user.user_id,
          name: user.name,
          location: user.location || 'Unknown',
          reportCount: userIssues.length
        };
      });

      // Sort by report count and add rank
      const sortedUsers = userReportCounts
        .sort((a, b) => b.reportCount - a.reportCount)
        .slice(0, limit)
        .map((user, index) => ({
          ...user,
          rank: index + 1
        }));

      return sortedUsers;
    } catch (error) {
      console.error('Error getting community leaderboard:', error);
      return [];
    }
  }

  /**
   * Get user rank in community
   */
  async getUserRank(userId: string): Promise<{rank: number, totalReports: number}> {
    try {
      // Get all users
      const { data: users, error: usersError } = await supabase
        .from('users')
        .select('user_id');

      if (usersError) throw usersError;

      // Get all issues
      const { data: issues, error: issuesError } = await supabase
        .from('issues')
        .select('user_id, id');

      if (issuesError) throw issuesError;

      // Count issues per user and sort by count
      const userReportCounts = users.map(user => {
        const userIssues = issues.filter(issue => issue.user_id === user.user_id);
        return {
          userId: user.user_id,
          reportCount: userIssues.length
        };
      }).sort((a, b) => b.reportCount - a.reportCount);

      // Find the user's position in the sorted list
      const userIndex = userReportCounts.findIndex(user => user.userId === userId);
      const userReports = userIndex >= 0 ? userReportCounts[userIndex].reportCount : 0;
      
      return {
        rank: userIndex >= 0 ? userIndex + 1 : 0,
        totalReports: userReports
      };
    } catch (error) {
      console.error('Error getting user rank:', error);
      return { rank: 0, totalReports: 0 };
    }
  }
}

export const userService = new UserService();
