-- Extension UUID
create extension if not exists "uuid-ossp";

-- Sources surveillées
create table public.sources (
  id uuid default uuid_generate_v4() primary key,
  label text not null,
  url text not null,
  category text,
  tags text[] default '{}',
  active boolean default true,
  scrape_frequency text default 'weekly',
  last_scraped_at timestamptz,
  created_at timestamptz default now()
);

-- Articles scrapés
create table public.articles (
  id uuid default uuid_generate_v4() primary key,
  source_id uuid references public.sources(id) on delete set null,
  title text not null,
  url text unique not null,
  author text,
  published_at timestamptz,
  raw_content text,
  summary text,
  image_url text,
  status text default 'pending' check (status in ('pending','scored','needs_review','error')),
  created_at timestamptz default now()
);

-- Scores IA
create table public.article_scores (
  id uuid default uuid_generate_v4() primary key,
  article_id uuid references public.articles(id) on delete cascade unique,
  relevance_score int check (relevance_score between 0 and 100),
  freshness_score int check (freshness_score between 0 and 100),
  quality_score int check (quality_score between 0 and 100),
  final_score int not null check (final_score between 0 and 100),
  reasoning text not null,
  model text default 'gpt-4o-mini',
  scored_at timestamptz default now()
);

-- Newsletters
create table public.newsletters (
  id uuid default uuid_generate_v4() primary key,
  title text not null,
  subject text,
  preheader text,
  html_body text,
  text_body text,
  status text default 'draft' check (status in ('draft','ready','sent','error')),
  scheduled_at timestamptz,
  sent_at timestamptz,
  created_by uuid references auth.users(id),
  created_at timestamptz default now()
);

-- Liaison newsletter <> articles
create table public.newsletter_articles (
  newsletter_id uuid references public.newsletters(id) on delete cascade,
  article_id uuid references public.articles(id) on delete cascade,
  order_index int default 0,
  selected_excerpt text,
  primary key (newsletter_id, article_id)
);

-- Contacts
create table public.contacts (
  id uuid default uuid_generate_v4() primary key,
  email text unique not null,
  first_name text,
  last_name text,
  tags text[] default '{}',
  consent_status text default 'pending' check (consent_status in ('pending','granted','revoked')),
  brevo_contact_id bigint,
  created_at timestamptz default now()
);

-- Tags métier
create table public.tags (
  id uuid default uuid_generate_v4() primary key,
  name text unique not null,
  color text default '#6366f1',
  created_at timestamptz default now()
);

-- Logs d'envoi Brevo
create table public.email_logs (
  id uuid default uuid_generate_v4() primary key,
  newsletter_id uuid references public.newsletters(id) on delete set null,
  brevo_message_id text,
  recipient_count int default 0,
  delivered int default 0,
  opened int default 0,
  clicked int default 0,
  bounced int default 0,
  error_message text,
  created_at timestamptz default now()
);

-- Paramètres automation (MVP : sauvegardé, non exécuté)
create table public.automation_settings (
  id uuid default uuid_generate_v4() primary key,
  active boolean default false,
  min_score int default 70,
  frequency text default 'weekly',
  send_time time,
  target_list_id text,
  source_filters text[] default '{}',
  updated_at timestamptz default now()
);

-- Row Level Security
alter table public.sources enable row level security;
alter table public.articles enable row level security;
alter table public.article_scores enable row level security;
alter table public.newsletters enable row level security;
alter table public.newsletter_articles enable row level security;
alter table public.contacts enable row level security;
alter table public.tags enable row level security;
alter table public.email_logs enable row level security;
alter table public.automation_settings enable row level security;

-- Politiques RLS : utilisateurs authentifiés peuvent tout lire/écrire
create policy "auth_all" on public.sources for all using (auth.role() = 'authenticated');
create policy "auth_all" on public.articles for all using (auth.role() = 'authenticated');
create policy "auth_all" on public.article_scores for all using (auth.role() = 'authenticated');
create policy "auth_all" on public.newsletters for all using (auth.role() = 'authenticated');
create policy "auth_all" on public.newsletter_articles for all using (auth.role() = 'authenticated');
create policy "auth_all" on public.contacts for all using (auth.role() = 'authenticated');
create policy "auth_all" on public.tags for all using (auth.role() = 'authenticated');
create policy "auth_all" on public.email_logs for all using (auth.role() = 'authenticated');
create policy "auth_all" on public.automation_settings for all using (auth.role() = 'authenticated');
