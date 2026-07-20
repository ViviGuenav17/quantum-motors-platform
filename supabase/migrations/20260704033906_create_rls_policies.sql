-- =============================================
-- HELPER FUNCTION
-- Evita repetir la subconsulta a trabajadores
-- en cada política — más limpio y más eficiente
-- =============================================
create or replace function public.get_rol_actual()
returns text
language sql
security definer
stable
as $$
  select rol
  from public.trabajadores
  where auth_user_id = auth.uid()
$$;

-- =============================================
-- CLIENTES
-- =============================================
alter table public.clientes enable row level security;

create policy "administrador_full_clientes"
on public.clientes
for all
to authenticated
using (public.get_rol_actual() = 'administrador')
with check (public.get_rol_actual() = 'administrador');

create policy "mecanico_read_clientes"
on public.clientes
for select
to authenticated
using (public.get_rol_actual() = 'mecanico');

-- =============================================
-- VEHICULOS
-- =============================================
alter table public.vehiculos enable row level security;

create policy "administrador_full_vehiculos"
on public.vehiculos
for all
to authenticated
using (public.get_rol_actual() = 'administrador')
with check (public.get_rol_actual() = 'administrador');

create policy "mecanico_read_vehiculos"
on public.vehiculos
for select
to authenticated
using (public.get_rol_actual() = 'mecanico');

-- =============================================
-- TRABAJADORES
-- =============================================
alter table public.trabajadores enable row level security;

create policy "administrador_full_trabajadores"
on public.trabajadores
for all
to authenticated
using (public.get_rol_actual() = 'administrador')
with check (public.get_rol_actual() = 'administrador');

create policy "mecanico_read_own_trabajador"
on public.trabajadores
for select
to authenticated
using (auth_user_id = auth.uid());

-- =============================================
-- COMPONENTES
-- =============================================
alter table public.componentes enable row level security;

create policy "administrador_full_componentes"
on public.componentes
for all
to authenticated
using (public.get_rol_actual() = 'administrador')
with check (public.get_rol_actual() = 'administrador');

create policy "mecanico_read_componentes"
on public.componentes
for select
to authenticated
using (public.get_rol_actual() = 'mecanico');

-- =============================================
-- REPUESTOS
-- =============================================
alter table public.repuestos enable row level security;

create policy "administrador_full_repuestos"
on public.repuestos
for all
to authenticated
using (public.get_rol_actual() = 'administrador')
with check (public.get_rol_actual() = 'administrador');

create policy "mecanico_read_repuestos"
on public.repuestos
for select
to authenticated
using (public.get_rol_actual() = 'mecanico');

-- =============================================
-- CONFIGURACION_AGENDA
-- =============================================
alter table public.configuracion_agenda enable row level security;

create policy "administrador_full_configuracion_agenda"
on public.configuracion_agenda
for all
to authenticated
using (public.get_rol_actual() = 'administrador')
with check (public.get_rol_actual() = 'administrador');

-- =============================================
-- AGENDA_DIA
-- =============================================
alter table public.agenda_dia enable row level security;

create policy "administrador_full_agenda_dia"
on public.agenda_dia
for all
to authenticated
using (public.get_rol_actual() = 'administrador')
with check (public.get_rol_actual() = 'administrador');

create policy "mecanico_read_agenda_dia"
on public.agenda_dia
for select
to authenticated
using (public.get_rol_actual() = 'mecanico');

-- =============================================
-- EXCEPCIONES_AGENDA
-- =============================================
alter table public.excepciones_agenda enable row level security;

create policy "administrador_full_excepciones_agenda"
on public.excepciones_agenda
for all
to authenticated
using (public.get_rol_actual() = 'administrador')
with check (public.get_rol_actual() = 'administrador');

-- =============================================
-- TOKENS_AGENDAMIENTO
-- El rol anon necesita leer el token para
-- validarlo en /agendar — sin exponer otros tokens
-- =============================================
alter table public.tokens_agendamiento enable row level security;

create policy "administrador_full_tokens"
on public.tokens_agendamiento
for all
to authenticated
using (public.get_rol_actual() = 'administrador')
with check (public.get_rol_actual() = 'administrador');

create policy "anon_read_token_valido"
on public.tokens_agendamiento
for select
to anon
using (
  usado = false
  and expira_at > now()
);

-- =============================================
-- SOLICITUDES_MANTENIMIENTO
-- anon puede INSERT (viene de /agendar)
-- =============================================
alter table public.solicitudes_mantenimiento enable row level security;

create policy "administrador_full_solicitudes"
on public.solicitudes_mantenimiento
for all
to authenticated
using (public.get_rol_actual() = 'administrador')
with check (public.get_rol_actual() = 'administrador');

create policy "mecanico_read_solicitudes"
on public.solicitudes_mantenimiento
for select
to authenticated
using (public.get_rol_actual() = 'mecanico');

create policy "anon_insert_solicitud"
on public.solicitudes_mantenimiento
for insert
to anon
with check (
  exists (
    select 1 from public.tokens_agendamiento
    where id = token_id
      and usado = false
      and expira_at > now()
  )
);

-- =============================================
-- MANTENIMIENTOS
-- =============================================
alter table public.mantenimientos enable row level security;

create policy "administrador_full_mantenimientos"
on public.mantenimientos
for all
to authenticated
using (public.get_rol_actual() = 'administrador')
with check (public.get_rol_actual() = 'administrador');

create policy "mecanico_read_own_mantenimientos"
on public.mantenimientos
for select
to authenticated
using (
  public.get_rol_actual() = 'mecanico'
  and mecanico_id = (
    select id from public.trabajadores
    where auth_user_id = auth.uid()
  )
);

create policy "mecanico_update_own_mantenimientos"
on public.mantenimientos
for update
to authenticated
using (
  public.get_rol_actual() = 'mecanico'
  and mecanico_id = (
    select id from public.trabajadores
    where auth_user_id = auth.uid()
  )
)
with check (
  public.get_rol_actual() = 'mecanico'
  and mecanico_id = (
    select id from public.trabajadores
    where auth_user_id = auth.uid()
  )
);

-- =============================================
-- TRABAJOS_MANTENIMIENTO
-- =============================================
alter table public.trabajos_mantenimiento enable row level security;

create policy "administrador_full_trabajos"
on public.trabajos_mantenimiento
for all
to authenticated
using (public.get_rol_actual() = 'administrador')
with check (public.get_rol_actual() = 'administrador');

create policy "mecanico_all_own_trabajos"
on public.trabajos_mantenimiento
for all
to authenticated
using (
  public.get_rol_actual() = 'mecanico'
  and mecanico_id = (
    select id from public.trabajadores
    where auth_user_id = auth.uid()
  )
)
with check (
  public.get_rol_actual() = 'mecanico'
  and mecanico_id = (
    select id from public.trabajadores
    where auth_user_id = auth.uid()
  )
);

-- =============================================
-- FOTOS_MANTENIMIENTO
-- =============================================
alter table public.fotos_mantenimiento enable row level security;

create policy "administrador_full_fotos"
on public.fotos_mantenimiento
for all
to authenticated
using (public.get_rol_actual() = 'administrador')
with check (public.get_rol_actual() = 'administrador');

create policy "mecanico_all_own_fotos"
on public.fotos_mantenimiento
for all
to authenticated
using (
  public.get_rol_actual() = 'mecanico'
  and subido_por = (
    select id from public.trabajadores
    where auth_user_id = auth.uid()
  )
)
with check (
  public.get_rol_actual() = 'mecanico'
  and subido_por = (
    select id from public.trabajadores
    where auth_user_id = auth.uid()
  )
);