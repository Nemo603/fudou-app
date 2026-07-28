-- 物件情報を管理するテーブル
create table if not exists public.properties (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,      -- 物件名
  rent integer not null,   -- 家賃（円）
  area text not null,      -- エリア名
  layout text not null,    -- 間取り（例: 1LDK）
  created_at timestamptz not null default now()
);

-- user_idでの絞り込み（RLS判定・一覧取得）を高速化するインデックス
create index if not exists properties_user_id_idx on public.properties (user_id);

-- Row Level Securityを有効化
alter table public.properties enable row level security;

-- 自分が登録した物件のみ閲覧できる
create policy "properties_select_own" on public.properties
  for select
  using (auth.uid() = user_id);

-- 自分のuser_idでのみ新規登録できる
create policy "properties_insert_own" on public.properties
  for insert
  with check (auth.uid() = user_id);

-- 自分が登録した物件のみ更新できる
create policy "properties_update_own" on public.properties
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 自分が登録した物件のみ削除できる
create policy "properties_delete_own" on public.properties
  for delete
  using (auth.uid() = user_id);
