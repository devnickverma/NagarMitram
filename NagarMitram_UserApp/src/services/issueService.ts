import { supabase } from '../config/supabase';

interface IssueFilters {
  userId?: string;
  status?: string;
  category?: string;
  priority?: string;
}

interface CommentData {
  issue_id: string;
  user_id: string;
  user_name: string;
  content: string;
}

export const issueService = {
  // Get issues with optional filters
  async getIssues(filters: IssueFilters = {}) {
    try {
      let query = supabase.from('issues').select('*');

      if (filters.userId) {
        query = query.eq('user_id', filters.userId);
      }
      if (filters.status) {
        query = query.eq('status', filters.status);
      }
      if (filters.category) {
        query = query.eq('category', filters.category);
      }
      if (filters.priority) {
        query = query.eq('priority', filters.priority);
      }

      const { data, error } = await query.order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching issues:', error);
      throw error;
    }
  },

  // Get single issue by ID
  async getIssueById(id: string) {
    try {
      const { data, error } = await supabase
        .from('issues')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error fetching issue:', error);
      throw error;
    }
  },

  // Create new issue
  async createIssue(issueData: any) {
    try {
      const { data, error } = await supabase
        .from('issues')
        .insert([issueData])
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error creating issue:', error);
      throw error;
    }
  },

  // Get comments for an issue
  async getComments(issueId: string) {
    try {
      const { data, error } = await supabase
        .from('comments')
        .select('*')
        .eq('issue_id', issueId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching comments:', error);
      throw error;
    }
  },

  // Add comment to issue
  async addComment(commentData: CommentData) {
    try {
      const { data, error } = await supabase
        .from('comments')
        .insert([{
          ...commentData,
          created_at: new Date().toISOString()
        }])
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error adding comment:', error);
      throw error;
    }
  },

  // Check if user has voted for an issue
  async hasUserVoted(issueId: string, userId: string) {
    try {
      const { data, error } = await supabase
        .from('votes')
        .select('id')
        .eq('issue_id', issueId)
        .eq('user_id', userId)
        .single();

      if (error && error.code !== 'PGRST116') throw error; // PGRST116 is "no rows returned"
      return !!data;
    } catch (error) {
      console.error('Error checking vote:', error);
      return false;
    }
  },

  // Vote or unvote an issue
  async voteIssue(issueId: string, userId: string) {
    try {
      // Check if already voted
      const hasVoted = await this.hasUserVoted(issueId, userId);

      if (hasVoted) {
        // Remove vote
        const { error } = await supabase
          .from('votes')
          .delete()
          .eq('issue_id', issueId)
          .eq('user_id', userId);

        if (error) throw error;
        return { voted: false };
      } else {
        // Add vote
        const { error } = await supabase
          .from('votes')
          .insert([{
            issue_id: issueId,
            user_id: userId,
            created_at: new Date().toISOString()
          }]);

        if (error) throw error;
        return { voted: true };
      }
    } catch (error) {
      console.error('Error voting:', error);
      throw error;
    }
  },

  // Upload image to Supabase storage from React Native URI
  async uploadImage(imageUri: string): Promise<string> {
    try {
      // Generate unique filename
      const timestamp = Date.now();
      const randomString = Math.random().toString(36).substring(7);
      const fileExtension = imageUri.split('.').pop()?.toLowerCase() || 'jpg';
      const fileName = `${timestamp}_${randomString}.${fileExtension}`;

      // Fetch the image from the local URI and convert to blob
      const response = await fetch(imageUri);
      const blob = await response.blob();

      // Upload to Supabase Storage
      const { data, error } = await supabase.storage
        .from('issue-images')
        .upload(fileName, blob, {
          contentType: `image/${fileExtension}`,
          cacheControl: '3600',
          upsert: false
        });

      if (error) {
        console.error('Supabase upload error:', error);
        throw error;
      }

      // Get public URL
      const { data: publicUrlData } = supabase.storage
        .from('issue-images')
        .getPublicUrl(fileName);

      return publicUrlData.publicUrl;
    } catch (error) {
      console.error('Error uploading image:', error);
      throw error;
    }
  }
};
