import { firstName, waDigits } from "./waitlist";

/** Pós-atendimento (Frente 2): mensagem pronta para pedir avaliação no Google. */

export const GOOGLE_REVIEW_LINK_KEY = "google_review_link";

/**
 * Mensagem de agradecimento + pedido de avaliação + convite para mandar a
 * foto do resultado. Sem link configurado, a mensagem sai sem ele.
 */
export function reviewMessage(name: string, googleReviewLink: string): string {
  const link = googleReviewLink.trim();
  const invite = "Se puder, deixa sua avaliação no Google pra ajudar outras clientes a encontrarem a gente";
  const withLink = link ? `${invite}: ${link}.` : `${invite}.`;
  return `Oi, ${firstName(name)}! Obrigada por ter vindo ao salão 💇‍♀️ ${withLink} E manda a foto do resultado pra gente? Adoramos ver! 📸`;
}

/** Link wa.me da cliente com a mensagem de avaliação pronta. */
export function reviewWaLink(name: string, phone: string, googleReviewLink: string): string {
  return `https://wa.me/${waDigits(phone)}?text=${encodeURIComponent(reviewMessage(name, googleReviewLink))}`;
}
