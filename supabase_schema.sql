-- Run this once in your Supabase Dashboard -> SQL Editor

-- 1. Patches table (stores per-user patch metadata, pad settings, layers & sample hashes)
create table if not exists public.patches (
    user_id uuid not null references auth.users(id) on delete cascade,
    id text not null,
    name text not null,
    sort_order double precision not null default 0,
    data jsonb not null,
    created_at bigint not null,
    updated_at bigint not null,
    primary key (user_id, id)
);

alter table public.patches enable row level security;

grant usage on schema public to authenticated;
grant select, insert, update, delete on table public.patches to authenticated;

drop policy if exists "Users manage own patches" on public.patches;
create policy "Users manage own patches"
    on public.patches
    for all
    using (auth.uid() = user_id)
    with check (auth.uid() = user_id);

-- 2. Private Storage bucket for user WAV/MP3 samples (content-addressed by user_id/sha256)
insert into storage.buckets (id, name, public)
values ('dp2000-samples', 'dp2000-samples', false)
on conflict (id) do nothing;

drop policy if exists "Users read own samples" on storage.objects;
create policy "Users read own samples"
    on storage.objects
    for select
    using (bucket_id = 'dp2000-samples' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "Users upload own samples" on storage.objects;
create policy "Users upload own samples"
    on storage.objects
    for insert
    with check (bucket_id = 'dp2000-samples' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "Users update own samples" on storage.objects;
create policy "Users update own samples"
    on storage.objects
    for update
    using (bucket_id = 'dp2000-samples' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "Users delete own samples" on storage.objects;
create policy "Users delete own samples"
    on storage.objects
    for delete
    using (bucket_id = 'dp2000-samples' and (storage.foldername(name))[1] = auth.uid()::text);
