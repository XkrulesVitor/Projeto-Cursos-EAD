import { describe, expect, it, vi } from "vitest";
import {
  InvalidOrderError,
  InventoryShortageError,
  Order,
  PaymentFailedError,
  isValidEmail,
  type InventoryService,
  type PaymentGateway,
} from "@/domain/order";

function createMocks() {
  const inventory: InventoryService = {
    getStock: vi.fn(() => 10),
    decrementStock: vi.fn(),
  };
  const payment: PaymentGateway = {
    charge: vi.fn(() => true),
  };
  return { inventory, payment };
}

describe("domain/order (paridade TypeScript com backend Python)", () => {
  it("adiciona, acumula, remove itens e rejeita valores inválidos", () => {
    const { inventory, payment } = createMocks();
    const order = new Order(inventory, payment, "aluno@cursos-ead.dev");

    order.addItem("vibe-coding", 49.99, 1);
    order.addItem("vibe-coding", 49.99, 2);
    order.addItem("python", 120, 1);

    expect(order.totalPrice).toBeCloseTo(269.97, 2);

    order.removeItem("python");
    expect(order.totalPrice).toBeCloseTo(149.97, 2);

    expect(() => order.addItem("python", -5, 1)).toThrow("Price cannot be negative");
    expect(() => order.addItem("python", 80, 0)).toThrow(
      "Quantity must be greater than zero",
    );
  });

  it("aplica 20% para VIP, 10% acima de 100 para regulares e escolhe o melhor desconto com cupom", () => {
    const { inventory, payment } = createMocks();

    const exact100 = new Order(inventory, payment, "reg@cursos-ead.dev", false);
    exact100.addItem("dev-toolkit", 100, 1);
    expect(exact100.applyDiscount()).toBe(100);
    expect(exact100.getDiscountBreakdown().appliedSource).toBe("none");

    const above100 = new Order(inventory, payment, "reg@cursos-ead.dev", false);
    above100.addItem("backend-nodejs", 120, 1);
    expect(above100.applyDiscount()).toBe(108);
    expect(above100.getDiscountBreakdown().appliedSource).toBe("progressive");

    const withBetterCoupon = new Order(inventory, payment, "reg@cursos-ead.dev", false, 15);
    withBetterCoupon.addItem("backend-nodejs", 120, 1);
    expect(withBetterCoupon.applyDiscount()).toBe(102);
    expect(withBetterCoupon.getDiscountBreakdown().appliedSource).toBe("coupon");

    const vip = new Order(inventory, payment, "vip@cursos-ead.dev", true, 15);
    vip.addItem("full-stack", 250, 1);
    expect(vip.applyDiscount()).toBe(200);
    expect(vip.getDiscountBreakdown().appliedSource).toBe("vip");
  });

  it("executa checkout completo, cobra valor descontado e baixa estoque após aprovação", () => {
    const { inventory, payment } = createMocks();
    const order = new Order(inventory, payment, "dev@cursos-ead.dev", false);
    order.addItem("react-react-native", 120, 1);
    order.addItem("dev-toolkit", 49.99, 1);

    const result = order.checkout();

    expect(result.status).toBe("success");
    expect(result.chargedAmount).toBe(152.99);
    expect(order.isPaid).toBe(true);
    expect(order.status).toBe("COMPLETED");
    expect(payment.charge).toHaveBeenCalledWith(152.99, "BRL");
    expect(inventory.decrementStock).toHaveBeenCalledWith("react-react-native", 1);
    expect(inventory.decrementStock).toHaveBeenCalledWith("dev-toolkit", 1);
  });

  it("bloqueia checkout de carrinho vazio sem chamar estoque ou pagamento", () => {
    const { inventory, payment } = createMocks();
    const order = new Order(inventory, payment, "vazio@cursos-ead.dev");

    expect(() => order.checkout()).toThrow(InvalidOrderError);
    expect(inventory.getStock).not.toHaveBeenCalled();
    expect(payment.charge).not.toHaveBeenCalled();
    expect(inventory.decrementStock).not.toHaveBeenCalled();
  });

  it("aborta antes da cobrança quando falta estoque/vagas", () => {
    const { inventory, payment } = createMocks();
    vi.mocked(inventory.getStock).mockImplementation((id) =>
      id === "cloud-computing" ? 0 : 10,
    );

    const order = new Order(inventory, payment, "aluno@cursos-ead.dev");
    order.addItem("python", 120, 1);
    order.addItem("cloud-computing", 180, 1);

    expect(() => order.checkout()).toThrow(InventoryShortageError);
    expect(payment.charge).not.toHaveBeenCalled();
    expect(inventory.decrementStock).not.toHaveBeenCalled();
    expect(order.isPaid).toBe(false);
    expect(order.status).toBe("DRAFT");
  });

  it("nunca baixa estoque quando pagamento é recusado ou lança erro de rede", () => {
    const { inventory, payment } = createMocks();
    vi.mocked(payment.charge).mockReturnValueOnce(false);

    const declinedOrder = new Order(inventory, payment, "aluno@cursos-ead.dev");
    declinedOrder.addItem("linguagem-go", 150, 1);

    expect(() => declinedOrder.checkout()).toThrow(PaymentFailedError);
    expect(inventory.decrementStock).not.toHaveBeenCalled();
    expect(declinedOrder.isPaid).toBe(false);

    vi.mocked(payment.charge).mockImplementationOnce(() => {
      throw new Error("Gateway timeout");
    });

    const errorOrder = new Order(inventory, payment, "aluno@cursos-ead.dev");
    errorOrder.addItem("ciberseguranca", 140, 1);

    expect(() => errorOrder.checkout()).toThrow(/Gateway timeout/);
    expect(inventory.decrementStock).not.toHaveBeenCalled();
  });

  it("valida formatos reais de e-mail", () => {
    expect(isValidEmail("vitor.noronha@inatel.br")).toBe(true);
    expect(isValidEmail("aluno+ead@dominio.com")).toBe(true);
    expect(isValidEmail("@")).toBe(false);
    expect(isValidEmail("sem-dominio@")).toBe(false);
    expect(isValidEmail("invalido@localhost")).toBe(false);
    expect(isValidEmail("espaco aqui@email.com")).toBe(false);
  });
});
