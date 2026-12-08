import { Sparkles } from "lucide-react";
import { PRICE_NOTE } from "@/lib/salon";
import { cn } from "@/lib/utils";

export function PriceNote({ className, compact }: { className?: string; compact?: boolean }) {
  return (
    <div className={cn("rounded-2xl border gold-line bg-accent/60 text-accent-foreground", compact ? "px-4 py-3 text-xs" : "px-5 py-4 text-center text-sm", className)}>
      <Sparkles className="mr-1.5 inline h-4 w-4 text-primary" />
      <b className="font-semibold">Importante:</b> {PRICE_NOTE}
    </div>
  );
}
