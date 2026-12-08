/**
 * Relatório local de erros de runtime (console). O Studio Thais Freitas não envia
 * erros para nenhum serviço externo: o erro só é registrado no console
 * do navegador/servidor para depuração.
 */
export function reportError(error: unknown, context: Record<string, unknown> = {}) {
  if (typeof console !== "undefined") {
    console.error("[Studio Thais Freitas] erro capturado", error, context);
  }
}
