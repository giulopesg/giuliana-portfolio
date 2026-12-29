// Cena do método, usada na home (rolagem) e em Recrutadores (clique).
// As mesmas 12 peças viram, a cada etapa: recados soltos, aposta, documento, esqueleto e tela pronta.
// montaCena(elemento) devolve desenha(p), com p de 0 (etapa 1) a 4 (etapa 5).
// Cada estado: [x, y, largura, altura, canto, giro, fundo, borda] num palco de 600 x 560.
export function montaCena(cena) {
  const V = [139,111,192,1], v = [212,200,239,1], G = [94,206,139,1], N = [0,0,0,0], C = [250,247,242,1], L = [237,229,247,1], T = [28,25,23,1], w = [212,200,239,.75], S = [255,255,255,.05], z = a => [a[0],a[1],a[2],0], ap = a => [a[0],a[1],a[2],.16];
  const nota = (x, y, g, c) => [x, y, 92, 92, 10, g, c, z(c)], linha = (y, l, c, h = 12) => [150, y, l, h, 6, 0, c, z(c)], fio = (x, y, l, h, c = 8) => [x, y, l, h, c, 0, S, w], cor = (x, y, l, h, c, q = 8) => [x, y, l, h, q, 0, c, z(c)];
  const folha = [[60,40,480,480,240,0,z(V),[212,200,239,0]],[72,92,456,300,24,0,[139,111,192,.12],v],[112,30,376,500,14,0,C,C],[30,50,540,460,18,0,[20,16,30,1],w],[30,50,540,460,18,0,C,C]];
  const P = [
    [nota(36,60,-14,V), nota(100,132,0,V), linha(74,220,T,24), fio(54,74,74,18), cor(54,74,74,18,[107,79,160,1])],
    [nota(170,24,9,v), nota(254,132,0,v), linha(130,300,V), fio(300,76,48,12,6), cor(300,76,48,12,[190,180,205,1],6)],
    [nota(318,64,-6,G), nota(408,132,0,G), linha(156,270,[200,190,215,1]), fio(364,76,48,12,6), cor(364,76,48,12,[190,180,205,1],6)],
    [nota(462,30,16,V), nota(100,252,0,V), linha(182,290,[200,190,215,1]), fio(438,68,108,30,15), cor(438,68,108,30,T,15)],
    [nota(80,196,11,v), nota(254,252,0,v), linha(232,160,V), fio(54,140,230,44), cor(54,140,230,44,T)],
    [nota(236,178,-9,V), nota(408,252,0,V), linha(258,300,[200,190,215,1]), fio(54,200,200,14,6), cor(54,200,200,14,[150,142,160,1],6)],
    [nota(392,186,7,v), nota(60,430,-12,ap(v)), linha(284,250,[200,190,215,1]), fio(54,236,138,44,22), cor(54,236,138,44,G,22)],
    [nota(20,330,-8,G), nota(150,446,8,ap(G)), linha(334,190,V), fio(320,124,226,170,12), cor(320,124,226,170,[107,79,160,1],14)],
    [nota(150,342,13,V), nota(250,428,-5,ap(V)), linha(360,280,[200,190,215,1]), fio(54,326,154,120,12), cor(54,326,154,120,L,14)],
    [nota(292,312,-12,v), nota(346,448,11,ap(v)), linha(386,300,[200,190,215,1]), fio(223,326,154,120,12), cor(223,326,154,120,[224,244,232,1],14)],
    [nota(440,316,5,G), nota(448,430,-9,ap(G)), linha(412,220,[200,190,215,1]), fio(392,326,154,120,12), cor(392,326,154,120,L,14)],
    [nota(356,440,-15,V), nota(520,446,14,ap(V)), [150,460,96,36,18,0,G,z(G)], fio(54,470,492,14,6), cor(54,470,492,14,[222,214,205,1],6)]
  ];
  const estados = [folha, ...P], pecas = estados.map(() => cena.appendChild(document.createElement('b')));
  cena.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 48 48" style="left:29%;top:47%;opacity:0"><path d="M8 4l32 18-14 4-7 14z" fill="#1C1917" stroke="#fff" stroke-width="3" stroke-linejoin="round"/></svg>');
  const seta = cena.lastElementChild, mix = (a, b, k) => a + (b - a) * k, cl = x => Math.min(1, Math.max(0, x)), suave = x => x * x * (3 - 2 * x);
  function desenha(p) {
    const i = Math.min(3, Math.floor(p)), f = p - i;
    estados.forEach((e, n) => {
      const k = suave(cl((f - .42 - n * .014) / .4)), a = e[i], b = e[i + 1], c = pecas[n].style, m = j => mix(a[j], b[j], k), rgba = j => 'rgba(' + a[j].map((q, t) => t < 3 ? Math.round(mix(q, b[j][t], k)) : mix(q, b[j][t], k).toFixed(3)) + ')';
      c.left = m(0) / 6 + '%'; c.top = m(1) / 5.6 + '%'; c.width = m(2) / 6 + '%'; c.height = m(3) / 5.6 + '%';
      c.borderRadius = m(4) + 'px'; c.transform = `rotate(${m(5) + (n && p < .42 ? Math.sin(p * 9 + n) * 3 : 0)}deg)`; c.background = rgba(6); c.borderColor = rgba(7);
      if (n) c.setProperty('--n', i === 0 ? 1 : i === 1 ? (1 - k) * (n > 6 ? .3 : 1) : 0);
    });
    const s = suave(cl((p - 3.75) / .25)); seta.style.opacity = s; seta.style.transform = `translate(${(1 - s) * 260}%, ${(1 - s) * 200}%)`;
  }
  return desenha;
}
