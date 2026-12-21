# Especificação — Upgrade do E-commerce Cursos EAD + Motor de Pedidos (`Order`)

**Data:** 2026-12-21  
**Repositório:** `https://github.com/XkrulesVitor/Projeto-Cursos-EAD`  
**Site Online:** `https://xkrulesvitor.github.io/Projeto-Cursos-EAD/`

---

## 1. Objetivo

Evoluir o **Projeto-Cursos-EAD** em engenharia, confiabilidade, UX/UI e documentação de portfólio, integrando o motor de pedidos e checkout transacional (`Order`, `InventoryService`, `PaymentGateway` e exceções de domínio) em duas camadas alinhadas:

1. **Referência Backend & Testes em Python (`backend/order_engine/`):** implementação canônica em Python com suite abrangente em `pytest` + `unittest.mock` executada automaticamente no pipeline de CI do GitHub Actions.
2. **Paridade Frontend em TypeScript (`src/domain/order.ts` + Vitest):** mesmas regras de negócio rodando ao vivo no site estático do GitHub Pages — integradas ao `StoreContext`, `CartDrawer`, `CheckoutModal` e área `/matriculas/`.

---

## 2. Arquitetura do Motor de Pedidos (`Order`)

### 2.1 Exceções de Domínio
- `InvalidOrderError`: tentativa de checkout com carrinho vazio.
- `InventoryShortageError`: vagas/licenças insuficientes para uma ou mais trilhas no carrinho.
- `PaymentFailedError`: pagamento recusado pelo gateway (`false`) ou falha inesperada de rede.

### 2.2 Regras de Desconto (`apply_discount` + Cupons da Loja)
- **Cliente VIP (`isVip = true`):** 20% OFF plano sobre o subtotal.
- **Cliente Regular com subtotal `> R$ 100,00`:** 10% OFF progressivo automático.
- **Convivência com cupons (`CP2EJR10`, `VIBE15`, `INATEL20`):** aplica automaticamente a regra que oferece a **maior economia** ao aluno (exibindo de forma transparente no carrinho e no checkout o motivo do desconto e quanto falta para desbloquear os 10% automáticos acima de R$ 100,00).

### 2.3 Garantia Transacional no Checkout
1. Valida que o carrinho não está vazio (`InvalidOrderError`).
2. Verifica vagas disponíveis para **todos** os itens via `InventoryService.getStock()` antes de cobrar (`InventoryShortageError`).
3. Calcula o valor final descontado.
4. Processa o pagamento via `PaymentGateway.charge(finalAmount, currency)` (`PaymentFailedError` em recusa ou erro de rede).
5. Somente após pagamento aprovado, executa `InventoryService.decrementStock()` para cada item e marca o pedido como `COMPLETED` (`isPaid = true`).

---

## 3. Upgrades de Experiência, Acessibilidade e SEO

- **Carrinho (`CartDrawer`):** barra de progresso para desbloqueio do desconto automático `> R$ 100` (10% OFF), toggle de **Status Aluno VIP (20% OFF)** e exibição transparente de vagas restantes.
- **Checkout (`CheckoutModal`):** validação real de e-mail, fechamento com tecla `Escape`, exibição das vagas disponíveis, seletor opcional de cenário de demonstração do gateway (*Aprovado*, *Simular Gateway Recusado*, *Simular Sem Vagas*) para demonstrar o tratamento inline de `PaymentFailedError` e `InventoryShortageError`, e emissão de recibo/comprovante de pedido.
- **Certificado Imprimível (`/matriculas/`):** quando uma trilha atinge 100% dos módulos concluídos, libera modal de certificado oficial com código de autenticação e impressão limpa (`@media print`).
- **Acessibilidade e Navegação:** link *Pular para o conteúdo* (`Skip to content`), atalho `/` para focar a busca do catálogo, fechamento por `Escape` em `AuthModal` e `CheckoutModal`, página `404` dedicada (`src/app/not-found.tsx`), favicon SVG (`src/app/icon.svg`) e metadados Open Graph / Twitter em `src/app/layout.tsx`.
- **CI/CD (`deploy.yml`):** adiciona `pytest` (Python), `npm run typecheck`, `npm run test` (Vitest) e `npm run validate:catalog` antes do build e deploy no GitHub Pages.
- **README.md Premium:** banner typing animado, badges de CI/Live Demo/Stack/Testes, `demo.gif`, galeria de prints (Light Mode, Dark Mode, Carrinho/Checkout, Matrículas/Certificado, Sobre Mim e Mobile), diagrama Mermaid e documentação completa.
