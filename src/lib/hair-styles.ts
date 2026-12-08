export const HAIR_STYLES = [
  { id: "iluminado", label: "Loiro iluminado", serviceId: "colorimetria", edit: "Make the hair a luminous blonde with soft highlights, preserving hair color base, length and natural movement." },
  { id: "morena-mel", label: "Morena iluminada", serviceId: "colorimetria", edit: "Add warm honey highlights to the brown hair, preserving length, texture and natural movement." },
  { id: "liso", label: "Liso alinhado", serviceId: "progressiva", edit: "Make the hair perfectly straight, sleek and shiny, preserving hair color and length." },
  { id: "sem-frizz", label: "Sem frizz", serviceId: "botox", edit: "Remove frizz and reduce volume, keeping natural movement, color and length." },
  { id: "saudavel", label: "Saudável e forte", serviceId: "terapia", edit: "Restore shine, strength and health to the hair, keeping natural movement, color and length." },
] as const;

export function hairStyle(id: string) { return HAIR_STYLES.find((style) => style.id === id); }

export function simulationGuidance(id: string) {
  if (id === "liso") return "O alinhamento depende do histórico químico e da compatibilidade dos fios. A Thaís confirma o procedimento seguro na avaliação.";
  if (id === "saudavel") return "O tratamento ideal depende da saúde dos fios e do couro cabeludo. A Thaís avalia tudo na consulta.";
  return "A Thaís avalia o histórico químico e a saúde dos fios antes de definir o procedimento.";
}
