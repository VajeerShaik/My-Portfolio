-- =============================================================================
-- SHAIK VAJEER BABU — PERSONAL PORTFOLIO DATABASE SCHEMA (SUPABASE / POSTGRES)
-- =============================================================================
-- Run this entire script in: Supabase Dashboard -> SQL Editor -> New Query -> Run
--
-- After running this script:
--   1. Create your owner login account in: Authentication -> Users -> Add User
--      (Enter your own email & strong password, check "Auto Confirm User").
--   2. Assign that user as the sole portfolio owner by running:
--      UPDATE public.profiles
--      SET user_id = (SELECT id FROM auth.users WHERE email = 'YOUR_OWNER_EMAIL' LIMIT 1),
--          is_owner = true
--      WHERE id = '00000000-0000-0000-0000-000000000001';
--
-- SECURITY:
--   - Public visitors have READ-ONLY access to published portfolio content.
--   - Public visitors can INSERT into contact_messages (contact form only).
--   - ONLY the authenticated owner (is_portfolio_owner() = true) can INSERT,
--     UPDATE, DELETE portfolio content, upload files, or read contact_messages.
--   - Never expose your service_role key in the frontend!
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- -----------------------------------------------------------------------------
-- 1. TABLES
-- -----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid UNIQUE REFERENCES auth.users(id) ON DELETE SET NULL,
  is_owner boolean NOT NULL DEFAULT false,
  full_name text NOT NULL DEFAULT 'Shaik Vajeer Babu',
  greeting text NOT NULL DEFAULT 'Hello, I''m Shaik Vajeer Babu.',
  headline text NOT NULL DEFAULT 'ASPIRING DATA SCIENTIST',
  tagline text NOT NULL DEFAULT 'Turning Data Into Intelligence. Exploring Technology. Building the Future.',
  subtitle text NOT NULL DEFAULT 'B.Tech Student | Big Data Analytics | Python | Data Science | AI & Machine Learning.',
  short_intro text NOT NULL DEFAULT 'B.Tech student specializing in Big Data Analytics at Parul University, passionately learning Python, Data Science, AI, and Machine Learning to solve real-world problems.',
  about_text text NOT NULL DEFAULT 'I am a passionate B.Tech student specializing in Big Data Analytics at Parul University. I am interested in Python programming, Data Science, Artificial Intelligence, Machine Learning and Big Data technologies. I enjoy learning new technologies, improving my technical knowledge and exploring innovative solutions to real-world problems.',
  degree text NOT NULL DEFAULT 'Bachelor of Technology (B.Tech)',
  specialization text NOT NULL DEFAULT 'Big Data Analytics',
  university text NOT NULL DEFAULT 'Parul University',
  expected_graduation text NOT NULL DEFAULT '2028',
  location text NOT NULL DEFAULT 'India',
  availability_status text NOT NULL DEFAULT 'Open to Learning & Internships',
  contact_email text NOT NULL DEFAULT 'your.email@example.com',
  profile_photo_url text,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.skill_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  description text,
  icon text NOT NULL DEFAULT 'Layers',
  color text NOT NULL DEFAULT '#38BDF8',
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.skills (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id uuid NOT NULL REFERENCES public.skill_categories(id) ON DELETE CASCADE,
  name text NOT NULL,
  icon text NOT NULL DEFAULT 'Sparkles',
  custom_icon_url text,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL,
  image_url text,
  technologies text[] NOT NULL DEFAULT '{}',
  github_url text,
  live_demo_url text,
  category text NOT NULL DEFAULT 'Data Science',
  status text NOT NULL DEFAULT 'Planning' CHECK (status IN ('Planning', 'In Progress', 'Completed')),
  is_published boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.learning_journey (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  topic text NOT NULL,
  description text NOT NULL,
  milestone_date text NOT NULL,
  category text NOT NULL DEFAULT 'General',
  image_url text,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.education (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  degree text NOT NULL,
  specialization text,
  institution text NOT NULL,
  start_year text,
  end_year text NOT NULL,
  status text NOT NULL DEFAULT 'Currently Pursuing',
  description text,
  grade text,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.certifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  issuer text NOT NULL,
  issue_date text NOT NULL,
  file_url text,
  file_type text NOT NULL DEFAULT 'image' CHECK (file_type IN ('image', 'pdf', 'none')),
  verification_url text,
  description text,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.resumes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL DEFAULT 'Shaik Vajeer Babu - Resume',
  file_name text NOT NULL,
  file_url text NOT NULL,
  file_size bigint,
  is_active boolean NOT NULL DEFAULT true,
  uploaded_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.social_links (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  platform text NOT NULL,
  label text NOT NULL,
  url text NOT NULL,
  icon text NOT NULL DEFAULT 'Link2',
  is_placeholder boolean NOT NULL DEFAULT false,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.contact_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL CHECK (char_length(trim(full_name)) >= 2 AND char_length(full_name) <= 120),
  email text NOT NULL CHECK (char_length(trim(email)) >= 5 AND char_length(email) <= 180),
  subject text NOT NULL CHECK (char_length(trim(subject)) >= 2 AND char_length(subject) <= 200),
  message text NOT NULL CHECK (char_length(trim(message)) >= 5 AND char_length(message) <= 4000),
  is_read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Flexible Custom Sections (add ANY section: Achievements, Coding Profiles, Languages, Workshops, etc.)
CREATE TABLE IF NOT EXISTS public.custom_sections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  subtitle text,
  badge text NOT NULL DEFAULT 'Featured',
  layout text NOT NULL DEFAULT 'cards' CHECK (layout IN ('cards', 'pills', 'timeline')),
  icon text NOT NULL DEFAULT 'Sparkles',
  color text NOT NULL DEFAULT '#38BDF8',
  items jsonb NOT NULL DEFAULT '[]'::jsonb,
  is_published boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Helpful indexes
CREATE INDEX IF NOT EXISTS idx_skills_category_id ON public.skills(category_id);
CREATE INDEX IF NOT EXISTS idx_projects_published ON public.projects(is_published);
CREATE INDEX IF NOT EXISTS idx_resumes_active ON public.resumes(is_active);
CREATE INDEX IF NOT EXISTS idx_contact_messages_created ON public.contact_messages(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_custom_sections_order ON public.custom_sections(sort_order ASC);

-- -----------------------------------------------------------------------------
-- 2. OWNER AUTHORIZATION HELPER FUNCTION
-- -----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.is_portfolio_owner()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE user_id = auth.uid()
      AND is_owner = true
  );
$$;

-- Updated_at trigger helper
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trg_skill_categories_updated_at ON public.skill_categories;
CREATE TRIGGER trg_skill_categories_updated_at BEFORE UPDATE ON public.skill_categories FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trg_skills_updated_at ON public.skills;
CREATE TRIGGER trg_skills_updated_at BEFORE UPDATE ON public.skills FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trg_projects_updated_at ON public.projects;
CREATE TRIGGER trg_projects_updated_at BEFORE UPDATE ON public.projects FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trg_learning_journey_updated_at ON public.learning_journey;
CREATE TRIGGER trg_learning_journey_updated_at BEFORE UPDATE ON public.learning_journey FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trg_education_updated_at ON public.education;
CREATE TRIGGER trg_education_updated_at BEFORE UPDATE ON public.education FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trg_certifications_updated_at ON public.certifications;
CREATE TRIGGER trg_certifications_updated_at BEFORE UPDATE ON public.certifications FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trg_social_links_updated_at ON public.social_links;
CREATE TRIGGER trg_social_links_updated_at BEFORE UPDATE ON public.social_links FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trg_custom_sections_updated_at ON public.custom_sections;
CREATE TRIGGER trg_custom_sections_updated_at BEFORE UPDATE ON public.custom_sections FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- -----------------------------------------------------------------------------
-- 3. ROW LEVEL SECURITY (RLS)
-- -----------------------------------------------------------------------------

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skill_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learning_journey ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.education ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resumes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.social_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.custom_sections ENABLE ROW LEVEL SECURITY;

-- Profiles (public can read portfolio profile, only owner can update/insert/delete)
DROP POLICY IF EXISTS "Public read profiles" ON public.profiles;
CREATE POLICY "Public read profiles" ON public.profiles FOR SELECT USING (true);
DROP POLICY IF EXISTS "Owner write profiles" ON public.profiles;
CREATE POLICY "Owner write profiles" ON public.profiles FOR ALL USING (public.is_portfolio_owner()) WITH CHECK (public.is_portfolio_owner());

-- Skill categories
DROP POLICY IF EXISTS "Public read skill categories" ON public.skill_categories;
CREATE POLICY "Public read skill categories" ON public.skill_categories FOR SELECT USING (true);
DROP POLICY IF EXISTS "Owner write skill categories" ON public.skill_categories;
CREATE POLICY "Owner write skill categories" ON public.skill_categories FOR ALL USING (public.is_portfolio_owner()) WITH CHECK (public.is_portfolio_owner());

-- Skills
DROP POLICY IF EXISTS "Public read skills" ON public.skills;
CREATE POLICY "Public read skills" ON public.skills FOR SELECT USING (true);
DROP POLICY IF EXISTS "Owner write skills" ON public.skills;
CREATE POLICY "Owner write skills" ON public.skills FOR ALL USING (public.is_portfolio_owner()) WITH CHECK (public.is_portfolio_owner());

-- Projects (public only sees published; owner sees & edits all)
DROP POLICY IF EXISTS "Public read published projects" ON public.projects;
CREATE POLICY "Public read published projects" ON public.projects FOR SELECT USING (is_published = true OR public.is_portfolio_owner());
DROP POLICY IF EXISTS "Owner write projects" ON public.projects;
CREATE POLICY "Owner write projects" ON public.projects FOR INSERT WITH CHECK (public.is_portfolio_owner());
DROP POLICY IF EXISTS "Owner update projects" ON public.projects;
CREATE POLICY "Owner update projects" ON public.projects FOR UPDATE USING (public.is_portfolio_owner()) WITH CHECK (public.is_portfolio_owner());
DROP POLICY IF EXISTS "Owner delete projects" ON public.projects;
CREATE POLICY "Owner delete projects" ON public.projects FOR DELETE USING (public.is_portfolio_owner());

-- Learning journey
DROP POLICY IF EXISTS "Public read learning journey" ON public.learning_journey;
CREATE POLICY "Public read learning journey" ON public.learning_journey FOR SELECT USING (true);
DROP POLICY IF EXISTS "Owner write learning journey" ON public.learning_journey;
CREATE POLICY "Owner write learning journey" ON public.learning_journey FOR ALL USING (public.is_portfolio_owner()) WITH CHECK (public.is_portfolio_owner());

-- Education
DROP POLICY IF EXISTS "Public read education" ON public.education;
CREATE POLICY "Public read education" ON public.education FOR SELECT USING (true);
DROP POLICY IF EXISTS "Owner write education" ON public.education;
CREATE POLICY "Owner write education" ON public.education FOR ALL USING (public.is_portfolio_owner()) WITH CHECK (public.is_portfolio_owner());

-- Certifications
DROP POLICY IF EXISTS "Public read certifications" ON public.certifications;
CREATE POLICY "Public read certifications" ON public.certifications FOR SELECT USING (true);
DROP POLICY IF EXISTS "Owner write certifications" ON public.certifications;
CREATE POLICY "Owner write certifications" ON public.certifications FOR ALL USING (public.is_portfolio_owner()) WITH CHECK (public.is_portfolio_owner());

-- Resumes
DROP POLICY IF EXISTS "Public read active resumes" ON public.resumes;
CREATE POLICY "Public read active resumes" ON public.resumes FOR SELECT USING (is_active = true OR public.is_portfolio_owner());
DROP POLICY IF EXISTS "Owner insert resumes" ON public.resumes;
CREATE POLICY "Owner insert resumes" ON public.resumes FOR INSERT WITH CHECK (public.is_portfolio_owner());
DROP POLICY IF EXISTS "Owner update resumes" ON public.resumes;
CREATE POLICY "Owner update resumes" ON public.resumes FOR UPDATE USING (public.is_portfolio_owner()) WITH CHECK (public.is_portfolio_owner());
DROP POLICY IF EXISTS "Owner delete resumes" ON public.resumes;
CREATE POLICY "Owner delete resumes" ON public.resumes FOR DELETE USING (public.is_portfolio_owner());

-- Social links
DROP POLICY IF EXISTS "Public read social links" ON public.social_links;
CREATE POLICY "Public read social links" ON public.social_links FOR SELECT USING (true);
DROP POLICY IF EXISTS "Owner write social links" ON public.social_links;
CREATE POLICY "Owner write social links" ON public.social_links FOR ALL USING (public.is_portfolio_owner()) WITH CHECK (public.is_portfolio_owner());

-- Contact messages (public can INSERT only; only owner can READ/UPDATE/DELETE)
DROP POLICY IF EXISTS "Public insert contact messages" ON public.contact_messages;
CREATE POLICY "Public insert contact messages" ON public.contact_messages FOR INSERT WITH CHECK (true);
DROP POLICY IF EXISTS "Owner read contact messages" ON public.contact_messages;
CREATE POLICY "Owner read contact messages" ON public.contact_messages FOR SELECT USING (public.is_portfolio_owner());
DROP POLICY IF EXISTS "Owner update contact messages" ON public.contact_messages;
CREATE POLICY "Owner update contact messages" ON public.contact_messages FOR UPDATE USING (public.is_portfolio_owner()) WITH CHECK (public.is_portfolio_owner());
DROP POLICY IF EXISTS "Owner delete contact messages" ON public.contact_messages;
CREATE POLICY "Owner delete contact messages" ON public.contact_messages FOR DELETE USING (public.is_portfolio_owner());

-- Custom sections (public reads published sections; owner manages all)
DROP POLICY IF EXISTS "Public read published custom sections" ON public.custom_sections;
CREATE POLICY "Public read published custom sections" ON public.custom_sections FOR SELECT USING (is_published = true OR public.is_portfolio_owner());
DROP POLICY IF EXISTS "Owner insert custom sections" ON public.custom_sections;
CREATE POLICY "Owner insert custom sections" ON public.custom_sections FOR INSERT WITH CHECK (public.is_portfolio_owner());
DROP POLICY IF EXISTS "Owner update custom sections" ON public.custom_sections;
CREATE POLICY "Owner update custom sections" ON public.custom_sections FOR UPDATE USING (public.is_portfolio_owner()) WITH CHECK (public.is_portfolio_owner());
DROP POLICY IF EXISTS "Owner delete custom sections" ON public.custom_sections;
CREATE POLICY "Owner delete custom sections" ON public.custom_sections FOR DELETE USING (public.is_portfolio_owner());

-- -----------------------------------------------------------------------------
-- 4. STORAGE BUCKETS & POLICIES
-- -----------------------------------------------------------------------------

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('portfolio-media', 'portfolio-media', true, 10485760, ARRAY['image/png','image/jpeg','image/webp','image/gif','image/svg+xml','application/pdf']),
  ('portfolio-resumes', 'portfolio-resumes', true, 15728640, ARRAY['application/pdf'])
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public read portfolio media" ON storage.objects;
CREATE POLICY "Public read portfolio media" ON storage.objects
  FOR SELECT USING (bucket_id IN ('portfolio-media', 'portfolio-resumes'));

DROP POLICY IF EXISTS "Owner upload portfolio files" ON storage.objects;
CREATE POLICY "Owner upload portfolio files" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id IN ('portfolio-media', 'portfolio-resumes') AND public.is_portfolio_owner());

DROP POLICY IF EXISTS "Owner update portfolio files" ON storage.objects;
CREATE POLICY "Owner update portfolio files" ON storage.objects
  FOR UPDATE USING (bucket_id IN ('portfolio-media', 'portfolio-resumes') AND public.is_portfolio_owner());

DROP POLICY IF EXISTS "Owner delete portfolio files" ON storage.objects;
CREATE POLICY "Owner delete portfolio files" ON storage.objects
  FOR DELETE USING (bucket_id IN ('portfolio-media', 'portfolio-resumes') AND public.is_portfolio_owner());

-- -----------------------------------------------------------------------------
-- 5. INITIAL SEED DATA (REAL INFO ONLY — ZERO FAKE PROJECTS/CERTIFICATES)
-- -----------------------------------------------------------------------------

INSERT INTO public.profiles (id)
VALUES ('00000000-0000-0000-0000-000000000001')
ON CONFLICT (id) DO NOTHING;

-- Education seed
INSERT INTO public.education (id, degree, specialization, institution, start_year, end_year, status, description, sort_order)
VALUES (
  '00000000-0000-0000-0000-000000000101',
  'Bachelor of Technology (B.Tech)',
  'Big Data Analytics',
  'Parul University',
  '2024',
  '2028',
  'Expected Graduation: 2028',
  'Focusing on Big Data Analytics, Python programming, Data Science foundations, Artificial Intelligence, Machine Learning, and Database Systems.',
  0
)
ON CONFLICT (id) DO NOTHING;

-- Skill categories seed
INSERT INTO public.skill_categories (id, name, description, icon, color, sort_order) VALUES
  ('10000000-0000-0000-0000-000000000001', 'Programming', 'Core languages for problem-solving, scripting, and data querying', 'Code2', '#38BDF8', 0),
  ('10000000-0000-0000-0000-000000000002', 'Big Data', 'Distributed storage and large-scale data processing ecosystems', 'HardDrive', '#2563EB', 1),
  ('10000000-0000-0000-0000-000000000003', 'Data Analytics', 'Transforming raw datasets into structured insights and visuals', 'BarChart3', '#06B6D4', 2),
  ('10000000-0000-0000-0000-000000000004', 'Artificial Intelligence', 'Modern AI paradigms including LLMs, retrieval, and language', 'Brain', '#8B5CF6', 3),
  ('10000000-0000-0000-0000-000000000005', 'Machine Learning', 'Building, training, and evaluating predictive models', 'Cpu', '#6366F1', 4),
  ('10000000-0000-0000-0000-000000000006', 'Database', 'Relational database design, querying, and storage systems', 'Database', '#0EA5E9', 5),
  ('10000000-0000-0000-0000-000000000007', 'Tools', 'Developer workflow, version control, notebooks, and apps', 'Wrench', '#3B82F6', 6)
ON CONFLICT (name) DO NOTHING;

-- Skills seed
INSERT INTO public.skills (id, category_id, name, icon, sort_order) VALUES
  -- Programming
  ('20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'Python', 'Terminal', 0),
  ('20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000001', 'Java', 'Coffee', 1),
  ('20000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000001', 'C', 'Code2', 2),
  ('20000000-0000-0000-0000-000000000004', '10000000-0000-0000-0000-000000000001', 'SQL', 'Database', 3),
  -- Big Data
  ('20000000-0000-0000-0000-000000000005', '10000000-0000-0000-0000-000000000002', 'Hadoop', 'Server', 0),
  ('20000000-0000-0000-0000-000000000006', '10000000-0000-0000-0000-000000000002', 'HDFS', 'HardDrive', 1),
  ('20000000-0000-0000-0000-000000000007', '10000000-0000-0000-0000-000000000002', 'MapReduce', 'Workflow', 2),
  -- Data Analytics
  ('20000000-0000-0000-0000-000000000008', '10000000-0000-0000-0000-000000000003', 'Data Analysis', 'LineChart', 0),
  ('20000000-0000-0000-0000-000000000009', '10000000-0000-0000-0000-000000000003', 'Data Cleaning', 'Filter', 1),
  ('20000000-0000-0000-0000-000000000010', '10000000-0000-0000-0000-000000000003', 'Data Processing', 'Cog', 2),
  ('20000000-0000-0000-0000-000000000011', '10000000-0000-0000-0000-000000000003', 'Data Visualization', 'PieChart', 3),
  -- Artificial Intelligence
  ('20000000-0000-0000-0000-000000000012', '10000000-0000-0000-0000-000000000004', 'Generative AI', 'Sparkles', 0),
  ('20000000-0000-0000-0000-000000000013', '10000000-0000-0000-0000-000000000004', 'RAG', 'SearchCode', 1),
  ('20000000-0000-0000-0000-000000000014', '10000000-0000-0000-0000-000000000004', 'NLP', 'MessageSquareCode', 2),
  -- Machine Learning
  ('20000000-0000-0000-0000-000000000015', '10000000-0000-0000-0000-000000000005', 'Machine Learning', 'BrainCircuit', 0),
  ('20000000-0000-0000-0000-000000000016', '10000000-0000-0000-0000-000000000005', 'Model Training', 'Activity', 1),
  ('20000000-0000-0000-0000-000000000017', '10000000-0000-0000-0000-000000000005', 'Model Evaluation', 'Gauge', 2),
  -- Database
  ('20000000-0000-0000-0000-000000000018', '10000000-0000-0000-0000-000000000006', 'MySQL', 'Database', 0),
  ('20000000-0000-0000-0000-000000000019', '10000000-0000-0000-0000-000000000006', 'PostgreSQL', 'Table2', 1),
  ('20000000-0000-0000-0000-000000000020', '10000000-0000-0000-0000-000000000006', 'SQLite', 'FileCode2', 2),
  -- Tools
  ('20000000-0000-0000-0000-000000000021', '10000000-0000-0000-0000-000000000007', 'Git', 'GitBranch', 0),
  ('20000000-0000-0000-0000-000000000022', '10000000-0000-0000-0000-000000000007', 'GitHub', 'Github', 1),
  ('20000000-0000-0000-0000-000000000023', '10000000-0000-0000-0000-000000000007', 'VS Code', 'Laptop', 2),
  ('20000000-0000-0000-0000-000000000024', '10000000-0000-0000-0000-000000000007', 'Jupyter Notebook', 'BookOpen', 3),
  ('20000000-0000-0000-0000-000000000025', '10000000-0000-0000-0000-000000000007', 'Streamlit', 'LayoutDashboard', 4)
ON CONFLICT (id) DO NOTHING;

-- Social links seed (editable placeholders)
INSERT INTO public.social_links (id, platform, label, url, icon, is_placeholder, sort_order) VALUES
  ('30000000-0000-0000-0000-000000000001', 'LinkedIn', 'Connect on LinkedIn', 'https://linkedin.com/in/your-profile', 'Linkedin', true, 0),
  ('30000000-0000-0000-0000-000000000002', 'GitHub', 'Explore My Code', 'https://github.com/your-username', 'Github', true, 1),
  ('30000000-0000-0000-0000-000000000003', 'Email', 'Send an Email', 'mailto:your.email@example.com', 'Mail', true, 2),
  ('30000000-0000-0000-0000-000000000004', 'Instagram', 'Follow on Instagram', 'https://instagram.com/your-handle', 'Instagram', true, 3)
ON CONFLICT (id) DO NOTHING;

-- -----------------------------------------------------------------------------
-- 6. REALTIME PUBLICATION (LIVE SYNC ACROSS ALL DEVICES)
-- -----------------------------------------------------------------------------
-- Enables instant cross-device updates for public portfolio content.
-- Note: contact_messages is intentionally EXCLUDED for privacy.
DO $$
DECLARE
  tbl text;
  public_tables text[] := ARRAY[
    'profiles',
    'skill_categories',
    'skills',
    'projects',
    'learning_journey',
    'education',
    'certifications',
    'resumes',
    'social_links',
    'custom_sections'
  ];
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
    FOREACH tbl IN ARRAY public_tables LOOP
      BEGIN
        EXECUTE format('ALTER PUBLICATION supabase_realtime ADD TABLE public.%I', tbl);
      EXCEPTION WHEN duplicate_object THEN
        NULL;
      END;
    END LOOP;
  END IF;
END;
$$;
