-- Schema PostgreSQL para o portal GêmeosGames no Supabase
-- Execute este script no SQL Editor do seu projeto Supabase.

create table if not exists public.videos (
  id text primary key,
  title text not null,
  description text not null,
  category text not null,
  series text not null,
  duration text not null,
  views integer not null default 0,
  likes integer not null default 0,
  published_at text not null,
  author text not null,
  artwork_theme text not null default 'twins-duel',
  youtube_id text,
  featured boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.news_articles (
  id text primary key,
  title text not null,
  summary text not null,
  content text not null,
  category text not null,
  author text not null,
  published_at text not null,
  read_time text not null,
  likes integer not null default 0,
  artwork_theme text not null default 'championship',
  featured boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.comments (
  id text primary key,
  target_type text not null check (target_type in ('video', 'news', 'mod')),
  target_id text not null,
  parent_id text,
  author_name text not null,
  author_role text not null check (author_role in ('creator', 'subscriber')),
  body text not null,
  likes integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.forum_topics (
  id text primary key,
  title text not null,
  body text not null,
  category text not null,
  author_name text not null,
  author_role text not null check (author_role in ('creator', 'subscriber')),
  upvotes integer not null default 1,
  pinned boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.forum_replies (
  id text primary key,
  topic_id text not null references public.forum_topics(id) on delete cascade,
  author_name text not null,
  author_role text not null check (author_role in ('creator', 'subscriber')),
  body text not null,
  upvotes integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.banner_slides (
  id text primary key,
  kicker text not null,
  title text not null,
  description text not null,
  cta_label text not null,
  cta_action text not null check (cta_action in ('mod-details', 'forum', 'videos')),
  theme text not null default 'mc-dimension',
  image_url text,
  version_label text not null,
  highlights jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

-- Índices para consultas rápidas
create index if not exists idx_comments_target on public.comments (target_type, target_id, created_at desc);
create index if not exists idx_forum_replies_topic on public.forum_replies (topic_id, created_at asc);

-- Habilitar Row Level Security (RLS)
alter table public.videos enable row level security;
alter table public.news_articles enable row level security;
alter table public.comments enable row level security;
alter table public.forum_topics enable row level security;
alter table public.forum_replies enable row level security;
alter table public.banner_slides enable row level security;

-- Políticas de leitura pública (idempotentes)
drop policy if exists "Leitura pública de vídeos" on public.videos;
create policy "Leitura pública de vídeos" on public.videos for select using (true);

drop policy if exists "Leitura pública de notícias" on public.news_articles;
create policy "Leitura pública de notícias" on public.news_articles for select using (true);

drop policy if exists "Leitura pública de comentários" on public.comments;
create policy "Leitura pública de comentários" on public.comments for select using (true);

drop policy if exists "Leitura pública de tópicos do fórum" on public.forum_topics;
create policy "Leitura pública de tópicos do fórum" on public.forum_topics for select using (true);

drop policy if exists "Leitura pública de respostas do fórum" on public.forum_replies;
create policy "Leitura pública de respostas do fórum" on public.forum_replies for select using (true);

drop policy if exists "Leitura pública de slides do banner" on public.banner_slides;
create policy "Leitura pública de slides do banner" on public.banner_slides for select using (true);

-- Políticas de escrita para comunidade e criadores (ajuste com Supabase Auth em produção)
drop policy if exists "Publicação de vídeos" on public.videos;
create policy "Publicação de vídeos" on public.videos for insert with check (true);

drop policy if exists "Atualização de curtidas em vídeos" on public.videos;
create policy "Atualização de curtidas em vídeos" on public.videos for update using (true);

drop policy if exists "Publicação de notícias" on public.news_articles;
create policy "Publicação de notícias" on public.news_articles for insert with check (true);

drop policy if exists "Atualização de curtidas em notícias" on public.news_articles;
create policy "Atualização de curtidas em notícias" on public.news_articles for update using (true);

drop policy if exists "Inserção de comentários" on public.comments;
create policy "Inserção de comentários" on public.comments for insert with check (true);

drop policy if exists "Atualização de curtidas em comentários" on public.comments;
create policy "Atualização de curtidas em comentários" on public.comments for update using (true);

drop policy if exists "Criação de tópicos no fórum" on public.forum_topics;
create policy "Criação de tópicos no fórum" on public.forum_topics for insert with check (true);

drop policy if exists "Atualização de votos em tópicos" on public.forum_topics;
create policy "Atualização de votos em tópicos" on public.forum_topics for update using (true);

drop policy if exists "Inserção de respostas no fórum" on public.forum_replies;
create policy "Inserção de respostas no fórum" on public.forum_replies for insert with check (true);

drop policy if exists "Atualização de votos em respostas" on public.forum_replies;
create policy "Atualização de votos em respostas" on public.forum_replies for update using (true);

drop policy if exists "Inserção de slides do banner" on public.banner_slides;
create policy "Inserção de slides do banner" on public.banner_slides for insert with check (true);

drop policy if exists "Remoção de slides do banner" on public.banner_slides;
create policy "Remoção de slides do banner" on public.banner_slides for delete using (true);
