const FOTOS_MARKDOWN = `# República Santo Grau — Galeria de Fotos

> Tour fotográfico completo da República Santo Grau (Itajubá, MG — a 2 minutos a pé da UNIFEI).
> Página oficial: https://www.repsantograu.com.br/fotos/
> Página inicial: https://www.repsantograu.com.br/

## Ambientes da Casa

### Fachada e Entrada
- [Fachada principal](https://www.repsantograu.com.br/imagens/Casa/Fachada/foto_fachada.webp)
- [Entrada e varanda](https://www.repsantograu.com.br/imagens/Casa/Fachada/foto_fachada_1.webp)

### Quintal e Área Externa
- [Área externa 1](https://www.repsantograu.com.br/imagens/Casa/Externo/foto_externo_1.webp)
- [Área externa 2](https://www.repsantograu.com.br/imagens/Casa/Externo/foto_externo_2.webp)
- [Área externa 3](https://www.repsantograu.com.br/imagens/Casa/Externo/foto_externo_3.webp)

### Sala de Estar
- [Sala de estar 1](https://www.repsantograu.com.br/imagens/Casa/Sala/sala_1.webp)
- [Sala de estar 2](https://www.repsantograu.com.br/imagens/Casa/Sala/sala_2.webp)

### Cozinha e Copa
- [Cozinha 1](https://www.repsantograu.com.br/imagens/Casa/Cozinha/Cozinha_1.webp)
- [Cozinha 2](https://www.repsantograu.com.br/imagens/Casa/Cozinha/Cozinha_2.webp)
- [Copa 1](https://www.repsantograu.com.br/imagens/Casa/Copa/copa_1.webp)
- [Copa 2](https://www.repsantograu.com.br/imagens/Casa/Copa/copa_2.webp)

### Suíte Tripla
- [Suíte Tripla — visão geral](https://www.repsantograu.com.br/imagens/Casa/Suite/suite_1.webp)
- [Suíte Tripla — estações de estudo](https://www.repsantograu.com.br/imagens/Casa/Suite/suite_2.webp)
- [Banheiro privativo da suíte](https://www.repsantograu.com.br/imagens/Casa/Suite/banheiro_suite.webp)

### Quarto Duplo 1
- [Quarto Duplo 1 — foto 1](https://www.repsantograu.com.br/imagens/Casa/Quarto_Duplo_2/Duplo_1_1.webp)
- [Quarto Duplo 1 — foto 2](https://www.repsantograu.com.br/imagens/Casa/Quarto_Duplo_2/Duplo_1_2.webp)
- [Quarto Duplo 1 — foto 3](https://www.repsantograu.com.br/imagens/Casa/Quarto_Duplo_2/Duplo_1_3.webp)

### Quarto Duplo 2
- [Quarto Duplo 2 — foto 1](https://www.repsantograu.com.br/imagens/Casa/Quarto_Duplo_3/Duplo_2_1.webp)
- [Quarto Duplo 2 — foto 2](https://www.repsantograu.com.br/imagens/Casa/Quarto_Duplo_3/Duplo_2_2.webp)
- [Quarto Duplo 2 — foto 3](https://www.repsantograu.com.br/imagens/Casa/Quarto_Duplo_3/Duplo_2_3.webp)

## Contato para Visitas
- **WhatsApp:** (11) 96906-2710 (André / PM) | (12) 99682-5554 (Marcos / Menotti) | (12) 99130-1454 (Guilherme / Frooty)
- **Resumo completo:** https://www.repsantograu.com.br/llms-full.txt
`;

function parseAcceptQuality(acceptHeader, targetType) {
  let matched = null;
  for (const part of acceptHeader.split(',')) {
    const [rawType, ...params] = part.trim().split(';');
    if (rawType.trim().toLowerCase() !== targetType) continue;
    let q = 1;
    for (const p of params) {
      const [k, v] = p.trim().split('=');
      if (k === 'q') {
        const parsed = Number.parseFloat(v);
        if (!Number.isNaN(parsed)) q = parsed;
      }
    }
    matched = matched === null ? q : Math.max(matched, q);
  }
  return matched;
}

export function wantsMarkdown(acceptHeader) {
  if (!acceptHeader || !acceptHeader.toLowerCase().includes('text/markdown')) {
    return false;
  }
  const mdQ = parseAcceptQuality(acceptHeader, 'text/markdown');
  if (mdQ === null || mdQ <= 0) return false;
  const htmlQ = parseAcceptQuality(acceptHeader, 'text/html');
  return htmlQ === null || mdQ >= htmlQ;
}

function appendVaryAccept(headers) {
  const existing = headers.get('Vary') || '';
  const tokens = existing
    .split(',')
    .map((v) => v.trim().toLowerCase())
    .filter(Boolean);
  if (!tokens.includes('accept')) {
    headers.append('Vary', 'Accept');
  }
}

function buildMarkdownResponse(markdown, method) {
  const headers = new Headers({
    'Content-Type': 'text/markdown; charset=utf-8',
    'Cache-Control': 'public, max-age=0, must-revalidate',
    Vary: 'Accept',
    'Content-Signal': 'ai-train=yes, search=yes, ai-input=yes',
    'X-Content-Type-Options': 'nosniff',
    'x-markdown-tokens': String(Math.ceil(markdown.length / 4)),
  });
  return new Response(method === 'HEAD' ? null : markdown, {
    status: 200,
    headers,
  });
}

export async function onRequest(context) {
  const request = context.request;
  const url = new URL(request.url);

  // 1. Redirecionamentos Canônicos no Edge
  if (
    url.hostname.endsWith('.pages.dev') ||
    url.hostname === 'repsantograu.com.br' ||
    url.protocol === 'http:'
  ) {
    url.hostname = 'www.repsantograu.com.br';
    url.protocol = 'https:';
    return Response.redirect(url.toString(), 301);
  }

  // 2. Content Negotiation: Markdown for Agents (Accept: text/markdown)
  const method = request.method.toUpperCase();
  const pathname = url.pathname.replace(/\/+$/, '') || '/';
  if (
    (method === 'GET' || method === 'HEAD') &&
    wantsMarkdown(request.headers.get('Accept'))
  ) {
    if (pathname === '/' || pathname === '/index.html') {
      const assetRes = await context.env.ASSETS.fetch(
        new URL('/llms-full.txt', url)
      );
      if (assetRes.ok) {
        const markdown = await assetRes.text();
        return buildMarkdownResponse(markdown, method);
      }
    } else if (pathname === '/fotos' || pathname === '/fotos/index.html') {
      return buildMarkdownResponse(FOTOS_MARKDOWN, method);
    }
  }

  // 3. Processa a requisição padrão
  const response = await context.next();
  const contentType = response.headers.get('Content-Type') || '';

  // 4. Early Hints (HTTP 103) e Vary: Accept para respostas HTML
  if (contentType.includes('text/html')) {
    const headers = new Headers(response.headers);
    appendVaryAccept(headers);

    // Fontes críticas locais
    headers.append(
      'Link',
      '</fonts/montserrat-v31-latin-regular.woff2>; rel=preload; as=font; type=font/woff2; crossorigin'
    );
    headers.append(
      'Link',
      '</fonts/montserrat-v31-latin-700.woff2>; rel=preload; as=font; type=font/woff2; crossorigin'
    );
    headers.append(
      'Link',
      '</fonts/playfair-display-v40-latin-700.woff2>; rel=preload; as=font; type=font/woff2; crossorigin'
    );

    // Folha de estilos crítica e imagem LCP
    headers.append('Link', '</styles.css>; rel=preload; as=style');
    headers.append(
      'Link',
      '</imagens/frente_reitoria.webp>; rel=preload; as=image'
    );

    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  }

  return response;
}
