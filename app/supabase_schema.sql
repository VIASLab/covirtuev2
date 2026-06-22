-- ==========================================
-- CO-VIRTUE DATABASE SCHEMA & RLS SETUP
-- Copy and paste this script into the Supabase SQL Editor
-- ==========================================

-- 1. Create dilemmas table (dilemas)
create table if not exists public.dilemas (
    id uuid default gen_random_uuid() primary key,
    user_id uuid references auth.users(id) on delete cascade not null,
    title text not null,
    description text not null,
    virtue_key text not null,
    virtue_label text not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable Row Level Security (RLS) on dilemmas
alter table public.dilemas enable row level security;

-- Create policies for dilemmas (user can only read/write their own)
create policy "Users can perform all actions on their own dilemmas"
    on public.dilemas for all
    using (auth.uid() = user_id)
    with check (auth.uid() = user_id);

-- 2. Create virtue scores table
create table if not exists public.virtue_scores (
    user_id uuid references auth.users(id) on delete cascade primary key,
    greek integer default 4,
    transcendental integer default 2,
    stoic integer default 5,
    relational integer default 3,
    medieval integer default 1,
    eastern integer default 2,
    modern integer default 3,
    civic integer default 2,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable Row Level Security (RLS) on virtue_scores
alter table public.virtue_scores enable row level security;

-- Create policies for virtue_scores (user can only read/write their own scores)
create policy "Users can view and update their own virtue scores"
    on public.virtue_scores for all
    using (auth.uid() = user_id)
    with check (auth.uid() = user_id);

-- 3. Trigger: Automatically initialize default virtue scores for new users
create or replace function public.handle_new_user_scores()
returns trigger as $$
begin
    insert into public.virtue_scores (user_id, greek, transcendental, stoic, relational, medieval, eastern, modern, civic)
    values (new.id, 4, 2, 5, 3, 1, 2, 3, 2);
    return new;
end;
$$ language plpgsql security definer;

-- Drop trigger if exists to avoid errors on run
drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
    after insert on auth.users
    for each row execute procedure public.handle_new_user_scores();
