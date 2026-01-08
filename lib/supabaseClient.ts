
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://rtxbegzoimjjhzocltog.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJ0eGJlZ3pvaW1qamh6b2NsdG9nIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU1NDg3NjUsImV4cCI6MjA4MTEyNDc2NX0.kluLz7NWlUBm0QiV91D2w-IOHLY6R--yg7c-UgWwpEA';

export const supabase = createClient(supabaseUrl, supabaseKey);
