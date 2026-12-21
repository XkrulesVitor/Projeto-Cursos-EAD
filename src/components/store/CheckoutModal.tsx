"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CheckCircle,
  Crown,
  Database,
  Receipt,
  ShieldCheck,
  WarningCircle,
  X,
} from "@phosphor-icons/react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useStore, type OrderReceipt } from "@/context/StoreContext";
import { isValidEmail, type CheckoutSimulationMode } from "@/domain/order";
import { formatBRL } from "@/lib/format";

const SIMULATION_OPTIONS: {
  id: CheckoutSimulationMode;
  label: string;
}[] = [
  { id: "approve", label: "Aprovar pedido" },
  { id: "decline_payment", label: "Simular recusa" },
  { id: "shortage", label: "Simular sem vagas" },
];

export function CheckoutModal() {
  const router = useRouter();
  const {
    checkoutOpen,
    setCheckoutOpen,
    cartItems,
    cartTotals,
    appliedCoupon,
    isVip,
    setIsVip,
    getAvailableSeats,
    user,
    supabaseReady,
    completeEnrollment,
  } = useStore();
  const reduceMotion = useReducedMotion();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [simulationMode, setSimulationMode] =
    useState<CheckoutSimulationMode>("approve");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<OrderReceipt | null>(null);

  // Reseta estado do modal apenas ao abrir, sem apagar o recibo quando a sessão do aluno é criada
  useEffect(() => {
    if (checkoutOpen) {
      setName((prev) => prev || user?.name || "");
      setEmail((prev) => prev || user?.email || "");
      setError(null);
      setReceipt(null);
      setSimulationMode("approve");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [checkoutOpen]);

  useEffect(() => {
    if (!checkoutOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setCheckoutOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [checkoutOpen, setCheckoutOpen]);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (name.trim().length < 2) {
      setError("Informe seu nome completo para emissão do certificado.");
      return;
    }
    if (!isValidEmail(email)) {
      setError("Informe um e-mail válido (ex.: nome@dominio.com) para vincular suas matrículas.");
      return;
    }

    setError(null);
    setSubmitting(true);
    const result = await completeEnrollment({
      name: name.trim(),
      email: email.trim(),
      simulationMode,
    });
    setSubmitting(false);

    if (!result.ok) {
      setError(result.error || "Não foi possível processar o pedido.");
      return;
    }

    if (result.receipt) {
      setReceipt(result.receipt);
    }
  }

  const discountBadge =
    cartTotals.discountSource === "vip"
      ? `VIP ${cartTotals.appliedDiscountPercent}% OFF`
      : cartTotals.discountSource === "progressive"
        ? `Auto > R$ 100 (${cartTotals.appliedDiscountPercent}% OFF)`
        : cartTotals.discountSource === "coupon" && appliedCoupon
          ? `Cupom ${appliedCoupon.code} (${cartTotals.appliedDiscountPercent}% OFF)`
          : null;

  return (
    <AnimatePresence>
      {checkoutOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="checkout-modal-title"
          className="fixed inset-0 z-[var(--z-modal)] flex items-center justify-center p-4"
        >
          <motion.div
            initial={reduceMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCheckoutOpen(false)}
            className="fixed inset-0 bg-black/65 backdrop-blur-xs"
          />

          <motion.div
            initial={
              reduceMotion ? { opacity: 1 } : { opacity: 0, y: 16, scale: 0.98 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] shadow-[var(--shadow-elevated)]"
          >
            <div className="flex items-center justify-between border-b border-[var(--border)] bg-[var(--surface)] px-5 py-4">
              <h2
                id="checkout-modal-title"
                className="font-[family-name:var(--font-display)] text-lg font-bold text-[var(--ink)]"
              >
                {receipt ? "Pedido confirmado" : "Confirmar matrícula"}
              </h2>
              <button
                type="button"
                onClick={() => setCheckoutOpen(false)}
                aria-label="Fechar janela de matrícula"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] text-[var(--ink)]"
              >
                <X size={18} weight="bold" aria-hidden="true" />
              </button>
            </div>

            {receipt ? (
              <div className="space-y-5 p-5 sm:p-6">
                <div className="flex items-start gap-3 rounded-xl border border-[var(--accent)]/40 bg-[var(--accent-soft)] p-4">
                  <Receipt
                    size={22}
                    weight="bold"
                    className="mt-0.5 shrink-0 text-[var(--accent)]"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-[var(--accent)]">
                      Status: COMPLETED · Pedido #{receipt.orderId}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-[var(--ink)]">
                      Pagamento aprovado e vagas reservadas para {receipt.customerName}.
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 text-sm">
                  <dl className="space-y-2">
                    <div className="flex justify-between gap-2">
                      <dt className="text-[var(--muted)]">E-mail vinculado</dt>
                      <dd className="font-mono text-xs text-[var(--ink)]">{receipt.customerEmail}</dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-[var(--muted)]">Regra de desconto</dt>
                      <dd className="text-xs font-semibold text-[var(--accent)]">
                        {receipt.discountLabel}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2 border-t border-[var(--border)] pt-2 font-bold">
                      <dt className="text-[var(--ink)]">Valor cobrado</dt>
                      <dd className="font-mono text-base text-[var(--ink)] tabular-nums">
                        {formatBRL(receipt.chargedAmount)}
                      </dd>
                    </div>
                  </dl>
                  <ul className="mt-3 space-y-1 border-t border-[var(--border)] pt-3 text-xs text-[var(--ink-secondary)]">
                    {receipt.itemTitles.map((title) => (
                      <li key={title}>• {title}</li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setCheckoutOpen(false);
                    router.push("/matriculas/");
                  }}
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[var(--primary)] px-5 text-sm font-semibold text-[var(--primary-ink)] transition-colors hover:bg-[var(--primary-hover)]"
                >
                  <span>Acessar Minhas Matrículas</span>
                  <ArrowRight size={16} weight="bold" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5 p-5 sm:p-6">
                {/* Resumo do pedido */}
                <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-[var(--muted)]">
                    <span>Trilhas selecionadas ({cartItems.length})</span>
                    {discountBadge && (
                      <span className="font-mono text-[var(--accent)]">
                        {discountBadge}
                      </span>
                    )}
                  </div>
                  <ul className="mt-2.5 max-h-36 space-y-1.5 overflow-y-auto text-sm">
                    {cartItems.map((item) => (
                      <li
                        key={item.id}
                        className="flex items-center justify-between gap-2 text-[var(--ink)]"
                      >
                        <span className="truncate">{item.title}</span>
                        <span className="shrink-0 font-mono text-xs text-[var(--muted)] tabular-nums">
                          {getAvailableSeats(item.id)} vagas · {formatBRL(item.price)}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-3 flex items-center justify-between border-t border-[var(--border)] pt-3 text-sm font-bold text-[var(--ink)]">
                    <span>Total com desconto</span>
                    <span className="font-mono text-lg tabular-nums">
                      {formatBRL(cartTotals.finalTotal)}
                    </span>
                  </div>
                </div>

                {/* Controle VIP + Simulador transparente do motor Order */}
                <div className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-3.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--ink)]">
                      <Crown size={14} weight={isVip ? "fill" : "bold"} className="text-[var(--primary)]" aria-hidden="true" />
                      Aluno VIP (20% OFF plano)
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsVip(!isVip)}
                      aria-pressed={isVip}
                      className={`rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold transition-colors ${
                        isVip
                          ? "border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--primary)]"
                          : "border-[var(--border-strong)] bg-[var(--surface)] text-[var(--muted)]"
                      }`}
                    >
                      {isVip ? "Ativado" : "Ativar VIP"}
                    </button>
                  </div>

                  <div className="border-t border-[var(--border)] pt-2.5">
                    <p className="font-semibold text-[var(--ink-secondary)]">
                      Cenário do motor transacional{" "}
                      <code className="rounded bg-[var(--surface)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--ink)]">
                        Order.checkout()
                      </code>
                      :
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {SIMULATION_OPTIONS.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            setSimulationMode(opt.id);
                            setError(null);
                          }}
                          aria-pressed={simulationMode === opt.id}
                          className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                            simulationMode === opt.id
                              ? "border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--primary)]"
                              : "border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:text-[var(--ink)]"
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Aviso de integracao Supabase */}
                <div className="flex items-start gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3 text-xs leading-relaxed text-[var(--ink-secondary)]">
                  <Database
                    size={16}
                    weight="bold"
                    className="mt-0.5 shrink-0 text-[var(--primary)]"
                    aria-hidden="true"
                  />
                  <p>
                    {supabaseReady
                      ? "Supabase ativo: o pedido aprovado será gravado na tabela enrollments do PostgreSQL."
                      : "Validação atômica ativa: verifica vagas (InventoryService), cobra no gateway (PaymentGateway) e só libera/baixa estoque após aprovação."}
                  </p>
                </div>

                {/* Campos do aluno */}
                <div className="space-y-4">
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="checkout-name"
                      className="text-sm font-semibold text-[var(--ink)]"
                    >
                      Nome completo
                    </label>
                    <input
                      id="checkout-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Seu nome para o certificado"
                      className="h-11 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3.5 text-sm text-[var(--ink)] placeholder:text-[var(--muted)]"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="checkout-email"
                      className="text-sm font-semibold text-[var(--ink)]"
                    >
                      E-mail do aluno
                    </label>
                    <input
                      id="checkout-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="voce@exemplo.com"
                      className="h-11 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3.5 text-sm text-[var(--ink)] placeholder:text-[var(--muted)]"
                    />
                  </div>

                  {error && (
                    <div
                      role="alert"
                      className="flex items-start gap-2 rounded-lg border border-[var(--danger)]/40 bg-[var(--danger-soft)] p-3 text-xs font-medium text-[var(--danger)]"
                    >
                      <WarningCircle size={16} weight="bold" className="mt-0.5 shrink-0" aria-hidden="true" />
                      <span>{error}</span>
                    </div>
                  )}
                </div>

                <div className="flex flex-col gap-3 pt-1">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[var(--primary)] px-5 text-sm font-semibold text-[var(--primary-ink)] whitespace-nowrap transition-colors hover:bg-[var(--primary-hover)] disabled:opacity-60"
                  >
                    <CheckCircle size={18} weight="bold" aria-hidden="true" />
                    <span>
                      {submitting ? "Processando pedido..." : "Confirmar e liberar acesso"}
                    </span>
                  </button>
                  <p className="inline-flex items-center justify-center gap-1.5 text-xs text-[var(--muted)]">
                    <ShieldCheck size={14} weight="bold" aria-hidden="true" />
                    Acesso imediato em Minhas Matrículas com garantia de 7 dias.
                  </p>
                </div>
              </form>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
