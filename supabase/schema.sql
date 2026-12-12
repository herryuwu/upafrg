-- =====================================================================
-- UPA Controle — banco de dados (Supabase / PostgreSQL)
--
-- Como usar: no painel do Supabase, abra "SQL Editor", cole este arquivo
-- inteiro e clique em "Run". Pode rodar de novo sem perder dados: ele só
-- cria o que ainda não existe e recria funções e regras de acesso.
--
-- Papéis:
--   farmaceutico  acesso completo, inclusive usuários, lixeira e exclusão
--   tecnico       cria fichas, adiciona medicamentos, registra doses,
--                 estende o tempo de uso e libera o tratamento
--   coordenacao   só consulta (lista, fichas, PDF e backup)
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- Tabelas
-- ---------------------------------------------------------------------

create table if not exists public.perfis (
  id          uuid primary key references auth.users(id) on delete cascade,
  nome        text not null check (length(trim(nome)) between 1 and 120),
  email       text not null,
  papel       text not null default 'tecnico'
              check (papel in ('farmaceutico', 'tecnico', 'coordenacao')),
  ativo       boolean not null default true,
  troca_senha boolean not null default true,   -- obriga criar senha nova no próximo login
  criado_em   timestamptz not null default now()
);

-- Os ids são texto para aceitar as fichas antigas (salvas no navegador)
-- sem trocar os identificadores na migração.
create table if not exists public.pacientes (
  id            text primary key default gen_random_uuid()::text,
  nome          text not null check (length(trim(nome)) between 1 and 200),
  dn            date,
  internamento  date,
  status        text not null default 'ativo' check (status in ('ativo', 'liberado')),
  liberado_em   date,
  excluido_em   timestamptz,                 -- preenchido = está na lixeira
  criado_por    uuid references public.perfis(id) on delete set null,
  criado_em     timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

create table if not exists public.medicamentos (
  id          text primary key default gen_random_uuid()::text,
  paciente_id text not null references public.pacientes(id) on delete cascade,
  nome        text not null check (length(trim(nome)) between 1 and 200),
  posologia   text not null default '' check (length(posologia) <= 200),
  inicio      date not null,
  dias        integer not null check (dias between 1 and 365),
  suspenso    boolean not null default false,
  criado_por  uuid references public.perfis(id) on delete set null,
  criado_em   timestamptz not null default now()
);

create table if not exists public.doses (
  id             text primary key default gen_random_uuid()::text,
  medicamento_id text not null references public.medicamentos(id) on delete cascade,
  data           date not null,
  hora           time not null,
  registrado_por uuid references public.perfis(id) on delete set null,
  registrado_em  timestamptz not null default now()
);

-- Histórico: só aceita inclusão. Ninguém edita nem apaga (só some junto
-- com a ficha, se ela for excluída definitivamente).
create table if not exists public.historico (
  id           bigint generated always as identity primary key,
  paciente_id  text not null references public.pacientes(id) on delete cascade,
  usuario_id   uuid references public.perfis(id) on delete set null,
  usuario_nome text,
  acao         text not null check (length(acao) between 1 and 1000),
  origem       text check (origem in ('importacao')),
  em           timestamptz not null default now()
);

create index if not exists medicamentos_paciente_idx on public.medicamentos (paciente_id);
create index if not exists doses_medicamento_idx     on public.doses (medicamento_id);
create index if not exists historico_paciente_idx    on public.historico (paciente_id, em);

-- ---------------------------------------------------------------------
-- Funções de apoio
-- ---------------------------------------------------------------------

-- Papel de quem está logado (null se não tem perfil ativo).
create or replace function public.papel_atual()
returns text
language sql stable security definer
set search_path = public
as $$
  select papel from public.perfis where id = auth.uid() and ativo
$$;

create or replace function public.rotulo_papel(p text)
returns text
language sql immutable
as $$
  select case p
    when 'farmaceutico' then 'Farmacêutico(a)'
    when 'tecnico'      then 'Técnico(a)'
    when 'coordenacao'  then 'Coordenação'
    else p end
$$;

-- Chamada pelo app depois que a pessoa cria a senha nova.
create or replace function public.senha_trocada()
returns void
language sql security definer
set search_path = public
as $$
  update public.perfis set troca_senha = false where id = auth.uid()
$$;

-- Cria o perfil automaticamente quando um usuário é criado no Supabase.
-- Começa como técnico, a não ser que a função de usuários diga outro papel.
create or replace function public.novo_usuario()
returns trigger
language plpgsql security definer
set search_path = public
as $$
declare
  v_papel text := coalesce(new.raw_user_meta_data ->> 'papel', 'tecnico');
begin
  if v_papel not in ('farmaceutico', 'tecnico', 'coordenacao') then
    v_papel := 'tecnico';
  end if;
  insert into public.perfis (id, nome, email, papel)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'nome'), ''), split_part(new.email, '@', 1)),
    new.email,
    v_papel
  )
  on conflict (id) do nothing;
  return new;
end
$$;

drop trigger if exists ao_criar_usuario on auth.users;
create trigger ao_criar_usuario
  after insert on auth.users
  for each row execute function public.novo_usuario();

-- Autoria: quem criou e quando é sempre definido pelo banco, nunca pelo app.
create or replace function public.paciente_autoria()
returns trigger
language plpgsql security definer
set search_path = public
as $$
begin
  if tg_op = 'INSERT' then
    new.criado_por := auth.uid();
    new.criado_em  := now();
  else
    new.criado_por := old.criado_por;
    new.criado_em  := old.criado_em;
  end if;
  new.atualizado_em := now();
  return new;
end
$$;

drop trigger if exists pacientes_autoria on public.pacientes;
create trigger pacientes_autoria
  before insert or update on public.pacientes
  for each row execute function public.paciente_autoria();

create or replace function public.medicamento_autoria()
returns trigger
language plpgsql security definer
set search_path = public
as $$
begin
  if tg_op = 'INSERT' then
    new.criado_por := auth.uid();
    new.criado_em  := now();
  else
    new.criado_por  := old.criado_por;
    new.criado_em   := old.criado_em;
    new.paciente_id := old.paciente_id;   -- um medicamento não muda de paciente
  end if;
  return new;
end
$$;

drop trigger if exists medicamentos_autoria on public.medicamentos;
create trigger medicamentos_autoria
  before insert or update on public.medicamentos
  for each row execute function public.medicamento_autoria();

create or replace function public.dose_autoria()
returns trigger
language plpgsql security definer
set search_path = public
as $$
begin
  new.registrado_por := auth.uid();
  new.registrado_em  := now();
  return new;
end
$$;

drop trigger if exists doses_autoria on public.doses;
create trigger doses_autoria
  before insert on public.doses
  for each row execute function public.dose_autoria();

-- No histórico, o nome e o papel de quem fez vêm do perfil, e a hora vem do
-- servidor. Só o farmacêutico, ao importar um backup, pode manter a data
-- original das ações antigas.
create or replace function public.historico_autoria()
returns trigger
language plpgsql security definer
set search_path = public
as $$
declare
  v_nome  text;
  v_papel text;
begin
  select nome, papel into v_nome, v_papel from public.perfis where id = auth.uid();
  new.usuario_id := auth.uid();
  if new.origem = 'importacao' and v_papel = 'farmaceutico' then
    new.em := coalesce(new.em, now());
    new.usuario_nome := 'importado por ' || v_nome;
  else
    new.origem := null;
    new.em := now();
    new.usuario_nome := v_nome || ' (' || public.rotulo_papel(v_papel) || ')';
  end if;
  return new;
end
$$;

drop trigger if exists historico_autoria on public.historico;
create trigger historico_autoria
  before insert on public.historico
  for each row execute function public.historico_autoria();

-- O técnico pode alterar fichas só de dois jeitos: aumentar os dias de um
-- medicamento (estender) e liberar o tratamento. Qualquer outra mudança
-- dele é recusada aqui, mesmo que alguém tente por fora da tela.
create or replace function public.limite_tecnico()
returns trigger
language plpgsql security definer
set search_path = public
as $$
begin
  if public.papel_atual() is distinct from 'tecnico' then
    return new;
  end if;
  if tg_table_name = 'medicamentos' then
    if new.dias <= old.dias
       or new.nome      is distinct from old.nome
       or new.posologia is distinct from old.posologia
       or new.inicio    is distinct from old.inicio
       or (new.suspenso and not old.suspenso) then
      raise exception 'Técnicos só podem estender o tempo de uso.' using errcode = '42501';
    end if;
  elsif tg_table_name = 'pacientes' then
    if not (old.status = 'ativo' and new.status = 'liberado'
            and old.excluido_em is null and new.excluido_em is null
            and new.nome         is not distinct from old.nome
            and new.dn           is not distinct from old.dn
            and new.internamento is not distinct from old.internamento) then
      raise exception 'Técnicos só podem liberar o tratamento.' using errcode = '42501';
    end if;
  end if;
  return new;
end
$$;

drop trigger if exists tecnico_limite on public.pacientes;
create trigger tecnico_limite
  before update on public.pacientes
  for each row execute function public.limite_tecnico();

drop trigger if exists tecnico_limite on public.medicamentos;
create trigger tecnico_limite
  before update on public.medicamentos
  for each row execute function public.limite_tecnico();

-- ---------------------------------------------------------------------
-- Regras de acesso (Row Level Security)
-- ---------------------------------------------------------------------

alter table public.perfis       enable row level security;
alter table public.pacientes    enable row level security;
alter table public.medicamentos enable row level security;
alter table public.doses        enable row level security;
alter table public.historico    enable row level security;

-- Quem não está logado não acessa nada.
revoke all on public.perfis, public.pacientes, public.medicamentos, public.doses, public.historico from anon;
grant select on public.perfis to authenticated;
grant select, insert, update, delete on public.pacientes, public.medicamentos, public.doses to authenticated;
grant select, insert on public.historico to authenticated;

-- A função de usuários usa a chave secreta (papel service_role). Nos projetos
-- novos do Supabase as tabelas não vêm liberadas automaticamente: libera aqui.
grant usage on schema public to service_role;
grant select, insert, update, delete on public.perfis, public.pacientes, public.medicamentos, public.doses, public.historico to service_role;
grant usage, select on all sequences in schema public to service_role;

revoke execute on function public.papel_atual()   from public, anon;
revoke execute on function public.senha_trocada() from public, anon;
grant  execute on function public.papel_atual()   to authenticated;
grant  execute on function public.senha_trocada() to authenticated;

-- perfis: todos os usuários ativos veem a equipe; mudanças só pela função
-- de usuários (que usa a chave de serviço).
drop policy if exists perfis_ler on public.perfis;
create policy perfis_ler on public.perfis for select to authenticated
  using (public.papel_atual() is not null);

-- pacientes
drop policy if exists pacientes_ler     on public.pacientes;
drop policy if exists pacientes_criar   on public.pacientes;
drop policy if exists pacientes_editar  on public.pacientes;
drop policy if exists pacientes_excluir on public.pacientes;
create policy pacientes_ler on public.pacientes for select to authenticated
  using (public.papel_atual() is not null);
create policy pacientes_criar on public.pacientes for insert to authenticated
  with check (public.papel_atual() in ('farmaceutico', 'tecnico')
              and status = 'ativo' and excluido_em is null);
create policy pacientes_editar on public.pacientes for update to authenticated
  using (public.papel_atual() in ('farmaceutico', 'tecnico'))
  with check (public.papel_atual() in ('farmaceutico', 'tecnico'));   -- técnico: só liberar (ver limite_tecnico)
create policy pacientes_excluir on public.pacientes for delete to authenticated
  using (public.papel_atual() = 'farmaceutico');

-- medicamentos
drop policy if exists medicamentos_ler     on public.medicamentos;
drop policy if exists medicamentos_criar   on public.medicamentos;
drop policy if exists medicamentos_editar  on public.medicamentos;
drop policy if exists medicamentos_excluir on public.medicamentos;
create policy medicamentos_ler on public.medicamentos for select to authenticated
  using (public.papel_atual() is not null);
create policy medicamentos_criar on public.medicamentos for insert to authenticated
  with check (public.papel_atual() in ('farmaceutico', 'tecnico'));
create policy medicamentos_editar on public.medicamentos for update to authenticated
  using (public.papel_atual() in ('farmaceutico', 'tecnico'))
  with check (public.papel_atual() in ('farmaceutico', 'tecnico'));   -- técnico: só estender (ver limite_tecnico)
create policy medicamentos_excluir on public.medicamentos for delete to authenticated
  using (public.papel_atual() = 'farmaceutico');

-- doses: técnico registra e apaga só as que ele mesmo registrou.
drop policy if exists doses_ler     on public.doses;
drop policy if exists doses_criar   on public.doses;
drop policy if exists doses_excluir on public.doses;
create policy doses_ler on public.doses for select to authenticated
  using (public.papel_atual() is not null);
create policy doses_criar on public.doses for insert to authenticated
  with check (public.papel_atual() in ('farmaceutico', 'tecnico'));
create policy doses_excluir on public.doses for delete to authenticated
  using (public.papel_atual() = 'farmaceutico'
         or (public.papel_atual() = 'tecnico' and registrado_por = auth.uid()));

-- histórico: lê quem está ativo; inclui quem pode alterar fichas.
drop policy if exists historico_ler   on public.historico;
drop policy if exists historico_criar on public.historico;
create policy historico_ler on public.historico for select to authenticated
  using (public.papel_atual() is not null);
create policy historico_criar on public.historico for insert to authenticated
  with check (public.papel_atual() in ('farmaceutico', 'tecnico'));

-- ---------------------------------------------------------------------
-- Atualização em tempo real (todo mundo vê as mudanças na hora)
-- ---------------------------------------------------------------------
do $$
declare t text;
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    foreach t in array array['pacientes', 'medicamentos', 'doses', 'historico'] loop
      if not exists (
        select 1 from pg_publication_tables
        where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t
      ) then
        execute format('alter publication supabase_realtime add table public.%I', t);
      end if;
    end loop;
  end if;
end
$$;
