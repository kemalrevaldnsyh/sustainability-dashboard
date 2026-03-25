-- ============================================================
-- SLMS SUSTAINABILITY PORTAL — Supabase Schema
-- Jalankan file ini di: Supabase Dashboard > SQL Editor
-- ============================================================

-- ─── EXTENSIONS ─────────────────────────────────────────────
create extension if not exists "uuid-ossp";

-- ─── 1. USERS (dikelola via Supabase Auth) ──────────────────
-- Tabel profiles ini auto-linked ke auth.users
create table public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  full_name   text,
  role        text not null default 'user' check (role in ('admin', 'user')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ─── 2. MILL ONBOARDING PROFILE ─────────────────────────────
create table public.mills (
  id                      uuid primary key default uuid_generate_v4(),
  company_code            text,
  trader_name             text,
  group_name              text,
  company_name            text,
  mill_name               text not null,
  uml_id                  text unique,
  address                 text,
  province                text,
  coordinates             text,
  mill_category           text,
  hgu_hgb                 text,
  izin_lokasi             text,
  iup                     text,
  izin_lingkungan         text,
  score                   numeric,
  mill_loc                text,
  compliment_status       text,
  deforestation_spatial   numeric,
  burn_area_spatial       numeric,
  peat                    text,
  legality                text,
  deforestation_grievances numeric,
  burn_area_grievances    numeric,
  human_right             numeric,
  safety                  numeric,
  social                  numeric,
  environment             numeric,
  total_grievances        numeric,
  ndpe                    text,
  hrdd                    text,
  total_policy            numeric,
  certification           text,
  total_certification     numeric,
  total_score             numeric,
  supplier_level          text,
  buyer_no_buy_list       text,
  volume_supply_status    text,
  recommendation_level    text,
  sign                    text,
  supplier_status         text,
  created_by              uuid references public.profiles(id),
  created_at              timestamptz not null default now(),
  updated_at              timestamptz not null default now()
);

-- ─── 3. TTP (Traceability to Plantation) ────────────────────
create table public.ttp (
  id                      uuid primary key default uuid_generate_v4(),
  company_code            text,
  group_name              text,
  company_name            text,
  mill_name               text,
  uml_id                  text,
  ffb_supplier_group_name text,
  ffb_supplier_name       text,
  category                text,
  lat                     numeric,
  long                    numeric,
  village                 text,
  subdistrict             text,
  district                text,
  province                text,
  concession_area         numeric,
  planted_area            numeric,
  number_of_smallholders  integer,
  ffb_supply_to_mill_ton  numeric,
  pk_supply_to_kcp        numeric,
  cpo_supply_to_refinery  numeric,
  pct_pk_traceable        numeric,
  pct_cpo_traceable       numeric,
  msd                     text,
  cpo_total_traceable     numeric,
  pk_total_traceable      numeric,
  created_by              uuid references public.profiles(id),
  created_at              timestamptz not null default now(),
  updated_at              timestamptz not null default now()
);

-- ─── 4. GRIEVANCE ───────────────────────────────────────────
create table public.grievances (
  id                      uuid primary key default uuid_generate_v4(),
  grievance_id            text unique,
  date_received           date,
  complainant             text,
  grievance_source        text,
  grievance_publisher     text,
  grievance_category      text,
  subject                 text,
  relationship            text,
  grievance_subject       text,
  grievance_subject_group text,
  subject_id              text,
  grievance_description   text,
  risk_classification     text check (risk_classification in ('High','Medium','Low')),
  verification_findings   text,
  corrective_action       text,
  preventive_action       text,
  responsible_div_dep     text,
  grievance_status        text check (grievance_status in ('Open','In Progress','Closed','On Hold')),
  date_closed             date,
  action_taken            text,
  published               text,
  created_by              uuid references public.profiles(id),
  created_at              timestamptz not null default now(),
  updated_at              timestamptz not null default now()
);

-- ─── 5. AUDIT LOG (otomatis catat semua perubahan) ──────────
create table public.audit_logs (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid references public.profiles(id),
  table_name  text not null,
  action      text not null check (action in ('INSERT','UPDATE','DELETE')),
  record_id   uuid,
  old_data    jsonb,
  new_data    jsonb,
  created_at  timestamptz not null default now()
);

-- ─── INDEXES (wajib untuk performa ratusan ribu row) ────────
create index idx_mills_province        on public.mills(province);
create index idx_mills_supplier_status on public.mills(supplier_status);
create index idx_mills_supplier_level  on public.mills(supplier_level);
create index idx_mills_created_at      on public.mills(created_at desc);

create index idx_ttp_province          on public.ttp(province);
create index idx_ttp_company_code      on public.ttp(company_code);
create index idx_ttp_created_at        on public.ttp(created_at desc);

create index idx_grievances_date       on public.grievances(date_received desc);
create index idx_grievances_status     on public.grievances(grievance_status);
create index idx_grievances_risk       on public.grievances(risk_classification);
create index idx_grievances_created_at on public.grievances(created_at desc);

create index idx_audit_table_name      on public.audit_logs(table_name);
create index idx_audit_created_at      on public.audit_logs(created_at desc);

-- ─── ROW LEVEL SECURITY (RLS) ────────────────────────────────
alter table public.profiles   enable row level security;
alter table public.mills      enable row level security;
alter table public.ttp        enable row level security;
alter table public.grievances enable row level security;
alter table public.audit_logs enable row level security;

-- Profiles: user hanya bisa lihat/edit profile sendiri, admin bisa semua
create policy "Users can view own profile"
  on public.profiles for select using (auth.uid() = id);

create policy "Admin can view all profiles"
  on public.profiles for select
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

create policy "Users can update own profile"
  on public.profiles for update using (auth.uid() = id);

-- Mills: semua user bisa baca, hanya admin yang bisa write
create policy "All authenticated users can view mills"
  on public.mills for select using (auth.role() = 'authenticated');

create policy "Admin can insert mills"
  on public.mills for insert
  with check (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

create policy "Admin can update mills"
  on public.mills for update
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

create policy "Admin can delete mills"
  on public.mills for delete
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

-- TTP: sama dengan mills
create policy "All authenticated users can view ttp"
  on public.ttp for select using (auth.role() = 'authenticated');

create policy "Admin can insert ttp"
  on public.ttp for insert
  with check (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

create policy "Admin can update ttp"
  on public.ttp for update
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

create policy "Admin can delete ttp"
  on public.ttp for delete
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

-- Grievances: sama
create policy "All authenticated users can view grievances"
  on public.grievances for select using (auth.role() = 'authenticated');

create policy "Admin can insert grievances"
  on public.grievances for insert
  with check (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

create policy "Admin can update grievances"
  on public.grievances for update
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

create policy "Admin can delete grievances"
  on public.grievances for delete
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

-- Audit logs: hanya admin yang bisa baca
create policy "Admin can view audit logs"
  on public.audit_logs for select
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

-- ─── TRIGGER: auto-update updated_at ────────────────────────
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger mills_updated_at      before update on public.mills      for each row execute function public.handle_updated_at();
create trigger ttp_updated_at        before update on public.ttp        for each row execute function public.handle_updated_at();
create trigger grievances_updated_at before update on public.grievances for each row execute function public.handle_updated_at();

-- ─── TRIGGER: auto-create profile saat user baru register ───
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, role)
  values (new.id, new.raw_user_meta_data->>'full_name', 'user');
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

