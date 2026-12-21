import { describe, expect, it } from "vitest";
import {
  formatBRL,
  formatCourseCount,
  formatHours,
  getDiscountPercent,
  isOnSale,
} from "@/lib/format";
import {
  buildDefaultSeatMap,
  createDemoPaymentGateway,
  createStoreInventoryService,
} from "@/domain/order";

describe("lib/format e adaptadores de loja", () => {
  it("formata valores em reais, horas, contagem e percentual de desconto", () => {
    expect(formatBRL(49.99)).toMatch(/R\$\s*49,99/);
    expect(formatHours(564)).toBe("564h");
    expect(formatCourseCount(1)).toBe("1 curso");
    expect(formatCourseCount(4)).toBe("4 cursos");
    expect(isOnSale(49.99, 100)).toBe(true);
    expect(isOnSale(100, 100)).toBe(false);
    expect(getDiscountPercent(49.99, 100)).toBe(50);
    expect(getDiscountPercent(120)).toBe(0);
  });

  it("gera mapa determinístico de vagas e decrementa via adaptador de estoque", () => {
    const seats = buildDefaultSeatMap(["python", "vibe-coding"]);
    expect(seats.python).toBeGreaterThanOrEqual(6);
    expect(seats["vibe-coding"]).toBeGreaterThanOrEqual(6);

    let snapshot = { ...seats };
    const service = createStoreInventoryService(seats, (next) => {
      snapshot = next;
    });

    const before = service.getStock("python");
    service.decrementStock("python", 1);
    expect(snapshot.python).toBe(before - 1);

    const shortageService = createStoreInventoryService(seats, () => {}, true);
    expect(shortageService.getStock("python")).toBe(0);
  });

  it("simula aprovação, recusa e falha de rede no gateway de demonstração", () => {
    expect(createDemoPaymentGateway("approve").charge(100, "BRL")).toBe(true);
    expect(createDemoPaymentGateway("decline_payment").charge(100, "BRL")).toBe(false);
    expect(() =>
      createDemoPaymentGateway("network_error").charge(100, "BRL"),
    ).toThrow(/gateway/i);
  });
});
