import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { HeroVideo } from "@/components/HeroVideo";

afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.useRealTimers(); });

describe("Hero por foto (sem vídeo por enquanto)", () => {
  it("renderiza só a foto do hero, sem elemento de vídeo", () => {
    const { container } = render(<HeroVideo poster="/photo.jpg" />);
    expect(container.querySelector("img")?.getAttribute("src")).toBe("/photo.jpg");
    expect(container.querySelector("video")).toBeNull();
  });

  it("não tenta reproduzir nada sem vídeo", () => {
    const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
    render(<HeroVideo poster="/photo.jpg" />);
    expect(play).not.toHaveBeenCalled();
  });
});
