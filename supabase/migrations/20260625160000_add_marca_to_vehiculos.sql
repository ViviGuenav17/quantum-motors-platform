-- Se agrega "marca" (ej. "Tuki", "Honda", etc. — descubierto al revisar
-- el formato real de orden de mantenimiento de Quantum Motors, que la
-- pide junto a modelo/año/placa).

alter table public.vehiculos add column marca text;

comment on column public.vehiculos.marca is
  'Marca del vehículo. Agregada tras revisar el formato real de orden de mantenimiento.';
