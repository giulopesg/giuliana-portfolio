// Comportamento comum a todas as páginas: menu, idioma, vídeos, cookies e medição.
(() => {
  const en = document.documentElement.lang === 'en', $ = s => document.querySelector(s), menos = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const guarda = (k, v) => { try { return v === undefined ? localStorage.getItem(k) : localStorage.setItem(k, v); } catch { return null; } };

  // Menu do celular: diz se está aberto e fecha com Esc
  const menu = $('#nav-mobile'), botao = $('.nav-burger');
  if (menu && botao) {
    new MutationObserver(() => {
      const a = menu.classList.contains('open');
      botao.setAttribute('aria-expanded', a);
      botao.setAttribute('aria-label', a ? (en ? 'Close menu' : 'Fechar menu') : (en ? 'Open menu' : 'Abrir menu'));
    }).observe(menu, { attributes: true, attributeFilter: ['class'] });
    addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('open')) { menu.classList.remove('open'); botao.focus(); } });
  }

  // Idioma: guarda a escolha e convida quem usa o navegador no outro idioma
  document.querySelectorAll('a.lang-btn').forEach(a => a.addEventListener('click', () => guarda('lang', a.hreflang === 'en' ? 'en' : 'pt')));
  const outro = document.querySelector(`a.lang-btn[hreflang="${en ? 'pt-BR' : 'en'}"]`), nav = (navigator.language || '').toLowerCase();
  let viu; try { viu = sessionStorage.convite; } catch {}
  if (outro && !viu && !guarda('lang') && nav && (en ? nav.startsWith('pt') : !nav.startsWith('pt'))) {
    const c = document.createElement('div');
    c.className = 'outro'; c.lang = en ? 'pt-BR' : 'en'; c.setAttribute('role', 'region'); c.setAttribute('aria-label', en ? 'Idioma' : 'Language');
    c.innerHTML = `<span>${en ? 'Este site também está em português.' : 'This site is also in English.'}</span><a href="${outro.getAttribute('href')}">${en ? 'Ver em português' : 'Read in English'}</a><button type="button" aria-label="${en ? 'Fechar' : 'Close'}">×</button>`;
    c.querySelector('a').onclick = () => guarda('lang', en ? 'pt' : 'en');
    c.querySelector('button').onclick = () => { guarda('lang', en ? 'en' : 'pt'); c.remove(); };
    document.body.append(c);
    try { sessionStorage.convite = 1; } catch {}
  }

  // Vídeos sem som: tocam só quando aparecem, sempre com botão de pausa
  const vs = document.querySelectorAll('video[data-toca]');
  if (vs.length && !menos) {
    const o = new IntersectionObserver(l => l.forEach(({ target: t, isIntersecting: a }) => { if (a) { if (!t.dataset.parou) t.play().catch(() => {}); } else if (!t.paused) { t.dataset.auto = 1; t.pause(); } }), { threshold: .4 });
    vs.forEach(t => { o.observe(t); t.addEventListener('pause', () => { if (t.dataset.auto) delete t.dataset.auto; else t.dataset.parou = 1; }); t.addEventListener('play', () => delete t.dataset.parou); });
  }

  // Cookies: a medição (Google Analytics e Clarity) só carrega depois de um "Aceitar".
  // Quem navega com pedido para não ser rastreado nem vê a pergunta. A resposta vale por um ano.
  const naoRastrear = navigator.globalPrivacyControl === true || navigator.doNotTrack === '1';
  const [resposta, quando] = (guarda('cookies') || '').split(':'), escolha = Date.now() - quando < 31536e6 ? resposta : '';
  let mede = false;
  const medir = () => {
    if (mede || !/(^|\.)giulopesgalvao\.com\.br$/.test(location.hostname)) return;
    mede = true;
    window.dataLayer = window.dataLayer || []; window.gtag = function () { dataLayer.push(arguments); };
    gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
    gtag('js', new Date()); gtag('config', 'G-40LYDES9F0');
    window.clarity = window.clarity || function () { (clarity.q = clarity.q || []).push(arguments); };
    clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'granted' });
    for (const u of ['https://www.googletagmanager.com/gtag/js?id=G-40LYDES9F0', 'https://www.clarity.ms/tag/vyehe9eink']) document.head.append(Object.assign(document.createElement('script'), { src: u, async: true }));
  };
  const apagar = () => document.cookie.split(';').map(x => x.split('=')[0].trim()).filter(n => /^(_ga|_gid|_cl)/.test(n)).forEach(n => ['', location.hostname, '.' + location.hostname.replace(/^www\./, '')].forEach(d => { document.cookie = n + '=;path=/;max-age=0' + (d && ';domain=' + d); }));
  const perguntar = foco => {
    if ($('.biscoito')) return;
    const c = document.createElement('section');
    c.className = 'biscoito'; c.setAttribute('aria-label', 'Cookies');
    c.innerHTML = `<div class="biscoito-topo"><svg viewBox="0 0 44 44" fill="none" aria-hidden="true"><defs><mask id="mordida"><path fill="#fff" d="M0 0h44v44H0z"/><g class="mordida" fill="#000"><circle cx="36" cy="8" r="8"/><circle cx="41" cy="18" r="5.5"/><circle cx="26" cy="3" r="5"/></g></mask></defs><g mask="url(#mordida)"><circle cx="22" cy="22" r="18" fill="#D6C2F5"/><g fill="#5A3E8E"><circle cx="15" cy="16" r="2.6"/><circle cx="25" cy="21" r="2.2"/><circle cx="16" cy="28" r="2.4"/><circle cx="28" cy="31" r="2.6"/><circle cx="33" cy="22" r="1.7"/></g></g></svg><h2>${en ? 'Care for a <em>cookie?</em>' : 'Aceita um <em>cookie?</em>'}</h2></div><p>${en ? 'They show me which pages help and where people get lost. No ads. If you decline, the site works just the same.' : 'Eles me mostram quais páginas ajudam e onde as pessoas se perdem. Sem anúncios. Se recusar, o site funciona igual.'} <a href="${en ? '/en' : ''}/privacidade">${en ? 'Privacy' : 'Privacidade'}</a></p><div class="biscoito-botoes"><button type="button">${en ? 'Decline' : 'Recusar'}</button><button type="button">${en ? 'Accept' : 'Aceitar'}</button></div>`;
    const [nao, sim] = c.querySelectorAll('button');
    const fechar = v => {
      const dentro = c.contains(document.activeElement), volta = foco || $('#conteudo');
      guarda('cookies', v + ':' + Date.now());
      const some = () => { c.remove(); document.documentElement.style.scrollPaddingBottom = ''; if (dentro && volta) volta.focus({ preventScroll: true }); };
      if (v === 'sim') { medir(); if (menos) some(); else { c.classList.add('mordeu'); setTimeout(some, 650); } }
      else { apagar(); some(); if (mede) location.reload(); }
    };
    nao.onclick = () => fechar('nao'); sim.onclick = () => fechar('sim');
    const pular = $('body > a[href="#conteudo"]');
    pular ? pular.after(c) : document.body.prepend(c);
    document.documentElement.style.scrollPaddingBottom = c.offsetHeight + 40 + 'px';
    if (foco) nao.focus({ preventScroll: true });
  };
  if (!naoRastrear) {
    if (escolha === 'sim') { document.readyState === 'complete' ? setTimeout(medir, 1500) : addEventListener('load', () => setTimeout(medir, 1500)); }
    else if (!escolha) {
      let ja; const mostra = () => { if (ja) return; ja = 1; perguntar(); };
      const convite = $('.outro'), espera = () => { setTimeout(mostra, 2500); addEventListener('scroll', mostra, { once: true, passive: true }); };
      if (convite) new MutationObserver((_, o) => { if (!convite.isConnected) { o.disconnect(); mostra(); } }).observe(document.body, { childList: true }); // uma pergunta de cada vez
      else document.readyState === 'complete' ? espera() : addEventListener('load', espera);
    }
    // Rodapé: dá para mudar de ideia em qualquer página
    const links = document.querySelectorAll('footer a[href$="/privacidade"], main a.footer-back[href$="/privacidade"]'), l = links[links.length - 1] || $('.footer-copy');
    if (l) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'cookies-link'; b.textContent = 'Cookies'; b.onclick = () => perguntar(b);
      if (!l.closest('p')) { const e = getComputedStyle(l); b.style.cssText = `color:${e.color};font:${e.font};letter-spacing:${e.letterSpacing}`; }
      l.after(b);
    }
  }
})();
