import { createServerFn } from "@tanstack/react-start";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { generateObject } from "ai";
import { z } from "zod";

const Input = z.object({
  goals: z.string().trim().min(3).max(1200),
  length: z.enum(["Curto", "Médio", "Longo", "Extra longo"]).nullable(),
  photoDataUrl: z
    .string()
    .max(6_000_000)
    .regex(/^data:image\/(jpeg|png|webp);base64,/)
    .nullable(),
});

export type Consultation = {
  summary: string;
  recommendations: { service_id: string; reason: string }[];
  preparation: string[];
  questions_for_thais: string[];
};

/** Mesmo esquema JSON da versão anterior, agora como esquema zod do Gemini. */
const ConsultationSchema = z.object({
  summary: z.string().describe("2-3 frases acolhedoras sobre o cabelo e o objetivo da cliente."),
  recommendations: z
    .array(z.object({ service_id: z.string(), reason: z.string() }))
    .max(3),
  preparation: z.array(z.string()).max(5),
  questions_for_thais: z.array(z.string()).max(3),
});

function isRateLimited(error: unknown): boolean {
  const status =
    (error as { statusCode?: number })?.statusCode ??
    (error as { status?: number })?.status;
  if (status === 429) return true;
  const message = error instanceof Error ? error.message : String(error);
  return message.includes("429") || /RESOURCE_EXHAUSTED|rate limit|quota/i.test(message);
}

/** Público: consultoria capilar com IA. Não grava nada; a foto só é enviada ao modelo. */
export const hairConsultation = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => Input.parse(d))
  .handler(async ({ data }): Promise<Consultation> => {
    const apiKey = process.env["GEMINI_API_KEY_THAIS"];
    if (!apiKey) throw new Error("A consultoria está temporariamente indisponível.");
    const { SERVICES, salonKnowledge } = await import("@/lib/salon");
    const ids = SERVICES.map((s) => s.id);
    const prompt = `Você é a consultora virtual do STUDIO THAIS FREITAS (salão da Thaís Freitas de Oliveira). Analise ${data.photoDataUrl ? "a foto e " : ""}o objetivo da cliente e recomende de 1 a 3 serviços DO CARDÁPIO abaixo (use apenas estes service_id: ${ids.join(", ")}).
Também liste cuidados de preparo para o dia do atendimento (ex.: chegar com o cabelo sem finalizador, evitar química antes, trazer fotos de referência) e até 3 perguntas que a Thaís confirmará na avaliação.
Seja acolhedora, em português do Brasil, sem diagnósticos definitivos e sem citar preços (o Studio Thais Freitas não publica preços: o valor é combinado com a Thaís na avaliação). Nunca invente serviços, telefone ou informações.
Comprimento informado: ${data.length ?? "não informado"}.
Objetivo da cliente: """${data.goals}"""

${salonKnowledge()}

Retorne JSON.`;
    try {
      const google = createGoogleGenerativeAI({ apiKey });
      const photo = data.photoDataUrl?.match(/^data:(image\/(?:jpeg|png|webp));base64,(.+)$/);
      const { object } = await generateObject({
        model: google("gemini-3-flash-preview"),
        schema: ConsultationSchema,
        messages: [
          {
            role: "user",
            content: [
              { type: "text", text: prompt },
              ...(photo
                ? [{ type: "image" as const, image: Buffer.from(photo[2], "base64"), mediaType: photo[1] }]
                : []),
            ],
          },
        ],
      });
      const parsed = object as Consultation;
      parsed.recommendations = parsed.recommendations.filter((r) => ids.includes(r.service_id));
      return parsed;
    } catch (error) {
      console.error("hairConsultation gemini error", error);
      if (isRateLimited(error)) throw new Error("Muitas consultas agora. Tente novamente em instantes.");
      throw new Error("Não consegui analisar agora. Tente novamente.");
    }
  });
