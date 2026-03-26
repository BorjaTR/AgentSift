-- Core server table
CREATE TABLE servers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner TEXT NOT NULL,
  repo TEXT NOT NULL,
  name TEXT,
  description TEXT,
  github_url TEXT,
  homepage_url TEXT,
  source TEXT NOT NULL, -- 'glama', 'pulsemcp', 'manual'

  -- GitHub metadata
  stars INTEGER DEFAULT 0,
  forks INTEGER DEFAULT 0,
  open_issues INTEGER DEFAULT 0,
  closed_issues INTEGER DEFAULT 0,
  last_push_at TIMESTAMPTZ,
  license TEXT,
  language TEXT,

  -- Documentation
  has_readme BOOLEAN DEFAULT false,
  readme_length INTEGER DEFAULT 0,
  has_license BOOLEAN DEFAULT false,
  has_changelog BOOLEAN DEFAULT false,

  -- MCP metadata
  tools_count INTEGER DEFAULT 0,
  tool_descriptions JSONB,
  mcp_version TEXT,
  transport_type TEXT,

  -- Scores (latest)
  score_security INTEGER,
  score_reliability INTEGER,
  score_maintenance INTEGER,
  score_documentation INTEGER,
  score_compliance INTEGER,
  score_overall INTEGER,
  grade CHAR(2),
  override_reason TEXT,

  -- Status
  last_scanned_at TIMESTAMPTZ,
  scan_status TEXT DEFAULT 'pending',
  is_claimed BOOLEAN DEFAULT false,
  claimed_by UUID REFERENCES auth.users(id),

  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),

  UNIQUE(owner, repo)
);

-- Full-text search
ALTER TABLE servers ADD COLUMN fts tsvector
  GENERATED ALWAYS AS (
    setweight(to_tsvector('english', coalesce(name, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(description, '')), 'B') ||
    setweight(to_tsvector('english', coalesce(owner, '')), 'C')
  ) STORED;
CREATE INDEX servers_fts_idx ON servers USING gin(fts);

-- Common query indexes
CREATE INDEX servers_grade_idx ON servers(grade);
CREATE INDEX servers_score_idx ON servers(score_overall DESC);
CREATE INDEX servers_stars_idx ON servers(stars DESC);

-- Scan history
CREATE TABLE scan_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  server_id UUID REFERENCES servers(id) ON DELETE CASCADE,
  scanned_at TIMESTAMPTZ DEFAULT now(),
  score_security INTEGER,
  score_reliability INTEGER,
  score_maintenance INTEGER,
  score_documentation INTEGER,
  score_compliance INTEGER,
  score_overall INTEGER,
  grade CHAR(2),
  findings JSONB,
  scan_duration_ms INTEGER
);
CREATE INDEX scan_history_server_idx ON scan_history(server_id, scanned_at DESC);

-- Security findings
CREATE TABLE findings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  server_id UUID REFERENCES servers(id) ON DELETE CASCADE,
  scan_id UUID REFERENCES scan_history(id) ON DELETE CASCADE,
  category TEXT NOT NULL,
  severity TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  remediation TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX findings_server_idx ON findings(server_id);

-- Aggregate stats (materialized view refreshed daily)
CREATE MATERIALIZED VIEW ecosystem_stats AS
SELECT
  COUNT(*) as total_servers,
  COUNT(*) FILTER (WHERE grade = 'A+' OR grade = 'A') as grade_a_count,
  COUNT(*) FILTER (WHERE grade = 'B') as grade_b_count,
  COUNT(*) FILTER (WHERE grade = 'C') as grade_c_count,
  COUNT(*) FILTER (WHERE grade = 'D') as grade_d_count,
  COUNT(*) FILTER (WHERE grade = 'F') as grade_f_count,
  COUNT(*) FILTER (WHERE last_scanned_at IS NOT NULL) as scanned_count,
  AVG(score_overall) as avg_score,
  AVG(score_security) as avg_security,
  COUNT(*) FILTER (WHERE score_security < 50) as security_failing_count,
  COUNT(*) FILTER (WHERE override_reason IS NOT NULL) as override_count
FROM servers;
