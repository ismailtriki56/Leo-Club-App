-- LeoTrack database schema (Supabase / Postgres)
-- Multi-club: every row belongs to a club. Row Level Security decides who sees what.

create extension if not exists pgcrypto;

-- ============ TABLES ============
create table if not exists clubs (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 120),
  fee numeric not null default 10 check (fee >= 0),
  vest_price numeric not null default 15 check (vest_price >= 0),
  vest_stock int not null default 0 check (vest_stock >= 0),
  created_at timestamptz not null default now()
);

create table if not exists commissions (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references clubs(id) on delete cascade,
  key text not null,
  name_fr text not null, name_en text not null, name_ar text not null,
  color text not null default '#ffc21a',
  icon text not null default 'coms',
  head_id uuid,
  position int not null default 0,
  unique (club_id, key)
);

create table if not exists members (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references clubs(id) on delete cascade,
  user_id uuid unique references auth.users(id) on delete set null,
  email text not null check (position('@' in email) > 1),
  name text not null check (char_length(name) between 2 and 80),
  role text not null default 'member' check (role in ('president','vp','secretary','treasurer','member')),
  commission_id uuid references commissions(id) on delete set null,
  created_at timestamptz not null default now()
);
create unique index if not exists members_club_email on members (club_id, lower(email));

alter table commissions drop constraint if exists commissions_head_fk;
alter table commissions add constraint commissions_head_fk foreign key (head_id) references members(id) on delete set null;

create table if not exists events (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references clubs(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 140),
  date date not null,
  time text not null default '10:00',
  place text not null default '',
  type text not null default 'service' check (type in ('service','meeting','fund')),
  commission_id uuid references commissions(id) on delete set null,
  created_at timestamptz not null default now()
);

-- Secret used to compute the rotating QR code. No policy => nobody can read it directly.
create table if not exists event_secrets (
  event_id uuid primary key references events(id) on delete cascade,
  secret text not null default encode(gen_random_bytes(16),'hex')
);

create table if not exists attendance (
  event_id uuid not null references events(id) on delete cascade,
  member_id uuid not null references members(id) on delete cascade,
  club_id uuid not null references clubs(id) on delete cascade,
  status text not null check (status in ('p','e','a')),
  updated_at timestamptz not null default now(),
  primary key (event_id, member_id)
);

create table if not exists dues (
  member_id uuid not null references members(id) on delete cascade,
  month text not null check (month ~ '^\d{4}-\d{2}$'),
  club_id uuid not null references clubs(id) on delete cascade,
  paid_at timestamptz not null default now(),
  primary key (member_id, month)
);

create table if not exists transactions (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references clubs(id) on delete cascade,
  date date not null default current_date,
  label text not null check (char_length(label) between 1 and 140),
  amount numeric not null,
  category text not null default 'other' check (category in ('donation','fund','supplies','transport','event','vests','other')),
  created_at timestamptz not null default now()
);

create table if not exists vest_sales (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references clubs(id) on delete cascade,
  date date not null default current_date,
  member_id uuid references members(id) on delete set null,
  buyer_name text not null default '',
  size text not null check (size in ('S','M','L','XL')),
  qty int not null default 1 check (qty between 1 and 100),
  paid boolean not null default true
);

create table if not exists tasks (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references clubs(id) on delete cascade,
  commission_id uuid references commissions(id) on delete set null,
  assignee_id uuid references members(id) on delete set null,
  title text not null check (char_length(title) between 1 and 140),
  due date not null default current_date,
  done boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists announcements (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references clubs(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 140),
  body text not null default '' check (char_length(body) <= 2000),
  pinned boolean not null default false,
  date date not null default current_date
);

-- ============ HELPERS (run as owner, read the caller's membership) ============
create or replace function me_member() returns members
language sql stable security definer set search_path = public, extensions as $$
  select * from members where user_id = auth.uid() limit 1
$$;
create or replace function my_club() returns uuid
language sql stable security definer set search_path = public, extensions as $$
  select club_id from members where user_id = auth.uid() limit 1
$$;
create or replace function my_member_id() returns uuid
language sql stable security definer set search_path = public, extensions as $$
  select id from members where user_id = auth.uid() limit 1
$$;
create or replace function my_role() returns text
language sql stable security definer set search_path = public, extensions as $$
  select role from members where user_id = auth.uid() limit 1
$$;
create or replace function has_role(variadic roles text[]) returns boolean
language sql stable security definer set search_path = public, extensions as $$
  select coalesce((select role = any(roles) from members where user_id = auth.uid() limit 1), false)
$$;
create or replace function is_head_of(cid uuid) returns boolean
language sql stable security definer set search_path = public, extensions as $$
  select exists(select 1 from commissions c where c.id = cid and c.head_id = my_member_id())
$$;

-- ============ ROW LEVEL SECURITY ============
alter table clubs enable row level security;
alter table commissions enable row level security;
alter table members enable row level security;
alter table events enable row level security;
alter table event_secrets enable row level security;
alter table attendance enable row level security;
alter table dues enable row level security;
alter table transactions enable row level security;
alter table vest_sales enable row level security;
alter table tasks enable row level security;
alter table announcements enable row level security;

-- drop old policies so the script can be re-run
do $$ declare r record; begin
  for r in select policyname, tablename from pg_policies where schemaname = 'public' loop
    execute format('drop policy %I on %I', r.policyname, r.tablename);
  end loop;
end $$;

-- clubs
create policy clubs_read on clubs for select using (id = my_club());
create policy clubs_update on clubs for update using (id = my_club() and has_role('president','treasurer')) with check (id = my_club() and has_role('president','treasurer'));

-- commissions: everyone in the club reads; president / VP manage
create policy com_read on commissions for select using (club_id = my_club());
create policy com_write on commissions for all using (club_id = my_club() and has_role('president','vp')) with check (club_id = my_club() and has_role('president','vp'));

-- members: everyone in the club sees the list; president / VP / secretary manage
create policy mem_read on members for select using (club_id = my_club());
create policy mem_insert on members for insert with check (club_id = my_club() and has_role('president','vp','secretary'));
create policy mem_update on members for update using (club_id = my_club() and has_role('president','vp','secretary')) with check (club_id = my_club() and has_role('president','vp','secretary'));
create policy mem_delete on members for delete using (club_id = my_club() and has_role('president','secretary') and user_id is distinct from auth.uid());

-- events
create policy ev_read on events for select using (club_id = my_club());
create policy ev_write on events for all using (club_id = my_club() and has_role('president','vp','secretary')) with check (club_id = my_club() and has_role('president','vp','secretary'));

-- attendance: officers see everyone, others only themselves
create policy att_read on attendance for select using (club_id = my_club() and (has_role('president','vp','secretary') or member_id = my_member_id()));
create policy att_write on attendance for all using (club_id = my_club() and has_role('president','vp','secretary')) with check (club_id = my_club() and has_role('president','vp','secretary'));

-- dues: president / treasurer see all, others only their own
create policy dues_read on dues for select using (club_id = my_club() and (has_role('president','treasurer') or member_id = my_member_id()));
create policy dues_write on dues for all using (club_id = my_club() and has_role('president','treasurer')) with check (club_id = my_club() and has_role('president','treasurer'));

-- budget: president / treasurer only
create policy tx_all on transactions for all using (club_id = my_club() and has_role('president','treasurer')) with check (club_id = my_club() and has_role('president','treasurer'));

-- vests: president / treasurer manage; members see their own purchases
create policy vest_read on vest_sales for select using (club_id = my_club() and (has_role('president','treasurer') or member_id = my_member_id()));
create policy vest_write on vest_sales for all using (club_id = my_club() and has_role('president','treasurer')) with check (club_id = my_club() and has_role('president','treasurer'));

-- tasks: everyone reads; officers + the commission head manage; assignee can tick
create policy task_read on tasks for select using (club_id = my_club());
create policy task_insert on tasks for insert with check (club_id = my_club() and (has_role('president','vp','secretary','treasurer') or is_head_of(commission_id)));
create policy task_update on tasks for update using (club_id = my_club() and (has_role('president','vp','secretary','treasurer') or is_head_of(commission_id) or assignee_id = my_member_id())) with check (club_id = my_club() and (has_role('president','vp','secretary','treasurer') or is_head_of(commission_id) or assignee_id = my_member_id()));
create policy task_delete on tasks for delete using (club_id = my_club() and (has_role('president','vp','secretary','treasurer') or is_head_of(commission_id)));

-- announcements: everyone reads; officers write
create policy ann_read on announcements for select using (club_id = my_club());
create policy ann_write on announcements for all using (club_id = my_club() and has_role('president','vp','secretary','treasurer')) with check (club_id = my_club() and has_role('president','vp','secretary','treasurer'));

-- ============ TRIGGERS ============
create or replace function events_secret() returns trigger language plpgsql security definer set search_path = public, extensions as $$
begin insert into event_secrets(event_id) values (new.id) on conflict do nothing; return new; end $$;
drop trigger if exists events_secret_t on events;
create trigger events_secret_t after insert on events for each row execute function events_secret();

-- a member cannot change their own role (avoids self-promotion)
create or replace function members_guard() returns trigger language plpgsql security definer set search_path = public, extensions as $$
begin
  if coalesce(current_setting('leotrack.bootstrap', true), '') = '1' or auth.uid() is null then return new; end if;
  if tg_op = 'UPDATE' and old.user_id = auth.uid() and new.role <> old.role then
    raise exception 'You cannot change your own role';
  end if;
  if tg_op = 'UPDATE' and new.user_id is distinct from old.user_id then new.user_id := old.user_id; end if;
  if tg_op = 'INSERT' then new.user_id := null; end if;
  if (new.role = 'president' or (tg_op = 'UPDATE' and old.role = 'president')) and not has_role('president') then
    raise exception 'Only the president can change the president';
  end if;
  return new;
end $$;
drop trigger if exists members_guard_t on members;
create trigger members_guard_t before insert or update on members for each row execute function members_guard();

-- ============ FUNCTIONS CALLED BY THE APP ============
-- Link the signed-in account to the member row that has the same email.
create or replace function claim_membership() returns members
language plpgsql security definer set search_path = public, extensions as $$
declare m members;
begin
  select * into m from members where user_id = auth.uid() limit 1;
  if found then return m; end if;
  perform set_config('leotrack.bootstrap', '1', true);
  update members set user_id = auth.uid()
   where id = (select id from members where lower(email) = lower(auth.email()) and user_id is null order by created_at limit 1)
   returning * into m;
  perform set_config('leotrack.bootstrap', '', true);
  return m;
end $$;

-- Create a new club; the caller becomes its president. Seeds the 4 commissions.
create or replace function create_club(club_name text, my_name text) returns uuid
language plpgsql security definer set search_path = public, extensions as $$
declare c uuid; mid uuid;
begin
  if auth.uid() is null then raise exception 'Not signed in'; end if;
  if exists(select 1 from members where user_id = auth.uid()) then raise exception 'Already in a club'; end if;
  if char_length(trim(coalesce(my_name,''))) < 2 then raise exception 'Name required'; end if;
  perform set_config('leotrack.bootstrap', '1', true);
  insert into clubs(name) values (trim(club_name)) returning id into c;
  insert into members(club_id, email, name, role) values (c, auth.email(), trim(my_name), 'president') returning id into mid;
  update members set user_id = auth.uid() where id = mid;
  insert into commissions(club_id, key, name_fr, name_en, name_ar, color, icon, position) values
    (c,'social','Œuvres sociales','Social work','الأعمال الاجتماعية','#ff6f9c','heart',1),
    (c,'rh','Ressources humaines','Human resources','الموارد البشرية','#7ad7ff','users',2),
    (c,'fin','Finance et sponsoring','Finance & sponsoring','المالية والرعاية','#ffc21a','coin',3),
    (c,'media','Média','Media','الإعلام','#b89cff','cam',4);
  perform set_config('leotrack.bootstrap', '', true);
  return c;
end $$;

-- Move a member to another commission (president, VP, secretary, or the HR head).
create or replace function move_member(mid uuid, cid uuid) returns void
language plpgsql security definer set search_path = public, extensions as $$
begin
  if not (has_role('president','vp','secretary') or exists(select 1 from commissions where club_id = my_club() and key = 'rh' and head_id = my_member_id())) then
    raise exception 'Not allowed';
  end if;
  if not exists(select 1 from members where id = mid and club_id = my_club()) then raise exception 'Unknown member'; end if;
  if cid is not null and not exists(select 1 from commissions where id = cid and club_id = my_club()) then raise exception 'Unknown commission'; end if;
  update members set commission_id = cid where id = mid;
  update commissions set head_id = null where head_id = mid and id is distinct from cid;
end $$;

-- Attendance totals per event, visible to every member (no names).
create or replace function attendance_summary() returns table(event_id uuid, p int, e int, a int)
language sql stable security definer set search_path = public, extensions as $$
  select at.event_id,
         count(*) filter (where status='p')::int,
         count(*) filter (where status='e')::int,
         count(*) filter (where status='a')::int
  from attendance at where at.club_id = my_club() group by at.event_id
$$;

-- Attendance rate per commission (aggregates only).
create or replace function commission_rates() returns table(commission_id uuid, p int, n int)
language sql stable security definer set search_path = public, extensions as $$
  select m.commission_id, count(*) filter (where at.status='p')::int, count(*)::int
  from attendance at join members m on m.id = at.member_id
  where at.club_id = my_club() and m.commission_id is not null group by m.commission_id
$$;

-- Rotating 4-digit code: changes every 30 seconds.
create or replace function _checkin_code(eid uuid, slot bigint) returns text
language sql stable security definer set search_path = public, extensions as $$
  select lpad(((('x' || substr(encode(digest(s.secret || ':' || slot::text, 'sha256'),'hex'),1,8))::bit(32)::bigint) % 10000)::text, 4, '0')
  from event_secrets s where s.event_id = eid
$$;
revoke all on function _checkin_code(uuid,bigint) from public, anon, authenticated;

create or replace function current_checkin_code(eid uuid) returns json
language plpgsql security definer set search_path = public, extensions as $$
declare slot bigint := floor(extract(epoch from now()) / 30);
begin
  if not has_role('president','vp','secretary') then raise exception 'Not allowed'; end if;
  if not exists(select 1 from events where id = eid and club_id = my_club()) then raise exception 'Unknown event'; end if;
  insert into event_secrets(event_id) values (eid) on conflict do nothing;
  return json_build_object('code', _checkin_code(eid, slot), 'seconds_left', 30 - (floor(extract(epoch from now()))::bigint % 30));
end $$;

create or replace function checkin(eid uuid, code text) returns boolean
language plpgsql security definer set search_path = public, extensions as $$
declare slot bigint := floor(extract(epoch from now()) / 30); ev events; mid uuid := my_member_id();
begin
  select * into ev from events where id = eid and club_id = my_club();
  if not found or mid is null then return false; end if;
  if ev.date <> (now() at time zone 'Africa/Tunis')::date then return false; end if;
  if code is null or (code <> _checkin_code(eid, slot) and code <> _checkin_code(eid, slot - 1)) then return false; end if;
  insert into attendance(event_id, member_id, club_id, status) values (eid, mid, ev.club_id, 'p')
    on conflict (event_id, member_id) do update set status = 'p', updated_at = now();
  return true;
end $$;

-- Vest stock change by treasurer / president
create or replace function add_vest_stock(n int) returns void
language plpgsql security definer set search_path = public, extensions as $$
begin
  if not has_role('president','treasurer') then raise exception 'Not allowed'; end if;
  update clubs set vest_stock = greatest(0, vest_stock + n) where id = my_club();
end $$;

grant execute on function claim_membership(), create_club(text,text), move_member(uuid,uuid), attendance_summary(), commission_rates(),
  current_checkin_code(uuid), checkin(uuid,text), add_vest_stock(int) to authenticated;

-- A member without a commission picks one (once). Afterwards only the bureau / HR head can move them.
create or replace function choose_commission(cid uuid) returns void
language plpgsql security definer set search_path = public, extensions as $$
declare mid uuid := my_member_id();
begin
  if mid is null then raise exception 'Not in a club'; end if;
  if (select commission_id from members where id = mid) is not null then raise exception 'Already in a commission'; end if;
  if not exists(select 1 from commissions where id = cid and club_id = my_club()) then raise exception 'Unknown commission'; end if;
  update members set commission_id = cid where id = mid;
end $$;
revoke execute on function choose_commission(uuid) from public, anon;
grant execute on function choose_commission(uuid) to authenticated;

-- Live updates: send row changes to open apps (Row Level Security still applies)
do $$ declare t text; begin
  foreach t in array array['clubs','commissions','members','events','attendance','dues','transactions','vest_sales','tasks','announcements'] loop
    if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename=t) then
      execute format('alter publication supabase_realtime add table public.%I', t);
    end if;
  end loop;
end $$;

-- ============ AUTO-JOIN (Dec 2026) ============
-- Every club has an invite code; memberships can be 'pending' until the bureau accepts them.
create extension if not exists pg_trgm with schema extensions;
alter table clubs add column if not exists join_code text;
update clubs set join_code = upper(substr(encode(extensions.gen_random_bytes(6),'hex'),1,6)) where join_code is null;
alter table clubs alter column join_code set default upper(substr(encode(extensions.gen_random_bytes(6),'hex'),1,6));
create unique index if not exists clubs_join_code on clubs (join_code);
alter table members add column if not exists status text not null default 'active';
alter table members drop constraint if exists members_status_check;
alter table members add constraint members_status_check check (status in ('active','pending'));

-- Only ACTIVE memberships give access
create or replace function me_member() returns members language sql stable security definer set search_path = public, extensions as $$
  select * from members where user_id = auth.uid() and status = 'active' limit 1 $$;
create or replace function my_club() returns uuid language sql stable security definer set search_path = public, extensions as $$
  select club_id from members where user_id = auth.uid() and status = 'active' limit 1 $$;
create or replace function my_member_id() returns uuid language sql stable security definer set search_path = public, extensions as $$
  select id from members where user_id = auth.uid() and status = 'active' limit 1 $$;
create or replace function my_role() returns text language sql stable security definer set search_path = public, extensions as $$
  select role from members where user_id = auth.uid() and status = 'active' limit 1 $$;
create or replace function has_role(variadic roles text[]) returns boolean language sql stable security definer set search_path = public, extensions as $$
  select coalesce((select role = any(roles) from members where user_id = auth.uid() and status = 'active' limit 1), false) $$;

-- Club name matching: "Leo tanit sokra alpha" finds "Leo Club Tanit Soukra Alpha"
create or replace function norm_club(n text) returns text language sql immutable set search_path = public, extensions as $$
  select regexp_replace(regexp_replace(lower(translate(coalesce(n,''),'àâäéèêëîïôöùûüçÀÂÄÉÈÊËÎÏÔÖÙÛÜÇ','aaaeeeeiioouuucAAAEEEEIIOOUUUC')), '\m(leo|club|clubs|the)\M', '', 'g'), '[^a-z0-9]', '', 'g') $$;
create or replace function find_club(n text) returns uuid language sql stable security definer set search_path = public, extensions as $$
  select id from clubs
  where norm_club(name) = norm_club(n) or similarity(norm_club(name), norm_club(n)) >= 0.45
  order by (norm_club(name) = norm_club(n)) desc, similarity(norm_club(name), norm_club(n)) desc, created_at limit 1 $$;

create or replace function claim_membership() returns members
language plpgsql security definer set search_path = public, extensions as $$
declare m members;
begin
  select * into m from members where user_id = auth.uid() limit 1;
  if found then return m; end if;
  perform set_config('leotrack.bootstrap', '1', true);
  update members set user_id = auth.uid()
   where id = (select id from members where lower(email) = lower(auth.email()) and user_id is null order by created_at limit 1)
   returning * into m;
  perform set_config('leotrack.bootstrap', '', true);
  return m;
end $$;

-- First sign-in: join by invite code (active), join a matching club by name (pending), or create a new club (president).
create or replace function join_or_create_club(club_name text, my_name text, code text default null) returns json
language plpgsql security definer set search_path = public, extensions as $$
declare c uuid; mid uuid; st text;
begin
  if auth.uid() is null then raise exception 'Not signed in'; end if;
  if exists(select 1 from members where user_id = auth.uid()) then raise exception 'Already in a club'; end if;
  if char_length(trim(coalesce(my_name,''))) < 2 then raise exception 'Name required'; end if;
  perform set_config('leotrack.bootstrap', '1', true);
  if coalesce(trim(code),'') <> '' then
    select id into c from clubs where join_code = upper(trim(code));
    if c is null then raise exception 'Unknown club code'; end if;
    st := 'active';
  else
    if char_length(trim(coalesce(club_name,''))) < 2 then raise exception 'Club name required'; end if;
    c := find_club(club_name);
    st := 'pending';
  end if;
  if c is not null then
    insert into members(club_id, email, name, role, status) values (c, auth.email(), trim(my_name), 'member', st) returning id into mid;
    update members set user_id = auth.uid() where id = mid;
    perform set_config('leotrack.bootstrap', '', true);
    return json_build_object('club_id', c, 'status', case when st = 'active' then 'joined' else 'pending' end);
  end if;
  insert into clubs(name) values (trim(club_name)) returning id into c;
  insert into members(club_id, email, name, role) values (c, auth.email(), trim(my_name), 'president') returning id into mid;
  update members set user_id = auth.uid() where id = mid;
  insert into commissions(club_id, key, name_fr, name_en, name_ar, color, icon, position) values
    (c,'social','Œuvres sociales','Social work','الأعمال الاجتماعية','#ff6f9c','heart',1),
    (c,'rh','Ressources humaines','Human resources','الموارد البشرية','#7ad7ff','users',2),
    (c,'fin','Finance et sponsoring','Finance & sponsoring','المالية والرعاية','#ffc21a','coin',3),
    (c,'media','Média','Media','الإعلام','#b89cff','cam',4);
  perform set_config('leotrack.bootstrap', '', true);
  return json_build_object('club_id', c, 'status', 'created');
end $$;

create or replace function my_pending_club() returns text language sql stable security definer set search_path = public, extensions as $$
  select c.name from members m join clubs c on c.id = m.club_id where m.user_id = auth.uid() and m.status = 'pending' limit 1 $$;
create or replace function cancel_pending() returns void language plpgsql security definer set search_path = public, extensions as $$
begin delete from members where user_id = auth.uid() and status = 'pending'; end $$;

revoke execute on all functions in schema public from public, anon;
grant execute on function me_member(), my_club(), my_member_id(), my_role(), has_role(text[]), is_head_of(uuid),
  claim_membership(), create_club(text,text), join_or_create_club(text,text,text), my_pending_club(), cancel_pending(),
  move_member(uuid,uuid), attendance_summary(), commission_rates(), current_checkin_code(uuid), checkin(uuid,text),
  add_vest_stock(int), choose_commission(uuid) to authenticated;

-- ============ ONE PERSON PER ROLE (Dec 2026) ============
create unique index if not exists members_one_per_role on members (club_id, role) where role in ('president','vp','secretary','treasurer');
create unique index if not exists commissions_one_head on commissions (head_id) where head_id is not null;
create or replace function commissions_guard() returns trigger language plpgsql security definer set search_path = public, extensions as $$
begin
  if new.head_id is not null and not exists (select 1 from members where id = new.head_id and commission_id = new.id) then
    raise exception 'HEAD_NOT_IN_COMMISSION';
  end if;
  return new;
end $$;
drop trigger if exists commissions_guard_t on commissions;
create trigger commissions_guard_t before insert or update on commissions for each row execute function commissions_guard();
create or replace function members_head_cleanup() returns trigger language plpgsql security definer set search_path = public, extensions as $$
begin
  if new.commission_id is distinct from old.commission_id then
    update commissions set head_id = null where head_id = new.id and id is distinct from new.commission_id;
  end if;
  return new;
end $$;
drop trigger if exists members_head_cleanup_t on members;
create trigger members_head_cleanup_t after update on members for each row execute function members_head_cleanup();
create or replace function members_free_head() returns trigger language plpgsql security definer set search_path = public, extensions as $$
begin update commissions set head_id = null where head_id = old.id; return old; end $$;
drop trigger if exists members_free_head_t on members;
create trigger members_free_head_t before delete on members for each row execute function members_free_head();

-- Before joining: club name + which roles are taken (no names)
create or replace function club_lookup(club_name text, code text default null) returns json
language plpgsql stable security definer set search_path = public, extensions as $$
declare c clubs;
begin
  if auth.uid() is null then raise exception 'Not signed in'; end if;
  if coalesce(trim(code),'') <> '' then select * into c from clubs where join_code = upper(trim(code));
    if c.id is null then raise exception 'Unknown club code'; end if;
  else select * into c from clubs where id = find_club(club_name); end if;
  if c.id is null then return json_build_object('exists', false, 'name', trim(club_name)); end if;
  return json_build_object('exists', true, 'name', c.name,
    'taken', coalesce((select json_agg(role) from members where club_id = c.id and role in ('president','vp','secretary','treasurer')), '[]'::json),
    'heads', coalesce((select json_agg(key) from commissions where club_id = c.id and head_id is not null), '[]'::json));
end $$;

-- Join with a chosen role (refused if taken). A new club can only be created by its president.
drop function if exists join_or_create_club(text,text,text);
create or replace function join_or_create_club(club_name text, my_name text, code text default null,
  want_role text default 'member', com_key text default null, want_head boolean default false) returns json
language plpgsql security definer set search_path = public, extensions as $$
declare c uuid; mid uuid; st text; cid uuid;
begin
  if auth.uid() is null then raise exception 'Not signed in'; end if;
  if exists(select 1 from members where user_id = auth.uid()) then raise exception 'ALREADY_IN_CLUB'; end if;
  if char_length(trim(coalesce(my_name,''))) < 2 then raise exception 'NAME_REQUIRED'; end if;
  if want_role not in ('president','vp','secretary','treasurer','member') then raise exception 'BAD_ROLE'; end if;
  if want_head and (want_role <> 'member' or com_key is null) then raise exception 'BAD_ROLE'; end if;
  perform set_config('leotrack.bootstrap', '1', true);
  if coalesce(trim(code),'') <> '' then
    select id into c from clubs where join_code = upper(trim(code));
    if c is null then raise exception 'UNKNOWN_CODE'; end if;
    st := 'active';
  else
    if char_length(trim(coalesce(club_name,''))) < 2 then raise exception 'CLUB_REQUIRED'; end if;
    c := find_club(club_name);
    st := 'pending';
  end if;
  if c is null then
    if want_role <> 'president' then raise exception 'CLUB_NOT_FOUND'; end if;
    insert into clubs(name) values (trim(club_name)) returning id into c;
    insert into members(club_id, email, name, role) values (c, auth.email(), trim(my_name), 'president') returning id into mid;
    update members set user_id = auth.uid() where id = mid;
    insert into commissions(club_id, key, name_fr, name_en, name_ar, color, icon, position) values
      (c,'social','Œuvres sociales','Social work','الأعمال الاجتماعية','#ff6f9c','heart',1),
      (c,'rh','Ressources humaines','Human resources','الموارد البشرية','#7ad7ff','users',2),
      (c,'fin','Finance et sponsoring','Finance & sponsoring','المالية والرعاية','#ffc21a','coin',3),
      (c,'media','Média','Media','الإعلام','#b89cff','cam',4);
    perform set_config('leotrack.bootstrap', '', true);
    return json_build_object('club_id', c, 'status', 'created');
  end if;
  if want_role <> 'member' and exists(select 1 from members where club_id = c and role = want_role) then raise exception 'ROLE_TAKEN'; end if;
  if com_key is not null then
    select id into cid from commissions where club_id = c and key = com_key;
    if cid is null then raise exception 'BAD_COMMISSION'; end if;
    if want_head and exists(select 1 from commissions where id = cid and head_id is not null) then raise exception 'HEAD_TAKEN'; end if;
  end if;
  insert into members(club_id, email, name, role, status, commission_id) values (c, auth.email(), trim(my_name), want_role, st, cid) returning id into mid;
  update members set user_id = auth.uid() where id = mid;
  if want_head then update commissions set head_id = mid where id = cid; end if;
  perform set_config('leotrack.bootstrap', '', true);
  return json_build_object('club_id', c, 'status', case when st = 'active' then 'joined' else 'pending' end);
end $$;

revoke execute on all functions in schema public from public, anon;
grant execute on function me_member(), my_club(), my_member_id(), my_role(), has_role(text[]), is_head_of(uuid),
  claim_membership(), join_or_create_club(text,text,text,text,text,boolean), club_lookup(text,text),
  my_pending_club(), cancel_pending(), move_member(uuid,uuid), attendance_summary(), commission_rates(),
  current_checkin_code(uuid), checkin(uuid,text), add_vest_stock(int), choose_commission(uuid) to authenticated;

-- ============ DEPUTY ROLES (Dec 2026) ============
-- treasurer_deputy = adjoint(e) trésorier (same rights as the treasurer)
-- hr_deputy = adjoint(e) ressources humaines (accepts members, sets roles and commissions, sees attendance)
alter table members drop constraint if exists members_role_check;
alter table members add constraint members_role_check check (role in ('president','vp','secretary','treasurer','treasurer_deputy','hr_deputy','member'));
drop index if exists members_one_per_role;
create unique index members_one_per_role on members (club_id, role) where role in ('president','vp','secretary','treasurer','treasurer_deputy','hr_deputy');
drop policy if exists clubs_update on clubs;
create policy clubs_update on clubs for update using (id = my_club() and has_role('president','treasurer','treasurer_deputy')) with check (id = my_club() and has_role('president','treasurer','treasurer_deputy'));
drop policy if exists mem_insert on members;
create policy mem_insert on members for insert with check (club_id = my_club() and has_role('president','vp','secretary','hr_deputy'));
drop policy if exists mem_update on members;
create policy mem_update on members for update using (club_id = my_club() and has_role('president','vp','secretary','hr_deputy')) with check (club_id = my_club() and has_role('president','vp','secretary','hr_deputy'));
drop policy if exists mem_delete on members;
create policy mem_delete on members for delete using (club_id = my_club() and has_role('president','secretary','hr_deputy') and user_id is distinct from auth.uid());
drop policy if exists att_read on attendance;
create policy att_read on attendance for select using (club_id = my_club() and (has_role('president','vp','secretary','hr_deputy') or member_id = my_member_id()));
drop policy if exists dues_read on dues;
create policy dues_read on dues for select using (club_id = my_club() and (has_role('president','treasurer','treasurer_deputy') or member_id = my_member_id()));
drop policy if exists dues_write on dues;
create policy dues_write on dues for all using (club_id = my_club() and has_role('president','treasurer','treasurer_deputy')) with check (club_id = my_club() and has_role('president','treasurer','treasurer_deputy'));
drop policy if exists tx_all on transactions;
create policy tx_all on transactions for all using (club_id = my_club() and has_role('president','treasurer','treasurer_deputy')) with check (club_id = my_club() and has_role('president','treasurer','treasurer_deputy'));
drop policy if exists vest_read on vest_sales;
create policy vest_read on vest_sales for select using (club_id = my_club() and (has_role('president','treasurer','treasurer_deputy') or member_id = my_member_id()));
drop policy if exists vest_write on vest_sales;
create policy vest_write on vest_sales for all using (club_id = my_club() and has_role('president','treasurer','treasurer_deputy')) with check (club_id = my_club() and has_role('president','treasurer','treasurer_deputy'));
drop policy if exists task_insert on tasks;
create policy task_insert on tasks for insert with check (club_id = my_club() and (has_role('president','vp','secretary','treasurer','treasurer_deputy','hr_deputy') or is_head_of(commission_id)));
drop policy if exists task_update on tasks;
create policy task_update on tasks for update using (club_id = my_club() and (has_role('president','vp','secretary','treasurer','treasurer_deputy','hr_deputy') or is_head_of(commission_id) or assignee_id = my_member_id())) with check (club_id = my_club() and (has_role('president','vp','secretary','treasurer','treasurer_deputy','hr_deputy') or is_head_of(commission_id) or assignee_id = my_member_id()));
drop policy if exists task_delete on tasks;
create policy task_delete on tasks for delete using (club_id = my_club() and (has_role('president','vp','secretary','treasurer','treasurer_deputy','hr_deputy') or is_head_of(commission_id)));
drop policy if exists ann_write on announcements;
create policy ann_write on announcements for all using (club_id = my_club() and has_role('president','vp','secretary','treasurer','treasurer_deputy','hr_deputy')) with check (club_id = my_club() and has_role('president','vp','secretary','treasurer','treasurer_deputy','hr_deputy'));
create or replace function add_vest_stock(n int) returns void language plpgsql security definer set search_path = public, extensions as $$
begin
  if not has_role('president','treasurer','treasurer_deputy') then raise exception 'Not allowed'; end if;
  update clubs set vest_stock = greatest(0, vest_stock + n) where id = my_club();
end $$;
create or replace function move_member(mid uuid, cid uuid) returns void language plpgsql security definer set search_path = public, extensions as $$
begin
  if not (has_role('president','vp','secretary','hr_deputy') or exists(select 1 from commissions where club_id = my_club() and key = 'rh' and head_id = my_member_id())) then
    raise exception 'Not allowed';
  end if;
  if not exists(select 1 from members where id = mid and club_id = my_club()) then raise exception 'Unknown member'; end if;
  if cid is not null and not exists(select 1 from commissions where id = cid and club_id = my_club()) then raise exception 'Unknown commission'; end if;
  update members set commission_id = cid where id = mid;
  update commissions set head_id = null where head_id = mid and id is distinct from cid;
end $$;
-- "Tanit" now also finds "Leo Club Tanit Soukra Alpha"
create or replace function find_club(n text) returns uuid language sql stable security definer set search_path = public, extensions as $$
  select id from clubs
  where norm_club(name) = norm_club(n)
     or similarity(norm_club(name), norm_club(n)) >= 0.45
     or (char_length(norm_club(n)) >= 4 and position(norm_club(n) in norm_club(name)) > 0)
     or (char_length(norm_club(name)) >= 4 and position(norm_club(name) in norm_club(n)) > 0)
  order by (norm_club(name) = norm_club(n)) desc, similarity(norm_club(name), norm_club(n)) desc, created_at limit 1 $$;
-- club_lookup and join_or_create_club: same as above, with the two new roles accepted and listed as taken

-- ============ APP ADMIN (Dec 2026) ============
-- "Contrôle de l'application": is_admin gives every right in the club, whatever the role.
-- It can only be set directly in the database (the app cannot change it).
alter table members add column if not exists is_admin boolean not null default false;
create or replace function has_role(variadic roles text[]) returns boolean language sql stable security definer set search_path = public, extensions as $$
  select coalesce((select is_admin or role = any(roles) from members where user_id = auth.uid() and status = 'active' limit 1), false) $$;
create or replace function is_admin() returns boolean language sql stable security definer set search_path = public, extensions as $$
  select coalesce((select is_admin from members where user_id = auth.uid() and status = 'active' limit 1), false) $$;
create or replace function members_guard() returns trigger language plpgsql security definer set search_path = public, extensions as $$
begin
  if coalesce(current_setting('leotrack.bootstrap', true), '') = '1' or auth.uid() is null then return new; end if;
  if tg_op = 'INSERT' then new.is_admin := false; new.user_id := null;
  else new.is_admin := old.is_admin;
    if new.user_id is distinct from old.user_id then new.user_id := old.user_id; end if;
    if old.user_id = auth.uid() and new.role <> old.role and not is_admin() then raise exception 'You cannot change your own role'; end if;
  end if;
  if (new.role = 'president' or (tg_op = 'UPDATE' and old.role = 'president')) and not has_role('president') then
    raise exception 'Only the president can change the president';
  end if;
  return new;
end $$;
revoke execute on function is_admin() from public, anon;
grant execute on function is_admin() to authenticated;

-- ============ RELOGIN FIX, RECRUITS, EQUAL BUREAU (Dec 2026) ============
-- norm_email(): Gmail ignores dots/+tags; claim_membership() links any spelling to the existing membership;
-- join_or_create_club() refuses a second membership for the same email (EMAIL_IN_CLUB) and accepts 'recruit'.
-- is_bureau(): president, VP, secretary, treasurer, both deputies, commission officers (and the app admin).
-- has_role(<any bureau role>) is true for the whole bureau, so every bureau member has the same rights.
-- is_president(): only the president or the app admin can change the president.
-- (Full definitions were applied with the migrations fix_relogin_recruit_officers and equal_bureau_rights.)

-- ============ PRIVATE COMMISSION TASKS + ABSENCE EXCUSES (Dec 2026) ============
-- tasks: members/recruits see their own commission's tasks (+ tasks assigned to them); the bureau sees all.
-- absences: a member explains why they can't attend; HR (HR officer, HR deputy; president/admin as backup)
-- accepts (attendance = excused) or declines (attendance = absent) with an optional reply.
-- Applied with the migration private_tasks_and_absence_excuses: my_commission(), is_hr_reviewer(),
-- table absences + RLS, request_absence(eid, why), review_absence(aid, accept, answer), realtime on absences.

-- ============ TRIMESTER DUES WITH LATE FEES (Dec 2026) ============
-- Trimesters: Sep-Nov, Dec-Feb, Mar-May, Jun-Aug; dues.month = first month of the trimester, dues.amount = what was paid.
-- Due = member base (members.dues_amount, else clubs.fee; 0 = exempt) + clubs.late_fee x months late,
-- counted from the later of the trimester start and the member's join month (members.joined_on).
alter table clubs add column if not exists late_fee numeric not null default 5 check (late_fee >= 0);
alter table members add column if not exists joined_on date;
alter table members add column if not exists dues_amount numeric check (dues_amount >= 0);
alter table dues add column if not exists amount numeric check (amount >= 0);
create or replace function set_member_dues(mid uuid, joined date, amount numeric)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not has_role('president','treasurer','treasurer_deputy') then raise exception 'NOT_ALLOWED'; end if;
  if amount is not null and amount < 0 then raise exception 'BAD_AMOUNT'; end if;
  update members set joined_on = joined, dues_amount = amount where id = mid and club_id = my_club();
  if not found then raise exception 'NOT_FOUND'; end if;
end $$;
revoke all on function set_member_dues(uuid, date, numeric) from public, anon;
grant execute on function set_member_dues(uuid, date, numeric) to authenticated;

-- ============ OPTIONAL EVENTS, TRANSLATIONS, VEST MODELS, PHONE NOTIFICATIONS (Dec 2026) ============
-- Applied with migrations optional_events_translations_vest_kinds and web_push_notifications.
-- events.mandatory (default true): optional events take a "won't come" note with no reason and no HR review
--   (request_absence stores it as accepted, attendance untouched; abs_cancel lets the member undo it).
-- events.tr / announcements.tr: translations saved by the app when posting ({"src":"fr","en":{..},"ar":{..}} or {"src":"tn"}).
-- clubs.vest_price (standard, 25) + clubs.vest_price_perso (30); vest_sales.kind / unit_price / perso_text.
-- push_subs (one row per phone), save_push_sub / remove_push_sub RPCs, push_config() for the service role only
--   (VAPID keys + shared secret live in supabase_vault: vapid_private, vapid_public, notify_secret).
-- Triggers events_notify / announcements_notify call the edge function supabase/functions/notify via pg_net.

-- ============ BOARD PHONE NUMBERS (Dec 2026) ============
-- members.phone, shown to the club in "Contacts du bureau" (bureau members with a number) and on profiles.
-- A member sets their own number; the bureau can set anyone's in their club.
alter table members add column if not exists phone text check (phone is null or phone ~ '^\+?[0-9 ]{8,20}$');
create or replace function set_member_phone(mid uuid, ph text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if mid is distinct from my_member_id() and not is_bureau() then raise exception 'NOT_ALLOWED'; end if;
  if nullif(trim(coalesce(ph, '')), '') is not null and trim(ph) !~ '^\+?[0-9 ]{8,20}$' then raise exception 'BAD_PHONE'; end if;
  update members set phone = nullif(trim(coalesce(ph, '')), '') where id = mid and club_id = my_club();
  if not found then raise exception 'NOT_FOUND'; end if;
end $$;
revoke all on function set_member_phone(uuid, text) from public, anon;
grant execute on function set_member_phone(uuid, text) to authenticated;

-- ============ EVENT POLL + RELIABLE NOTIFICATIONS (Dec 2026) ============
-- Applied with the migration event_votes_and_reliable_notifications.
-- event_votes(event_id, member_id, club_id, going): readable by the whole club, written only through vote_event(eid, is_going)
--   and the triggers absences_vote (excuse = not coming, cancelled = no answer) and attendance_vote (QR scan = coming).
--   Required event + "not coming" needs an excuse first (REASON_REQUIRED); reasons stay in absences, HR only.
-- members.email_notif + set_email_notif(is_on): email when no phone notification reached the member.
-- notify_new() also runs on new tasks (tasks_notify); test_push() sends a test to the caller's own phones.
-- notify_log: one row per send (service role only). Emails need the edge function secret BREVO_API_KEY.
