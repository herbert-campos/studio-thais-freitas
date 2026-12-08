-- Studio Thais Freitas — RPC usada pelo BookingWizard (agendamento online).
-- No Studio D esta função foi criada à mão no SQL editor depois que o insert
-- direto com returning falhou por RLS; aqui ela já vai como migração para o
-- projeto novo nascer com ela. SECURITY DEFINER: o insert ignora o RLS, como
-- no Studio D. A função NÃO valida disponibilidade — o wizard e a Bia conferem
-- o horário livre antes de chamar.
create or replace function public.create_booking_online(
  p_client_name text,
  p_phone text,
  p_service text,
  p_variant text,
  p_price numeric,
  p_duration_min integer,
  p_booking_date date,
  p_booking_time text,
  p_answers jsonb,
  p_notes text,
  p_photo_path text
)
returns uuid
language sql
security definer
set search_path = public
as $$
  insert into public.bookings
    (client_name, phone, service, variant, price, duration_min, booking_date, booking_time, answers, notes, photo_path, channel, status)
  values
    (p_client_name, p_phone, p_service, p_variant, p_price, p_duration_min, p_booking_date, p_booking_time, coalesce(p_answers, '{}'::jsonb), p_notes, p_photo_path, 'online', 'pendente')
  returning id;
$$;

revoke all on function public.create_booking_online(text, text, text, text, numeric, integer, date, text, jsonb, text, text) from public;
grant execute on function public.create_booking_online(text, text, text, text, numeric, integer, date, text, jsonb, text, text) to anon, authenticated;
