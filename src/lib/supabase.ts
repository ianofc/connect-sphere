import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://qnknyonohlorjfhzkkpz.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFua255b25vaGxvcmpmaHpra3B6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ1MTU2NzAsImV4cCI6MjA4MDA5MTY3MH0.0zt0dYC_3f3JxVdWT4IuQLp35r9aizF_VLtJvPvF-Co';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
