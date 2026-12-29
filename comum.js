// Comportamento comum a todas as páginas: menu, idioma, vídeos e medição.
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
  if (outro && !guarda('lang') && nav && (en ? nav.startsWith('pt') : !nav.startsWith('pt'))) {
    const c = document.createElement('div');
    c.className = 'outro'; c.lang = en ? 'pt-BR' : 'en'; c.setAttribute('role', 'region'); c.setAttribute('aria-label', en ? 'Idioma' : 'Language');
    c.innerHTML = `<span>${en ? 'Este site também está em português.' : 'This site is also in English.'}</span><a href="${outro.getAttribute('href')}">${en ? 'Ver em português' : 'Read in English'}</a><button type="button" aria-label="${en ? 'Fechar' : 'Close'}">×</button>`;
    c.querySelector('a').onclick = () => guarda('lang', en ? 'pt' : 'en');
    c.querySelector('button').onclick = () => { guarda('lang', en ? 'en' : 'pt'); c.remove(); };
    document.body.append(c);
  }

  // Vídeos sem som: tocam só quando aparecem, sempre com botão de pausa
  const vs = document.querySelectorAll('video[data-toca]');
  if (vs.length && !menos) {
    const o = new IntersectionObserver(l => l.forEach(({ target: t, isIntersecting: a }) => { if (a) { if (!t.dataset.parou) t.play().catch(() => {}); } else if (!t.paused) { t.dataset.auto = 1; t.pause(); } }), { threshold: .4 });
    vs.forEach(t => { o.observe(t); t.addEventListener('pause', () => { if (t.dataset.auto) delete t.dataset.auto; else t.dataset.parou = 1; }); t.addEventListener('play', () => delete t.dataset.parou); });
  }

  // Medição (Google Analytics e Clarity): só no site oficial, depois que a página carregou, e respeita quem pede para não ser medido
  if (/(^|\.)giulopesgalvao\.com\.br$/.test(location.hostname) && navigator.globalPrivacyControl !== true && navigator.doNotTrack !== '1') {
    window.dataLayer = window.dataLayer || []; window.gtag = function () { dataLayer.push(arguments); };
    gtag('js', new Date()); gtag('config', 'G-40LYDES9F0');
    window.clarity = window.clarity || function () { (clarity.q = clarity.q || []).push(arguments); };
    let foi; const vai = () => { if (foi) return; foi = 1; for (const u of ['https://www.googletagmanager.com/gtag/js?id=G-40LYDES9F0', 'https://www.clarity.ms/tag/vyehe9eink']) document.head.append(Object.assign(document.createElement('script'), { src: u, async: true })); };
    const depois = () => setTimeout(vai, 3000);
    document.readyState === 'complete' ? depois() : addEventListener('load', depois);
    ['pointerdown', 'keydown', 'scroll'].forEach(k => addEventListener(k, vai, { once: true, passive: true }));
    addEventListener('pagehide', vai);
  }
})();
