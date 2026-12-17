# República Santo Grau — Site Oficial

![Cloudflare Protection](https://img.shields.io/badge/Protected%20by-Cloudflare-orange?logo=cloudflare) ![Website Status](https://img.shields.io/website?url=https%3A%2F%2Fwww.repsantograu.com.br&label=Online&color=success)

Repositório oficial do site da **República Santo Grau** (Itajubá, MG). Uma plataforma web estática moderna, focada em ultra-alta performance, acessibilidade, SEO técnico, **Agent Readiness** (Level 3 — Agent-Readable) e arquitetura edge-native.

**🌐 Site:** [www.repsantograu.com.br](https://www.repsantograu.com.br/)

---

## 🚀 Tecnologias e Stack

Frontend construído sem frameworks pesados, priorizando velocidade, simplicidade e controle total.

| Camada              | Tecnologias                                                                 |
| :------------------ | :-------------------------------------------------------------------------- |
| **Frontend**        | HTML5 Semântico, **Tailwind CSS v4**, JavaScript (ES2022+)                  |
| **Estilização**     | Tailwind CLI, Fontes locais (Montserrat & Playfair Display WOFF2)           |
| **Build System**    | Node.js, `esbuild`, `html-minifier-terser`, `zod`                           |
| **Automação (SEO)** | Node.js nativo (`sitemap.xml` & `humans.txt`) + Python (Google Places API)  |
| **Infraestrutura**  | **Cloudflare Pages** (Edge Functions & CDN), DNSSEC, DMARC, SSL Full Strict |

---

## 🛡️ Segurança, Performance e Agent Readiness

A arquitetura foi desenhada para ser segura, rápida e diretamente legível por navegadores, buscadores e agentes de IA.

### Infraestrutura & Edge (`functions/_middleware.js`)

- **Redirecionamento Canônico (301):** força `https://www.repsantograu.com.br` a partir de `*.pages.dev`, domínio apex e `http://`.
- **Markdown for Agents (Content Negotiation):** requisições com `Accept: text/markdown` em `/` e `/fotos/` recebem `text/markdown; charset=utf-8` com `Vary: Accept`, `x-markdown-tokens` e `Content-Signal`, enquanto navegadores continuam recebendo HTML.
- **Early Hints (HTTP 103):** injeta cabeçalhos `Link` de preload para fontes críticas, CSS e imagem LCP.

### Segurança, SEO e Descoberta para Agentes

- **Headers HTTP (`public/_headers`):** `Content-Security-Policy`, `X-Frame-Options: DENY`, `HSTS` (`includeSubDomains; preload`), `Permissions-Policy`, `Content-Signal` e headers `Link` (RFC 8288 / RFC 9727: `service-doc`, `describedby`, `security`, `author`).
- **Metadados padronizados:**
  - `public/llms.txt` e `public/llms-full.txt` (especificação `llmstxt.org`)
  - `public/robots.txt` (RFC 9309 + regras para crawlers de IA + `Content-Signal`)
  - `public/sitemap.xml` (Sitemaps 0.9 com `<lastmod>` ISO 8601 e `<image:loc>`, sem tags depreciadas)
  - `public/.well-known/security.txt` (RFC 9116, com cópia legada em `/security.txt`)
  - `public/humans.txt` (`humanstxt.org`)
- **DNS & SSL:** DNSSEC ativo, SPF + DKIM + DMARC configurados e SSL/TLS em modo **Full (Strict)**.

### Otimizações Web Vitals

- **Imagens:** Formatos AVIF e WebP com `decoding="async"` e `loading="lazy"`.
- **Cache:** CDN edge-cached com `immutable` para assets estáticos e cache-busting via hash SHA-256 nos HTMLs (sem Service Worker).
- **Minificação:** HTML, CSS, JS e JSON comprimidos no build de produção.
- **Fonts:** Fontes locais (WOFF2) com preload e Early Hints.

---

## 🤖 Automação e CI/CD

### 1. Atualização de Avaliações (`rating_update.yml`)

- **Execução:** `workflow_dispatch` manual (cron semanal pausado até renovação das credenciais do bot).
- **O que faz:** Consulta a Google Places API para atualizar a nota e o número de avaliações da república.
- **Script:** `scripts/automation/rating_update.py`

### 2. Metadados e Sitemap (Build Step)

- **Quando:** Durante o processo de build (`npm run build:dist`).
- **O que faz:** Atualiza as datas `<lastmod>` no `public/sitemap.xml` (via `git log`) e a data em `public/humans.txt`.
- **Script:** `scripts/automation/update_metadata.js`

### 3. Vagas e Comodidades (Build Step)

- **Quando:** Durante o processo de build (`npm run build`).
- **O que faz:** Valida com Zod (`src/data/vagas.json`, aceitando formato `AAAA` ou `AAAA.S`, e `src/data/amenities.json`) e regenera o HTML principal atualizando o badge de vagas, comodidades, FAQ e JSON-LD.
- **Script:** `scripts/build/update_vacancy.js`

### 4. Purga Automática de Cache Cloudflare (Build Step)

- **Quando:** Ao final do pipeline de produção (`npm run build:dist`).
- **O que faz:** Limpa automaticamente todo o cache da zona na CDN da Cloudflare via API (`purge_everything: true`) usando `CLOUDFLARE_ZONE_ID` e `CLOUDFLARE_API_TOKEN` configurados no ambiente.
- **Script:** `scripts/build/purge_cache.js`

---

## 📂 Estrutura de Arquivos

```
repsantograu/
├── .github/workflows/          # Workflows de CI/CD e automação
├── docs/                       # Documentação interna (Dev_Guide.md) e textos de divulgação
├── functions/                  # Edge Middleware do Cloudflare Pages (_middleware.js)
├── public/                     # Arquivos estáticos copiados para dist/
│   ├── .well-known/            # security.txt (RFC 9116)
│   ├── fonts/                  # Fontes locais (WOFF2)
│   ├── icons/                  # Ícones e favicons
│   ├── imagens/                # Fotos otimizadas (AVIF/WebP)
│   ├── _headers                # Headers HTTP de segurança, cache, Link e Content-Signal
│   ├── _redirects              # Redirecionamentos estáticos
│   ├── robots.txt              # RFC 9309 + crawlers de IA + Content-Signal
│   ├── sitemap.xml             # Sitemap XML (com <lastmod> e <image:loc>)
│   ├── humans.txt              # Créditos e stack técnico
│   ├── llms.txt                # Índice estruturado para LLMs (llmstxt.org)
│   └── llms-full.txt           # Dossiê completo para LLMs e Markdown for Agents
├── scripts/
│   ├── automation/             # Automações em Node.js e Python (SEO e API)
│   └── build/                  # Build, validação Zod/dist, Lighthouse CI e purge de cache
├── src/
│   ├── config/                 # Configuração e contador do Lighthouse CI
│   ├── data/                   # vagas.json e amenities.json
│   ├── js/                     # script.js / script.min.js
│   ├── pages/                  # index.html, fotos.html, 404.html
│   └── styles/                 # input.css (Tailwind v4)
├── dist/                       # (Gerado) Versão de produção otimizada
└── package.json                # Dependências e scripts NPM
```

---

## 💻 Desenvolvimento Local

### Pré-requisitos

- **Node.js** (v22+)
- **Python 3.9+** (opcional, para rodar scripts de automação)

### 1. Instalação

```bash
git clone https://github.com/victor-silverio/repsantograu.git
cd repsantograu

npm ci
pip install -r scripts/automation/requirements.txt  # Opcional
```

### 2. Comandos Principais

```bash
# Watcher do Tailwind CSS em desenvolvimento
npm run dev

# Validação rápida (Prettier + ESLint + Zod)
npm run check

# Build completo de produção (lint, metadados, build, dist/, validação, Lighthouse periódico e purge)
npm run build:dist

# Preview local do dist/ na porta 3000
npm run preview
```

---

## 📞 Contato

| Canal         | Link                                                                            |
| :------------ | :------------------------------------------------------------------------------ |
| **WhatsApp**  | (11) 96906-2710 (André / PM) · (12) 99682-5554 (Marcos / Menotti) · (12) 99130-1454 (Guilherme / Frooty) |
| **Instagram** | [@republicasantograuitajuba](https://instagram.com/republicasantograuitajuba)   |
| **Email**     | [Victor@victorsilverio.eng.br](mailto:Victor@victorsilverio.eng.br)             |
| **GitHub**    | [victor-silverio/repsantograu](https://github.com/victor-silverio/repsantograu) |

---

© 2026 República Santo Grau. Desenvolvido por **Victor Silvério**.
