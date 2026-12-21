"use client";

import { useEffect } from "react";
import { Certificate, Printer, SealCheck, TerminalWindow, X } from "@phosphor-icons/react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { formatHours } from "@/lib/format";
import type { CourseTrack, EnrollmentRecord } from "@/types/course";

interface CertificateModalProps {
  open: boolean;
  studentName: string;
  course: CourseTrack | null;
  record: EnrollmentRecord | null;
  onClose: () => void;
}

function buildVerificationCode(courseId: string, recordId: string): string {
  const slugPart = courseId.replace(/[^a-z0-9]/gi, "").slice(0, 4).toUpperCase();
  const idPart = recordId.replace(/[^a-z0-9]/gi, "").slice(-6).toUpperCase();
  return `NP-${slugPart}-${idPart || "2026"}`;
}

export function CertificateModal({
  open,
  studentName,
  course,
  record,
  onClose,
}: CertificateModalProps) {
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const issuedDate = new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date());

  return (
    <AnimatePresence>
      {open && course && record && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="certificate-modal-title"
          className="fixed inset-0 z-[var(--z-modal)] flex items-center justify-center p-4"
        >
          <motion.div
            initial={reduceMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="print:hidden fixed inset-0 bg-black/70 backdrop-blur-xs"
          />

          <motion.div
            initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="certificate-printable relative z-10 w-full max-w-2xl overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg)] shadow-[var(--shadow-elevated)]"
          >
            {/* Barra superior oculta na impressao */}
            <div className="print:hidden flex items-center justify-between border-b border-[var(--border)] bg-[var(--surface)] px-5 py-3.5">
              <div className="flex items-center gap-2 text-sm font-bold text-[var(--ink)]">
                <Certificate size={18} weight="bold" className="text-[var(--primary)]" aria-hidden="true" />
                <span id="certificate-modal-title">Certificado de Conclusão</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--primary)] px-3.5 text-xs font-semibold text-[var(--primary-ink)] hover:bg-[var(--primary-hover)]"
                >
                  <Printer size={15} weight="bold" aria-hidden="true" />
                  Imprimir / PDF
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Fechar certificado"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] text-[var(--ink)]"
                >
                  <X size={17} weight="bold" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Folha do certificado */}
            <div className="p-6 sm:p-8">
              <div className="tech-grid-surface rounded-xl border-2 border-[var(--border-strong)] bg-[var(--surface-elevated)] p-6 sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border)] pb-5">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--primary)] text-[var(--primary-ink)]">
                      <TerminalWindow size={20} weight="bold" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="font-[family-name:var(--font-display)] text-base font-bold leading-none text-[var(--ink)]">
                        Cursos EAD · Núcleo de Projetos
                      </p>
                      <p className="mt-1 font-mono text-[11px] text-[var(--muted)]">
                        CERTIFICADO OFICIAL DE CONCLUSÃO DE TRILHA
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-3 py-1 font-mono text-xs font-semibold text-[var(--accent)]">
                    <SealCheck size={14} weight="fill" aria-hidden="true" />
                    100% Concluído
                  </span>
                </div>

                <div className="mt-6">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
                    Certificamos que
                  </p>
                  <p className="mt-2 font-[family-name:var(--font-display)] text-3xl font-extrabold tracking-tight text-[var(--ink)]">
                    {studentName || "Aluno Cursos EAD"}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--ink-secondary)]">
                    concluiu com aproveitamento integral a trilha técnica{" "}
                    <strong className="text-[var(--ink)]">{course.title}</strong> ({course.level}),
                    perfazendo a carga horária total de{" "}
                    <strong className="font-mono text-[var(--ink)]">
                      {formatHours(course.totalHours)}
                    </strong>{" "}
                    distribuída em{" "}
                    <strong className="text-[var(--ink)]">
                      {course.modules.length} módulos práticos
                    </strong>
                    .
                  </p>
                </div>

                <div className="mt-6 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4">
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--muted)]">
                    Módulos integralizados
                  </p>
                  <ul className="mt-2 grid grid-cols-1 gap-1.5 text-xs text-[var(--ink-secondary)] sm:grid-cols-2">
                    {course.modules.map((mod) => (
                      <li key={mod.id} className="truncate">
                        • {mod.title} ({formatHours(mod.hours)})
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 flex flex-wrap items-end justify-between gap-4 border-t border-[var(--border)] pt-5 text-xs text-[var(--muted)]">
                  <div>
                    <p className="font-semibold text-[var(--ink)]">Vitor Hugo Felipe Noronha</p>
                    <p>Coordenação Técnica · Cursos EAD (NP)</p>
                  </div>
                  <div className="text-left sm:text-right">
                    <p className="font-mono text-[11px] text-[var(--ink)]">
                      Código: {buildVerificationCode(course.id, record.id)}
                    </p>
                    <p>Emitido em {issuedDate}</p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
