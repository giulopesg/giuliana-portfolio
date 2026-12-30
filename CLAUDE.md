# Site de serviços — Giuliana Lopes Galvão
**Data:** Novembro 2026

---

## Contexto

O site é um **site de serviços** focado em empresas (negócios em crescimento, startups, agências e projetos públicos). Recrutadores têm página própria (`/recrutadores`), linkada no rodapé e no about.

Serviços oferecidos:
- Identidade visual
- Sites e plataformas
- Sistemas e apps com engenharia de IA
- Consultoria de UX
- UX em projetos públicos e licitações

---

## Mapa de páginas

| Página | Função |
|---|---|
| `index.html` | Home de serviços: hero + serviços/trabalhos + como trabalho + sobre (curto) + contato |
| `recrutadores.html` | Perfil profissional pra recrutador: expertise, metodologia completa, trajetória |
| `about.html` | Sobre (tema claro): bio, expertise, trajetória, formação, idiomas |
| `aprender.html` | Mentoria e cursos (fora do menu, `noindex`, fora do sitemap) |
| `*-case.html` | 13 cases publicados + 2 sem página (Caixalote, Meloon) + 1 sem página (Workshop SISP) |

---

## Regras para futuras edições

1. **Foco é serviço.** Recrutador tem página própria (`/recrutadores`), linkada no rodapé e no about.
2. **Nav global:** Serviços · Sobre · Recrutadores (sempre páginas) + botão Vamos conversar (ação, verde #5ECE8B com texto escuro). Âncoras nunca no menu. Escuro no index, recrutadores e cases; claro no about.
3. **Preço nunca aparece no site.**
4. **Sem "presencial".** Remota e global. Cidade só no rodapé.
5. **Clientes sob sigilo:** nunca citar órgão ou empresa contratante sem autorização. Na dúvida, usar descrição genérica (ex.: "Governo · segurança pública").
6. **Contato:** um único número, `wa.me/5511993862967`, **só WhatsApp** (nunca "telefone").
7. **Nenhum trabalho é removido.** Novo trabalho entra com tags de serviço (pode ter mais de uma).
8. **Grade de trabalhos:** 2 por linha (1 no celular). Card sem página (`hidden: true` ou sem `link`) nunca tem seta ↗ nem hover de link.
9. **Não escurecer o about.html** — imagens com fundo branco.
10. **Hero do index sem `.reveal`**; observer `threshold: 0.05`, `rootMargin: '0px 0px -20px 0px'`.
11. **Mentoria/`aprender` fora do menu** até voltar.

---

### Fontes e movimento (Giu aprovou em 29/12/2026)
- **Tamanho mínimo:** 13px em etiqueta, 18px em texto corrido, 16px em menu e rodapé.
- **Contraste:** 4,5 no mínimo em texto (3 a partir de 24px). `--ink-muted` é #6E6862; texto branco nunca abaixo de 0.72 de opacidade.
- **Foto da Giu nunca se mexe** (acessibilidade). A luz roxa atrás dela segue o mouse e só ele.
- Nada se move sozinho por mais de 5 segundos. Movimento responde a mouse ou rolagem, e só nos trabalhos e no método. Textos, sobre e contato ficam calmos.
- `prefers-reduced-motion`: cards sem inclinação e método vira lista.
- `cena.js`: cena do método, usada na home (rolagem) e em Recrutadores (clique). Mudou ali, muda nas duas.
- Sobre: desenhos `.traco` se traçam uma vez; `.linha` acende com a rolagem; `.tinta` (cor que se espalha) só no que é clicável. Ícones de linha, nunca emoji.
- Card: a cor do projeto (`cor` no WORK) se espalha no hover; no toque, acende o card do meio da tela.
- Abertura do case: mockup `.hero-mock` sobre a mesma `cor` do card, com números ou frase embaixo. Petrobras usa o resultado SUS, porque não tem mockup.
- Do card para o case: `view-transition-name: caso` no card clicado e no `.case-hero-right`.


## Como o site é publicado (desde 29/12/2026)

- Os `.html` da raiz têm os **dois idiomas**. `gera.mjs` cria o site em `publico/`: português em `/pagina`, inglês em `/en/pagina`. A Vercel roda isso a cada envio. Para ver aqui: `npm run dev`.
- `gera.mjs` **para a publicação** se achar link quebrado, imagem que não existe ou texto do outro idioma.
- **Título e descrição** de cada página ficam em `paginas.mjs` (título até 60 letras, descrição até 155). Dados estruturados, sitemap e hreflang saem daí.
- **Descrição de imagem** nos dois idiomas em `alts.mjs`. A chave é o `alt` que está no HTML.
- **Imagens:** sempre `.webp`, até 1600px de largura, com uma cópia `-720.webp` para o celular. Tamanhos em `imagens.json`. Imagem trocada ganha **nome novo**, porque o navegador guarda a antiga por um ano.
- **Vídeos:** H.264 (nunca HEVC, que muitos navegadores não abrem), sem som, com `controls`, capa e `preload="none"`. `data-toca` = toca sozinho quando aparece.
- **Imagem de compartilhamento:** `images/og/<pagina>-pt.jpg` e `-en.jpg`, 1200x630.
- `comum.js`: menu, idioma, vídeos, aviso de cookies, Google Analytics e Clarity. Entra sozinho em todas as páginas.
- **Cookies:** Analytics e Clarity só carregam depois de "Aceitar". "Aceitar" e "Recusar" têm sempre o mesmo peso visual. O botão Cookies no rodapé deixa mudar de ideia. Ferramenta nova de medição entra em `medir()` e na página de privacidade.
- **Dado pessoal de terceiros** (nome, CPF, documento, rosto com nome) nunca aparece em imagem nem em nome de arquivo.
- TechBack: as telas do relatório não ampliam de propósito.
- **Google Search Console:** a tag `google-site-verification` em `gera.mjs` fica para sempre. Sem ela, o acesso cai.
- Etiqueta "Novo" no card: `novo: true` no WORK.
- **Projeto que não pode ser mostrado:** `fechado: true` no WORK. O card ganha a etiqueta "Sob sigilo", a explicação e um convite pra conversar. A capa é ilustrativa, em `cases/publicos/`, nunca a tela real.


## Regras de desenvolvimento

### Commits
Conventional commits: `feat:` (nova página/seção), `fix:` (bug), `style:` (visual), `content:` (texto/imagem), `chore:` (config), `docs:` (documentação)

### CSS variables (design system)
```css
--plum: #6B4FA0       /* accent principal */
--warm-cream: #FAF7F2  /* background */
--warm-stone: #EDE8E0  /* borders */
--ink: #1C1917         /* texto */
--ink-soft: #4A4542
--ink-muted: #6E6862
--green: #5ECE8B       /* tema escuro */
--green: #2D7A4F       /* tema claro (about.html) */
```
Accent colors por case: definidos localmente no `<style>` de cada HTML.

### Layout padrão
- Padding horizontal: `80px` desktop, `24px` mobile
- Sem `max-width` nos containers internos (conteúdo estica edge-to-edge)
- Seções: `padding: 120px 80px`
- Nav: `padding: 22px 80px` (escuro) / `20px 80px` (claro)
- Footer: `padding: 32px 80px`
- Hero: CSS Grid `1fr 1fr`, foto a 80% com mask-image fade

### Navegação entre cases (footer-nav)
Ordem circular:
```
Nudge → Solana WTF → Neuroot → Meu Oráculo Pessoal → Portfolio → Petrobras → TechBack BB → CPFL Soluções → BB Escola de Influenciadores → Previsul → Salina → Stellanum → (volta pro Nudge)
(Design System de governo: card sem página, com `fechado: true`)
```
Ao adicionar novo case, atualizar o footer-nav dos vizinhos.

### SEO de página nova
Tudo sai do `gera.mjs`. Basta registrar a página em `paginas.mjs`.

### Checklist de novo case
- [ ] Criar `[nome]-case.html` com accent color exclusiva
- [ ] Adicionar card no grid do `index.html` com tag(s) de serviço
- [ ] Atualizar footer-nav do case anterior e próximo (ordem circular)
- [ ] Adicionar imagens em `cases/[nome]/`
- [ ] Adicionar em `paginas.mjs` (título, descrição, data) e os textos de imagem em `alts.mjs`
- [ ] Criar `images/og/[nome]-case-pt.jpg` e `-en.jpg`
- [ ] Conteúdo bilíngue EN/PT em todos os spans
- [ ] CTA do case aponta pra `index.html#contato` + WhatsApp

### Regras gerais
- Imagens sempre como arquivo, nunca base64. Caminhos relativos.
- Fontes no próprio site (`fontes/`). Nenhum CDN externo. Sem dependências de runtime.
- Projeto 100% estático e público. Sem `.env`, sem backend.
- Todo conteúdo novo usa classe `.reveal` (exceto hero do index.html).
- Único número de contato: `wa.me/5511993862967`. Nunca apresentar como telefone.
