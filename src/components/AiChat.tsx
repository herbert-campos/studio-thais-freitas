import { useEffect, useRef, useState } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { ArrowUp, Camera, CheckCircle2, Loader2, X, Wand2 } from "lucide-react";
import { fileToDataUrl, uploadHairPhoto } from "@/lib/upload";
import { PRICE_LABEL } from "@/lib/salon";
import { PriceNote } from "./PriceNote";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const STARTERS = ["Quais serviços vocês oferecem?", "Quero um loiro iluminado", "Como funciona a avaliação?", "Quero agendar um horário"];

function splitOptions(text: string) {
  const m = text.match(/\[\[([^\]]+)\]\]\s*$/);
  if (!m) return { body: text, options: [] as string[] };
  return { body: text.slice(0, m.index).trim(), options: (m[1] ?? "").split("|").map((s) => s.trim()).filter(Boolean) };
}

export function AiChat({ onSimulate }: { onSimulate?: () => void }) {
  const [input, setInput] = useState("");
  const [photoPath, setPhotoPath] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const { messages, sendMessage, status, error } = useChat({
    transport: new DefaultChatTransport({ api: "/api/chat" }),
  });
  const busy = status === "submitted" || status === "streaming";

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, status]);

  const send = (text: string) => {
    if (!text.trim() || busy) return;
    sendMessage({ text }, { body: { photoPath } });
    setInput("");
  };

  async function onPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    setUploading(true);
    try {
      const [path, url] = await Promise.all([uploadHairPhoto(f), fileToDataUrl(f)]);
      setPhotoPath(path);
      sendMessage(
        { text: "Enviei uma foto do meu cabelo 📷", files: [{ type: "file", mediaType: f.type || "image/jpeg", url }] },
        { body: { photoPath: path } },
      );
    } finally {
      setUploading(false);
    }
  }

  const last = messages[messages.length - 1];
  const lastText = last?.role === "assistant" ? last.parts.filter((p) => p.type === "text").map((p) => p.text).join("") : "";
  const quick = !busy ? splitOptions(lastText).options : [];

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 border-b border-border px-5 py-4">
        <div className="relative">
          <div className="grid h-11 w-11 place-items-center rounded-full bg-gold font-display text-xl text-primary-foreground">B</div>
          <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-card bg-success" />
        </div>
        <div>
          <div className="font-medium">Bia · Studio Thais Freitas</div>
          <div className="text-xs text-muted-foreground">{busy ? "digitando…" : "online agora"}</div>
        </div>
      </div>

      {onSimulate && <div className="border-b border-border px-5 py-2"><Button variant="outline" onClick={onSimulate} className="w-full"><Wand2 />Simular meu visual</Button></div>}

      <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
        <Bubble role="assistant">
          Oi! Eu sou a Bia, assistente do Studio Thais Freitas 💛 Posso tirar suas dúvidas sobre os serviços e já deixar seu horário marcado com a Thaís. Como posso te ajudar?
        </Bubble>
        {messages.length === 0 && (
          <div className="flex flex-wrap gap-2 animate-rise">
            {STARTERS.map((s) => (
              <button key={s} onClick={() => send(s)} className="rounded-full border border-primary/40 px-4 py-2 text-sm text-primary transition hover:bg-primary hover:text-primary-foreground">
                {s}
              </button>
            ))}
          </div>
        )}
        {messages.map((m) => (
          <div key={m.id} className="space-y-2">
            {m.parts.map((p, i) => {
              if (p.type === "text") {
                const { body } = splitOptions(p.text);
                return body ? <Bubble key={i} role={m.role}>{linkify(body)}</Bubble> : null;
              }
              if (p.type === "file" && p.mediaType.startsWith("image/")) {
                return (
                  <div key={i} className="flex justify-end animate-rise">
                    <img src={p.url} alt="Foto enviada" className="h-44 w-36 rounded-2xl border border-primary/40 object-cover" />
                  </div>
                );
              }
              if (p.type === "tool-criar_agendamento" && p.state === "output-available") {
                const o = p.output as { ok?: boolean; servico?: string; data?: string; horario?: string; erro?: string };
                return o.ok ? (
                  <div key={i} className="rounded-2xl border border-primary/50 bg-accent/40 p-4 animate-rise shadow-gold">
                    <div className="flex items-center gap-2 text-primary"><CheckCircle2 className="h-5 w-5" /> Pedido enviado para a Thaís</div>
                    <div className="mt-2 text-sm">{o.servico} · {o.data?.split("-").reverse().join("/")} às {o.horario}</div>
                    <div className="text-[10px] uppercase tracking-widest text-muted-foreground">valor</div>
                    <div className="font-display text-2xl text-gold">{PRICE_LABEL}</div>
                    <PriceNote compact className="mt-3" />
                  </div>
                ) : null;
              }
              if (p.type.startsWith("tool-") && "state" in p && p.state !== "output-available") {
                return <div key={i} className="text-xs text-muted-foreground shimmer rounded-full px-3 py-1 w-fit">consultando agenda…</div>;
              }
              return null;
            })}
          </div>
        ))}
        {status === "submitted" && (
          <div className="flex w-fit gap-1 rounded-2xl rounded-bl-sm bg-secondary px-4 py-3">
            {[0, 1, 2].map((i) => (
              <span key={i} className="h-2 w-2 animate-bounce rounded-full bg-primary" style={{ animationDelay: `${i * 0.15}s` }} />
            ))}
          </div>
        )}
        {error && <div className="rounded-xl border border-destructive/40 p-3 text-sm text-destructive">Não consegui responder agora. Tente novamente em instantes.</div>}
        {quick.length > 0 && (
          <div className="flex flex-wrap gap-2 animate-rise">
            {quick.map((o, i) => (
              <button
                key={o}
                onClick={() => send(o)}
                style={{ animationDelay: `${i * 60}ms` }}
                className="animate-rise rounded-full border border-primary/40 px-4 py-2 text-sm text-primary transition hover:-translate-y-0.5 hover:bg-primary hover:text-primary-foreground active:scale-95"
              >
                {o}
              </button>
            ))}
          </div>
        )}
        <div ref={endRef} />
      </div>

      <form
        onSubmit={(e) => { e.preventDefault(); send(input); }}
        className="flex items-center gap-2 border-t border-border p-3"
      >
        <input ref={fileRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={onPhoto} />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={uploading || busy}
          className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-border text-primary transition hover:border-primary disabled:opacity-40"
          aria-label="Enviar foto do cabelo"
        >
          {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-5 w-5" />}
        </button>
        {photoPath && (
          <span className="flex items-center gap-1 rounded-full bg-accent px-2 py-1 text-[10px] text-primary">
            foto anexada <X className="h-3 w-3 cursor-pointer" onClick={() => setPhotoPath(null)} />
          </span>
        )}
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Escreva sua mensagem…"
          className="h-11 flex-1 rounded-full border border-input bg-secondary/60 px-4 outline-none transition focus:border-primary"
        />
        <button disabled={!input.trim() || busy} className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-gold text-primary-foreground transition disabled:opacity-30 active:scale-90">
          <ArrowUp className="h-5 w-5" />
        </button>
      </form>
    </div>
  );
}

/** Deixa links (WhatsApp, mapa) clicáveis nas mensagens da Bia. */
function linkify(text: string) {
  const re = /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)|(https?:\/\/[^\s)]+)/g;
  const out: React.ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(re)) {
    const idx = m.index ?? 0;
    let url = m[2] ?? m[3] ?? "";
    let tail = "";
    if (m[3]) {
      const t = url.match(/[.,;:!?]+$/);
      if (t) { tail = t[0]; url = url.slice(0, -tail.length); }
    }
    out.push(text.slice(last, idx));
    const label = m[1] ?? (url.includes("wa.me") ? "WhatsApp da Thaís" : url.includes("google.com/maps") ? "Ver no mapa" : url);
    out.push(
      <a key={idx} href={url} target="_blank" rel="noopener noreferrer" className="font-medium text-primary underline underline-offset-2 break-all">
        {label}
      </a>,
      tail,
    );
    last = idx + m[0].length;
  }
  out.push(text.slice(last));
  return out;
}

function Bubble({ role, children }: { role: string; children: React.ReactNode }) {
  const me = role === "user";
  return (
    <div className={cn("flex animate-rise", me ? "justify-end" : "justify-start")}>
      <div
        className={cn(
          "max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-[15px] leading-relaxed",
          me ? "rounded-br-sm bg-gold text-primary-foreground" : "rounded-bl-sm bg-secondary text-foreground",
        )}
      >
        {children}
      </div>
    </div>
  );
}
