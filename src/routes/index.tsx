import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { CalendarHeart, Check, Clock, Instagram, MapPin, MessageCircle, Sparkles, X } from "lucide-react";
import { HeroVideo } from "@/components/HeroVideo";
import { BookingWizard } from "@/components/BookingWizard";
import { AiChat } from "@/components/AiChat";
import {
  GALLERY,
  HOURS_NOTE,
  PHOTOS,
  PRICE_LABEL,
  SALON,
  SERVICES,
  dur,
  waLink,
} from "@/lib/salon";
import { track } from "@/lib/track";
import { HairConsult } from "@/components/HairConsult";
import { HairSimulation } from "@/components/HairSimulation";
import { Button } from "@/components/ui/button";

const TITLE = "Studio Thais Freitas | Alisamentos perfeitos e cabelo saudável no Parque Doroteia";
const DESCRIPTION =
  "Studio Thais Freitas, com Thaís Freitas de Oliveira: progressiva, selagem, botox capilar, colorimetria e terapia capilar no Parque Doroteia, São Paulo. Agende online.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: "pt_BR" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: DESCRIPTION },
    ],
    links: [{ rel: "canonical", href: "/" }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "HairSalon",
          name: "Studio Thais Freitas",
          description: DESCRIPTION,
          slogan: SALON.concept,
          address: SALON.address,
          employee: { "@type": "Person", name: "Thaís Freitas de Oliveira", jobTitle: "Cabeleireira · Especialista em alisamentos" },
        }),
      },
    ],
  }),
  component: Index,
});

type Panel = { kind: "ai" } | { kind: "simulate" } | { kind: "book"; serviceId?: string | undefined } | null;

const WA_TEXT = "Olá, Thaís! Vim pelo site do Studio Thais Freitas e gostaria de agendar um horário.";

function Index() {
  const [panel, setPanel] = useState<Panel>(null);
  const [zoom, setZoom] = useState<string | null>(null);

  const book = (where: string, serviceId?: string) => {
    track(`agendar_site:${where}`);
    setPanel({ kind: "book", serviceId });
  };
  const ai = (where: string) => {
    track(`ia:${where}`);
    setPanel({ kind: "ai" });
  };

  return (
    <div className="min-h-screen bg-cream">
      {/* topo */}
      <header className="fixed inset-x-0 top-0 z-30 border-b border-border bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-1.5 px-2.5 py-2.5 sm:gap-3 sm:px-5 sm:py-3">
          <a href="#topo" className="min-w-0 leading-none">
            <div className="truncate font-display text-[13px] tracking-[0.06em] sm:text-2xl sm:tracking-[0.16em]">STUDIO <span className="text-gold">THAIS FREITAS</span></div>
            <div className="hidden text-[9px] uppercase tracking-[0.4em] text-muted-foreground min-[420px]:block">Progressiva · Selagem · Botox</div>
          </a>
          <nav className="hidden gap-7 text-sm text-muted-foreground lg:flex">
            <a href="#servicos" className="hover:text-foreground">Serviços</a>
            <a href="#resultados" className="hover:text-foreground">Resultados</a>
            <a href="#thais" className="hover:text-foreground">Thaís</a>
            <a href="#consultoria" className="hover:text-foreground">Consultoria IA</a>
          </nav>
          <div className="flex items-center gap-2">
            <Link to="/admin" className="inline-flex min-h-8 shrink-0 items-center whitespace-nowrap rounded-full border gold-line px-2.5 py-1.5 text-xs font-medium text-primary transition hover:bg-secondary sm:min-h-11 sm:px-4 sm:py-2 sm:text-sm">
              Acesso da Dona
            </Link>
            <button onClick={() => book("topo")} className="shrink-0 whitespace-nowrap rounded-full bg-gold px-2.5 py-1.5 text-xs font-semibold text-primary-foreground shadow-gold transition hover:-translate-y-0.5 sm:px-5 sm:py-2.5 sm:text-sm">
              Agendar
            </button>
          </div>
        </div>
      </header>

      {/* hero: o mais importante logo no topo */}
      <section id="topo" className="relative overflow-hidden pt-20">
        <HeroVideo poster={PHOTOS.hero} />
        <div className="absolute inset-0 bg-fade" />
        <div className="relative mx-auto w-full max-w-6xl px-5 pb-12 pt-10 md:pt-16">
          <div className="text-xs uppercase tracking-[0.35em] text-primary-glow animate-rise">Progressiva · Selagem · Botox · Colorimetria · Terapia Capilar</div>
          <h1 className="mt-3 max-w-3xl text-5xl leading-[1.02] animate-rise md:text-7xl" style={{ animationDelay: "80ms" }}>
            Cabelo liso, brilhante e saudável — <em className="text-gold">do jeito que você sonhou</em>.
          </h1>
          <div className="mt-5 flex flex-wrap gap-2 animate-rise" style={{ animationDelay: "140ms" }}>
            {["Progressiva e selagem", "Botox e terapia capilar", "Colorimetria personalizada"].map((t) => (
              <span key={t} className="inline-flex items-center gap-1.5 rounded-full glass px-3 py-1.5 text-xs sm:text-sm"><Sparkles className="h-4 w-4 text-primary" />{t}</span>
            ))}
          </div>
          <div className="mt-6 grid max-w-2xl gap-3 sm:grid-cols-2 animate-rise" style={{ animationDelay: "220ms" }}>
            <button onClick={() => book("hero")} className="group flex items-center gap-4 rounded-2xl bg-gold p-5 text-left text-primary-foreground shadow-gold transition hover:-translate-y-1">
              <CalendarHeart className="h-7 w-7" />
              <div>
                <div className="font-semibold">Agendar agora</div>
                <div className="text-sm opacity-80">Escolha serviço, dia e horário</div>
              </div>
            </button>
            <button onClick={() => ai("hero")} className="group flex items-center gap-4 rounded-2xl glass p-5 text-left transition hover:-translate-y-1 hover:border-primary/50">
              <Sparkles className="h-7 w-7 text-primary transition group-hover:rotate-12" />
              <div>
                <div className="font-semibold">Marcar com a Bia</div>
                <div className="text-sm text-muted-foreground">Nossa assistente te guia em tudo</div>
              </div>
            </button>
          </div>
          <p className="mt-4 flex items-center gap-2 text-sm text-muted-foreground animate-rise" style={{ animationDelay: "260ms" }}>
            <Check className="h-4 w-4 text-primary" /> Valores combinados com a Thaís na avaliação — {PRICE_LABEL.toLowerCase()}.
          </p>
          <p className="mt-1 flex items-center gap-2 text-sm text-muted-foreground animate-rise" style={{ animationDelay: "280ms" }}>
            <MapPin className="h-4 w-4 text-primary" /> {SALON.address} · {HOURS_NOTE}
          </p>
        </div>
      </section>

      {/* serviços */}
      <section id="servicos" className="mx-auto max-w-6xl px-5 py-16">
        <SectionTitle eyebrow="Serviços" title="O que o Studio Thais Freitas faz por você" />
        <p className="mx-auto mt-4 max-w-2xl text-center text-muted-foreground">
          Cada atendimento começa com uma avaliação do seu fio, para um resultado bonito, saudável e só seu.
        </p>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((s) => (
            <article key={s.id} className="group overflow-hidden rounded-3xl border border-border bg-card shadow-card transition hover:border-primary/50">
              <button onClick={() => setZoom(s.image)} className="block w-full overflow-hidden" aria-label={`Ampliar foto de ${s.name}`}>
                <img src={s.image} alt={s.name} loading="lazy" className="aspect-[4/3] w-full object-cover transition duration-700 group-hover:scale-105" />
              </button>
              <div className="p-5">
                <div className="text-[10px] uppercase tracking-[0.3em] text-primary">{s.category}</div>
                <h3 className="mt-1 font-display text-3xl leading-tight">{s.name}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{s.short}</p>
                <div className="mt-3 flex items-center gap-3 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{dur(s.duration)}</span>
                  <span className="font-display text-lg text-gold">{PRICE_LABEL}</span>
                </div>
                <button onClick={() => book(`servico:${s.id}`, s.id)} className="mt-4 w-full rounded-full bg-gold py-3 text-sm font-semibold text-primary-foreground shadow-gold transition hover:-translate-y-0.5">
                  Agendar {s.name}
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* resultados reais */}
      <section id="resultados" className="border-y border-border bg-card/50">
        <div className="mx-auto max-w-6xl px-5 py-16">
          <SectionTitle eyebrow="Trabalhos reais" title="Antes e depois no Studio Thais Freitas" />
          <div className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-4">
            {GALLERY.map((g) => (
              <button key={g.src} onClick={() => setZoom(g.src)} className="group relative overflow-hidden rounded-2xl">
                <img src={g.src} alt={g.alt} loading="lazy" className="aspect-[3/4] w-full object-cover transition duration-700 group-hover:scale-105" />
                <span className="absolute bottom-3 left-3 rounded-full bg-card/90 px-3 py-1 text-xs backdrop-blur">{g.label}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* sobre a profissional */}
      <section id="thais">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-16 md:grid-cols-[0.8fr_1.2fr]">
          <img src={PHOTOS.retratoDestaque} alt="Thaís Freitas de Oliveira, do Studio Thais Freitas" loading="lazy" className="aspect-[3/4] w-full rounded-[2rem] object-cover object-top shadow-card" />
          <div>
            <div className="text-xs uppercase tracking-[0.4em] text-primary">Sobre a profissional</div>
            <h2 className="mt-3 text-5xl">Thaís Freitas de Oliveira</h2>
            <div className="mt-2 text-muted-foreground">{SALON.founderRole}</div>
            <div className="mt-8 space-y-4 text-lg">
              <p>O Studio Thais Freitas é especialista em alisamentos no Parque Doroteia, em São Paulo. Progressiva, selagem, botox capilar, colorimetria e terapia capilar: cada atendimento começa com uma avaliação do seu fio, para um resultado bonito, saudável e só seu.</p>
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <button onClick={() => book("thais")} className="rounded-full bg-gold px-7 py-3 text-sm font-semibold text-primary-foreground shadow-gold">Agendar com a Thaís</button>
              <WhatsButton where="thais">WhatsApp</WhatsButton>
            </div>
          </div>
        </div>
      </section>

      {/* consultoria com IA */}
      <section id="consultoria" className="border-t border-border bg-card/40">
        <div className="mx-auto max-w-6xl px-5 py-16">
          <SectionTitle eyebrow="Consultoria capilar com IA" title="Não sabe qual serviço escolher? Mostre seu cabelo." />
          <p className="mx-auto mt-4 max-w-2xl text-center text-muted-foreground">Envie uma foto e conte o que deseja: sugerimos os serviços mais adequados.</p>
          <div className="mt-10"><HairConsult onBook={(id) => book("consultoria_ia", id)} /></div>
        </div>
      </section>

      {/* como chegar */}
      <section id="local" className="border-t border-border">
        <div className="mx-auto max-w-6xl px-5 py-16 text-center">
          <SectionTitle eyebrow="Onde estamos" title="Studio Thais Freitas" />
          <p className="mx-auto mt-4 max-w-xl text-muted-foreground">{SALON.address}</p>
          <p className="mt-1 text-sm text-muted-foreground">{HOURS_NOTE}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <a href={SALON.mapsUrl} target="_blank" rel="noopener noreferrer" onClick={() => track("mapa:local")} className="inline-flex items-center gap-2 rounded-full border border-primary/60 px-6 py-3 text-sm font-medium text-primary transition hover:bg-primary hover:text-primary-foreground">
              <MapPin className="h-4 w-4" /> Ver no mapa
            </a>
            <a href={SALON.instagram} target="_blank" rel="noopener noreferrer" onClick={() => track("instagram:local")} className="inline-flex items-center gap-2 rounded-full border border-primary/60 px-6 py-3 text-sm font-medium text-primary transition hover:bg-primary hover:text-primary-foreground">
              <Instagram className="h-4 w-4" /> @studio.thaisfreitashair
            </a>
            <WhatsButton where="local">WhatsApp</WhatsButton>
          </div>
        </div>
      </section>

      <footer className="border-t border-border py-8 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} STUDIO THAIS FREITAS · {SALON.address} · <Link to="/admin" className="text-primary hover:underline">Acesso da Dona</Link>
      </footer>

      {/* botões flutuantes */}
      {!panel && (
        <div className="fixed bottom-5 right-5 z-30 flex flex-col items-end gap-2">
          <a href={waLink(WA_TEXT)} target="_blank" rel="noopener noreferrer" onClick={() => track("whatsapp:flutuante")} aria-label="Falar pelo WhatsApp" className="grid h-14 w-14 place-items-center rounded-full bg-success text-primary-foreground shadow-card transition hover:scale-105">
            <MessageCircle className="h-6 w-6" />
          </a>
          <button onClick={() => ai("flutuante")} className="flex items-center gap-2 rounded-full bg-gold px-5 py-4 font-semibold text-primary-foreground shadow-gold transition hover:scale-105">
            <Sparkles className="h-5 w-5" /> Falar com a Bia
          </button>
        </div>
      )}

      {zoom && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-overlay/90 p-4" onClick={() => setZoom(null)}>
          <img src={zoom} alt="Foto ampliada" className="max-h-[90vh] max-w-full rounded-2xl object-contain" />
          <button className="absolute right-5 top-5 grid h-10 w-10 place-items-center rounded-full bg-card" aria-label="Fechar"><X className="h-5 w-5" /></button>
        </div>
      )}

      {panel && (
        <div className="fixed inset-0 z-40 flex items-end justify-center bg-overlay/60 backdrop-blur-sm sm:items-center" onClick={() => setPanel(null)}>
          <div onClick={(e) => e.stopPropagation()} className="relative flex h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl border border-border bg-card shadow-card animate-rise sm:h-[86vh] sm:rounded-3xl">
            <button onClick={() => setPanel(null)} className="absolute right-4 top-4 z-10 grid h-9 w-9 place-items-center rounded-full glass" aria-label="Fechar"><X className="h-4 w-4" /></button>
            <div className={panel.kind === "ai" ? "min-h-0 flex-1" : "hidden"}><AiChat onSimulate={() => setPanel({ kind: "simulate" })} /></div>
            {panel.kind === "simulate" && <div className="overflow-y-auto p-5 pt-16"><Button variant="ghost" onClick={() => setPanel({ kind: "ai" })}>← Voltar para a Bia</Button><h2 className="mb-5 mt-3 text-3xl">Seu próximo visual</h2><HairSimulation onBook={(id) => book("simulacao", id)} /></div>}
            {panel.kind === "book" && <BookingWizard initialServiceId={panel.serviceId} onClose={() => setPanel(null)} />}
          </div>
        </div>
      )}
    </div>
  );
}

function SectionTitle({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div className="text-center">
      <div className="text-xs uppercase tracking-[0.4em] text-primary">{eyebrow}</div>
      <h2 className="mx-auto mt-3 max-w-3xl text-4xl md:text-5xl">{title}</h2>
      <div className="mx-auto mt-5 h-px w-24 bg-gold" />
    </div>
  );
}

function WhatsButton({ where, children }: { where: string; children: React.ReactNode }) {
  return (
    <a href={waLink(WA_TEXT)} target="_blank" rel="noopener noreferrer" onClick={() => track(`whatsapp:${where}`)} className="inline-flex items-center gap-2 rounded-full border border-success/50 px-6 py-3 text-sm font-medium text-success transition hover:bg-success hover:text-primary-foreground">
      <MessageCircle className="h-4 w-4" /> {children}
    </a>
  );
}
