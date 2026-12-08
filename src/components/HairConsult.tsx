import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { CalendarHeart, CheckCircle2, Loader2, Sparkles, Wand2 } from "lucide-react";
import { PhotoPicker } from "./PhotoPicker";
import { PriceNote } from "./PriceNote";
import { hairConsultation, type Consultation } from "@/lib/consult.functions";
import { PRICE_LABEL, SERVICES } from "@/lib/salon";
import { track } from "@/lib/track";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { HairSimulation } from "./HairSimulation";

/** Reduz a foto para no máximo 1280px antes de enviar (mantém as cores originais). */
async function toJpegDataUrl(file: File) {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, 1280 / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * scale);
  c.height = Math.round(bmp.height * scale);
  const context = c.getContext("2d");
  if (!context) throw new Error("Não consegui preparar a foto.");
  context.drawImage(bmp, 0, 0, c.width, c.height);
  bmp.close();
  return c.toDataURL("image/jpeg", 0.85);
}

const LENGTHS = ["Curto", "Médio", "Longo"] as const;

export function HairConsult({ onBook }: { onBook: (serviceId: string) => void }) {
  const [mode, setMode] = useState("consultoria");
  const consult = useServerFn(hairConsultation);
  const [photo, setPhoto] = useState<File | null>(null);
  const [goals, setGoals] = useState("");
  const [length, setLength] = useState<(typeof LENGTHS)[number] | null>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [result, setResult] = useState<Consultation | null>(null);

  async function run() {
    setLoading(true);
    setErr(null);
    track("consultoria_ia:analisar");
    try {
      const photoDataUrl = photo ? await toJpegDataUrl(photo) : null;
      setResult(await consult({ data: { goals: goals.trim(), length, photoDataUrl } }));
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Não consegui analisar agora. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Consultoria capilar">
        <Button role="tab" aria-selected={mode === "consultoria"} variant={mode === "consultoria" ? "default" : "outline"} onClick={() => setMode("consultoria")}>Orientação da Bia</Button>
        <Button role="tab" aria-selected={mode === "simular"} variant={mode === "simular" ? "default" : "outline"} onClick={() => setMode("simular")}><Sparkles />Simular meu visual</Button>
      </div>
      {mode === "simular" ? <HairSimulation onBook={onBook} /> :
    <div className="grid gap-8 md:grid-cols-2">
      <div className="space-y-5 rounded-3xl border border-border bg-card p-6 shadow-card">
        <div>
          <div className="mb-2 text-sm text-muted-foreground">1. Uma foto do seu cabelo hoje (opcional)</div>
          <PhotoPicker file={photo} onChange={setPhoto} caption="Foto pronta para a análise." />
        </div>
        <div>
          <div className="mb-2 text-sm text-muted-foreground">2. Seu cabelo é</div>
          <div className="flex flex-wrap gap-2">
            {LENGTHS.map((l) => (
              <button key={l} type="button" onClick={() => setLength(l)} className={cn("rounded-full border px-5 py-2 text-sm transition", length === l ? "border-primary bg-primary text-primary-foreground" : "border-border bg-secondary/60 hover:border-primary/50")}>
                {l}
              </button>
            ))}
          </div>
        </div>
        <div>
          <div className="mb-2 text-sm text-muted-foreground">3. O que você deseja para o seu cabelo?</div>
          <textarea
            value={goals}
            onChange={(e) => setGoals(e.target.value)}
            maxLength={1200}
            rows={4}
            placeholder="Ex.: quero clarear sem perder meu tom natural, meu cabelo tem frizz e já fiz progressiva há 3 meses…"
            className="w-full rounded-xl border border-input bg-secondary/60 px-4 py-3 outline-none transition focus:border-primary"
          />
        </div>
        {err && <p className="text-sm text-destructive">{err}</p>}
        <button onClick={run} disabled={loading || goals.trim().length < 3} className="flex w-full items-center justify-center gap-2 rounded-full bg-gold py-3.5 font-medium text-primary-foreground shadow-gold transition disabled:opacity-40">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />}
          {loading ? "Analisando seu cabelo…" : "Receber recomendação"}
        </button>
        <p className="text-center text-[11px] text-muted-foreground">A foto é usada só para esta análise e não fica salva. A avaliação final é sempre da Thaís.</p>
      </div>

      <div className="rounded-3xl border border-dashed gold-line p-6">
        {!result && !loading && (
          <div className="grid h-full place-items-center text-center text-muted-foreground">
            <div>
              <Sparkles className="mx-auto h-8 w-8 text-primary" />
              <p className="mt-3 max-w-xs">Conte seu objetivo e receba sugestões de serviços e como se preparar para o atendimento.</p>
            </div>
          </div>
        )}
        {loading && <div className="h-full min-h-60 rounded-2xl shimmer" />}
        {result && !loading && (
          <div className="space-y-5 animate-rise">
            <p className="text-lg">{result.summary}</p>
            <div className="space-y-3">
              {result.recommendations.map((r) => {
                const s = SERVICES.find((x) => x.id === r.service_id);
                if (!s) return null;
                return (
                  <div key={r.service_id} className="flex gap-3 rounded-2xl border border-border bg-card p-4">
                    <img src={s.image} alt="" className="h-16 w-16 shrink-0 rounded-xl object-cover" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <div className="font-display text-2xl leading-tight">{s.name}</div>
                        <div className="shrink-0 text-sm text-gold">{PRICE_LABEL}</div>
                      </div>
                      <p className="mt-1 text-sm text-muted-foreground">{r.reason}</p>
                      <button onClick={() => { track(`consultoria_ia:agendar:${s.id}`); onBook(s.id); }} className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline">
                        <CalendarHeart className="h-3.5 w-3.5" /> Agendar este serviço
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
            {result.preparation.length > 0 && (
              <div>
                <div className="text-xs uppercase tracking-[0.3em] text-primary">Como se preparar</div>
                <ul className="mt-2 space-y-1.5 text-sm">
                  {result.preparation.map((p) => <li key={p} className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />{p}</li>)}
                </ul>
              </div>
            )}
            {result.questions_for_thais.length > 0 && (
              <div>
                <div className="text-xs uppercase tracking-[0.3em] text-primary">A Thaís vai avaliar</div>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                  {result.questions_for_thais.map((q) => <li key={q}>{q}</li>)}
                </ul>
              </div>
            )}
            <PriceNote compact />
          </div>
        )}
      </div>
    </div>}
    </div>
  );
}
