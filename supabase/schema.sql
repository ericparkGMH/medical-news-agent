-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Articles table
CREATE TABLE IF NOT EXISTS articles (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  source VARCHAR(100) NOT NULL,
  title TEXT NOT NULL,
  url TEXT UNIQUE NOT NULL,
  description TEXT,
  summary_ko TEXT,
  published_at TIMESTAMP WITH TIME ZONE,
  collected_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  tags TEXT[] DEFAULT '{}'
);

CREATE INDEX IF NOT EXISTS idx_articles_source ON articles(source);
CREATE INDEX IF NOT EXISTS idx_articles_published_at ON articles(published_at DESC NULLS LAST);
CREATE INDEX IF NOT EXISTS idx_articles_collected_at ON articles(collected_at DESC);

-- Crawl logs table
CREATE TABLE IF NOT EXISTS crawl_logs (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  source VARCHAR(100),
  status VARCHAR(50) NOT NULL,
  articles_found INT DEFAULT 0,
  articles_saved INT DEFAULT 0,
  error_message TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_crawl_logs_created_at ON crawl_logs(created_at DESC);

-- RLS
ALTER TABLE articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE crawl_logs ENABLE ROW LEVEL SECURITY;

-- Public read access to articles
CREATE POLICY "Articles are publicly readable" ON articles
  FOR SELECT USING (true);

-- Service role full access
CREATE POLICY "Service role manages articles" ON articles
  FOR ALL USING (auth.role() = 'service_role');

CREATE POLICY "Service role manages crawl_logs" ON crawl_logs
  FOR ALL USING (auth.role() = 'service_role');

CREATE POLICY "Crawl logs are publicly readable" ON crawl_logs
  FOR SELECT USING (true);
