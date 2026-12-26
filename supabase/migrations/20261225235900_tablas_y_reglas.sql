-- Mesa de ayuda: tablas, permisos y reglas de seguridad.
-- Cada usuario ve solo lo suyo; el técnico ve todo.

create table public.perfiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nombre text not null check (char_length(btrim(nombre)) between 1 and 60),
  rol text not null default 'usuario' check (rol in ('usuario', 'tecnico')),
  creado_en timestamptz not null default now()
);

create table public.equipos (
  codigo text primary key check (codigo = upper(btrim(codigo)) and char_length(codigo) between 1 and 20),
  tipo text not null check (tipo in ('Computador', 'Portátil', 'Cámara')),
  lugar text not null check (char_length(btrim(lugar)) between 1 and 60),
  a_cargo_de text not null check (char_length(btrim(a_cargo_de)) between 1 and 60),
  creado_en timestamptz not null default now()
);

create table public.solicitudes (
  id bigint generated always as identity (start with 1001) primary key,
  titulo text not null check (char_length(btrim(titulo)) between 1 and 100),
  descripcion text not null check (char_length(btrim(descripcion)) between 1 and 1000),
  solicitante_id uuid not null default auth.uid() references public.perfiles (id) on delete cascade,
  equipo_codigo text references public.equipos (codigo) on update cascade on delete set null,
  prioridad text not null default 'media' check (prioridad in ('alta', 'media', 'baja')),
  estado text not null default 'abierta' check (estado in ('abierta', 'en_proceso', 'resuelta')),
  tecnico_id uuid references public.perfiles (id) on delete set null,
  creado_en timestamptz not null default now()
);

create index solicitudes_solicitante_idx on public.solicitudes (solicitante_id);
create index solicitudes_equipo_idx on public.solicitudes (equipo_codigo);
create index solicitudes_tecnico_idx on public.solicitudes (tecnico_id);

create table public.comentarios (
  id bigint generated always as identity primary key,
  solicitud_id bigint not null references public.solicitudes (id) on delete cascade,
  autor_id uuid not null default auth.uid() references public.perfiles (id) on delete cascade,
  texto text not null check (char_length(btrim(texto)) between 1 and 1000),
  creado_en timestamptz not null default now()
);

create index comentarios_solicitud_idx on public.comentarios (solicitud_id);
create index comentarios_autor_idx on public.comentarios (autor_id);

-- Funciones internas: el esquema "privado" no se expone en la API.
create schema privado;
grant usage on schema privado to authenticated;

create function privado.es_tecnico()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.perfiles where id = (select auth.uid()) and rol = 'tecnico'
  );
$$;

revoke execute on function privado.es_tecnico() from public;
grant execute on function privado.es_tecnico() to authenticated;

-- Al registrarse se crea el perfil. El rol nunca se toma de lo que envía el navegador.
create function privado.crear_perfil()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.perfiles (id, nombre)
  values (
    new.id,
    coalesce(nullif(left(btrim(new.raw_user_meta_data ->> 'nombre'), 60), ''), 'Sin nombre')
  );
  return new;
end;
$$;

revoke execute on function privado.crear_perfil() from public;

create trigger crear_perfil_al_registrarse
after insert on auth.users
for each row execute function privado.crear_perfil();

-- Quien cambia el estado queda a cargo, si nadie atendía la solicitud.
create function privado.asignar_tecnico()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.tecnico_id := coalesce(old.tecnico_id, (select auth.uid()));
  return new;
end;
$$;

revoke execute on function privado.asignar_tecnico() from public;

create trigger asignar_tecnico_al_cambiar_estado
before update of estado on public.solicitudes
for each row execute function privado.asignar_tecnico();

-- Permisos: sin cuenta no se puede nada; con cuenta, solo estas columnas.
revoke all on public.perfiles, public.equipos, public.solicitudes, public.comentarios from anon, authenticated;

grant select on public.perfiles, public.equipos, public.solicitudes, public.comentarios to authenticated;
grant insert (codigo, tipo, lugar, a_cargo_de) on public.equipos to authenticated;
grant insert (titulo, descripcion, equipo_codigo, prioridad) on public.solicitudes to authenticated;
grant update (estado) on public.solicitudes to authenticated;
grant insert (solicitud_id, texto) on public.comentarios to authenticated;

-- Reglas por fila.
alter table public.perfiles enable row level security;
alter table public.equipos enable row level security;
alter table public.solicitudes enable row level security;
alter table public.comentarios enable row level security;

create policy "Ver mi perfil, a los técnicos, y el técnico a todos"
on public.perfiles for select to authenticated
using (id = (select auth.uid()) or rol = 'tecnico' or (select privado.es_tecnico()));

create policy "Con cuenta se ven los equipos"
on public.equipos for select to authenticated
using (true);

create policy "El técnico agrega equipos"
on public.equipos for insert to authenticated
with check ((select privado.es_tecnico()));

create policy "Ver mis solicitudes, y el técnico todas"
on public.solicitudes for select to authenticated
using (solicitante_id = (select auth.uid()) or (select privado.es_tecnico()));

create policy "Crear solicitudes propias"
on public.solicitudes for insert to authenticated
with check (solicitante_id = (select auth.uid()));

create policy "El técnico cambia el estado"
on public.solicitudes for update to authenticated
using ((select privado.es_tecnico()))
with check ((select privado.es_tecnico()));

-- La consulta interna respeta las reglas de solicitudes: quien no ve la solicitud, no ve sus respuestas.
create policy "Ver respuestas de solicitudes visibles"
on public.comentarios for select to authenticated
using (exists (select 1 from public.solicitudes s where s.id = solicitud_id));

create policy "Responder solicitudes visibles y sin resolver"
on public.comentarios for insert to authenticated
with check (
  autor_id = (select auth.uid())
  and exists (select 1 from public.solicitudes s where s.id = solicitud_id and s.estado <> 'resuelta')
);
