import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'vlioiqtnnldyedzesqqe';  // paste yours
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZsaW9pcXRubmxkeWVkemVzcXFlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU4NDUyNzQsImV4cCI6MjA5MTQyMTI3NH0.C_QxKNz1qHV5JXdkp8s7sUHo5KLCmRQ8IK8qtD61pfI';             // paste yours

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);