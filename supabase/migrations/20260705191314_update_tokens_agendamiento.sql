alter table public.tokens_agendamiento
  alter column cliente_id drop not null,
  alter column vehiculo_id drop not null;

comment on table public.tokens_agendamiento is
  'Tokens de acceso aleatorios para el formulario público /agendar.
   El token es solo una llave de acceso — no identifica al cliente.
   El cliente se identifica en el formulario por VIN del vehículo.
   Generados por el sistema, enviados por WhatsApp u otro medio.';