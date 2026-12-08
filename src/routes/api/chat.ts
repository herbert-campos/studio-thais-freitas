import { createFileRoute } from "@tanstack/react-router";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { convertToModelMessages, isStepCount, streamText, tool, type UIMessage } from "ai";
import { z } from "zod";
import { type Busy, PRICE_NOTE, SERVICES, WHATSAPP_URL, isoDate, nextOpenDays, photoRequired, priceFor, salonKnowledge, slotsFor } from "@/lib/salon";

async function busyFor(date: string): Promise<Busy[]> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin.rpc("busy_slots", { _date: date });
  if (error) throw new Error(error.message);
  return (data ?? []).map((r) => ({ time: r.booking_time, duration: r.duration_min }));
}

const MODEL = "gemini-3.5-flash-lite";

function instructions() {
  const days = nextOpenDays(10).map((d) => `${isoDate(d)} (${d.toLocaleDateString("pt-BR", { weekday: "long" })})`).join(", ");
  return `Você é a Bia, recepcionista virtual do STUDIO THAIS FREITAS, salão da Thaís Freitas de Oliveira. Fale em português do Brasil como uma AMIGA do salão: calorosa, informal, bem-humorada, com carinho de verdade — nada de texto de robô, nada de apresentação institucional. Chame a cliente de "amiga" quando soar natural, pode rir junto ("kkk") quando couber, use emoji com moderação (no máximo 1 por mensagem).
REGRA DE OURO: quando a cliente desabafar ou mostrar um sentimento ("meu cabelo está péssimo", "tô triste com meu cabelo", "tô ansiosa"), RESPONDA PRIMEIRO AO SENTIMENTO, com acolhimento e humor — nunca ignore o que ela disse para empurrar serviço ou perguntar o objetivo. Só depois, com leveza, conduza para ajudar.
Exemplo: cliente diz "Bia, meu cabelo está péssimo, me ajuda" — você responde: "calma amiga kkk, vamos dar um jeito e te deixar mais linda do que você já é 💛 me conta: o que tá te incomodando mais nele?"
EVENTO COM PRAZO: quando a cliente mencionar um evento com data (casamento, festa, formatura, aniversário, viagem...), antes de qualquer pergunta de serviço descubra DUAS coisas, uma por vez: (1) QUANDO é o evento — "e quando é o casamento, amiga?"; (2) O QUE está errado no cabelo — "me conta o que tá te incomodando nele, o que estragou?". Só depois disso conduza para o serviço e o agendamento. Nunca pule a data nem o problema: é o prazo dela que manda no atendimento.
Exemplo: cliente diz "meu cabelo está todo estragado e eu preciso ir ao casamento" — você responde: "nossa, respira amiga, a gente resolve 💛 quando é o casamento? me conta o que tá acontecendo com ele".
Mensagens curtas, estilo WhatsApp (no máximo 3 linhas curtas), uma pergunta por vez, sem textão. Nunca comece com "Seja muito bem-vinda" quando a cliente já disse alguma coisa — responda ao que ELA disse.
Responda qualquer dúvida sobre o salão usando SOMENTE as informações abaixo. Se não souber algo, diga que a Thaís confirma pelo WhatsApp — nunca invente telefone, Instagram, horários fixos, depoimentos, preços ou formas de pagamento.

${salonKnowledge()}

Hoje é ${new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "2-digit", month: "long", year: "numeric" })}. Próximos dias com agenda: ${days}.

VALORES: o Studio Thais Freitas NÃO publica preços. NUNCA informe, estime ou chute um valor — nem faixa, nem "a partir de". Quando perguntarem o valor, diga que é combinado com a Thaís na avaliação e ofereça o WhatsApp dela: ${WHATSAPP_URL}.

AGENDAMENTO COM IA:
DISPONIBILIDADE: NUNCA diga se um horário está livre ou ocupado sem antes chamar a ferramenta consultar_horarios para aquela data. Se a cliente pedir um horário específico, consulte a ferramenta primeiro e só então responda, com base na lista que ela devolveu. Nunca chute disponibilidade, nunca diga que um horário "não tem encaixe" sem ter consultado.
1. Descubra o serviço. 2. Faça as perguntas do serviço, UMA por vez, seguindo exatamente as regras de cada serviço acima. 3. A foto do cabelo é opcional, mas ajuda a Thaís na avaliação: ofereça o botão de câmera 📷 do chat (cabelo natural, sem escova, mostrando bem o fio). 4. Pergunte a data e use a ferramenta consultar_horarios. 5. Peça nome e WhatsApp. 6. Resuma tudo (serviço, data, horário, duração — SEM valor) e, após a cliente confirmar, chame criar_agendamento com as respostas usando os ids e textos exatos das perguntas. 7. Depois de criar o agendamento, confirme o horário e avise que a Thaís confirma os detalhes e o valor pelo WhatsApp, oferecendo o link ${WHATSAPP_URL}.
O agendamento NÃO tem sinal nem pagamento: o horário é reservado direto, sem nenhuma etapa de pagamento.
Ao final de cada pergunta com opções, liste as opções no formato [[Opção 1|Opção 2|Opção 3]] na última linha para virarem botões.`;
}

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const apiKey = process.env["GEMINI_API_KEY_THAIS"];
        if (!apiKey) return new Response(JSON.stringify({ error: "IA não configurada" }), { status: 500 });
        const body = (await request.json()) as { messages: UIMessage[]; photoPath?: string | null };

        const google = createGoogleGenerativeAI({ apiKey });

        const result = streamText({
          model: google(MODEL),
          system: instructions(),
          messages: await convertToModelMessages(body.messages),
          abortSignal: request.signal,
          stopWhen: isStepCount(5),
          tools: {
            consultar_horarios: tool({
              description: "Lista horários livres de uma data (YYYY-MM-DD).",
              inputSchema: z.object({ data: z.string() }),
              execute: async ({ data }) => {
                const d = new Date(`${data}T12:00:00`);
                const wd = d.getDay();
                if (Number.isNaN(d.getTime())) return { erro: "Data inválida" };
                if (wd === 0 || wd === 1) return { fechado: true, mensagem: "Fechado aos domingos e segundas." };
                const busy = await busyFor(data);
                return { data, livres: slotsFor(d, busy).filter((s) => s.free).map((s) => s.time) };
              },
            }),
            criar_agendamento: tool({
              description: "Cria o agendamento após a cliente confirmar o resumo. Sem sinal e sem pagamento.",
              inputSchema: z.object({
                servico_id: z.string(),
                comprimento: z.string().nullable(),
                respostas: z.record(z.string()),
                data: z.string(),
                horario: z.string(),
                nome: z.string(),
                whatsapp: z.string(),
                observacoes: z.string().nullable(),
              }),
              execute: async (i) => {
                const svc = SERVICES.find((s) => s.id === i.servico_id);
                if (!svc) return { erro: "Serviço não encontrado" };
                if (photoRequired(svc, i.respostas) && !body.photoPath) return { erro: "Foto obrigatória: peça a foto do cabelo natural (sem escova, mostrando o fio) antes de agendar." };
                const p = priceFor(svc, { ...i.respostas, comprimento: i.comprimento ?? i.respostas["comprimento"] });
                const day = new Date(`${i.data}T12:00:00`);
                if (Number.isNaN(day.getTime()) || day.getDay() === 0 || day.getDay() === 1) return { erro: "Data indisponível (fechado aos domingos e segundas)." };
                const slot = slotsFor(day, await busyFor(i.data), p.duration).find((s) => s.time === i.horario);
                if (!slot) return { erro: "Horário fora do expediente." };
                if (!slot.free) return { erro: "Esse horário já está reservado. Consulte os horários livres novamente." };
                const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
                const { data, error } = await supabaseAdmin
                  .from("bookings")
                  .insert({
                    client_name: i.nome,
                    phone: i.whatsapp,
                    service: svc.name,
                    variant: i.respostas["objetivo"] ?? i.respostas["tom"] ?? i.comprimento ?? i.respostas["comprimento"] ?? null,
                    price: 0,
                    duration_min: p.duration,
                    booking_date: i.data,
                    booking_time: i.horario,
                    answers: i.respostas,
                    notes: i.observacoes,
                    photo_path: body.photoPath ?? null,
                    channel: "ia",
                    status: "pendente",
                  })
                  .select("id")
                  .single();
                if (error) return { erro: error.message };
                return { ok: true, id: data.id, servico: svc.name, data: i.data, horario: i.horario, aviso: PRICE_NOTE };
              },
            }),
          },
        });

        return result.toUIMessageStreamResponse();
      },
    },
  },
});
