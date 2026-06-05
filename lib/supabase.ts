import { createClient } from '@supabase/supabase-js';

export interface Article {
  id: string;
  source: string;
  title: string;
  url: string;
  description: string | null;
  summary_ko: string | null;
  published_at: string | null;
  collected_at: string;
  tags: string[];
}

export interface CrawlLog {
  id: string;
  source: string | null;
  status: string;
  articles_found: number;
  articles_saved: number;
  error_message: string | null;
  created_at: string;
}

export interface NewArticle {
  source: string;
  title: string;
  url: string;
  description?: string;
  summary_ko?: string | null;
  published_at?: string;
  tags?: string[];
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

// Server-side client with service role (full access)
export function getServiceClient() {
  return createClient(supabaseUrl, supabaseServiceKey, {
    auth: { persistSession: false },
  });
}

// Client-side client with anon key (read-only via RLS)
export function getAnonClient() {
  return createClient(supabaseUrl, supabaseAnonKey);
}
