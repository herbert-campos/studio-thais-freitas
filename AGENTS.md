# AGENTS.md — Studio Thais Freitas

Sistema standalone, modelo Studio D Cabelos (código-base copiado de
`~/workspace/studio-d-system/` e rebatizado — não do Kelly original, para
preservar as correções do Studio D: agendamento via RPC, Bia humanizada,
painel com 8 abas, waitlist, sem Mercado Pago). Publicar via Lovable →
Publicar alterações; nunca gastar créditos em edições por IA.

**Repo do GitHub conectado ao Lovable: a definir na importação.** Lição do
Studio D: a importação do Lovable cria a SUA PRÓPRIA cópia do repo e sincroniza
só com ela — os commits vão PARA A CÓPIA CRIADA, nunca para o repo de origem.
Anotar o nome exato da cópia aqui assim que a importação existir. O token
"Meu HCS" do GitHub NÃO cria repositórios (403) e só cobre os repos listados
nele — criar o repo no navegador com o login do Herbert e estender o token
para o repo novo (e depois para a cópia do Lovable) antes de subir o código
via API.

## Architecture
- Salon facts, services and anamnesis questions live only in `src/lib/salon.ts`
  (`SERVICES`, `THAIS_QUESTIONS`, `SERVICE_DURATIONS`, `HOURS_NOTE`,
  `HOURS_BY_DAY`); the AI prompt is generated from it so site and assistant
  never disagree.
- **No prices, no deposit.** Every service has `price: 0` and shows "Consultar valor".
  Bia never states or estimates prices. Bookings confirm directly — there is no
  payment step, no Mercado Pago code, no webhook. Do not reintroduce prices or
  a deposit without the owner confirming it.
- AI receptionist streams from `src/routes/api/chat.ts` (Google Gemini,
  model `gemini-3.5-flash-lite`, key from `GEMINI_API_KEY_THAIS` only — never
  fall back to another key; missing key returns "IA não configurada") with server
  tools that read slots and insert bookings. A chave ainda precisa ser criada
  (projeto Google Cloud novo, como foi feito para o Studio D) e salva como
  segredo no Lovable.
- Hair photos go to the private `hair-photos` bucket; the team page reads bookings
  and signed download links via a server function.
- Anamnesis questions use `when` + `visibleQuestions`; the photo step is optional
  (`askPhoto`, `photoRequired` is currently always false) — never hardcode
  prices or rules in components.
- Button-click metrics go to `cta_clicks` via `src/lib/track.ts` and store only a
  button id + timestamp (no personal data).
- Admin actions (list, status change, delete, signed photo URLs) are server functions
  in `src/lib/admin.functions.ts` that verify the admin role before using the admin client.
- Availability comes from real bookings + agenda blocks via the `busy_slots(date)`
  DB function (times + durations only, no personal data); `slotsFor(date, busy, duration)`
  blocks overlaps — never fake/random availability. Horários variam por dia
  (`HOURS_BY_DAY`: ter/qua 8h–18h, qui 8h–16h, sex/sáb 7h–19h, dom/seg fechado).
- Client ranking and "away" lists are computed in `src/lib/clients.ts` from bookings
  grouped by normalized phone; keep that logic pure and covered by `src/test/clients.test.ts`.
- Hair simulations use a separate server function and transient photos, never booking
  storage; shared style-to-service mapping keeps visual previews connected to existing
  catalog services.
- Hero é por FOTO (`HeroVideo` com `HERO_VIDEO_URL = ""` — sem vídeo por enquanto;
  o vídeo cinematográfico é um passo separado, não bloquear a publicação por ele).
- The Supabase migration set in `supabase/migrations/` is COMPLETE for a fresh
  project: `20261119000000_thais_baseline.sql` creates all tables, the `app_role`
  enum, `busy_slots`/`has_role`, RLS policies and the `hair-photos` bucket; the
  waitlist/salon_settings migrations and the Drizzle RLS-tightening migration apply
  on top. Write new additive SQL migrations on top of this set, never rewrite history.
- Placeholders to confirm with the owner (see README): WhatsApp (5511950939899,
  da ficha pública), número do endereço, horários, durações por serviço, nome
  oficial da marca ("Thais & Nati" no logo da parede), fotos geradas vs reais
  (ver `PHOTOS.md`).
