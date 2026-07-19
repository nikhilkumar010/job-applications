import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

export type Profile = {
  id: string;
  email: string;
  full_name: string;
  role: 'seeker' | 'employer';
  company_name: string | null;
  bio: string | null;
  phone: string | null;
  location: string | null;
  resume_url: string | null;
  created_at: string;
  updated_at: string;
};

export type Job = {
  id: string;
  employer_id: string;
  title: string;
  company_name: string;
  description: string;
  location: string;
  job_type: 'full-time' | 'part-time' | 'contract' | 'internship' | 'remote';
  category: string;
  salary_min: number | null;
  salary_max: number | null;
  requirements: string | null;
  status: 'open' | 'closed';
  created_at: string;
  updated_at: string;
};

export type Application = {
  id: string;
  job_id: string;
  seeker_id: string;
  cover_letter: string | null;
  status: 'pending' | 'reviewing' | 'accepted' | 'rejected';
  created_at: string;
  job?: Job;
  seeker?: Profile;
};

export type SavedJob = {
  id: string;
  job_id: string;
  seeker_id: string;
  created_at: string;
  job?: Job;
};
