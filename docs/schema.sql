-- ContextAI: reconstructed fresh-project setup, not a live database export.
-- Review before running. Intended for an empty Supabase project.
begin;
create schema if not exists extensions;
create extension if not exists vector with schema extensions;

create table public.documents (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  file_type text not null,
  size_bytes integer not null,
  character_count integer not null,
  chunk_count integer not null,
  created_at timestamptz not null default now()
);

create table public.document_chunks (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references public.documents(id) on delete cascade,
  content text not null,
  chunk_index integer not null,
  embedding extensions.vector(3072) not null,
  created_at timestamptz not null default now(),
  unique (document_id, chunk_index)
);

alter table public.documents enable row level security;
alter table public.document_chunks enable row level security;
revoke all on public.documents, public.document_chunks from public, anon, authenticated;
grant all on public.documents, public.document_chunks to service_role;

create function public.match_chunks(
  query_embedding extensions.vector(3072),
  match_count integer default 3
)
returns table (
  id uuid, document_id uuid, source text, content text,
  chunk_index integer, similarity double precision
)
language sql stable security invoker
set search_path = public, extensions
as $$
  select c.id, c.document_id, d.name, c.content, c.chunk_index,
         1 - (c.embedding <=> query_embedding) as similarity
  from public.document_chunks c
  join public.documents d on d.id = c.document_id
  order by c.embedding <=> query_embedding
  limit greatest(1, least(10, coalesce(match_count, 3)));
$$;
revoke all on function public.match_chunks(extensions.vector, integer) from public, anon, authenticated;
grant execute on function public.match_chunks(extensions.vector, integer) to service_role;
commit;
