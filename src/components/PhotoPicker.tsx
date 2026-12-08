import { useRef } from "react";
import { Camera, ImagePlus, X } from "lucide-react";

export function PhotoPicker({
  file,
  onChange,
  caption = "Foto pronta — a Thaís recebe junto com o seu agendamento.",
}: {
  file: File | null;
  onChange: (f: File | null) => void;
  caption?: string;
}) {
  const cam = useRef<HTMLInputElement>(null);
  const gal = useRef<HTMLInputElement>(null);
  const preview = file ? URL.createObjectURL(file) : null;
  const pick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) onChange(f);
    e.target.value = "";
  };
  return (
    <div className="space-y-3">
      <input ref={cam} type="file" accept="image/*" capture="environment" className="hidden" onChange={pick} />
      <input ref={gal} type="file" accept="image/*" className="hidden" onChange={pick} />
      {preview ? (
        <div className="relative overflow-hidden rounded-2xl border border-primary/40 animate-rise">
          <img src={preview} alt="Foto do seu cabelo" className="h-64 w-full object-cover" />
          <button
            type="button"
            onClick={() => onChange(null)}
            className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full glass"
            aria-label="Remover foto"
          >
            <X className="h-4 w-4" />
          </button>
          <div className="absolute inset-x-0 bottom-0 bg-fade px-4 pb-3 pt-10 text-sm text-primary-foreground">
            {caption}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => cam.current?.click()}
            className="group flex flex-col items-center gap-2 rounded-2xl border border-border bg-secondary/60 p-6 transition hover:border-primary/60 hover:bg-accent"
          >
            <Camera className="h-6 w-6 text-primary transition group-hover:scale-110" />
            <span className="text-sm font-medium">Tirar foto</span>
          </button>
          <button
            type="button"
            onClick={() => gal.current?.click()}
            className="group flex flex-col items-center gap-2 rounded-2xl border border-border bg-secondary/60 p-6 transition hover:border-primary/60 hover:bg-accent"
          >
            <ImagePlus className="h-6 w-6 text-primary transition group-hover:scale-110" />
            <span className="text-sm font-medium">Escolher da galeria</span>
          </button>
        </div>
      )}
    </div>
  );
}
