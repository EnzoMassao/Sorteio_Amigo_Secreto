create table participants(id uuid primary key default gen_random_uuid(), name text not null, family_group text, phone text,
 password_hash text unique, sent_at timestamptz, created_at timestamptz default now());
create table draws(id int primary key check(id=1), status text not null default 'open' check(status in('open','closed','done')),
 created_at timestamptz default now(), completed_at timestamptz);
create table assignments(id bigint generated always as identity primary key, draw_id int not null references draws,
 giver_id uuid not null references participants, receiver_id uuid not null references participants,
 check(giver_id<>receiver_id), unique(draw_id,giver_id), unique(draw_id,receiver_id));
create table access_logs(id bigint generated always as identity primary key, participant_id uuid not null references participants, accessed_at timestamptz default now());
create table login_attempts(id bigint generated always as identity primary key, ip text not null, at timestamptz default now());
-- RLS sem políticas: anon/authenticated não leem nada; só o servidor (service role)
alter table participants enable row level security;
alter table draws enable row level security;
alter table assignments enable row level security;
alter table access_logs enable row level security;
alter table login_attempts enable row level security;
insert into draws(id) values(1);

create function guard_participants() returns trigger language plpgsql as $$
begin
 if (select status from draws where id=1 for share)<>'open' then raise exception 'Inscrições encerradas'; end if;
 return coalesce(new,old);
end $$;
create trigger g1 before insert or delete or update of name,family_group on participants for each row execute function guard_participants();

create function run_draw(pairs jsonb) returns void language plpgsql as $$
begin
 perform 1 from draws where id=1 and status='closed' for update;
 if not found then raise exception 'Encerre as inscrições; o sorteio só ocorre uma vez'; end if;
 insert into assignments(draw_id,giver_id,receiver_id)
  select 1,(p->>'g')::uuid,(p->>'r')::uuid from jsonb_array_elements(pairs) p;
 if (select count(*) from assignments)<>(select count(*) from participants) then raise exception 'Lista mudou; tente de novo'; end if;
 update draws set status='done',completed_at=now() where id=1;
end $$;
revoke execute on function run_draw(jsonb) from public,anon,authenticated;
grant execute on function run_draw(jsonb) to service_role;

insert into participants(name,family_group)
select n,f from (values
('Santini',array['Juliana','Artur','Marina','Tinire','Valmir','Dulce']),
('Flores',array['Karol','Gésio']),
('Ueno',array['Helenita','Paulo','Nicole','Enzo']),
('Beckmann',array['Maria Eduarda','Paulo','Marli']),
('Scheid',array['Danilo','Elaine','Graciele','Isabelle'])) t(f,a), lateral(select x||' '||f n from unnest(a) x) s;
insert into participants(name) values('Jaqueline'),('Vânia');
