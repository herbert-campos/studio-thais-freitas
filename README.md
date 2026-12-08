# Studio Thais Freitas — sistema de agendamento

Sistema standalone do **Studio Thais Freitas** (Thaís Freitas de Oliveira, Parque Doroteia, São Paulo — SP):
site + agendamento online + assistente de IA (Bia) + painel da dona + lista de espera.
TanStack Start + Supabase + Gemini. Sem Lovable, sem Mercado Pago, sem preços publicados.
Modelo dark: preto e dourado. Hero por FOTO (o vídeo cinematográfico é um passo separado).

## O salão

- **Studio Thais Freitas** — R. Antônio Pires dos Santos · Parque Doroteia · São Paulo — SP (número a confirmar)
- **Dona:** Thaís Freitas de Oliveira
- **WhatsApp:** 5511950939899 (a confirmar — retirado da ficha pública, não do link wa.me da bio) · **Instagram:** @studio.thaisfreitashair
- **Especialidades:** Progressiva · Selagem · Botox Capilar · Colorimetria · Terapia Capilar · Cronograma Capilar
- **Valores: o Studio Thais Freitas NÃO publica preços.** Todo serviço mostra "Consultar valor";
  o valor é combinado com a Thaís na avaliação. A Bia nunca informa ou estima preços.
- **Sem sinal, sem pagamento:** o agendamento confirma direto, sem nenhuma etapa de pagamento.

## Fatos do salão (fonte única: `src/lib/salon.ts`)

Serviços, perguntas de anamnese (`THAIS_QUESTIONS`), horários e textos da Bia
vivem só em `src/lib/salon.ts`; o prompt da IA é gerado a partir dele, para o site
e a assistente nunca divergirem.

## Desenvolvimento

```sh
bun install
bun run dev      # vite dev
bun run build    # vite build
bun run test     # vitest run
```

## Variáveis de ambiente (nomes — nunca commitar valores)

Copie `.env.example` para `.env` e preencha no servidor de deploy:

- `VITE_SUPABASE_URL` / `VITE_SUPABASE_PUBLISHABLE_KEY` — Supabase (cliente)
- `SUPABASE_URL` / `SUPABASE_PUBLISHABLE_KEY` / `SUPABASE_SERVICE_ROLE_KEY` — Supabase (servidor)
- `GEMINI_API_KEY_THAIS` — chave Gemini dedicada ao Studio Thais Freitas (Bia, consultoria e simulação).
  Sem ela a IA responde "IA não configurada". Não há fallback para nenhuma outra chave.

## Banco de dados (Supabase — projeto NOVO)

1. Crie um projeto Supabase novo para o Studio Thais Freitas (não reutilizar o de outro salão).
2. Aplique as migrações em `supabase/migrations/`, nesta ordem:
   - `20261119000000_thais_baseline.sql` — tabelas (`bookings`, `agenda_blocks`,
     `waitlist`, `salon_settings`, `cta_clicks`, `user_roles`), enum `app_role`,
     funções `busy_slots` e `has_role`, RLS e o bucket privado `hair-photos`.
   - `20261120180000_waitlist.sql` — lista de espera.
   - `20261120190000_salon_settings.sql` — configurações do salão.
   - `20261120193000_create_booking_online.sql` — RPC `create_booking_online`
     (SECURITY DEFINER) usada pelo wizard de agendamento — sem ela o
     agendamento online falha por RLS (lição do Studio D).
   - `drizzle/migrations/0000_tighten_public_submissions.sql` — reforço das
     políticas de envio público (agendamento e upload de foto).
3. Atualize `supabase/config.toml` com o `project_id` do projeto novo.

## Acesso da dona (depois do deploy — passo separado)

1. Crie o usuário da Thaís em **Authentication → Users** no dashboard do Supabase.
2. Conceda o papel admin a esse usuário (SQL no dashboard):
   `insert into public.user_roles (user_id, role) values ('<uuid-do-usuario>', 'admin');`
3. A dona entra em `/auth` com e-mail e senha. Não há usuário ou senha embutidos no código.

## Placeholders — confirmar com a Thaís

- **WhatsApp:** 5511950939899 — retirado da ficha pública; confirmar se é o número da bio.
- **Endereço:** R. Antônio Pires dos Santos, Parque Doroteia — o NÚMERO não foi publicado; confirmar.
- **Horário de funcionamento:** ter e qua 8h–18h · qui 8h–16h · sex e sáb 7h–19h (retirado da ficha pública; ver `HOURS_NOTE` em `src/lib/salon.ts`).
- **Durações:** progressiva 150, selagem 120, botox 90, colorimetria 180, terapia 90,
  cronograma 120 min (ver `SERVICE_DURATIONS` em `src/lib/salon.ts`).
- **Fotos:** ver `PHOTOS.md` — quais são reais (Instagram) e quais foram geradas; trocar as geradas por fotos reais assim que a Thaís enviar.
- **Nome da marca:** o perfil é "Studio Thais Freitas hair" e o logo da parede lê "T&N — Thais & Nati STUDIO"; o site usa "Studio Thais Freitas" — confirmar com ela se o nome oficial é outro.
