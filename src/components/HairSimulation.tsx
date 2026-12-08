import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { CalendarHeart, Loader2, Wand2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PhotoPicker } from "./PhotoPicker";
import { PriceNote } from "./PriceNote";
import { simulateHair } from "@/lib/simulation.functions";
import { HAIR_STYLES, hairStyle, simulationGuidance } from "@/lib/hair-styles";
import { PRICE_LABEL, SERVICES } from "@/lib/salon";

export async function simulationPhoto(file: File) {
  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(1, 1280 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Não consegui preparar a foto. Escolha outra imagem.");
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.85);
  } finally { bitmap.close(); }
}

export function HairSimulation({ onBook }: { onBook: (serviceId: string) => void }) {
  const simulate = useServerFn(simulateHair);
  const [photo, setPhoto] = useState<File | null>(null);
  const [styleId, setStyleId] = useState("iluminado");
  const [goals, setGoals] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ original: string; image: string; styleId: string; serviceId: string } | null>(null);
  const [consent, setConsent] = useState(false);
  const [view, setView] = useState("depois");
  const [length, setLength] = useState("Curto");
  const style = hairStyle(result?.styleId ?? styleId);
  const service = SERVICES.find((item) => item.id === (result?.serviceId ?? style?.serviceId));
  useEffect(() => { setResult(null); setError(null); }, [photo, styleId]);

  async function run() {
    if (!photo || !consent || loading) return;
    setLoading(true); setError(null);
    try {
      const original = await simulationPhoto(photo);
      const output = await simulate({ data: { photoDataUrl: original, styleId, goals } });
      setResult({ ...output, original }); setView("depois");
    } catch (err) { setError(err instanceof Error ? err.message : "Não consegui criar a prévia."); }
    finally { setLoading(false); }
  }

  return <div className="grid gap-8 md:grid-cols-2">
    <div className="space-y-5">
      <PhotoPicker file={photo} onChange={setPhoto} caption="Foto original para sua simulação." />
      <fieldset disabled={loading} className="space-y-3">
        <legend className="mb-2 text-sm font-medium">Qual transformação você deseja?</legend>
        <div className="flex flex-wrap gap-2">{HAIR_STYLES.map((item) => <Button key={item.id} variant={styleId === item.id ? "default" : "outline"} aria-pressed={styleId === item.id} onClick={() => setStyleId(item.id)}>{item.label}</Button>)}</div>
        <label className="block text-sm">Comprimento atual
          <select aria-label="Comprimento atual" value={length} onChange={(event) => setLength(event.target.value)} className="mt-1 w-full rounded-md border border-input bg-background p-2">{["Curto", "Médio", "Longo", "Extra longo"].map((item) => <option key={item}>{item}</option>)}</select>
        </label>
        <textarea aria-label="Preferências da transformação" value={goals} onChange={(event) => setGoals(event.target.value)} maxLength={1200} rows={3} placeholder="Tom desejado, textura, referências… (opcional)" className="w-full rounded-md border border-input bg-background p-3" />
        <label className="flex items-start gap-2 text-xs text-muted-foreground"><input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} className="mt-0.5 accent-primary" />Autorizo o uso desta foto pela IA para criar a prévia. A foto e o resultado não ficam salvos no site.</label>
      </fieldset>
      <Button onClick={run} disabled={!photo || !consent || loading} className="h-12 w-full">{loading ? <Loader2 className="animate-spin" /> : <Wand2 />}{loading ? "Criando sua transformação…" : "Simular transformação"}</Button>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    </div>
    <div className="space-y-4" aria-live="polite">
      {result ? <>
        <div className="flex gap-2"><Button variant={view === "antes" ? "default" : "outline"} onClick={() => setView("antes")}>Antes</Button><Button variant={view === "depois" ? "default" : "outline"} onClick={() => setView("depois")}>Prévia · {style?.label}</Button></div>
        <img src={view === "antes" ? result.original : result.image} alt={view === "antes" ? "Seu cabelo original" : `Simulação de cabelo: ${style?.label}`} className="aspect-[4/5] w-full rounded-lg bg-secondary object-contain" />
      </> : <div className="grid aspect-[4/5] place-items-center rounded-lg border border-dashed border-border bg-secondary/30 text-muted-foreground">{loading ? <Loader2 className="h-8 w-8 animate-spin" /> : <Wand2 className="h-8 w-8" />}</div>}
      <p className="text-xs text-muted-foreground">Prévia ilustrativa por IA, não é garantia de resultado. A avaliação presencial define o que é possível e seguro.</p>
      <p className="text-sm">{simulationGuidance(result?.styleId ?? styleId)}</p>
      {service && <div className="space-y-2 border-t border-border pt-4">
        <p className="font-medium">{service.name}</p>
        <p className="text-sm text-primary">{PRICE_LABEL}</p>
        <Button variant="outline" className="h-auto min-h-11 w-full whitespace-normal" onClick={() => onBook(service.id)} disabled={loading}><CalendarHeart />Agendar avaliação com a Thaís</Button>
        <PriceNote compact />
      </div>}
    </div>
  </div>;
}