import hero from "@/assets/thais/hero.jpg";
import progressiva from "@/assets/thais/progressiva.jpg";
import selagem from "@/assets/thais/selagem.jpg";
import botox from "@/assets/thais/botox.jpg";
import colorimetria from "@/assets/thais/colorimetria.jpg";
import terapia from "@/assets/thais/terapia-capilar.jpg";
import cronograma from "@/assets/thais/cronograma.jpg";
import dona from "@/assets/thais/dona-thais.jpg";

export type HairLength = "Curto" | "Médio" | "Longo" | "Extra longo";

/** `when`: a pergunta só aparece se outra resposta estiver entre os valores. */
export type Question = { id: string; label: string; options: string[]; when?: Record<string, string[]> };

type Answers = Record<string, string | null | undefined>;

export type Service = {
  id: string;
  name: string;
  category: string;
  short: string;
  highlights?: string[];
  image: string;
  duration: number; // minutos (base) — PLACEHOLDER: confirmar com a Thaís
  price: number; // sempre 0: o Studio Thais Freitas não publica preços ("Consultar valor")
  questions?: Question[];
  askPhoto?: boolean;
  /** Foto obrigatória conforme as respostas. */
  photoRequired?: (a: Answers) => boolean;
};

/** WhatsApp — PLACEHOLDER A CONFIRMAR: número retirado da ficha pública do
 *  "Studio Thais Freitas" (R. Antônio Pires dos Santos, Parque Doroteia), não
 *  lido direto do link wa.me da bio (truncado no print). Confirmar com a Thaís. */
export const WHATSAPP_NUMBER = "5511950939899";
export const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}`;
export const INSTAGRAM_HANDLE = "studio.thaisfreitashair";
export const INSTAGRAM_URL = `https://www.instagram.com/${INSTAGRAM_HANDLE}`;

export const SALON = {
  name: "Studio Thais Freitas",
  concept: "Alisamentos perfeitos e cabelo saudável no Parque Doroteia.",
  city: "São Paulo — SP",
  founder: "Thaís Freitas de Oliveira",
  founderRole: "Especialista em alisamentos · Progressiva, Selagem, Botox, Colorimetria e Terapia Capilar",
  /** Endereço — PLACEHOLDER: rua retirada da ficha pública; o NÚMERO não foi
   *  publicado. Confirmar número e complemento com a Thaís. */
  address: "R. Antônio Pires dos Santos · Parque Doroteia · São Paulo — SP",
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=R.+Ant%C3%B4nio+Pires+dos+Santos,+Parque+Doroteia,+S%C3%A3o+Paulo+-+SP",
  whatsapp: WHATSAPP_URL,
  instagram: INSTAGRAM_URL,
  team: [{ name: "Thaís Freitas de Oliveira", role: "Fundadora do Studio Thais Freitas · Especialista em alisamentos" }],
};

/** O Studio Thais Freitas não publica preços: o valor de cada serviço é consultado com a Thaís na avaliação. */
export const PRICE_NOTE =
  "Os valores são combinados com a Thaís na avaliação — o Studio Thais Freitas não publica preços no site: cada serviço tem o valor consultado.";
export const PRICE_LABEL = "Consultar valor";

/** Horário de funcionamento — PLACEHOLDER: retirado da ficha pública do salão.
 *  Confirmar com a Thaís (a quinta fecha mais cedo, 16h, segundo a ficha). */
export const HOURS_NOTE = "Terça e quarta 8h–18h · Quinta 8h–16h · Sexta e sábado 7h–19h (horário a confirmar com a Thaís).";

/** Horário por dia da semana (getDay(): 0 dom, 1 seg, ... 6 sáb). null = fechado. */
export const HOURS_BY_DAY: Record<number, [number, number] | null> = {
  0: null,
  1: null,
  2: [8, 18],
  3: [8, 18],
  4: [8, 16],
  5: [7, 19],
  6: [7, 19],
};

/** Durações por serviço (min) — PLACEHOLDER: confirmar com a Thaís. */
export const SERVICE_DURATIONS: Record<string, number> = {
  progressiva: 150,
  selagem: 120,
  botox: 90,
  colorimetria: 180,
  terapia: 90,
  cronograma: 120,
};

/* ---------- Perguntas de anamnese (THAIS_QUESTIONS) ---------- */
/** Cada pergunta lista os serviços em que aparece. O assistente e o agendamento usam esta lista. */
export type ThaisQuestion = Question & { services: string[] };

export const THAIS_QUESTIONS: ThaisQuestion[] = [
  {
    id: "objetivo",
    label: "Qual é o seu objetivo hoje no Studio Thais Freitas?",
    options: ["Cabelo liso e alinhado", "Cor e iluminação", "Tratamento e saúde dos fios", "Ainda não sei"],
    services: ["progressiva", "selagem", "botox", "colorimetria", "terapia", "cronograma"],
  },
  {
    id: "alisante_antes",
    label: "Você já fez progressiva ou alisante antes?",
    options: ["Nunca fiz", "Já fiz, uma vez", "Faço com frequência"],
    services: ["progressiva", "selagem"],
  },
  {
    id: "ultimo_alisamento",
    label: "Há quanto tempo foi seu último alisamento ou química?",
    options: ["Menos de 3 meses", "De 3 a 6 meses", "Mais de 6 meses", "Nunca fiz química"],
    services: ["progressiva", "selagem"],
  },
  {
    id: "quimica_recente",
    label: "Seu cabelo tem coloração ou descoloração nos últimos 6 meses?",
    options: ["Não, cabelo natural", "Coloração", "Descoloração / mechas", "Coloração e descoloração"],
    services: ["progressiva", "selagem", "botox", "colorimetria", "terapia"],
  },
  {
    id: "teste_mecha",
    label: "Você já fez teste de mecha?",
    options: ["Sim, e deu certo", "Sim, mas não deu certo", "Ainda não fiz"],
    services: ["progressiva", "colorimetria"],
  },
  {
    id: "comprimento",
    label: "Qual é o comprimento atual do seu cabelo?",
    options: ["Curto", "Médio", "Longo", "Extra longo"],
    services: ["progressiva", "selagem", "botox", "colorimetria", "terapia", "cronograma"],
  },
  {
    id: "chapinha",
    label: "Você usa chapinha ou secador com frequência?",
    options: ["Todos os dias", "Algumas vezes por semana", "Raramente", "Nunca"],
    services: ["progressiva", "selagem"],
  },
  {
    id: "tom",
    label: "Qual tom você deseja ou é manutenção?",
    options: ["Morena iluminada", "Loiro iluminado", "Ruivo / acobreado", "Correção de cor", "Manutenção do meu tom atual", "Ainda não sei"],
    services: ["colorimetria"],
  },
  {
    id: "estado_fios",
    label: "Como estão seus fios hoje?",
    options: ["Saudáveis", "Ressecados", "Quebradiços", "Com queda"],
    services: ["progressiva", "selagem", "botox", "colorimetria", "terapia", "cronograma"],
  },
  {
    id: "queda",
    label: "Seu cabelo está com queda?",
    options: ["Sim, bastante", "Um pouco", "Não"],
    services: ["terapia", "cronograma"],
  },
];

function questionsFor(serviceId: string): Question[] {
  return THAIS_QUESTIONS.filter((q) => q.services.includes(serviceId)).map(({ services: _s, ...q }) => q);
}

/** Rótulos legíveis das respostas para a ficha da cliente. */
export const ANSWER_LABELS: Record<string, string> = {
  objetivo: "Objetivo",
  alisante_antes: "Progressiva/alisante antes",
  ultimo_alisamento: "Último alisamento/química",
  quimica_recente: "Coloração/descoloração (6 meses)",
  teste_mecha: "Teste de mecha",
  comprimento: "Comprimento",
  chapinha: "Chapinha/secador",
  tom: "Tom desejado",
  estado_fios: "Estado dos fios",
  queda: "Queda",
};

export const CATEGORIES = ["Alisamento", "Cor e Iluminação", "Tratamento"] as const;

export const SERVICES: Service[] = [
  {
    id: "progressiva",
    name: "Progressiva",
    category: "Alisamento",
    short: "Liso alinhado, com brilho e movimento — sem frizz e sem volume excessivo.",
    highlights: ["Liso espelhado", "Sem frizz", "Brilho duradouro"],
    image: progressiva,
    duration: SERVICE_DURATIONS["progressiva"]!,
    price: 0,
    questions: questionsFor("progressiva"),
    askPhoto: true,
  },
  {
    id: "selagem",
    name: "Selagem",
    category: "Alisamento",
    short: "Selagem térmica que alinha os fios, sela as cutículas e devolve o brilho.",
    highlights: ["Alinhamento", "Brilho selado", "Fios disciplinados"],
    image: selagem,
    duration: SERVICE_DURATIONS["selagem"]!,
    price: 0,
    questions: questionsFor("selagem"),
    askPhoto: true,
  },
  {
    id: "botox",
    name: "Botox Capilar",
    category: "Tratamento",
    short: "Tratamento profundo para recuperar brilho, maciez e saúde dos fios.",
    highlights: ["Brilho e maciez", "Recuperação dos fios"],
    image: botox,
    duration: SERVICE_DURATIONS["botox"]!,
    price: 0,
    questions: questionsFor("botox"),
  },
  {
    id: "colorimetria",
    name: "Colorimetria",
    category: "Cor e Iluminação",
    short: "Cor personalizada para o seu tom — mechas, iluminação e correção de cor.",
    highlights: ["Cor personalizada", "Mechas e iluminação", "Correção de cor"],
    image: colorimetria,
    duration: SERVICE_DURATIONS["colorimetria"]!,
    price: 0,
    questions: questionsFor("colorimetria"),
    askPhoto: true,
  },
  {
    id: "terapia",
    name: "Terapia Capilar",
    category: "Tratamento",
    short: "Cuidado profundo do couro cabeludo e dos fios para um cabelo saudável e forte.",
    highlights: ["Saúde dos fios", "Couro cabeludo cuidado"],
    image: terapia,
    duration: SERVICE_DURATIONS["terapia"]!,
    price: 0,
    questions: questionsFor("terapia"),
  },
  {
    id: "cronograma",
    name: "Cronograma Capilar",
    category: "Tratamento",
    short: "Hidratação, nutrição e reconstrução na medida certa para o seu fio.",
    highlights: ["Hidratação", "Nutrição", "Reconstrução"],
    image: cronograma,
    duration: SERVICE_DURATIONS["cronograma"]!,
    price: 0,
    questions: questionsFor("cronograma"),
  },
];

/** Perguntas visíveis para as respostas atuais. */
export function visibleQuestions(s: Service, a: Answers) {
  return (s.questions ?? []).filter((q) => !q.when || Object.entries(q.when).every(([k, v]) => v.includes(a[k] ?? "")));
}

/** Mantém só as respostas das perguntas visíveis. */
export function cleanAnswers(s: Service, a: Record<string, string>) {
  const ids = new Set(visibleQuestions(s, a).map((q) => q.id));
  return Object.fromEntries(Object.entries(a).filter(([k]) => ids.has(k)));
}

export function photoRequired(s: Service, a: Answers) {
  return s.photoRequired?.(a) ?? false;
}

export const GALLERY = [
  { src: progressiva, alt: "Progressiva — liso alinhado com brilho", label: "Progressiva" },
  { src: selagem, alt: "Selagem — fios alinhados e selados", label: "Selagem" },
  { src: botox, alt: "Botox capilar — brilho e maciez", label: "Botox Capilar" },
  { src: colorimetria, alt: "Colorimetria — cor personalizada", label: "Colorimetria" },
  { src: terapia, alt: "Terapia capilar — cabelo saudável", label: "Terapia Capilar" },
  { src: cronograma, alt: "Cronograma capilar — hidratação e reconstrução", label: "Cronograma Capilar" },
];

export const PHOTOS = {
  retratoPerfil: dona,
  retratoDestaque: dona,
  dona,
  hero,
  progressiva,
  selagem,
  botox,
  colorimetria,
  terapia,
  cronograma,
};

/** O Studio Thais Freitas não publica preços: todo serviço vale 0 no sistema e mostra "Consultar valor". */
export function priceFor(s: Service, _answers?: Answers | string | null) {
  return { price: 0, duration: s.duration };
}

export function fromPrice(s: Service) {
  return s.price;
}

export const brl = (n: number) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
export const dur = (m: number) => (m >= 60 ? `${Math.floor(m / 60)}h${m % 60 ? String(m % 60).padStart(2, "0") : ""}` : `${m}min`);

/** Link do WhatsApp do Studio Thais Freitas, com mensagem pronta opcional. */
export function waLink(text?: string) {
  return text ? `${WHATSAPP_URL}?text=${encodeURIComponent(text)}` : WHATSAPP_URL;
}

/** Próximos dias com agenda (terça a sábado). */
/** Hora atual no fuso do salão (São Paulo), como Date com campos locais. */
export function salonNow(base = new Date()) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
      .formatToParts(base).map((x) => [x.type, x.value]),
  );
  return new Date(Number(p["year"]), Number(p["month"]) - 1, Number(p["day"]), Number(p["hour"]), Number(p["minute"]));
}

export function nextOpenDays(count = 10, now = salonNow()) {
  const days: Date[] = [];
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);
  // Hoje entra se for terça a sábado e ainda houver horário livre.
  if (d.getDay() !== 0 && d.getDay() !== 1 && slotsFor(d, [], 30, now).some((s) => s.free)) days.push(new Date(d));
  while (days.length < count) {
    d.setDate(d.getDate() + 1);
    const wd = d.getDay();
    if (wd !== 0 && wd !== 1) days.push(new Date(d));
  }
  return days;
}

/** Horário já reservado (pedido não cancelado). */
export type Busy = { time: string; duration: number };

const toMin = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return (h ?? 0) * 60 + (m ?? 0);
};

/**
 * Horários do dia conforme HOURS_BY_DAY (ter–sáb, horários variam por dia —
 * PLACEHOLDER, confirmar com a Thaís). Todos ficam livres, exceto os que
 * colidem com um atendimento já reservado (considerando a duração de ambos).
 */
export function slotsFor(date: Date, busy: Busy[] = [], duration = 30, now = salonNow()) {
  const hours = HOURS_BY_DAY[date.getDay()];
  if (!hours) return [];
  const [start, end] = hours;
  const isToday = isoDate(date) === isoDate(now);
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const out: { time: string; free: boolean }[] = [];
  for (let h = start; h <= end; h++) {
    for (const m of [0, 30]) {
      const time = `${String(h).padStart(2, "0")}:${m ? "30" : "00"}`;
      const s = toMin(time);
      const e = s + Math.max(30, duration);
      const clash = busy.some((b) => {
        const bs = toMin(b.time);
        return s < bs + Math.max(30, b.duration) && bs < e;
      });
      const past = isToday && s <= nowMin;
      out.push({ time, free: !clash && !past });
    }
  }
  return out;
}

export const isoDate = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export function salonKnowledge() {
  const svc = SERVICES.map((s) => {
    const q = s.questions?.map((x) => `${x.id} — ${x.label}: ${x.options.join(" / ")}`).join("; ");
    return `- [${s.category}] ${s.name} [id: ${s.id}] — ${s.short} Duração ~${dur(s.duration)}. Valor: CONSULTAR com a Thaís (nunca informe ou estime preços). Perguntas (respostas com estes ids e textos exatos): ${q ?? "nenhuma"}.`;
  }).join("\n");
  return `SALÃO: ${SALON.name} — ${SALON.concept}
Profissional: ${SALON.founder}, ${SALON.founderRole}.
Endereço: ${SALON.address}. Instagram: @${INSTAGRAM_HANDLE}. WhatsApp: ${WHATSAPP_NUMBER} (${WHATSAPP_URL}).
Horário de funcionamento: ${HOURS_NOTE}
Sobre: O Studio Thais Freitas é especialista em alisamentos no Parque Doroteia, em São Paulo. Progressiva, selagem, botox capilar, colorimetria e terapia capilar: cada atendimento começa com uma avaliação do seu fio, para um resultado bonito, saudável e só seu.
SERVIÇOS (todos com valor a consultar — NUNCA informe, estime ou invente preços; diga que o valor é combinado com a Thaís na avaliação):
${svc}
${PRICE_NOTE}
Informações que você NÃO tem (não invente): depoimentos, promoções, formas de pagamento. Para isso, oriente a falar com a Thaís pelo WhatsApp.`;
}
