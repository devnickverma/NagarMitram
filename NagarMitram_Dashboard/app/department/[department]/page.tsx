'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams } from 'next/navigation';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Grid,
  Typography,
} from '@mui/material';
import { CheckCircle, AssignmentTurnedIn } from '@mui/icons-material';
import { supabase } from '@/lib/supabase';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import toast from 'react-hot-toast';
import { useRealtimeIssues } from '@/lib/hooks/useRealtimeIssues';

interface Issue {
  id: string;
  title: string;
  description: string;
  category: string;
  status: 'pending' | 'in_progress' | 'resolved' | 'closed';
  priority: 'low' | 'medium' | 'high' | 'critical';
  assigned_to?: string;
  created_at: string;
}

const departmentConfig: Record<string, { label: string; keywords: string[] }> = {
  'public-works': { label: 'Public Works', keywords: ['Public Works', 'Roads', 'Infrastructure'] },
  electrical: { label: 'Electrical', keywords: ['Electrical', 'Lighting'] },
  sanitation: { label: 'Sanitation', keywords: ['Sanitation'] },
  parks: { label: 'Parks', keywords: ['Parks', 'Recreation'] },
  'water-works': { label: 'Water Works', keywords: ['Water Works', 'Drainage'] },
};

export default function DepartmentIssuesPage() {
  const params = useParams();
  const departmentSlug = decodeURIComponent((params.department as string) || '');
  const [issues, setIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const department = useMemo(() => departmentConfig[departmentSlug], [departmentSlug]);

  const loadIssues = useCallback(async () => {
    if (!department) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const filter = department.keywords
        .map((keyword) => `assigned_to.ilike.%${keyword}%`)
        .join(',');

      const { data, error } = await supabase
        .from('issues')
        .select('*')
        .or(filter)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setIssues((data || []) as Issue[]);
    } catch (error) {
      console.error('Failed to load department issues:', error);
      toast.error('Could not load department issues');
    } finally {
      setLoading(false);
    }
  }, [department]);

  useEffect(() => {
    loadIssues();
  }, [loadIssues]);

  useRealtimeIssues(() => {
    loadIssues();
  });

  const markAsSolved = async (issueId: string) => {
    try {
      setUpdatingId(issueId);
      const { error } = await (supabase.from('issues') as any)
        .update({
          status: 'resolved',
          resolved_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq('id', issueId);

      if (error) throw error;
      toast.success('Issue marked as solved');
      await loadIssues();
    } catch (error) {
      console.error('Failed to mark issue as solved:', error);
      toast.error('Failed to update issue status');
    } finally {
      setUpdatingId(null);
    }
  };

  if (!department) {
    return (
      <ProtectedRoute>
        <Box sx={{ p: 3 }}>
          <Alert severity="error">Invalid department route.</Alert>
        </Box>
      </ProtectedRoute>
    );
  }

  if (loading) {
    return (
      <ProtectedRoute>
        <Box sx={{ minHeight: '70vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <CircularProgress />
        </Box>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <Box sx={{ p: 3 }}>
        <Typography variant="h5" sx={{ fontWeight: 700, mb: 1 }}>
          {department.label} Department
        </Typography>
        <Typography variant="body2" sx={{ color: '#757575', mb: 3 }}>
          Assigned issues and resolution actions
        </Typography>

        {issues.length === 0 ? (
          <Alert severity="info">No issues are currently allotted to this department.</Alert>
        ) : (
          <Grid container spacing={2}>
            {issues.map((issue) => (
              <Grid item xs={12} key={issue.id}>
                <Card elevation={0} sx={{ border: '1px solid #e0e0e0' }}>
                  <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, alignItems: 'flex-start' }}>
                      <Box sx={{ flex: 1 }}>
                        <Typography variant="h6" sx={{ mb: 1 }}>
                          {issue.title}
                        </Typography>
                        <Typography variant="body2" sx={{ color: '#616161', mb: 1.5 }}>
                          {issue.description}
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                          <Chip size="small" label={issue.category} />
                          <Chip size="small" label={issue.priority} />
                          <Chip size="small" label={issue.status.replace('_', ' ')} />
                          {issue.assigned_to && <Chip size="small" label={`Assigned: ${issue.assigned_to}`} />}
                        </Box>
                      </Box>
                      <Button
                        variant="contained"
                        color="success"
                        startIcon={issue.status === 'resolved' ? <AssignmentTurnedIn /> : <CheckCircle />}
                        disabled={issue.status === 'resolved' || updatingId === issue.id}
                        onClick={() => markAsSolved(issue.id)}
                        sx={{ textTransform: 'none', minWidth: 150 }}
                      >
                        {issue.status === 'resolved' ? 'Solved' : updatingId === issue.id ? 'Updating...' : 'Mark as Solved'}
                      </Button>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}
      </Box>
    </ProtectedRoute>
  );
}

