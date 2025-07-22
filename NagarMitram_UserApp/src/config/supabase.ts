import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

const supabaseUrl = 'https://gwflrcmaxivxphsdkyyy.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imd3ZmxyY21heGl2eHBoc2RreXl5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg4NjcyMzUsImV4cCI6MjA3NDQ0MzIzNX0.okMH_oGgYrCTiFGA5v17VjQOKe6KdfyZUDl3y3bfPN0';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
