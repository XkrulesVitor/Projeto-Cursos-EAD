import Link from "next/link";
import { ArrowLeft, Compass, TerminalWindow } from "@phosphor-icons/react/dist/ssr";

export default function NotFound() {
  return (
    <section className="mx-auto flex max-w-3xl flex-col items-center justify-center px-4 py-24 text-center sm:px-6 lg:px-8">
      <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-[var(--primary)] shadow-[var(--shadow-card)]">
        <TerminalWindow size={28} weight="bold" aria-hidden="true" />
      </div>

      <p className="mt-6 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[var(--primary)]">
        Erro 404 · Rota não encontrada
      </p>

      <h1 className="mt-3 font-[family-name:var(--font-display)] text-3xl font-extrabold tracking-tight text-[var(--ink)] sm:text-5xl">
        Esta trilha saiu do catálogo ou o endereço mudou.
      </h1>

      <p className="mt-4 max-w-[46ch] text-base text-[var(--muted)]">
        Explore todas as 25 trilhas técnicas do Núcleo de Projetos ou volte para a página
        inicial da loja.
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="inline-flex h-11 items-center gap-2 rounded-lg bg-[var(--primary)] px-5 text-sm font-semibold text-[var(--primary-ink)] transition-colors hover:bg-[var(--primary-hover)]"
        >
          <ArrowLeft size={16} weight="bold" aria-hidden="true" />
          Voltar para a loja
        </Link>
        <Link
          href="/#catalogo"
          className="inline-flex h-11 items-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-5 text-sm font-semibold text-[var(--ink)] transition-colors hover:bg-[var(--surface-hover)]"
        >
          <Compass size={16} weight="bold" aria-hidden="true" />
          Explorar 25 trilhas
        </Link>
      </div>
    </section>
  );
}
