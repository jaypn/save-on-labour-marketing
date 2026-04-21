-- Enable extension
create extension if not exists pgcrypto;

create table if not exists user_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text unique,
  role text not null default 'worker' check (role in ('admin','manager','payroll','safety','worker')),
  created_at timestamptz not null default now()
);

create table if not exists customers (
  id uuid primary key default gen_random_uuid(),
  company_name text not null,
  contact_name text,
  email text,
  phone text,
  address text,
  gst_number text,
  created_at timestamptz not null default now()
);

create table if not exists employees (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  first_name text not null,
  last_name text not null,
  email text,
  phone text,
  hourly_rate numeric(10,2) not null default 0,
  status text not null default 'active' check (status in ('active','inactive')),
  hire_date date,
  created_at timestamptz not null default now()
);

create table if not exists jobsites (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  address text not null,
  latitude numeric(10,7),
  longitude numeric(10,7),
  radius_meters integer not null default 500,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists projects (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  customer_id uuid references customers(id) on delete set null,
  customer_name text,
  jobsite_id uuid references jobsites(id) on delete set null,
  billing_rate numeric(10,2) not null default 0,
  status text not null default 'active' check (status in ('active','completed','on_hold')),
  created_at timestamptz not null default now()
);

alter table projects add column if not exists customer_id uuid references customers(id) on delete set null;

create table if not exists employee_projects (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null references employees(id) on delete cascade,
  project_id uuid not null references projects(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(employee_id, project_id)
);

create table if not exists shifts (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null references employees(id) on delete cascade,
  project_id uuid references projects(id) on delete set null,
  jobsite_id uuid references jobsites(id) on delete set null,
  clock_in_time timestamptz,
  clock_out_time timestamptz,
  clock_in_lat numeric(10,7),
  clock_in_lng numeric(10,7),
  clock_out_lat numeric(10,7),
  clock_out_lng numeric(10,7),
  total_hours numeric(8,2) default 0,
  status text not null default 'pending' check (status in ('pending','approved','rejected','open')),
  notes text,
  rejection_reason text,
  approved_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists payroll_periods (
  id uuid primary key default gen_random_uuid(),
  start_date date not null,
  end_date date not null,
  pay_date date not null,
  status text not null default 'draft' check (status in ('draft','processed')),
  created_at timestamptz not null default now()
);

create table if not exists payroll_entries (
  id uuid primary key default gen_random_uuid(),
  payroll_period_id uuid not null references payroll_periods(id) on delete cascade,
  employee_id uuid not null references employees(id) on delete cascade,
  approved_hours numeric(8,2) not null default 0,
  regular_rate numeric(10,2) not null default 0,
  gross_pay numeric(10,2) not null default 0,
  cpp numeric(10,2) not null default 0,
  ei numeric(10,2) not null default 0,
  tax numeric(10,2) not null default 0,
  net_pay numeric(10,2) not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists invoices (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references projects(id) on delete set null,
  customer_id uuid references customers(id) on delete set null,
  customer_name text,
  invoice_number text not null unique,
  issue_date date not null,
  due_date date not null,
  subtotal numeric(10,2) not null default 0,
  gst numeric(10,2) not null default 0,
  total numeric(10,2) not null default 0,
  status text not null default 'draft' check (status in ('draft','sent','paid','overdue')),
  created_at timestamptz not null default now()
);

create table if not exists invoice_items (
  id uuid primary key default gen_random_uuid(),
  invoice_id uuid not null references invoices(id) on delete cascade,
  description text not null,
  quantity numeric(10,2) not null default 1,
  unit_rate numeric(10,2) not null default 0,
  line_total numeric(10,2) not null default 0,
  item_type text not null default 'misc' check (item_type in ('labour','material','misc')),
  created_at timestamptz not null default now()
);

alter table shifts add column if not exists payroll_entry_id uuid references payroll_entries(id) on delete set null;
alter table shifts add column if not exists invoice_id uuid references invoices(id) on delete set null;

alter table user_profiles enable row level security;
alter table customers enable row level security;
alter table employees enable row level security;
alter table jobsites enable row level security;
alter table projects enable row level security;
alter table employee_projects enable row level security;
alter table shifts enable row level security;
alter table payroll_periods enable row level security;
alter table payroll_entries enable row level security;
alter table invoices enable row level security;
alter table invoice_items enable row level security;

create or replace function public.my_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((select role from user_profiles where id = auth.uid()), 'worker')
$$;

create policy "read profiles" on user_profiles for select using (auth.uid() = id or public.my_role() in ('admin','manager','payroll'));
create policy "admins manage profiles" on user_profiles for all using (public.my_role() = 'admin') with check (public.my_role() = 'admin');

create policy "customers read" on customers for select using (public.my_role() in ('admin','manager','payroll'));
create policy "customers manage" on customers for all using (public.my_role() in ('admin','manager')) with check (public.my_role() in ('admin','manager'));

create policy "admins manage employees" on employees for all using (public.my_role() in ('admin','manager')) with check (public.my_role() in ('admin','manager'));
create policy "workers read own employee" on employees for select using (user_id = auth.uid() or public.my_role() in ('admin','manager','payroll'));

create policy "staff read jobsites" on jobsites for select using (auth.role() = 'authenticated');
create policy "admins manage jobsites" on jobsites for all using (public.my_role() in ('admin','manager')) with check (public.my_role() in ('admin','manager'));

create policy "staff read projects" on projects for select using (auth.role() = 'authenticated');
create policy "admins manage projects" on projects for all using (public.my_role() in ('admin','manager')) with check (public.my_role() in ('admin','manager'));

create policy "staff read employee projects" on employee_projects for select using (auth.role() = 'authenticated');
create policy "admins manage employee projects" on employee_projects for all using (public.my_role() in ('admin','manager')) with check (public.my_role() in ('admin','manager'));

create policy "workers read own shifts" on shifts for select using (
  exists(select 1 from employees e where e.id = employee_id and e.user_id = auth.uid())
  or public.my_role() in ('admin','manager','payroll')
);
create policy "workers create own shifts" on shifts for insert with check (
  exists(select 1 from employees e where e.id = employee_id and e.user_id = auth.uid())
  or public.my_role() in ('admin','manager')
);
create policy "workers update own open shifts" on shifts for update using (
  exists(select 1 from employees e where e.id = employee_id and e.user_id = auth.uid())
  or public.my_role() in ('admin','manager')
) with check (
  exists(select 1 from employees e where e.id = employee_id and e.user_id = auth.uid())
  or public.my_role() in ('admin','manager')
);

create policy "payroll read" on payroll_periods for select using (public.my_role() in ('admin','manager','payroll'));
create policy "payroll manage" on payroll_periods for all using (public.my_role() in ('admin','payroll')) with check (public.my_role() in ('admin','payroll'));
create policy "payroll entries read" on payroll_entries for select using (
  public.my_role() in ('admin','manager','payroll')
  or exists(select 1 from employees e where e.id = employee_id and e.user_id = auth.uid())
);
create policy "payroll entries manage" on payroll_entries for all using (public.my_role() in ('admin','payroll')) with check (public.my_role() in ('admin','payroll'));

create policy "invoice read" on invoices for select using (public.my_role() in ('admin','manager','payroll'));
create policy "invoice manage" on invoices for all using (public.my_role() in ('admin','manager')) with check (public.my_role() in ('admin','manager'));
create policy "invoice items read" on invoice_items for select using (public.my_role() in ('admin','manager','payroll'));
create policy "invoice items manage" on invoice_items for all using (public.my_role() in ('admin','manager')) with check (public.my_role() in ('admin','manager'));

-- After creating your first auth user, run this manually with the real auth user id:
-- insert into user_profiles (id, full_name, email, role) values ('YOUR_AUTH_USER_ID', 'Admin User', 'admin@example.com', 'admin')
-- on conflict (id) do update set role = 'admin';


-- =========================
-- Production-hardening additions
-- =========================

create or replace function public.current_employee_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select id from employees where user_id = auth.uid() limit 1
$$;

create or replace function public.link_employee_to_auth_user()
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_email text;
  v_employee_id uuid;
begin
  if auth.uid() is null then
    return null;
  end if;

  select e.id
  into v_employee_id
  from employees e
  where e.user_id = auth.uid()
  limit 1;

  if v_employee_id is not null then
    return v_employee_id;
  end if;

  v_email := nullif(trim(auth.jwt() ->> 'email'), '');
  if v_email is null then
    return null;
  end if;

  update employees e
  set user_id = auth.uid()
  where e.id = (
    select e2.id
    from employees e2
    where e2.user_id is null
      and e2.app_access_enabled = true
      and e2.email is not null
      and lower(e2.email) = lower(v_email)
    order by e2.created_at asc
    limit 1
  )
  returning e.id into v_employee_id;

  return v_employee_id;
end;
$$;

revoke all on function public.link_employee_to_auth_user() from public;
grant execute on function public.link_employee_to_auth_user() to authenticated;

create or replace function public.haversine_meters(lat1 numeric, lng1 numeric, lat2 numeric, lng2 numeric)
returns numeric
language plpgsql
immutable
as $$
declare
  r numeric := 6371000;
  dlat numeric;
  dlng numeric;
  a numeric;
  c numeric;
begin
  dlat := radians(lat2 - lat1);
  dlng := radians(lng2 - lng1);
  a := power(sin(dlat / 2), 2)
     + cos(radians(lat1)) * cos(radians(lat2)) * power(sin(dlng / 2), 2);
  c := 2 * atan2(sqrt(a), sqrt(1 - a));
  return r * c;
end;
$$;

create or replace function public.clock_in_shift(p_lat numeric, p_lng numeric, p_notes text default null)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_employee_id uuid;
  v_project_id uuid;
  v_jobsite_id uuid;
  v_jobsite_lat numeric;
  v_jobsite_lng numeric;
  v_radius integer;
  v_distance numeric;
  v_open_shift uuid;
  v_shift_id uuid;
  v_flha_required boolean;
  v_flha_id uuid;
  v_ack_exists boolean;
begin
  if auth.uid() is null then
    raise exception 'Not authenticated';
  end if;

  v_employee_id := public.current_employee_id();
  if v_employee_id is null then
    raise exception 'No employee record linked to this user';
  end if;

  select s.id into v_open_shift
  from shifts s
  where s.employee_id = v_employee_id and s.status = 'open'
  order by s.created_at desc
  limit 1;

  if v_open_shift is not null then
    raise exception 'You already have an open shift';
  end if;

  select ep.project_id, p.jobsite_id, j.latitude, j.longitude, coalesce(j.radius_meters, 500)
    into v_project_id, v_jobsite_id, v_jobsite_lat, v_jobsite_lng, v_radius
  from employee_projects ep
  join projects p on p.id = ep.project_id
  join jobsites j on j.id = p.jobsite_id
  where ep.employee_id = v_employee_id
  order by ep.created_at desc
  limit 1;

  if v_project_id is null or v_jobsite_id is null then
    raise exception 'No active project and jobsite assignment found';
  end if;

  if v_jobsite_lat is null or v_jobsite_lng is null then
    raise exception 'Assigned jobsite is missing GPS coordinates';
  end if;

  v_distance := public.haversine_meters(p_lat, p_lng, v_jobsite_lat, v_jobsite_lng);
  if v_distance > v_radius then
    raise exception 'Outside allowed radius. Distance: %m. Limit: %m.', round(v_distance), v_radius;
  end if;

  -- FLHA gate: if the jobsite requires FLHA sign-off, the worker must have
  -- acknowledged today's published FLHA before clocking in.
  select coalesce(j.flha_required_before_clock_in, false)
    into v_flha_required
  from jobsites j
  where j.id = v_jobsite_id;

  if v_flha_required then
    select f.id into v_flha_id
    from flha_forms f
    where f.jobsite_id = v_jobsite_id
      and f.form_date = current_date
      and f.status = 'published'
    limit 1;

    if v_flha_id is null then
      raise exception 'FLHA required: no published FLHA exists for this jobsite today. Contact your supervisor.';
    end if;

    select exists(
      select 1 from flha_acknowledgements a
      where a.flha_id = v_flha_id
        and a.employee_id = v_employee_id
    ) into v_ack_exists;

    if not v_ack_exists then
      raise exception 'FLHA required: you must acknowledge today''s Field Level Hazard Assessment before clocking in.';
    end if;
  end if;

  insert into shifts (
    employee_id, project_id, jobsite_id, clock_in_time, clock_in_lat, clock_in_lng, status, notes
  ) values (
    v_employee_id, v_project_id, v_jobsite_id, now(), p_lat, p_lng, 'open', p_notes
  ) returning id into v_shift_id;

  return v_shift_id;
end;
$$;

grant execute on function public.clock_in_shift(numeric, numeric, text) to authenticated;

create or replace function public.clock_out_shift(p_lat numeric, p_lng numeric, p_notes text default null)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_employee_id uuid;
  v_shift shifts%rowtype;
  v_jobsite jobsites%rowtype;
  v_distance numeric;
  v_hours numeric;
begin
  if auth.uid() is null then
    raise exception 'Not authenticated';
  end if;

  v_employee_id := public.current_employee_id();
  if v_employee_id is null then
    raise exception 'No employee record linked to this user';
  end if;

  select * into v_shift
  from shifts
  where employee_id = v_employee_id and status = 'open'
  order by created_at desc
  limit 1;

  if v_shift.id is null then
    raise exception 'No open shift found';
  end if;

  select * into v_jobsite from jobsites where id = v_shift.jobsite_id;
  if v_jobsite.id is null or v_jobsite.latitude is null or v_jobsite.longitude is null then
    raise exception 'Assigned jobsite is missing GPS coordinates';
  end if;

  v_distance := public.haversine_meters(p_lat, p_lng, v_jobsite.latitude, v_jobsite.longitude);
  if v_distance > coalesce(v_jobsite.radius_meters, 500) then
    raise exception 'Outside allowed radius. Distance: %m. Limit: %m.', round(v_distance), coalesce(v_jobsite.radius_meters, 500);
  end if;

  v_hours := greatest(0, extract(epoch from (now() - v_shift.clock_in_time)) / 3600.0);

  update shifts
  set clock_out_time = now(),
      clock_out_lat = p_lat,
      clock_out_lng = p_lng,
      total_hours = round(v_hours::numeric, 2),
      status = 'pending',
      notes = coalesce(nullif(notes, ''), '') || case when p_notes is not null and p_notes <> '' then E'
' || p_notes else '' end
  where id = v_shift.id;

  return v_shift.id;
end;
$$;

grant execute on function public.clock_out_shift(numeric, numeric, text) to authenticated;

-- Tighten worker writes so GPS validation happens through RPC instead of direct table writes.
drop policy if exists "workers create own shifts" on shifts;
drop policy if exists "workers update own open shifts" on shifts;
create policy "managers insert shifts directly" on shifts for insert with check (public.my_role() in ('admin','manager'));
create policy "managers update shifts directly" on shifts for update using (public.my_role() in ('admin','manager','payroll')) with check (public.my_role() in ('admin','manager','payroll'));


create table if not exists marketing_leads (
  id uuid primary key default gen_random_uuid(),
  company_name text not null,
  contact_name text not null,
  email text not null,
  phone text,
  employee_count integer,
  message text,
  created_at timestamptz not null default now()
);


-- =========================
-- FLHA foundation (safe additive rollout)
-- =========================

alter table jobsites
  add column if not exists flha_required_before_clock_in boolean not null default false;

create table if not exists flha_forms (
  id uuid primary key default gen_random_uuid(),
  jobsite_id uuid not null references jobsites(id) on delete cascade,
  project_id uuid references projects(id) on delete set null,
  form_date date not null,
  version integer not null default 1 check (version >= 1),
  status text not null default 'draft' check (status in ('draft','published','superseded')),
  created_by_user_id uuid references auth.users(id) on delete set null,
  completed_by_employee_id uuid references employees(id) on delete set null,
  work_scope text,
  weather text,
  crew_size_estimate integer,
  emergency_info_snapshot jsonb,
  pre_job_check jsonb DEFAULT '{}'::jsonb,
  notes text,
  checked_items jsonb DEFAULT '[]'::jsonb,
  published_at timestamptz,
  superseded_by_flha_id uuid references flha_forms(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists flha_hazard_items (
  id uuid primary key default gen_random_uuid(),
  flha_id uuid not null references flha_forms(id) on delete cascade,
  sort_order integer not null default 0,
  category text,
  hazard_text text not null,
  control_text text,
  ppe_text text,
  responsible_party text,
  stop_work_required boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists flha_acknowledgements (
  id uuid primary key default gen_random_uuid(),
  flha_id uuid not null references flha_forms(id) on delete cascade,
  employee_id uuid not null references employees(id) on delete cascade,
  acknowledged_at timestamptz not null default now(),
  acknowledgment_name text not null,
  acknowledgment_method text not null default 'typed' check (acknowledgment_method in ('typed','drawn','imported')),
  signature_text text,
  signature_data text,
  flha_version_at_ack integer not null,
  shift_id uuid references shifts(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (flha_id, employee_id)
);

create table if not exists flha_jobsite_authorizers (
  id uuid primary key default gen_random_uuid(),
  jobsite_id uuid not null references jobsites(id) on delete cascade,
  employee_id uuid not null references employees(id) on delete cascade,
  can_create boolean not null default true,
  can_publish boolean not null default false,
  active boolean not null default true,
  granted_by_user_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (jobsite_id, employee_id)
);

create index if not exists idx_flha_forms_jobsite_date on flha_forms(jobsite_id, form_date);
create unique index if not exists uq_flha_forms_daily_version on flha_forms(jobsite_id, form_date, version);
create unique index if not exists uq_flha_forms_daily_published on flha_forms(jobsite_id, form_date) where status = 'published';
create index if not exists idx_flha_hazard_items_flha on flha_hazard_items(flha_id, sort_order);
create index if not exists idx_flha_ack_employee on flha_acknowledgements(employee_id, acknowledged_at desc);
create index if not exists idx_flha_authorizers_jobsite on flha_jobsite_authorizers(jobsite_id, active);

create or replace function public.can_manage_flha(p_jobsite_id uuid, p_requires_publish boolean default false)
returns boolean
language sql
stable
as $$
  select (
    public.my_role() in ('admin','manager','safety')
    or exists (
      select 1
      from flha_jobsite_authorizers a
      where a.jobsite_id = p_jobsite_id
        and a.employee_id = public.current_employee_id()
        and a.active = true
        and (
          a.can_create = true
          or (p_requires_publish = true and a.can_publish = true)
        )
    )
  )
$$;

alter table flha_forms enable row level security;
alter table flha_hazard_items enable row level security;
alter table flha_acknowledgements enable row level security;
alter table flha_jobsite_authorizers enable row level security;

create policy "flha forms read" on flha_forms for select using (auth.role() = 'authenticated');
create policy "flha forms manage" on flha_forms for all
using (
  public.can_manage_flha(jobsite_id, false)
)
with check (
  case
    when status = 'published' then public.can_manage_flha(jobsite_id, true)
    else public.can_manage_flha(jobsite_id, false)
  end
);

create policy "flha hazard items read" on flha_hazard_items for select using (auth.role() = 'authenticated');
create policy "flha hazard items manage" on flha_hazard_items for all
using (
  exists (
    select 1
    from flha_forms f
    where f.id = flha_hazard_items.flha_id
      and public.can_manage_flha(f.jobsite_id, false)
  )
)
with check (
  exists (
    select 1
    from flha_forms f
    where f.id = flha_hazard_items.flha_id
      and public.can_manage_flha(f.jobsite_id, false)
  )
);

create policy "flha acknowledgements read" on flha_acknowledgements for select using (auth.role() = 'authenticated');
create policy "flha acknowledgements worker insert" on flha_acknowledgements for insert
with check (
  exists (
    select 1
    from employees e
    where e.id = flha_acknowledgements.employee_id
      and e.user_id = auth.uid()
  )
  and exists (
    select 1
    from flha_forms f
    where f.id = flha_acknowledgements.flha_id
      and f.status = 'published'
  )
);
create policy "flha acknowledgements worker update" on flha_acknowledgements for update
using (
  exists (
    select 1
    from employees e
    where e.id = flha_acknowledgements.employee_id
      and e.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1
    from employees e
    where e.id = flha_acknowledgements.employee_id
      and e.user_id = auth.uid()
  )
  and exists (
    select 1
    from flha_forms f
    where f.id = flha_acknowledgements.flha_id
      and f.status = 'published'
  )
);
create policy "flha acknowledgements leaders manage" on flha_acknowledgements for all
using (public.my_role() in ('admin','manager','safety'))
with check (public.my_role() in ('admin','manager','safety'));

create policy "flha authorizers read" on flha_jobsite_authorizers for select using (auth.role() = 'authenticated');
create policy "flha authorizers manage" on flha_jobsite_authorizers for all
using (public.my_role() in ('admin','manager','safety'))
with check (public.my_role() in ('admin','manager','safety'));


-- =========================
-- Employee document requests
-- =========================

create table if not exists employee_document_requests (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null references employees(id) on delete cascade,
  document_type text not null check (document_type in ('drivers_license', 'construction_ticket')),
  status text not null default 'requested' check (status in ('requested', 'submitted', 'approved', 'rejected')),
  request_note text,
  requested_by_user_id uuid references auth.users(id) on delete set null,
  requested_at timestamptz not null default now(),
  submitted_at timestamptz,
  reviewed_at timestamptz,
  reviewed_by_user_id uuid references auth.users(id) on delete set null,
  document_url text,
  submit_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_emp_doc_requests_employee on employee_document_requests(employee_id, requested_at desc);
create index if not exists idx_emp_doc_requests_type on employee_document_requests(document_type, status);

alter table employee_document_requests enable row level security;

create policy "employee document requests read" on employee_document_requests for select
using (
  public.my_role() in ('admin','manager')
  or exists (
    select 1
    from employees e
    where e.id = employee_document_requests.employee_id
      and e.user_id = auth.uid()
  )
);

create policy "employee document requests admin manage" on employee_document_requests for all
using (public.my_role() in ('admin','manager'))
with check (public.my_role() in ('admin','manager'));

create policy "employee document requests worker submit" on employee_document_requests for update
using (
  exists (
    select 1
    from employees e
    where e.id = employee_document_requests.employee_id
      and e.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1
    from employees e
    where e.id = employee_document_requests.employee_id
      and e.user_id = auth.uid()
  )
  and status = 'submitted'
  and reviewed_at is null
  and reviewed_by_user_id is null
);

insert into storage.buckets (id, name, public)
values ('employee-documents', 'employee-documents', false)
on conflict (id) do nothing;

drop policy if exists "employee documents read" on storage.objects;
create policy "employee documents read" on storage.objects for select
using (
  bucket_id = 'employee-documents'
  and (
    public.my_role() in ('admin','manager')
    or (storage.foldername(name))[1] = public.current_employee_id()::text
  )
);

drop policy if exists "employee documents insert" on storage.objects;
create policy "employee documents insert" on storage.objects for insert
with check (
  bucket_id = 'employee-documents'
  and (
    public.my_role() in ('admin','manager')
    or (storage.foldername(name))[1] = public.current_employee_id()::text
  )
);

drop policy if exists "employee documents update" on storage.objects;
create policy "employee documents update" on storage.objects for update
using (
  bucket_id = 'employee-documents'
  and (
    public.my_role() in ('admin','manager')
    or (storage.foldername(name))[1] = public.current_employee_id()::text
  )
)
with check (
  bucket_id = 'employee-documents'
  and (
    public.my_role() in ('admin','manager')
    or (storage.foldername(name))[1] = public.current_employee_id()::text
  )
);

-- Auto-link auth users to their employee record by email when they first sign up.
-- This ensures user_id is always populated so all worker RLS policies work correctly.
create or replace function public.link_employee_user_id()
returns trigger language plpgsql security definer as $$
begin
  update public.employees
  set user_id = new.id
  where email = new.email and user_id is null;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.link_employee_user_id();
