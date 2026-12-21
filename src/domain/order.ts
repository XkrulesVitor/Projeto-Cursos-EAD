// Motor transacional de pedidos (paridade TypeScript com backend/order_engine/order.py)

export class InventoryShortageError extends Error {
  readonly productId: string;

  constructor(productId: string, message?: string) {
    super(message ?? `Not enough stock for ${productId}`);
    this.name = "InventoryShortageError";
    this.productId = productId;
  }
}

export class PaymentFailedError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PaymentFailedError";
  }
}

export class InvalidOrderError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InvalidOrderError";
  }
}

export interface InventoryService {
  getStock(productId: string): number;
  decrementStock(productId: string, quantity: number): void;
}

export interface PaymentGateway {
  charge(amount: number, currency: string): boolean;
}

export interface OrderItemEntry {
  price: number;
  qty: number;
}

export type DiscountSource = "vip" | "progressive" | "coupon" | "none";

export interface OrderDiscountBreakdown {
  rawTotal: number;
  automaticPercent: number;
  couponPercent: number;
  appliedPercent: number;
  appliedSource: DiscountSource;
  discountAmount: number;
  finalAmount: number;
  remainingForProgressive: number;
}

export interface OrderCheckoutResult {
  status: "success";
  orderId: string;
  chargedAmount: number;
  breakdown: OrderDiscountBreakdown;
}

export type CheckoutSimulationMode =
  | "approve"
  | "decline_payment"
  | "network_error"
  | "shortage";

const PROGRESSIVE_THRESHOLD = 100;
const PROGRESSIVE_DISCOUNT_PERCENT = 10;
const VIP_DISCOUNT_PERCENT = 20;

export function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/**
 * Valida formato realista de e-mail (usuário + domínio + TLD).
 */
export function isValidEmail(raw: string): boolean {
  const email = raw.trim();
  if (!email || email.length > 254) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

/**
 * Calcula o detalhamento de desconto aplicando a melhor condição entre:
 * - VIP (20% OFF plano)
 * - Progressivo automático (> R$ 100,00 -> 10% OFF)
 * - Cupom promocional da loja
 */
export function calculateDiscountBreakdown(params: {
  rawTotal: number;
  isVip: boolean;
  couponDiscountPercent?: number;
}): OrderDiscountBreakdown {
  const rawTotal = roundMoney(Math.max(0, params.rawTotal));
  const couponPercent = Math.min(
    100,
    Math.max(0, Math.round(params.couponDiscountPercent ?? 0)),
  );

  const automaticPercent = params.isVip
    ? VIP_DISCOUNT_PERCENT
    : rawTotal > PROGRESSIVE_THRESHOLD
      ? PROGRESSIVE_DISCOUNT_PERCENT
      : 0;

  let appliedPercent = 0;
  let appliedSource: DiscountSource = "none";

  if (automaticPercent >= couponPercent && automaticPercent > 0) {
    appliedPercent = automaticPercent;
    appliedSource = params.isVip ? "vip" : "progressive";
  } else if (couponPercent > 0) {
    appliedPercent = couponPercent;
    appliedSource = "coupon";
  }

  const finalAmount = roundMoney(rawTotal * (1 - appliedPercent / 100));
  const discountAmount = roundMoney(Math.max(0, rawTotal - finalAmount));
  const remainingForProgressive =
    params.isVip || rawTotal > PROGRESSIVE_THRESHOLD
      ? 0
      : roundMoney(Math.max(0.01, PROGRESSIVE_THRESHOLD + 0.01 - rawTotal));

  return {
    rawTotal,
    automaticPercent,
    couponPercent,
    appliedPercent,
    appliedSource,
    discountAmount,
    finalAmount,
    remainingForProgressive,
  };
}

export class Order {
  readonly inventory: InventoryService;
  readonly payment: PaymentGateway;
  readonly customerEmail: string;
  readonly isVip: boolean;
  readonly couponDiscountPercent: number;
  readonly currency: string;

  items: Record<string, OrderItemEntry> = {};
  isPaid = false;
  status: "DRAFT" | "COMPLETED" = "DRAFT";

  constructor(
    inventoryService: InventoryService,
    paymentGateway: PaymentGateway,
    customerEmail: string,
    isVip = false,
    couponDiscountPercent = 0,
    currency = "BRL",
  ) {
    this.inventory = inventoryService;
    this.payment = paymentGateway;
    this.customerEmail = customerEmail;
    this.isVip = isVip;
    this.couponDiscountPercent = couponDiscountPercent;
    this.currency = currency;
  }

  addItem(productId: string, price: number, quantity = 1): void {
    if (price < 0) {
      throw new Error("Price cannot be negative");
    }
    if (quantity <= 0) {
      throw new Error("Quantity must be greater than zero");
    }

    if (this.items[productId]) {
      this.items[productId].qty += quantity;
    } else {
      this.items[productId] = { price, qty: quantity };
    }
  }

  removeItem(productId: string): void {
    delete this.items[productId];
  }

  get totalPrice(): number {
    return roundMoney(
      Object.values(this.items).reduce(
        (acc, item) => acc + item.price * item.qty,
        0,
      ),
    );
  }

  getDiscountBreakdown(): OrderDiscountBreakdown {
    return calculateDiscountBreakdown({
      rawTotal: this.totalPrice,
      isVip: this.isVip,
      couponDiscountPercent: this.couponDiscountPercent,
    });
  }

  applyDiscount(): number {
    return this.getDiscountBreakdown().finalAmount;
  }

  checkout(): OrderCheckoutResult {
    const entries = Object.entries(this.items);
    if (entries.length === 0) {
      throw new InvalidOrderError("Cannot checkout an empty cart");
    }

    // 1. Verifica estoque/vagas para todos os itens antes de iniciar cobrança
    for (const [productId, data] of entries) {
      const availableStock = this.inventory.getStock(productId);
      if (availableStock < data.qty) {
        throw new InventoryShortageError(productId);
      }
    }

    // 2. Calcula preço final descontado
    const breakdown = this.getDiscountBreakdown();
    const finalAmount = breakdown.finalAmount;

    // 3. Processa cobrança no gateway
    try {
      const success = this.payment.charge(finalAmount, this.currency);
      if (!success) {
        throw new PaymentFailedError("Transaction declined by gateway");
      }
    } catch (err) {
      if (err instanceof PaymentFailedError) {
        throw err;
      }
      const message = err instanceof Error ? err.message : String(err);
      throw new PaymentFailedError(`Payment gateway error: ${message}`);
    }

    // 4. Baixa atômica de estoque/vagas somente após pagamento aprovado
    for (const [productId, data] of entries) {
      this.inventory.decrementStock(productId, data.qty);
    }

    this.isPaid = true;
    this.status = "COMPLETED";

    const orderId = `EAD-${Date.now().toString(36).toUpperCase().slice(-6)}`;

    return {
      status: "success",
      orderId,
      chargedAmount: finalAmount,
      breakdown,
    };
  }
}

// --- Adaptadores Locais para a Loja Estática no GitHub Pages ---

const SEATS_STORAGE_KEY = "cursos_ead_seats_v1";

/**
 * Gera quantidade determinística de vagas disponíveis (entre 6 e 18) para cada trilha.
 */
export function buildDefaultSeatMap(courseIds: string[]): Record<string, number> {
  const map: Record<string, number> = {};
  courseIds.forEach((id, idx) => {
    map[id] = 6 + ((idx * 5 + id.length) % 13);
  });
  return map;
}

export function loadSeatMap(courseIds: string[], storage?: Storage): Record<string, number> {
  const defaults = buildDefaultSeatMap(courseIds);
  const target = storage ?? (typeof window !== "undefined" ? window.localStorage : undefined);
  if (!target) return defaults;

  try {
    const raw = target.getItem(SEATS_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const merged: Record<string, number> = { ...defaults };
    for (const id of courseIds) {
      const val = parsed[id];
      if (typeof val === "number" && Number.isFinite(val) && val >= 0) {
        merged[id] = Math.floor(val);
      }
    }
    return merged;
  } catch {
    return defaults;
  }
}

export function saveSeatMap(seatMap: Record<string, number>, storage?: Storage): void {
  const target = storage ?? (typeof window !== "undefined" ? window.localStorage : undefined);
  if (!target) return;
  try {
    target.setItem(SEATS_STORAGE_KEY, JSON.stringify(seatMap));
  } catch {
    // Ignora falha de quota em modo privado
  }
}

export function createStoreInventoryService(
  seatMap: Record<string, number>,
  onUpdate: (next: Record<string, number>) => void,
  simulateShortage = false,
): InventoryService {
  const workingCopy = { ...seatMap };
  return {
    getStock(productId: string) {
      if (simulateShortage) {
        return 0;
      }
      return workingCopy[productId] ?? 10;
    },
    decrementStock(productId: string, quantity: number) {
      const current = workingCopy[productId] ?? 10;
      workingCopy[productId] = Math.max(0, current - quantity);
      onUpdate({ ...workingCopy });
    },
  };
}

export function createDemoPaymentGateway(
  mode: CheckoutSimulationMode,
): PaymentGateway {
  return {
    charge(_amount: number, _currency: string): boolean {
      if (mode === "decline_payment") {
        return false;
      }
      if (mode === "network_error") {
        throw new Error("Tempo limite excedido ao comunicar com o gateway");
      }
      return true;
    },
  };
}
