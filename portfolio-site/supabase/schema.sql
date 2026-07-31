-- Run this once in your Supabase project's SQL editor
-- (Dashboard -> SQL Editor -> New query -> paste -> Run)

create table if not exists guestbook (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 1 and 60),
  message text not null check (char_length(message) between 1 and 500)
);

-- Enable Row Level Security
alter table guestbook enable row level security;

-- Anyone can read entries (public guestbook, no login)
create policy "Public can read guestbook"
  on guestbook for select
  using (true);

-- Anyone can add an entry (public guestbook, no login)
-- The check constraints above cap length; consider adding
-- Supabase's built-in rate limiting or a captcha if spam becomes an issue.
create policy "Public can insert guestbook entries"
  on guestbook for insert
  with check (true);


-- ============================================================
-- ACCOUNTS & PERMISSIONS
-- ============================================================

-- One row per registered user, auto-created on signup (see trigger below).
-- role: 'admin' or 'user'. The four booleans control which modules a
-- regular user can see; admins always see everything regardless of these.
create table if not exists profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  first_name text not null default '',
  last_name text not null default '',
  role text not null default 'user' check (role in ('admin', 'user')),
  can_shop boolean not null default true,
  can_notes boolean not null default false,
  can_finance boolean not null default false,
  can_reviews boolean not null default false,
  created_at timestamptz not null default now()
);

alter table profiles enable row level security;

create policy "Users can read all profiles"
  on profiles for select
  using (true);
-- Everyone can read profiles (needed to show names, e.g. in Notes/reviews
-- later). Only the row owner or an admin can change it — enforced below.

create policy "Users can update their own profile"
  on profiles for update
  using (auth.uid() = id);

create policy "Admins can update any profile"
  on profiles for update
  using (
    exists (
      select 1 from profiles p
      where p.id = auth.uid() and p.role = 'admin'
    )
  );

-- Auto-create a profile row whenever someone signs up (email/password or
-- Google). Reads first/last name from the signup form's metadata when
-- present; Google sign-ins get an empty name until the person fills in
-- their profile page.
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, first_name, last_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'first_name', ''),
    coalesce(new.raw_user_meta_data ->> 'last_name', '')
  );
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- IMPORTANT — making yourself the first Admin:
-- After you sign up through the website once, run this (swap in your
-- email) so you can access the admin panel and grant permissions to
-- everyone else:
--
--   update profiles set role = 'admin', can_shop = true, can_notes = true,
--     can_finance = true, can_reviews = true
--   where id = (select id from auth.users where email = 'you@example.com');


-- ============================================================
-- SITE VIEW COUNTER (top-right badge) & PER-PRODUCT VIEWS
-- ============================================================

create table if not exists site_visits (
  id int primary key default 1,
  count bigint not null default 0,
  constraint single_row check (id = 1)
);

insert into site_visits (id, count) values (1, 0)
  on conflict (id) do nothing;

alter table site_visits enable row level security;

create policy "Public can read site visits"
  on site_visits for select
  using (true);

create or replace function public.increment_site_visits()
returns bigint as $$
  update site_visits set count = count + 1 where id = 1
  returning count;
$$ language sql security definer;

create table if not exists product_views (
  product_code text primary key,
  count bigint not null default 0
);

alter table product_views enable row level security;

create policy "Public can read product views"
  on product_views for select
  using (true);

create or replace function public.increment_product_view(p_code text)
returns bigint as $$
  insert into product_views (product_code, count)
  values (p_code, 1)
  on conflict (product_code)
  do update set count = product_views.count + 1
  returning count;
$$ language sql security definer;


-- ============================================================
-- NOTES MODULE — projects, subtasks, daily notes
-- Private per-user data: everyone only sees/edits their own rows.
-- ============================================================

create table if not exists projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  icon text not null default '📌',
  deadline date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table projects enable row level security;

drop policy if exists "Users manage own projects" on projects;
create policy "Users manage own projects"
  on projects for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create table if not exists subtasks (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects (id) on delete cascade,
  title text not null,
  is_done boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

alter table subtasks enable row level security;

drop policy if exists "Users manage own subtasks" on subtasks;
create policy "Users manage own subtasks"
  on subtasks for all
  using (
    exists (
      select 1 from projects
      where projects.id = subtasks.project_id
      and projects.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from projects
      where projects.id = subtasks.project_id
      and projects.user_id = auth.uid()
    )
  );

create table if not exists daily_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  note_date date not null,
  content text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, note_date)
);

alter table daily_notes enable row level security;

drop policy if exists "Users manage own daily notes" on daily_notes;
create policy "Users manage own daily notes"
  on daily_notes for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists projects_updated_at on projects;
create trigger projects_updated_at
  before update on projects
  for each row execute function public.set_updated_at();

drop trigger if exists daily_notes_updated_at on daily_notes;
create trigger daily_notes_updated_at
  before update on daily_notes
  for each row execute function public.set_updated_at();


-- ============================================================
-- FINANCE MODULE — monthly income/expense transactions
-- Private per-user data.
-- ============================================================

create table if not exists transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  month date not null, -- always the 1st of the month, e.g. 2026-08-01
  type text not null check (type in ('income', 'expense')),
  title text not null,
  amount numeric not null check (amount >= 0),
  is_paid boolean not null default false,
  created_at timestamptz not null default now()
);

alter table transactions enable row level security;

drop policy if exists "Users manage own transactions" on transactions;
create policy "Users manage own transactions"
  on transactions for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create index if not exists transactions_user_month_idx
  on transactions (user_id, month);


-- ============================================================
-- DEBT MODULE — total debt amount + monthly payments toward it
-- Private per-user data.
-- ============================================================

create table if not exists debts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  total_amount numeric not null check (total_amount >= 0),
  created_at timestamptz not null default now()
);

alter table debts enable row level security;

drop policy if exists "Users manage own debts" on debts;
create policy "Users manage own debts"
  on debts for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create table if not exists debt_payments (
  id uuid primary key default gen_random_uuid(),
  debt_id uuid not null references debts (id) on delete cascade,
  month date not null, -- always the 1st of the month
  amount numeric not null check (amount >= 0),
  created_at timestamptz not null default now()
);

alter table debt_payments enable row level security;

drop policy if exists "Users manage own debt payments" on debt_payments;
create policy "Users manage own debt payments"
  on debt_payments for all
  using (
    exists (
      select 1 from debts
      where debts.id = debt_payments.debt_id
      and debts.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from debts
      where debts.id = debt_payments.debt_id
      and debts.user_id = auth.uid()
    )
  );
