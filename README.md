<div align="center">

<!-- Banner tipográfico dinâmico -->
<a href="#-demonstração-ao-vivo">
  <img src="https://readme-typing-svg.demolab.com?font=Sora&weight=700&size=34&duration=3200&pause=1100&color=D95B26&center=true&vCenter=true&width=780&height=70&lines=Cursos+EAD+%C2%B7+N%C3%BAcleo+de+Projetos;25+Trilhas+%C2%B7+92+Cursos+%C2%B7+564+Horas;Next.js+15+%C2%B7+Order+Engine+%C2%B7+Pytest+%26+Vitest" alt="Cursos EAD Typing Banner" />
</a>

<p align="center">
  <strong>E-commerce completo de trilhas técnicas de engenharia de software, web, back-end, dados, cloud e IA</strong><br />
  Construído com <strong>Next.js 15 (Static Export) + TypeScript + Tailwind CSS v4 (OKLCH)</strong>, motor transacional <strong>Order</strong> em <strong>Python &amp; TypeScript</strong> e pronto para <strong>Supabase</strong>.
</p>

<!-- Badges dinâmicos -->
<p align="center">
  <a href="https://github.com/XkrulesVitor/Projeto-Cursos-EAD/actions/workflows/deploy.yml">
    <img src="https://github.com/XkrulesVitor/Projeto-Cursos-EAD/actions/workflows/deploy.yml/badge.svg" alt="CI & Deploy Cursos EAD" />
  </a>
  <a href="https://xkrulesvitor.github.io/Projeto-Cursos-EAD/">
    <img src="https://img.shields.io/badge/Live_Demo-GitHub_Pages-D95B26?style=for-the-badge&logo=githubpages&logoColor=white" alt="Live Demo Online" />
  </a>
  <img src="https://img.shields.io/badge/Next.js-15-111111?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js 15" />
  <img src="https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript 5.8" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4_OKLCH-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" />
  <img src="https://img.shields.io/badge/Pytest-11%2F11_Mocks-16A34A?style=for-the-badge&logo=pytest&logoColor=white" alt="Pytest 11/11 Passing" />
  <img src="https://img.shields.io/badge/Vitest-10%2F10_Passing-15803D?style=for-the-badge&logo=vitest&logoColor=white" alt="Vitest 10/10 Passing" />
</p>

<!-- Botão de acesso direto online -->
<p align="center">
  <a href="https://xkrulesvitor.github.io/Projeto-Cursos-EAD/"><strong>🌐 Acessar Loja Online via GitHub Pages →</strong></a>
</p>

<!-- Navegação rápida -->
<p align="center">
  <a href="#-demonstração-ao-vivo"><strong>Demo em GIF</strong></a> ·
  <a href="#-funcionalidades-e-diferenciais"><strong>Funcionalidades</strong></a> ·
  <a href="#-galeria-de-telas"><strong>Prints</strong></a> ·
  <a href="#%EF%B8%8F-motor-transacional-de-pedidos-order"><strong>Motor Order</strong></a> ·
  <a href="#-arquitetura-do-projeto"><strong>Arquitetura</strong></a> ·
  <a href="#-instalação-e-execução"><strong>Setup & Run</strong></a> ·
  <a href="#-integração-opcional-com-supabase"><strong>Supabase</strong></a> ·
  <a href="#-testes-automatizados--github-actions-cicd"><strong>Testes & CI</strong></a>
</p>

</div>

---

## 🎬 Demonstração ao Vivo

> Fluxo completo gravado diretamente da exportação estática Next.js (`./out`) rodando em navegador real: Hero em **Light Mode**, alternância para **Dark Mode**, catálogo de **25 trilhas** com busca instantânea, modal de ementa detalhada, carrinho com **desconto progressivo > R$ 100 (10% OFF)** e **Benefício VIP (20% OFF)**, simulação ao vivo de **`PaymentFailedError`** no checkout, aprovação com **Comprovante `#EAD-XXXXXX`**, conclusão de módulos em `/matriculas/` e emissão do **Certificado Oficial Imprimível**.

<div align="center">
  <img src="./docs/assets/demo.gif" alt="Demonstração interativa do Projeto Cursos EAD rodando ao vivo" width="960" />
</div>

---

## ✨ Funcionalidades e Diferenciais

| # | Recurso | Implementação no Cursos EAD | Status |
| :-: | :--- | :--- | :-: |
| **01** | **Catálogo oficial do Núcleo de Projetos** | **25 trilhas técnicas**, **92 cursos** e **564 horas** validadas automaticamente por `validate-catalog.mjs`, cada uma com capa 16:9 exclusiva e ementa módulo a módulo. | ✅ |
| **02** | **Busca instantânea, filtros e atalho `/`** | Pesquisa sem acento por título, tecnologia ou módulo, atalho `/` para focar a busca, 6 categorias, nível, filtro somente promoções e 5 modos de ordenação. | ✅ |
| **03** | **Motor transacional de pedidos (`Order`)** | Implementação canônica em **Python** (`backend/order_engine/`) + paridade **TypeScript** (`src/domain/order.ts`) com injeção de `InventoryService` e `PaymentGateway`. | ✅ |
| **04** | **Descontos inteligentes & Cupons** | **VIP (20% OFF)**, **Progressivo automático (> R$ 100 → 10% OFF)** com barra de progresso no carrinho e cupons (`CP2EJR10`, `VIBE15`, `INATEL20`) — aplicando sempre o maior benefício ao aluno. | ✅ |
| **05** | **Simulador de falhas & Recibo no Checkout** | Teste ao vivo no GitHub Pages aprovação, `PaymentFailedError` e `InventoryShortageError` sem perder o carrinho nem baixar vagas; pedidos aprovados geram comprovante `#EAD-XXXXXX`. | ✅ |
| **06** | **Área Minhas Matrículas + Certificado PDF** | Checklist interativo módulo a módulo em `/matriculas/` que libera o **Certificado Oficial Imprimível** (`@media print` + código de verificação único) ao atingir 100%. | ✅ |
| **07** | **Light Mode & Dark Mode em OKLCH** | Temas calibrados sem flash no carregamento (`themeInitScript`), fontes **Fontsource** self-hosted (`Bricolage Grotesque`, `Figtree`, `JetBrains Mono`) e sombras tingidas. | ✅ |
| **08** | **Acessibilidade, SEO & Página 404** | Link *Pular para o conteúdo*, fechamento com `Escape` em todos os modais/drawers, validação rigorosa de e-mail, página `404` dedicada, favicon SVG e metadados Open Graph. | ✅ |
| **09** | **Pronto para Supabase (Zero Lock-in)** | Roda 100% estático no GitHub Pages via `localStorage` e ativa **Supabase Auth + PostgreSQL** (`supabase/schema.sql` e `seed.sql`) automaticamente quando configurado no `.env`. | ✅ |
| **10** | **CI/CD completo no GitHub Actions** | Pipeline automatizado executando **Pytest (11 testes)**, **validate-catalog**, **Typecheck**, **Vitest (10 testes)** e build estático Next.js antes de publicar no GitHub Pages. | ✅ |

---

## 📸 Galeria de Telas

<table>
  <tr>
    <td width="50%" align="center">
      <strong>1. Home Hero &amp; Oferta em Destaque (Light Mode)</strong><br /><br />
      <img src="./docs/assets/01-hero-light.png" alt="Home Hero do Cursos EAD em Light Mode" />
    </td>
    <td width="50%" align="center">
      <strong>2. Catálogo de 25 Trilhas &amp; Busca com Atalho <code>/</code> (Dark Mode)</strong><br /><br />
      <img src="./docs/assets/02-catalog-dark.png" alt="Catálogo completo de 25 trilhas em Dark Mode" />
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <strong>3. Ementa Detalhada Módulo a Módulo</strong><br /><br />
      <img src="./docs/assets/03-course-detail-modal.png" alt="Modal de ementa detalhada da trilha Python" />
    </td>
    <td width="50%" align="center">
      <strong>4. Carrinho com 10% OFF (&gt; R$ 100), VIP 20% &amp; Vagas</strong><br /><br />
      <img src="./docs/assets/04-cart-progressive-vip.png" alt="Carrinho lateral com desconto progressivo, toggle VIP e vagas" />
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <strong>5. Checkout Transacional (<code>Order.checkout()</code> + Simulador)</strong><br /><br />
      <img src="./docs/assets/05-checkout-order-engine.png" alt="Modal de checkout integrado ao motor transacional Order" />
    </td>
    <td width="50%" align="center">
      <strong>6. Certificado Oficial Imprimível em <code>/matriculas/</code></strong><br /><br />
      <img src="./docs/assets/06-matriculas-certificate.png" alt="Certificado oficial de conclusão pronto para impressão" />
    </td>
  </tr>
</table>

<details>
  <summary><strong>📱 Ver versão Mobile Responsiva (390×844 · Zero Overflow Horizontal)</strong></summary>
  <br />
  <div align="center">
    <img src="./docs/assets/07-mobile-responsive.png" alt="Layout mobile responsivo do Cursos EAD em 390px" width="340" />
  </div>
</details>

---

## ⚙️ Motor Transacional de Pedidos (`Order`)

O projeto incorpora uma arquitetura limpa de checkout orientada a testes em **duas linguagens com 100% de paridade de regras**:

- **Referência Backend em Python:** [`backend/order_engine/order.py`](./backend/order_engine/order.py) + [`backend/tests/test_order.py`](./backend/tests/test_order.py) (`pytest` + `unittest.mock.MagicMock`).
- **Motor Live no Frontend em TypeScript:** [`src/domain/order.ts`](./src/domain/order.ts) + [`tests/order.test.ts`](./tests/order.test.ts) (`Vitest`).

### Garantias de Negócio & Atomicidade

| Etapa do `Order.checkout()` | Comportamento | Exceção em Caso de Falha | Efeito Colateral |
| :---: | :--- | :--- | :--- |
| **1. Validação do Carrinho** | Rejeita carrinhos vazios antes de qualquer I/O externo | `InvalidOrderError` | Zero chamadas a estoque ou gateway |
| **2. Checagem de Estoque** | Consulta `InventoryService.get_stock()` para **todos** os itens | `InventoryShortageError` | Aborta antes da cobrança; estoque intocado |
| **3. Cálculo de Desconto** | VIP `20% OFF` plano; Regular `> 100` recebe `10% OFF`; combina com cupons escolhendo o maior benefício | — | Valor arredondado em 2 casas decimais |
| **4. Cobrança no Gateway** | Chama `PaymentGateway.charge(final_amount, currency)` com captura de erro de rede | `PaymentFailedError` | **Nunca** decrementa estoque se recusado/erro |
| **5. Baixa Atômica** | Executa `InventoryService.decrement_stock()` e marca `status = "COMPLETED"` | — | Vagas atualizadas e recibo emitido |

---

## 🧭 Arquitetura do Projeto

```mermaid
flowchart LR
    Browser["Navegador\nNext.js 15 Static Export\nTailwind v4 OKLCH · Motion"]
    Store["StoreContext\nCarrinho · VIP · Vagas · Cupons"]
    TSOrder["Motor Order (TS)\nsrc/domain/order.ts"]
    PyOrder["Motor Order (Python)\nbackend/order_engine/order.py"]
    Data["Persistência\nlocalStorage / Supabase Auth + Postgres"]
    CI["GitHub Actions CI/CD\nPytest · Catalog · Typecheck · Vitest · Pages"]

    Browser --> Store
    Store --> TSOrder
    Store --> Data
    PyOrder -.->|"Paridade de regras"| TSOrder
    CI -.->|"11 testes com mocks"| PyOrder
    CI -.->|"10 testes + build ./out"| TSOrder
    CI -->|"Deploy automático"| Browser
```

### Estrutura de Pastas

```text
Projeto-Cursos-EAD/
├── backend/
│   ├── order_engine/
│   │   ├── __init__.py
│   │   └── order.py                  # Motor transacional Order, exceções e interfaces mockáveis
│   ├── tests/
│   │   └── test_order.py             # 11 testes unitários em pytest com unittest.mock
│   ├── pytest.ini                    # Configuração pytest (pythonpath = .)
│   └── requirements-dev.txt          # Dependências de teste Python
├── src/
│   ├── app/
│   │   ├── layout.tsx                # Fontes Fontsource, Open Graph, tema anti-flash
│   │   ├── globals.css               # Tokens OKLCH Light/Dark e @media print do certificado
│   │   ├── icon.svg                  # Favicon SVG da marca
│   │   ├── not-found.tsx             # Página 404 personalizada
│   │   ├── page.tsx                  # Vitrine principal (Hero, TrustBar, Ofertas, Catálogo, FAQ)
│   │   ├── matriculas/page.tsx       # Área do aluno com progresso módulo a módulo e Certificado
│   │   └── sobre/page.tsx            # Página Sobre Mim e trajetória técnica
│   ├── domain/
│   │   └── order.ts                  # Paridade TypeScript de Order + adaptadores locais de vagas/gateway
│   ├── context/
│   │   ├── StoreContext.tsx          # Estado global da loja integrado ao Order.checkout()
│   │   └── ThemeContext.tsx          # Alternância de Light/Dark Mode
│   ├── components/
│   │   ├── home/                     # HeroSection, PromoShowcase, CatalogSection, FAQ, Testimonials
│   │   ├── layout/                   # AppShell (Skip link), Navbar, Footer, ThemeToggle, ToastStack
│   │   └── store/                    # CourseCard, CourseDetailModal, CartDrawer, CheckoutModal, AuthModal, CertificateModal
│   ├── data/                         # Catálogo das 25 trilhas (courses.ts), FAQ, depoimentos e perfil
│   └── services/                     # courseService, enrollmentService, authService (Local + Supabase)
├── tests/
│   ├── order.test.ts                 # 7 testes unitários do motor Order em Vitest
│   └── format.test.ts                # 3 testes de formatadores e adaptadores de loja
├── scripts/
│   ├── validate-catalog.mjs          # Auditoria automática de 25 trilhas, 92 cursos, 564h e copy
│   └── generate-seed.mjs             # Gerador de supabase/seed.sql
├── supabase/
│   ├── schema.sql                    # DDL das tabelas e políticas RLS
│   └── seed.sql                      # Carga inicial das 25 trilhas
├── docs/
│   ├── assets/                       # demo.gif + 7 prints Light/Dark/Mobile
│   └── superpowers/                  # Especificações e planos de arquitetura
├── .github/workflows/deploy.yml      # Pipeline CI (Pytest + Vitest + Typecheck + Catalog) + CD GitHub Pages
└── README.md
```

---

## 🚀 Instalação e Execução

### Pré-requisitos

- **Node.js 20+** (`node -v`) e **npm**
- **Python 3.11+** *(opcional, para rodar a suite `pytest` do módulo `backend/order_engine/`)*

### 1. Clonar o repositório

```bash
git clone https://github.com/XkrulesVitor/Projeto-Cursos-EAD.git
cd Projeto-Cursos-EAD
```

### 2. Instalar dependências e rodar a loja (Frontend Next.js)

#### Windows (PowerShell)

```powershell
npm.cmd install
npm.cmd run validate:catalog
npm.cmd run dev
```

#### macOS / Linux (Bash / Zsh)

```bash
npm install
npm run validate:catalog
npm run dev
```

Acesse no navegador: **[http://localhost:3000](http://localhost:3000)**

### 3. Gerar a exportação estática (`./out`)

```bash
npm run build
```

---

## 🗄️ Integração Opcional com Supabase

Por padrão, a loja opera 100% estática no navegador (`localStorage`) sem exigir chaves externas. Para ativar autenticação e banco PostgreSQL reais:

1. Crie um projeto gratuito em [supabase.com](https://supabase.com).
2. No **SQL Editor**, execute [`supabase/schema.sql`](./supabase/schema.sql) e depois [`supabase/seed.sql`](./supabase/seed.sql).
3. Copie [`.env.example`](./.env.example) para `.env.local` e preencha:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Em produção no GitHub Pages, adicione essas duas chaves em **Settings → Secrets and variables → Actions**.

---

## 🧪 Testes Automatizados & GitHub Actions (CI/CD)

A cada push na branch `main`, o workflow [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml) executa automaticamente 5 portões de qualidade antes de publicar em **[https://xkrulesvitor.github.io/Projeto-Cursos-EAD/](https://xkrulesvitor.github.io/Projeto-Cursos-EAD/)**:

1. **Pytest (11 testes com `unittest.mock`):** valida todas as regras e garantias atômicas do motor Python `Order`.
2. **Integridade do catálogo (`npm run validate:catalog`):** garante exatamente 25 trilhas, 92 cursos, 564 horas, capas exclusivas e conformidade de copy.
3. **Verificação estática (`npm run typecheck`):** valida tipagem TypeScript `strict`.
4. **Vitest (10 testes):** valida a paridade TypeScript do motor `Order`, e-mails, formatadores e adaptadores locais.
5. **Build & Deploy (`next build`):** exporta `./out` e publica no **GitHub Pages**.

### Rodando todas as validações localmente

```bash
# 1. Suite Python com mocks (pytest)
cd backend
pip install -r requirements-dev.txt
pytest -v

# 2. Suite TypeScript, integridade e build (na raiz)
cd ..
npm run validate:catalog
npm test
npm run typecheck
npm run build
```

<details>
  <summary><strong>📄 Ver saída esperada das suites Pytest (11/11) e Vitest (10/10)</strong></summary>

```text
# Python (backend/)
tests/test_order.py::test_add_and_remove_items_calculates_raw_total PASSED                      [  9%]
tests/test_order.py::test_add_item_rejects_negative_price_and_non_positive_quantity PASSED      [ 18%]
tests/test_order.py::test_regular_customer_discount_boundary_at_100 PASSED                      [ 27%]
tests/test_order.py::test_vip_customer_always_gets_flat_20_percent_off PASSED                   [ 36%]
tests/test_order.py::test_checkout_success_for_regular_order_above_100 PASSED                   [ 45%]
tests/test_order.py::test_checkout_success_for_vip_order PASSED                                 [ 54%]
tests/test_order.py::test_checkout_empty_cart_raises_invalid_order_without_touching_services PASSED [ 63%]
tests/test_order.py::test_checkout_shortage_aborts_before_payment_and_stock_decrement PASSED    [ 72%]
tests/test_order.py::test_checkout_payment_declined_never_decrements_stock PASSED               [ 81%]
tests/test_order.py::test_checkout_gateway_network_exception_wraps_error_and_preserves_stock PASSED [ 90%]
tests/test_order.py::test_base_service_interfaces_require_concrete_implementation PASSED        [100%]
============================= 11 passed ==============================

# TypeScript (raiz)
 ✓ tests/order.test.ts (7 tests)
 ✓ tests/format.test.ts (3 tests)
 Test Files  2 passed (2)
      Tests  10 passed (10)
```

</details>

---

<div align="center">
  Desenvolvido com Next.js 15, TypeScript, Python e engenharia orientada a testes por <strong>Vitor Hugo Felipe Noronha (XkrulesVitor)</strong>.
</div>
