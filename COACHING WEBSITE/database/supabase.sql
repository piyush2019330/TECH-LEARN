-- Run this once in Supabase: SQL Editor > New query > paste > Run

create table if not exists students (
  id uuid primary key default gen_random_uuid(),
  username text unique not null,
  name text not null,
  course text not null,
  progress int not null default 0 check (progress between 0 and 100),
  password_hash text not null,
  created_at timestamptz not null default now()
);

create table if not exists enquiries (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('enroll','demo','feedback')),
  name text not null,
  email text,
  course text,
  rating int check (rating between 1 and 5),
  message text,
  consent boolean not null default false,
  status text not null default 'new',
  created_at timestamptz not null default now()
);

create table if not exists reviews (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  course text,
  rating int not null default 5 check (rating between 1 and 5),
  text text not null,
  approved boolean not null default false,
  created_at timestamptz not null default now()
);

-- Lock the tables: only the server (service role key) can read or write them.
alter table students enable row level security;
alter table enquiries enable row level security;
alter table reviews enable row level security;
