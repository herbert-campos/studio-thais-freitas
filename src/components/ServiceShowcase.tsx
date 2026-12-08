/**
 * Vitrine 3D generica de servico — usada no Passo 1 do BookingWizard.
 *
 * Adaptacao do piloto ProgressivaShowcase para TODOS os servicos: a cena usa
 * apenas dados ja existentes do servico (foto, nome, descricao curta, selos,
 * preco inicial e duracao). Tecnica CSS 3D pura — perspective + preserve-3d +
 * keyframes — sem dependencia nova, na paleta do Studio Thais Freitas (carvão escuro,
 * dourado --primary e --primary-glow).
 *
 * A cena expande no lugar, logo abaixo do card tocado, e permanece visivel;
 * trocar de servico troca a cena (o conteudo usa key={servico.id}).
 * Os cards ja nascem animados em 3D (balanco, varredura de brilho, fios e
 * faiscas flutuando), sem botoes de pausa/play, e tudo respeita
 * prefers-reduced-motion.
 */
import { PRICE_LABEL, dur } from "@/lib/salon";
import type { Service } from "@/lib/salon";

const FIOS = [
  { left: "12%", duracao: "7s", atraso: "0s" },
  { left: "30%", duracao: "9s", atraso: "1.4s" },
  { left: "48%", duracao: "8s", atraso: "2.6s" },
  { left: "66%", duracao: "10s", atraso: "0.8s" },
  { left: "84%", duracao: "7.5s", atraso: "3.2s" },
];

const FAISCAS = [
  { left: "8%", top: "18%", duracao: "2.2s", atraso: "0s" },
  { left: "22%", top: "8%", duracao: "2.8s", atraso: "0.7s" },
  { left: "38%", top: "26%", duracao: "2.4s", atraso: "1.3s" },
  { left: "56%", top: "12%", duracao: "3s", atraso: "0.4s" },
  { left: "72%", top: "24%", duracao: "2.6s", atraso: "1.8s" },
  { left: "88%", top: "10%", duracao: "2.3s", atraso: "1s" },
  { left: "94%", top: "34%", duracao: "2.9s", atraso: "2.1s" },
];

const ESTILOS_VITRINE_SERVICO = `
.vitrine-servico { display: grid; grid-template-rows: 1fr; opacity: 1; }
.vitrine-servico__conteudo { overflow: hidden; min-height: 0; }
.vitrine-servico__entrada { animation: vitrine-servico__abrir 0.55s cubic-bezier(0.22, 1, 0.36, 1) both; }
@keyframes vitrine-servico__abrir { from { opacity: 0; transform: translateY(-8px) scale(0.97); } to { opacity: 1; transform: translateY(0) scale(1); } }
.vitrine-servico__cena { position: relative; overflow: hidden; border-radius: 24px; border: 1px solid color-mix(in oklab, var(--primary-glow) 45%, transparent); background: radial-gradient(120% 100% at 50% 0%, color-mix(in oklab, var(--primary) 38%, var(--background)), var(--background) 70%); box-shadow: 0 18px 40px -18px color-mix(in oklab, var(--primary) 55%, transparent); }
.vitrine-servico__palco { position: relative; display: grid; place-items: center; padding: 28px 16px 4px; perspective: 1100px; }
.vitrine-servico__foto { position: relative; width: min(100%, 290px); aspect-ratio: 3 / 4; overflow: hidden; border-radius: 20px; transform-style: preserve-3d; animation: vitrine-servico__balanco 5s ease-in-out infinite alternate; box-shadow: 0 24px 44px -16px rgb(0 0 0 / 0.65), 0 0 0 1px color-mix(in oklab, var(--primary-glow) 55%, transparent); }
@keyframes vitrine-servico__balanco { from { transform: rotateX(-7deg) rotateY(-12deg) translateZ(22px); } to { transform: rotateX(8deg) rotateY(13deg) translateZ(36px); } }
.vitrine-servico__foto img { display: block; width: 100%; height: 100%; object-fit: cover; }
.vitrine-servico__brilho { position: absolute; inset: -20% -45%; background: linear-gradient(105deg, transparent 42%, color-mix(in oklab, var(--primary-glow) 60%, white) 50%, transparent 58%); animation: vitrine-servico__brilho 3.2s ease-in-out infinite; pointer-events: none; }
@keyframes vitrine-servico__brilho { 0%, 55% { transform: translateX(-170%) skewX(-12deg); } 92%, 100% { transform: translateX(170%) skewX(-12deg); } }
.vitrine-servico__chao { width: 72%; height: 16px; margin: 20px auto 0; border-radius: 999px; background: radial-gradient(ellipse, color-mix(in oklab, var(--primary) 60%, transparent), transparent 70%); filter: blur(2px); animation: vitrine-servico__chao 5s ease-in-out infinite alternate; }
@keyframes vitrine-servico__chao { from { transform: scaleX(0.86); opacity: 0.55; } to { transform: scaleX(1.05); opacity: 0.9; } }
.vitrine-servico__reflexo { height: 54px; width: min(100%, 290px); margin: 0 auto; overflow: hidden; -webkit-mask-image: linear-gradient(180deg, rgb(0 0 0 / 0.5), transparent 85%); mask-image: linear-gradient(180deg, rgb(0 0 0 / 0.5), transparent 85%); }
.vitrine-servico__reflexo img { display: block; width: 100%; height: 100%; object-fit: cover; transform: scaleY(-1); opacity: 0.45; }
.vitrine-servico__fio { position: absolute; top: -130px; width: 2px; height: 130px; border-radius: 999px; background: linear-gradient(180deg, transparent, color-mix(in oklab, var(--primary-glow) 85%, transparent)); animation: vitrine-servico__fio 8s linear infinite; opacity: 0; pointer-events: none; }
@keyframes vitrine-servico__fio { 0% { transform: translateY(0) rotate(5deg); opacity: 0; } 12% { opacity: 0.9; } 88% { opacity: 0.7; } 100% { transform: translateY(430px) rotate(-5deg); opacity: 0; } }
.vitrine-servico__faisca { position: absolute; width: 6px; height: 6px; border-radius: 999px; background: var(--primary-glow); box-shadow: 0 0 12px var(--primary-glow); animation: vitrine-servico__faisca 2.6s ease-in-out infinite alternate; pointer-events: none; }
@keyframes vitrine-servico__faisca { from { opacity: 0.25; transform: scale(0.6); } to { opacity: 1; transform: scale(1.25); } }
.vitrine-servico__legenda { position: relative; padding: 10px 18px 22px; text-align: center; }
.vitrine-servico-mini { perspective: 900px; }
.vitrine-servico-mini__foto { position: relative; height: 10rem; overflow: hidden; transform-style: preserve-3d; animation: vitrine-servico-mini__balanco 4.5s ease-in-out infinite alternate; will-change: transform; }
@keyframes vitrine-servico-mini__balanco { from { transform: rotateX(-7deg) rotateY(-13deg) translateZ(10px) scale(1.05); } to { transform: rotateX(6deg) rotateY(13deg) translateZ(26px) scale(1.08); } }
.vitrine-servico-mini__foto > img { display: block; width: 100%; height: 100%; object-fit: cover; }
.vitrine-servico-mini__brilho { position: absolute; inset: -20% -45%; background: linear-gradient(105deg, transparent 42%, rgb(255 255 255 / 0.55) 50%, transparent 58%); animation: vitrine-servico-mini__brilho 2.8s ease-in-out infinite; pointer-events: none; }
@keyframes vitrine-servico-mini__brilho { 0%, 45% { transform: translateX(-170%) skewX(-12deg); } 90%, 100% { transform: translateX(170%) skewX(-12deg); } }
.vitrine-servico-mini__fio { position: absolute; top: -60px; width: 2px; height: 60px; border-radius: 999px; background: linear-gradient(180deg, transparent, var(--primary-glow)); animation: vitrine-servico-mini__fio 6s linear infinite; opacity: 0; pointer-events: none; }
@keyframes vitrine-servico-mini__fio { 0% { transform: translateY(0) rotate(6deg); opacity: 0; } 15% { opacity: 0.9; } 85% { opacity: 0.7; } 100% { transform: translateY(230px) rotate(-6deg); opacity: 0; } }
.vitrine-servico-mini__faisca { position: absolute; width: 5px; height: 5px; border-radius: 999px; background: var(--primary-glow); box-shadow: 0 0 10px var(--primary-glow); animation: vitrine-servico-mini__faisca 2.2s ease-in-out infinite alternate; pointer-events: none; }
@keyframes vitrine-servico-mini__faisca { from { opacity: 0.3; transform: scale(0.6); } to { opacity: 1; transform: scale(1.3); } }
.vitrine-servico-mini--selecionado .vitrine-servico-mini__foto { animation-duration: 3.4s; }
.vitrine-servico-mini--selecionado .vitrine-servico-mini__brilho { animation-duration: 2.2s; }
@media (prefers-reduced-motion: reduce) { .vitrine-servico__entrada, .vitrine-servico__foto, .vitrine-servico__brilho, .vitrine-servico__chao, .vitrine-servico__fio, .vitrine-servico__faisca, .vitrine-servico-mini__foto, .vitrine-servico-mini__brilho, .vitrine-servico-mini__fio, .vitrine-servico-mini__faisca { animation: none !important; } }
`;

/** Injeta o CSS 3D dos cards e da cena. Renderizado uma vez no Passo 1. */
export function VitrineServicoEstilos() {
  return <style>{ESTILOS_VITRINE_SERVICO}</style>;
}

/** Cena 3D completa do servico selecionado; expande no lugar e fica visivel. */
export function ServiceShowcase({ servico }: { servico: Service }) {
  const selos = servico.highlights?.length ? servico.highlights : [servico.category];
  return (
    <div id="vitrine-3d-servico" className="vitrine-servico vitrine-servico--ativo" aria-live="polite">
      <div className="vitrine-servico__conteudo">
        <div key={servico.id} className="vitrine-servico__entrada">
          <div className="vitrine-servico__cena">
            {FIOS.map((f, i) => (
              <span key={i} className="vitrine-servico__fio" style={{ left: f.left, animationDuration: f.duracao, animationDelay: f.atraso }} aria-hidden="true" />
            ))}
            {FAISCAS.map((f, i) => (
              <span key={i} className="vitrine-servico__faisca" style={{ left: f.left, top: f.top, animationDuration: f.duracao, animationDelay: f.atraso }} aria-hidden="true" />
            ))}
            <div className="vitrine-servico__palco">
              <div className="vitrine-servico__foto">
                <img src={servico.image} alt={`${servico.name} — resultado no salao`} />
                <span className="vitrine-servico__brilho" aria-hidden="true" />
              </div>
              <div className="vitrine-servico__chao" aria-hidden="true" />
              <div className="vitrine-servico__reflexo" aria-hidden="true">
                <img src={servico.image} alt="" />
              </div>
            </div>
            <div className="vitrine-servico__legenda">
              <div className="text-[10px] uppercase tracking-[0.35em] text-primary-glow">{servico.category}</div>
              <h4 className="mt-1 font-display text-3xl">{servico.name}</h4>
              <p className="mt-2 text-sm text-muted-foreground">{servico.short}</p>
              <p className="mt-2 text-sm text-muted-foreground">
                <b className="font-display text-xl text-gold">{PRICE_LABEL}</b> · {dur(servico.duration)}
              </p>
              <div className="mt-3 flex flex-wrap justify-center gap-1.5">
                {selos.map((s) => (
                  <span key={s} className="rounded-full border gold-line px-3 py-1 text-xs">{s}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
