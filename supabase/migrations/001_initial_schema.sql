-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Categories enum
create type issue_category as enum (
  'roads', 'drainage', 'water', 'garbage',
  'streetlights', 'safety', 'vehicle_breakdown',
  'pipe_leakage', 'other'
);

-- Status enum
create type issue_status as enum ('open', 'trending', 'stale', 'resolved');

-- Flag reason enum
create type flag_reason as enum ('spam', 'duplicate', 'inappropriate', 'fake');

-- Issues table
create table issues (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  description text not null,
  category issue_category not null default 'other',
  latitude double precision not null,
  longitude double precision not null,
  area text,
  status issue_status not null default 'open',
  upvote_count integer not null default 0,
  media_urls jsonb not null default '[]'::jsonb,
  tags text[] default '{}',
  device_fingerprint text,
  ip_hash text,
  flag_count integer not null default 0,
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);

-- Comments table
create table comments (
  id uuid primary key default uuid_generate_v4(),
  issue_id uuid not null references issues(id) on delete cascade,
  body text not null,
  media_urls jsonb not null default '[]'::jsonb,
  device_fingerprint text,
  created_at timestamptz not null default now()
);

-- Upvotes table
create table upvotes (
  id uuid primary key default uuid_generate_v4(),
  issue_id uuid not null references issues(id) on delete cascade,
  device_fingerprint text not null,
  created_at timestamptz not null default now(),
  unique(issue_id, device_fingerprint)
);

-- Flags table
create table flags (
  id uuid primary key default uuid_generate_v4(),
  issue_id uuid not null references issues(id) on delete cascade,
  reason flag_reason not null,
  device_fingerprint text not null,
  created_at timestamptz not null default now(),
  unique(issue_id, device_fingerprint)
);

-- Indexes
create index idx_issues_location on issues (latitude, longitude);
create index idx_issues_category on issues (category);
create index idx_issues_status on issues (status);
create index idx_issues_upvote_count on issues (upvote_count desc);
create index idx_issues_created_at on issues (created_at desc);
create index idx_issues_area on issues (area);
create index idx_issues_hidden on issues (hidden) where hidden = false;
create index idx_comments_issue_id on comments (issue_id);
create index idx_upvotes_issue_id on upvotes (issue_id);

-- Auto-hide after 3 flags (trigger)
create or replace function check_flag_count()
returns trigger as $$
begin
  update issues
  set flag_count = flag_count + 1,
      hidden = (flag_count + 1 >= 3)
  where id = new.issue_id;
  return new;
end;
$$ language plpgsql;

create trigger on_flag_insert
after insert on flags
for each row execute function check_flag_count();

-- Upvote count sync (trigger)
create or replace function sync_upvote_count()
returns trigger as $$
begin
  if tg_op = 'INSERT' then
    update issues set upvote_count = upvote_count + 1 where id = new.issue_id;
    return new;
  elsif tg_op = 'DELETE' then
    update issues set upvote_count = upvote_count - 1 where id = old.issue_id;
    return old;
  end if;
end;
$$ language plpgsql;

create trigger on_upvote_change
after insert or delete on upvotes
for each row execute function sync_upvote_count();

-- Row Level Security
alter table issues enable row level security;
alter table comments enable row level security;
alter table upvotes enable row level security;
alter table flags enable row level security;

-- Public read access (anonymous)
create policy "Issues are viewable by everyone"
  on issues for select using (hidden = false);

create policy "Issues are insertable by everyone"
  on issues for insert with check (true);

create policy "Comments are viewable by everyone"
  on comments for select using (true);

create policy "Comments are insertable by everyone"
  on comments for insert with check (true);

create policy "Upvotes are viewable by everyone"
  on upvotes for select using (true);

create policy "Upvotes are insertable by everyone"
  on upvotes for insert with check (true);

create policy "Upvotes are deletable by fingerprint"
  on upvotes for delete using (true);

create policy "Flags are insertable by everyone"
  on flags for insert with check (true);

-- Storage bucket for media
insert into storage.buckets (id, name, public) values ('issue-media', 'issue-media', true);

create policy "Anyone can upload media"
  on storage.objects for insert with check (bucket_id = 'issue-media');

create policy "Anyone can view media"
  on storage.objects for select using (bucket_id = 'issue-media');
