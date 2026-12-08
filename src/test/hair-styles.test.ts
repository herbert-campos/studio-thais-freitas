import { describe, expect, it } from "vitest";
import { HAIR_STYLES, hairStyle } from "@/lib/hair-styles";
import { SERVICES } from "@/lib/salon";

describe("hair transformation booking options", () => {
  it("offers iluminado, morena-mel, liso, sem-frizz and saudavel options", () => {
    expect(HAIR_STYLES.map((item) => item.id)).toEqual(expect.arrayContaining(["iluminado", "morena-mel", "liso", "sem-frizz", "saudavel"]));
  });
  it("connects every style to an existing salon service", () => {
    for (const style of HAIR_STYLES) expect(SERVICES.some((service) => service.id === style.serviceId)).toBe(true);
  });
  it("maps straight hair to progressiva and frizz-free to botox", () => {
    expect(hairStyle("liso")?.serviceId).toBe("progressiva");
    expect(hairStyle("sem-frizz")?.serviceId).toBe("botox");
  });
  it("maps iluminado and morena-mel to colorimetria, saudavel to terapia", () => {
    expect(hairStyle("iluminado")?.serviceId).toBe("colorimetria");
    expect(hairStyle("morena-mel")?.serviceId).toBe("colorimetria");
    expect(hairStyle("saudavel")?.serviceId).toBe("terapia");
  });
  it("rejects unknown transformation choices", () => {
    expect(hairStyle("invalid")).toBeUndefined();
  });
});
