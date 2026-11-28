# República Santo Grau — Site Oficial

![Cloudflare Protection](https://img.shields.io/badge/Protected%20by-Cloudflare-orange?logo=cloudflare) ![Website Status](https://img.shields.io/website?url=https%3A%2F%2Fwww.repsantograu.com.br&label=Online&color=success)

Repositório oficial do site da **República Santo Grau** (Itajubá, MG). Uma plataforma web estática moderna, focada em ultra-alta performance, acessibilidade, SEO automatizado e arquitetura edge-native.

**🌐 Site:** [www.repsantograu.com.br](https://www.repsantograu.com.br/)

---

## 🚀 Tecnologias e Stack

Frontend construído sem frameworks pesados, priorizando velocidade, simplicidade e controle total.

| Camada              | Tecnologias                                                            |
| :------------------ | :--------------------------------------------------------------------- |
| **Frontend**        | HTML5 Semântico, **Tailwind CSS v4**, JavaScript (ES2022+)             |
| **Estilização**     | Tailwind CLI, Fontes locais (Montserrat & Playfair Display WOFF2)      |
| **Build System**    | Node.js, `esbuild`, `html-minifier-terser`                             |
| **Automação (SEO)** | Node.js nativo (Sitemap & humans.txt) + Python (Google Places API)     |
| **Infraestrutura**  | **Cloudflare Pages** (Hospedagem Edge & Functions), **Cloudflare CDN** |

---

## 🛡️ Segurança e Performance

A arquitetura foi desenhada para ser segura e extremamente rápida.

### Infraestrutura

- **Cloudflare Pages & CDN:** Hospedagem estática na borda global com CI/CD integrado ao GitHub, SSL/TLS automático, proteção DDoS e Edge Middleware (`functions/_middleware.js`) para redirecionamento canônico 301 e Early Hints (HTTP 103).

### Configurações de Segurança (`public/_headers`)

- **Headers de Segurança:**
  - `Content-Security-Policy`: Restringe fontes de scripts/estilos.
  - `X-Frame-Options`: Bloqueia clickjacking (`DENY`).
  - `HSTS`: Força HTTPS com `includeSubDomains; preload`.
  - `Permissions-Policy`: Desativa recursos sensíveis (câmera, microfone, geolocalização).

### Otimizações Web Vitals

- **Imagens:** Formatos AVIF e WebP com decoding assíncrono e lazy loading.
- **Cache:** CDN edge-cached com `immutable` para assets estáticos e cache-busting via hash SHA-256 nos HTMLs (sem Service Worker).
- **Minificação:** HTML, CSS, JS e JSON comprimidos no build de produção.
- **Fonts:** Fontes locais (WOFF2) com preload e Early Hints.

---

## 🤖 Automação e CI/CD

O site se mantém atualizado automaticamente através do pipeline de build e de workflows do GitHub Actions, eliminando manutenção manual repetitiva.

### 1. Atualização de Avaliações (`rating_update.yml`)

- **Quando:** Semanalmente (Segunda-feira, 01:00 UTC).
- **O que faz:** Consulta a Google Places API para atualizar a nota e número de avaliações da república.
- **Script:** `scripts/automation/rating_update.py`

### 2. Metadados e Sitemap (Build Step)

- **Quando:** Durante o processo de build (`npm run build:dist`).
- **O que faz:** Atualiza as datas `<lastmod>` no `public/sitemap.xml` (via `git log`) e a data em `public/humans.txt`.
- **Script:** `scripts/automation/update_metadata.js`

### 3. Vagas e Comodidades (Build Step)

- **Quando:** Durante o processo de build (`npm run build`).
- **O que faz:** Valida com Zod e regenera o HTML principal atualizando as informações de vagas disponíveis, comodidades e metadados SEO (JSON-LD), com base no conteúdo de `src/data/vagas.json` e `src/data/amenities.json`.
- **Script:** `scripts/build/update_vacancy.js`

---

## 📂 Estrutura de Arquivos

```
repsantograu/
├── .github/workflows/          # Workflows de CI/CD e automação
├── docs/                       # Documentação interna (Dev_Guide.md) e divulgação
├── functions/                  # Edge Middleware do Cloudflare Pages (_middleware.js)
├── public/                     # Arquivos estáticos (Copiados direto pro dist)
│   ├── fonts/                  # Fontes locais (WOFF2)
│   ├── icons/                  # Ícones e favicons
│   ├── imagens/                # Fotos otimizadas (AVIF/WebP)
│   ├── _headers                # Headers HTTP de segurança e cache
│   ├── _redirects              # Redirecionamentos estáticos
│   ├── robots.txt              # Diretrizes para crawlers e bots de IA
│   ├── sitemap.xml             # Mapa do site para SEO
│   ├── llms.txt                # Resumo executivo para IAs
│   └── llms-full.txt           # Dossiê completo para IAs
├── scripts/                    # Scripts do projeto
│   ├── automation/             # Automações em Node.js e Python (SEO e API)
│   └── build/                  # Scripts de build, validação, Lighthouse e purge
├── src/                        # Código fonte
│   ├── config/                 # Configuração do Lighthouse CI
│   ├── data/                   # vagas.json e amenities.json
│   ├── js/                     # Lógica principal (script.js / script.min.js)
│   ├── pages/                  # index.html, fotos.html, 404.html
│   └── styles/                 # input.css (Tailwind)
├── dist/                       # (Gerado) Versão de produção otimizada
└── package.json                # Dependências e Scripts NPM
```

---

## 💻 Desenvolvimento Local

### Pré-requisitos

- **Node.js** (v24+)
- **Python 3.9+** (opcional, para rodar scripts de automação)

### 1. Instalação

```bash
# Clone o repositório
git clone https://github.com/victor-silverio/repsantograu.git
cd repsantograu

# Instale as dependências
npm install
pip install -r scripts/automation/requirements.txt  # Opcional
```

### 2. Rodando o Projeto

**Modo Desenvolvimento (com Hot Reload do CSS):**
Este comando observa mudanças no CSS e recompila automaticamente.

```bash
npm run dev
```

Abra `src/pages/index.html` no seu navegador (ou use uma extensão como Live Server).

**Gerar Build de Produção:**
Executa formatação, lint, metadados, build, minificação com cache-busting SHA-256 em `dist/`, validação de integridade, Lighthouse CI periódico e purge de cache Cloudflare.

```bash
npm run build:dist
```

---

## 📞 Contato

| Canal         | Link                                                                            |
| :------------ | :------------------------------------------------------------------------------ |
| **WhatsApp**  | +55 (11) 96906-2710 (André / PM)                                                |
| **Instagram** | [@republicasantograuitajuba](https://instagram.com/republicasantograuitajuba)   |
| **Email**     | [Victoraugusto4096@gmail.com](mailto:Victoraugusto4096@gmail.com)               |
| **GitHub**    | [victor-silverio/repsantograu](https://github.com/victor-silverio/repsantograu) |

---

© 2026 República Santo Grau. Desenvolvido por **Victor Augusto**.
