// Gera o site publicado, na pasta publico/. Roda sozinho na Vercel a cada envio.
// Cada .html daqui tem os dois idiomas. Este arquivo cria uma página em português (/about)
// e outra em inglês (/en/about), cada uma só com o seu texto, título, descrição e endereços.
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { PAGINAS, MOD } from './paginas.mjs';
import { ALTS } from './alts.mjs';

const SITE = 'https://www.giulopesgalvao.com.br', D = 'publico';
const IMG = JSON.parse(fs.readFileSync('imagens.json', 'utf8'));
fs.rmSync(D, { recursive: true, force: true });
fs.mkdirSync(D + '/en', { recursive: true });
for (const x of ['cases', 'images', 'files', 'fontes', 'icones', 'salina', 'cena.js', 'comum.js', 'robots.txt', 'llms.txt', 'favicon.ico']) fs.cpSync(x, path.join(D, x), { recursive: true });
const v = x => '/' + x + '?v=' + crypto.createHash('md5').update(fs.readFileSync(x)).digest('hex').slice(0, 8);

const url = (p, l) => { const b = p === 'index' ? '' : '/' + p; return l === 'en' ? '/en' + b : b || '/'; };
const esc = s => s.replace(/&(?!\w+;|#)/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

// Tira os elementos do outro idioma (class pt, pt-inline, en, en-inline)
function so(html, fora) {
  const abre = new RegExp('<([a-z0-9]+)\\b[^>]*\\bclass="(?:[^"]*\\s)?' + fora + '(?:-inline)?(?:\\s[^"]*)?"[^>]*>', 'g');
  let m;
  while ((m = abre.exec(html))) {
    const t = new RegExp('<(/?)' + m[1] + '\\b[^>]*>', 'g'); t.lastIndex = abre.lastIndex;
    let n = 1, f;
    while (n && (f = t.exec(html))) n += f[1] ? -1 : 1;
    if (!f) throw new Error('Elemento sem fechamento: ' + m[0]);
    html = html.slice(0, m.index) + html.slice(t.lastIndex); abre.lastIndex = m.index;
  }
  return html;
}

// Monta os cards da home no HTML, para quem lê sem JavaScript (Google, IA, leitores)
function cards(html, l) {
  const i = html.indexOf('const WORK = ['), j = html.indexOf('// ── MOBILE MENU');
  const els = {}, doc = { getElementById: id => els[id] ||= { style: {}, classList: { toggle() {} }, innerHTML: '', textContent: '' }, querySelectorAll: () => [], body: { classList: { toggle() {} } }, documentElement: {} };
  new Function('document', 'localStorage', html.slice(i, j) + `;currentLang='${l}';renderWork();`)(doc, { setItem() {}, getItem() {} });
  const poe = (id, x) => { html = html.replace(new RegExp('(<div[^>]*id="' + id + '"[^>]*>)(</div>)'), (_, a, b) => a + x + b); };
  poe('filter-tabs', els['filter-tabs'].innerHTML); poe('work-grid', els['work-grid'].innerHTML);
  return html;
}

const PESSOA = l => ({ '@type': 'Person', '@id': SITE + '/#giuliana', name: 'Giuliana Lopes Galvão', jobTitle: 'UX Designer & Design Engineer', url: SITE + '/', image: SITE + '/images/giuliana-preto-1-1.webp', knowsLanguage: ['pt-BR', 'en'], knowsAbout: ['UX Design', 'UX Research', 'Service Design', 'Product Discovery', 'Usability Testing', 'Accessibility', 'Design Engineering', 'AI Engineering', 'Brand Identity', 'Web Design'], address: { '@type': 'PostalAddress', addressRegion: 'MG', addressCountry: 'BR' }, sameAs: ['https://www.linkedin.com/in/giulianalg', 'https://github.com/giulopesg'] });
function dados(p, l) {
  const g = PAGINAS[p], [tit, des] = g[l], u = SITE + url(p, l), en = l === 'en', im = `${SITE}/images/og/${p}-${l}.jpg`;
  const base = { '@id': u + '#pagina', url: u, name: tit, description: des, inLanguage: en ? 'en' : 'pt-BR', dateModified: g.mod || MOD, isPartOf: { '@id': SITE + '/#site' } };
  const lista = [PESSOA(l)];
  if (p === 'index') {
    const s = en ? ['Brand identity', 'Websites and platforms', 'Systems and apps with AI engineering', 'UX consulting', 'UX for public projects'] : ['Identidade visual', 'Sites e plataformas', 'Sistemas e apps com engenharia de IA', 'Consultoria de UX', 'UX em projetos públicos'];
    lista.push({ '@type': 'WebSite', '@id': SITE + '/#site', name: 'Giuliana Lopes Galvão', url: SITE + '/', inLanguage: ['pt-BR', 'en'], publisher: { '@id': SITE + '/#giuliana' } },
      { '@type': 'ProfessionalService', '@id': SITE + '/#servicos', name: 'Giuliana Lopes Galvão', description: des, url: u, image: im, email: 'giulopesg@gmail.com', founder: { '@id': SITE + '/#giuliana' }, address: { '@type': 'PostalAddress', addressRegion: 'MG', addressCountry: 'BR' }, areaServed: ['Brasil', 'Worldwide'], availableLanguage: ['pt-BR', 'en'], hasOfferCatalog: { '@type': 'OfferCatalog', name: en ? 'Services' : 'Serviços', itemListElement: s.map(name => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name } })) } });
  } else {
    const nome = p === 'about' ? (en ? 'About' : 'Sobre') : p === 'recrutadores' ? (en ? 'Recruiters' : 'Recrutadores') : p === 'privacidade' ? (en ? 'Privacy' : 'Privacidade') : (en && g.nomeEn) || g.nome;
    lista.push(g.data ? { '@type': 'Article', ...base, headline: tit, image: im, datePublished: g.data, author: { '@id': SITE + '/#giuliana' }, publisher: { '@id': SITE + '/#giuliana' }, mainEntityOfPage: u } : { '@type': p === 'privacidade' ? 'WebPage' : 'ProfilePage', ...base, ...(p === 'privacidade' ? {} : { mainEntity: { '@id': SITE + '/#giuliana' } }) },
      { '@type': 'BreadcrumbList', itemListElement: [[en ? 'Home' : 'Início', SITE + url('index', l)], [nome, u]].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) });
  }
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': lista }).replace(/</g, '\\u003c');
}

const FONTES = `@font-face{font-family:'Cormorant Garamond';font-style:normal;font-weight:300 700;font-display:swap;src:url(/fontes/cormorant.woff2) format('woff2')}
@font-face{font-family:'Cormorant Garamond';font-style:italic;font-weight:300 700;font-display:swap;src:url(/fontes/cormorant-italico.woff2) format('woff2')}
@font-face{font-family:'DM Sans';font-style:normal;font-weight:100 1000;font-display:swap;src:url(/fontes/dm-sans.woff2) format('woff2')}
@font-face{font-family:'DM Mono';font-style:normal;font-weight:300 400;font-display:swap;src:url(/fontes/dm-mono.woff2) format('woff2')}
@font-face{font-family:'Cormorant R';src:local('Times New Roman'),local('Tinos'),local('Liberation Serif');size-adjust:92%;ascent-override:100%;descent-override:31%;line-gap-override:0%}
@font-face{font-family:'DM Sans R';src:local('Arial'),local('Liberation Sans'),local('Roboto');size-adjust:104%;ascent-override:95%;descent-override:30%;line-gap-override:0%}`;
const COMUM = `:where(img,video){max-width:100%;height:auto}
.pular{position:fixed;left:16px;top:-80px;z-index:10000;background:#fff;color:#1C1917;padding:14px 22px;border-radius:12px;font:500 17px 'DM Sans',sans-serif}
.pular:focus{top:12px}
:focus-visible{outline:3px solid #6B4FA0;outline-offset:2px;box-shadow:0 0 0 5px #fff}
main:focus{outline:0;box-shadow:none}
a.lang-btn{text-decoration:none;display:inline-flex;align-items:center;justify-content:center;min-height:32px}
.nav-mobile a.lang-btn{font-size:15px;padding:0 22px;min-height:44px}
.nav-burger{min-width:44px;min-height:44px;align-items:center;justify-content:center}
.case-back,.footer-back,.contact-detail a,footer a{display:inline-flex;align-items:center;min-height:32px}
.outro{position:fixed;left:16px;right:16px;bottom:16px;z-index:200;margin:auto;max-width:460px;display:flex;align-items:center;gap:14px;background:#1C1917;color:#fff;border:1px solid rgba(255,255,255,.2);border-radius:18px;padding:12px 12px 12px 22px;font:400 16px/1.4 'DM Sans',sans-serif;box-shadow:0 12px 40px rgba(0,0,0,.35)}
.outro a{margin-left:auto;background:#fff;color:#1C1917;border-radius:30px;padding:10px 18px;min-height:44px;display:inline-flex;align-items:center;text-decoration:none;font-weight:500;white-space:nowrap}
.outro button{background:none;border:0;color:#fff;font-size:22px;width:44px;height:44px;cursor:pointer;border-radius:50%;flex:none}
.biscoito{position:fixed;left:24px;bottom:24px;z-index:190;width:396px;max-width:calc(100vw - 32px);box-sizing:border-box;padding:24px;border-radius:24px;color:#fff;font:400 16px/1.55 'DM Sans','DM Sans R',sans-serif;background:radial-gradient(120% 130% at 0% 0%,rgba(130,84,210,.62),rgba(40,26,64,.5) 55%,transparent),rgba(20,15,28,.86);-webkit-backdrop-filter:blur(20px) saturate(1.3);backdrop-filter:blur(20px) saturate(1.3);border:1px solid rgba(255,255,255,.18);box-shadow:0 24px 60px rgba(10,5,20,.42),inset 0 1px 0 rgba(255,255,255,.14)}
.biscoito-topo{display:flex;align-items:center;gap:14px;margin-bottom:10px}
.biscoito svg{width:44px;height:44px;flex:none}
.biscoito h2{margin:0;font:400 30px/1.1 'Cormorant Garamond','Cormorant R',serif;color:#fff;letter-spacing:0}
.biscoito h2 em{font-style:italic;color:#D6C2F5}
.biscoito p{margin:0 0 18px;color:rgba(255,255,255,.86);font-size:16px}
.biscoito p a{color:#fff;text-decoration:underline;text-underline-offset:3px}
.biscoito-botoes{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.biscoito button{min-height:48px;border-radius:40px;border:1px solid rgba(255,255,255,.34);background:rgba(255,255,255,.1);color:#fff;font:500 16px/1 'DM Sans','DM Sans R',sans-serif;cursor:pointer;transition:background .25s,color .25s}
.biscoito button:hover{background:#E4D9F7;color:#1C1917}
.biscoito :focus-visible{outline:3px solid #D6C2F5;outline-offset:3px}
.biscoito .mordida{transform:scale(0);transform-origin:36px 10px;transition:transform .22s cubic-bezier(.3,1.5,.5,1)}
.biscoito.mordeu .mordida{transform:scale(1)}
.cookies-link{background:none;border:0;padding:0;margin:0;font:inherit;letter-spacing:inherit;color:inherit;cursor:pointer;min-height:24px}
footer p a,footer p .cookies-link{color:inherit;text-decoration:underline;text-underline-offset:3px}footer p .cookies-link{margin-left:16px}
@media (prefers-reduced-motion:no-preference){.biscoito{animation:biscoito .55s cubic-bezier(.2,.8,.2,1)}@keyframes biscoito{from{opacity:0;transform:translateY(24px)}}}
@media (max-width:600px){.biscoito{left:16px;right:16px;bottom:16px;width:auto;padding:18px;border-radius:22px}.biscoito-topo{margin-bottom:6px}.biscoito svg{width:36px;height:36px}.biscoito h2{font-size:27px}.biscoito p{margin-bottom:14px;line-height:1.45}}`;

function cabeca(p, l) {
  const [tit, des] = PAGINAS[p][l], u = SITE + url(p, l), im = `${SITE}/images/og/${p}-${l}.jpg`;
  return `<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(tit)}</title>
<meta name="description" content="${esc(des)}">
<meta name="author" content="Giuliana Lopes Galvão">
<meta name="robots" content="index, follow, max-image-preview:large">
${p === 'index' ? '<meta name="google-site-verification" content="g6SlqotqTf8NoTRWAd7mrtcw8bKX8oFrt4SWd_K17mQ">\n' : ''}<link rel="canonical" href="${u}">
<link rel="alternate" hreflang="pt-BR" href="${SITE + url(p, 'pt')}">
<link rel="alternate" hreflang="en" href="${SITE + url(p, 'en')}">
<link rel="alternate" hreflang="x-default" href="${SITE + url(p, 'en')}">
<meta property="og:type" content="${PAGINAS[p].data ? 'article' : 'website'}">
<meta property="og:site_name" content="Giuliana Lopes Galvão">
<meta property="og:locale" content="${l === 'en' ? 'en_US' : 'pt_BR'}">
<meta property="og:locale:alternate" content="${l === 'en' ? 'pt_BR' : 'en_US'}">
<meta property="og:title" content="${esc(tit)}">
<meta property="og:description" content="${esc(des)}">
<meta property="og:url" content="${u}">
<meta property="og:image" content="${im}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(tit)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/icones/icone-192.png" type="image/png" sizes="192x192">
<link rel="apple-touch-icon" href="/icones/apple-touch-icon.png">
<link rel="manifest" href="/icones/site.webmanifest">
<meta name="theme-color" content="${p === 'about' ? '#FAF7F2' : '#000000'}">
<script type="application/ld+json">${dados(p, l)}</script>
<link rel="preload" href="/fontes/cormorant.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fontes/dm-sans.woff2" as="font" type="font/woff2" crossorigin>
<style>${FONTES}</style>`;
}

const nomes = Object.keys(PAGINAS).join('|');
const links = (s, l) => s
  .replace(new RegExp(`(["'])/?(${nomes})\\.html(#[^"'?]*)?\\1`, 'g'), (_, q, p, h = '') => q + url(p, l) + h + q)
  .replace(/(["'(])((?:cases|images|files)\/)/g, '$1/$2').replace('./cena.js', v('cena.js'));

let pre = '';
function imagens(s, l) {
  pre = '';
  let primeira = true;
  return s.replace(/<img\b[^>]*>/g, m => {
    if (m.includes('${')) return m;
    if (/src=""/.test(m)) return m.replace(' src=""', '');
    const src = (/src="\/([^"?]+)/.exec(m) || [])[1], d = IMG[src];
    if (!d) return m;
    const alt = (/alt="([^"]*)"/.exec(m) || [])[1], classe = /class="hero|heroPhoto/.test(m) || primeira;
    m = m.replace(/\s(?:width|height|loading|decoding|srcset|sizes)="[^"]*"/g, '');
    let x = ` width="${d[0]}" height="${d[1]}"`;
    const p = src.replace('.webp', '-720.webp');
    if (IMG[p]) x += ` srcset="/${p} ${IMG[p][0]}w, /${src} ${d[0]}w" sizes="${classe ? '(max-width: 900px) 100vw, 50vw' : '(max-width: 900px) 92vw, 1040px'}"`;
    // No celular a abertura é só texto: a foto espera. No computador ela é pré-carregada no cabeçalho.
    if (primeira && IMG[p]) pre = `<link rel="preload" as="image" media="(min-width: 901px)" href="/${src}" imagesrcset="/${p} ${IMG[p][0]}w, /${src} ${d[0]}w" imagesizes="50vw" fetchpriority="high">`;
    x += ' loading="lazy" decoding="async"';
    primeira = false;
    return m.replace(/\s*\/?>$/, x + '>');
  });
}
function textos(s, l) {
  return s.replace(/\b(alt|aria-label)="([^"]*)"/g, (m, a, t) => { const k = t.replace(/\s+/g, ' '), y = ALTS[k] && ALTS[k][l === 'en' ? 1 : 0]; return y ? `${a}="${esc(y)}"` : m; });
}

function pagina(p, l) {
  const f = p + '.html', bruto = fs.readFileSync(f, 'utf8').replace(/<!--(?!\[)[\s\S]*?-->/g, '');
  const estilos = [...bruto.slice(0, bruto.indexOf('</head>')).matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n');
  let c = bruto.slice(bruto.indexOf('<body'), bruto.lastIndexOf('</body>')).replace(/<body[^>]*>/, '');
  c = so(c, l === 'en' ? 'pt' : 'en');
  if (p === 'index') c = cards(c, l);
  if (l === 'en') c = c.replaceAll('href="/stellanum"', 'href="/stellanum/en"');
  const [a, o] = l === 'en' ? ['Skip to content', 'Open menu'] : ['Pular para o conteúdo', 'Abrir menu'];
  const bt = (x, r, n) => `<a class="lang-btn${x === l ? ' active' : ''}" href="${url(p, x)}" hreflang="${r}" lang="${r}"${x === l ? ' aria-current="true"' : ''} aria-label="${x.toUpperCase()}, ${n}">${x.toUpperCase()}</a>`;
  c = c.replace(/<button class="lang-btn" onclick="setLang\('pt'\)">PT<\/button>/g, bt('pt', 'pt-BR', 'Português')).replace(/<button class="lang-btn" onclick="setLang\('en'\)">EN<\/button>/g, bt('en', 'en', 'English'))
    .replace(/<div class="lang-toggle">/g, `<div class="lang-toggle" role="group" aria-label="${l === 'en' ? 'Language' : 'Idioma'}">`)
    .replace(/<button class="nav-burger" aria-label="Menu"/g, `<button type="button" class="nav-burger" aria-label="${o}" aria-expanded="false" aria-controls="nav-mobile"`)
    .replace(/<nav\b(?![^>]*aria-label)/g, `<nav aria-label="${l === 'en' ? 'Main' : 'Principal'}"`)
    .replace(/<main\b/, '<main id="conteudo" tabindex="-1"')
    .replace(/localStorage\.getItem\('lang'\)/g, `'${l}'`).replace(/localStorage\.setItem\('lang', lang\);?/g, '')
    .replace(/<a ([^>]*)target="_blank"(?![^>]*rel=)/g, '<a $1target="_blank" rel="noopener"');
  if (['index', 'about', 'recrutadores'].includes(p)) c = c.replace(new RegExp(`(<a href="${p}\\.html"[^>]*class="(?:nav-link )?active")`, 'g'), '$1 aria-current="page"');
  c = c.replace(/<footer>\s*<p>((?:&copy;|©)[^<]*)<\/p>/, `<footer>\n    <p>$1 · <a href="privacidade.html">${l === 'en' ? 'Privacy' : 'Privacidade'}</a></p>`);
  c = textos(imagens(links(c, l), l), l);
  const html = `<!DOCTYPE html>
<html lang="${l === 'en' ? 'en' : 'pt-BR'}">
<head>
${cabeca(p, l)}
${pre}
<style>${links(estilos, l).replace(/'Cormorant Garamond', ?serif/g, "'Cormorant Garamond','Cormorant R',serif").replace(/'DM Sans', ?sans-serif/g, "'DM Sans','DM Sans R',sans-serif")}
${COMUM}</style>
<noscript><style>.reveal{opacity:1!important;transform:none!important}</style></noscript>
</head>
<body${l === 'pt' ? ' class="lang-pt"' : ''}>
<a class="pular" href="#conteudo">${a}</a>
${c}
<script src="${v('comum.js')}" defer></script>
</body>
</html>
`;
  fs.writeFileSync(path.join(D, l === 'en' ? 'en' : '', p + '.html'), html);
}
for (const p of Object.keys(PAGINAS)) { pagina(p, 'pt'); pagina(p, 'en'); }

// 404: serve para os dois idiomas, então mantém os dois textos e escolhe pelo endereço
let e = fs.readFileSync('404.html', 'utf8').replace(/<link[^>]*fonts\.g[^>]*>\s*/g, '').replace('<style>', `<link rel="icon" href="/favicon.ico" sizes="32x32">\n<style>${FONTES}\n${COMUM}`).replace(/localStorage\.getItem\('lang'\)/, "(location.pathname.startsWith('/en') ? 'en' : 'pt')").replace(/localStorage\.setItem\('lang', lang\);/, "document.querySelectorAll('a[href]').forEach(a => { const h = a.getAttribute('href').replace(/^\\/en(?=\\/|$|#)/, '') || '/'; if (h[0] === '/') a.setAttribute('href', lang === 'en' ? ('/en' + h).replace(/\\/(?=#|$)/, '') : h); });");
fs.writeFileSync(D + '/404.html', links(e, 'pt'));

// Loja de demonstração da Salina: fora da busca, só precisa do ícone e da imagem certa
const sl = D + '/salina/index.html';
fs.writeFileSync(sl, fs.readFileSync(sl, 'utf8').replace(/cases\/salina\/capa\.png/g, 'images/og/salina-case-en.jpg').replace('</head>', '<link rel="icon" href="/favicon.ico" sizes="32x32">\n</head>'));

fs.writeFileSync(D + '/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${Object.keys(PAGINAS).filter(p => p !== 'privacidade').flatMap(p => ['pt', 'en'].map(l => `<url><loc>${SITE + url(p, l)}</loc><lastmod>${PAGINAS[p].mod || MOD}</lastmod><xhtml:link rel="alternate" hreflang="pt-BR" href="${SITE + url(p, 'pt')}"/><xhtml:link rel="alternate" hreflang="en" href="${SITE + url(p, 'en')}"/><xhtml:link rel="alternate" hreflang="x-default" href="${SITE + url(p, 'en')}"/></url>`)).join('\n')}
</urlset>
`);

// Confere antes de publicar: link interno quebrado, imagem que não existe ou texto do outro idioma param tudo
const erros = [], existe = u => { u = decodeURI(u.split(/[?#]/)[0]); return u === '/' || /^\/(stellanum|solana-wtf)(\/|$)/.test(u) || fs.existsSync(D + u) || fs.existsSync(D + u + '.html'); };
for (const l of ['', 'en/']) for (const f of fs.readdirSync(D + '/' + l).filter(x => x.endsWith('.html'))) {
  const s = fs.readFileSync(D + '/' + l + f, 'utf8'), ids = new Set([...s.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]));
  for (const m of s.matchAll(/\s(?:href|src|poster)="(\/[^"$]*|#[^"$]+)"/g)) { if (m[1][0] === '#' ? !ids.has(m[1].slice(1)) : !existe(m[1])) erros.push(l + f + ' -> ' + m[1]); }
  if (f !== '404.html' && /class="(?:[^"]*\s)?(pt|en)(-inline)?[\s"]/.test(s)) { const r = l ? /class="(?:[^"]*\s)?pt(-inline)?[\s"]/ : /class="(?:[^"]*\s)?en(-inline)?[\s"]/; if (r.test(s)) erros.push(l + f + ' tem texto do outro idioma'); }
}
if (erros.length) { console.error(erros.join('\n')); process.exit(1); }
console.log('Pronto:', Object.keys(PAGINAS).length * 2, 'páginas em', D);
