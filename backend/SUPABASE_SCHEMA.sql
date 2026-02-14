-- Enable Row Level Security (RLS) recommended, but for now we use Service Key in backend so it bypasses it.
-- However, we should define table structure.

create table if not exists public.pipeline (
  user_id uuid not null primary key, -- Assuming we link to auth.users or just use a string ID for now
  content jsonb not null default '{}'::jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table if not exists public.settings (
  user_id uuid not null primary key,
  content jsonb not null default '{}'::jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- If using Supabase Auth, you might reference auth.users(id)
-- alter table public.pipeline add constraint pipeline_user_id_fkey foreign key (user_id) references auth.users(id);
-- alter table public.settings add constraint settings_user_id_fkey foreign key (user_id) references auth.users(id);

