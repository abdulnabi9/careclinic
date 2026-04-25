-- Users table (roles)
create table public.users (
  id uuid references auth.users on delete cascade primary key,
  email text not null,
  role text not null check (role in ('admin', 'worker')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.users enable row level security;

create policy "Allow authenticated read" on public.users
  for select to authenticated using (true);

create policy "Allow admin all" on public.users
  for all to authenticated using (
    exists (select 1 from public.users where id = auth.uid() and role = 'admin')
  );

-- Patients table
create table public.patients (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  age integer,
  mobile text not null,
  area text,
  services text[] default '{}',
  total_amount numeric(10,2),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  created_by uuid references auth.users not null
);

alter table public.patients enable row level security;

create policy "Allow authenticated select" on public.patients
  for select to authenticated using (true);

create policy "Allow authenticated insert" on public.patients
  for insert to authenticated with check (true);

create policy "Allow admin delete" on public.patients
  for delete to authenticated using (
    exists (select 1 from public.users where id = auth.uid() and role = 'admin')
  );

