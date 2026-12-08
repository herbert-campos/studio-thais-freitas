import { describe, expect, it } from "vitest";
import { HOURS_BY_DAY, PRICE_LABEL, SALON, SERVICE_DURATIONS, SERVICES, THAIS_QUESTIONS, nextOpenDays, photoRequired, priceFor, slotsFor, visibleQuestions } from "@/lib/salon";

const svc = (id: string) => SERVICES.find((s) => s.id === id)!;

describe("Studio Thais Freitas — sem preços publicados", () => {
  it("tem os 6 serviços do Studio Thais Freitas", () => {
    expect(SERVICES.map((s) => s.id)).toEqual([
      "progressiva", "selagem", "botox", "colorimetria", "terapia", "cronograma",
    ]);
  });
  it("nenhum serviço tem preço: priceFor é 0 e o rótulo é Consultar valor", () => {
    for (const s of SERVICES) {
      expect(s.price).toBe(0);
      expect(priceFor(s, {}).price).toBe(0);
    }
    expect(PRICE_LABEL).toBe("Consultar valor");
  });
  it("durações placeholder vêm do SERVICE_DURATIONS", () => {
    expect(SERVICE_DURATIONS).toEqual({
      progressiva: 150, selagem: 120, botox: 90,
      colorimetria: 180, terapia: 90, cronograma: 120,
    });
    for (const s of SERVICES) expect(s.duration).toBe(SERVICE_DURATIONS[s.id]);
    expect(priceFor(svc("progressiva"), {}).duration).toBe(150);
    expect(priceFor(svc("botox"), {}).duration).toBe(90);
  });
  it("salão é o Studio Thais Freitas, da Thaís", () => {
    expect(SALON.name).toBe("Studio Thais Freitas");
    expect(SALON.founder).toBe("Thaís Freitas de Oliveira");
    expect(SALON.address).toContain("R. Antônio Pires dos Santos");
  });
});

describe("Studio Thais Freitas — perguntas de anamnese", () => {
  it("objetivo é a primeira pergunta de todos os serviços", () => {
    for (const id of ["progressiva", "selagem", "botox", "colorimetria", "terapia", "cronograma"]) {
      expect(visibleQuestions(svc(id), {}).map((q) => q.id)[0]).toBe("objetivo");
    }
    expect(visibleQuestions(svc("botox"), {}).map((q) => q.id)).toEqual(["objetivo", "quimica_recente", "comprimento", "estado_fios"]);
    expect(visibleQuestions(svc("terapia"), {}).map((q) => q.id)).toEqual(["objetivo", "quimica_recente", "comprimento", "estado_fios", "queda"]);
  });
  it("progressiva pergunta sobre alisante anterior, último alisamento e química", () => {
    const ids = visibleQuestions(svc("progressiva"), {}).map((q) => q.id);
    expect(ids).toEqual(["objetivo", "alisante_antes", "ultimo_alisamento", "quimica_recente", "teste_mecha", "comprimento", "chapinha", "estado_fios"]);
  });
  it("tom só aparece em colorimetria e queda só em terapia e cronograma", () => {
    expect(THAIS_QUESTIONS.find((q) => q.id === "tom")!.services).toEqual(["colorimetria"]);
    expect(THAIS_QUESTIONS.find((q) => q.id === "queda")!.services).toEqual(["terapia", "cronograma"]);
    expect(visibleQuestions(svc("progressiva"), {}).map((q) => q.id)).not.toContain("tom");
  });
  it("nenhuma pergunta exige foto obrigatória", () => {
    for (const s of SERVICES) expect(photoRequired(s, {})).toBe(false);
  });
});

describe("Studio Thais Freitas — agenda ter–sáb", () => {
  it("abre terça a sábado e fecha domingo e segunda", () => {
    const days = nextOpenDays(10, new Date(2026, 10, 9, 9, 0)); // segunda 09/11
    expect(days[0]!.getDay()).toBe(2); // terça
    expect(days.every((d) => d.getDay() !== 0 && d.getDay() !== 1)).toBe(true);
  });
  it("grade de terça vai das 8h às 18h30", () => {
    const slots = slotsFor(new Date(2026, 10, 10), [], 30, new Date(2026, 10, 10, 8, 0));
    expect(slots[0]!.time).toBe("08:00");
    expect(slots.at(-1)!.time).toBe("18:30");
    expect(slots.find((s) => s.time === "07:00")).toBeUndefined();
  });
  it("grade de quinta fecha mais cedo e de sexta começa às 7h", () => {
    const thu = slotsFor(new Date(2026, 10, 12), [], 30, new Date(2026, 10, 12, 8, 0));
    expect(thu.at(-1)!.time).toBe("16:30");
    const fri = slotsFor(new Date(2026, 10, 13), [], 30, new Date(2026, 10, 13, 6, 0));
    expect(fri[0]!.time).toBe("07:00");
    expect(fri.at(-1)!.time).toBe("19:30");
  });
  it("domingo não tem grade", () => {
    expect(HOURS_BY_DAY[0]).toBeNull();
    expect(slotsFor(new Date(2026, 10, 8), [], 30, new Date(2026, 10, 8, 8, 0))).toEqual([]);
  });
});
