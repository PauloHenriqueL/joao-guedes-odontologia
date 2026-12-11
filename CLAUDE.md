# CLAUDE.md — joao-guedes-odontologia

## O que é

Site institucional de uma página de João Guedes, acadêmico de Odontologia na
UFMG, em Belo Horizonte. Apresenta formação, áreas de interesse (Odontologia
baseada em evidência, Harmonização Orofacial, prevenção, clareamento) e leva
ao WhatsApp e ao Instagram. HTML e CSS estáticos, sem build. Fica de fora,
enquanto ele for graduando: agendamento, oferta de consulta, preço, casos
clínicos.

## Comandos

```bash
npm ci && npx playwright install chromium   # setup
npm run serve                  # http://127.0.0.1:4174
scripts/checar-rapido          # suíte E2E (desktop + mobile)
```

## Requisitos não funcionais

- Idioma: pt-BR no código, UI e mensagens.
- Mobile-first; telas validadas em ~390px e ~1440px.
- Publicidade (CFO): graduando não anuncia serviço. Sempre "acadêmico de
  Odontologia" / "dentista em formação"; nunca "Dr.", "dentista",
  "especialista", CRO, preço, agendamento, antes/depois, depoimento ou
  promessa de resultado. Quando ele tiver CRO, o nome e o CRO passam a ficar
  visíveis no cabeçalho e no rodapé.
- O formulário não guarda nada: monta a mensagem e abre o WhatsApp.
- Sem dependência em produção além das fontes do Google. Sem Analytics por
  enquanto (se entrar, precisa de aviso de cookies, como no site da Amanda).
- Links relativos (sem `/` inicial): o site roda num subcaminho do GitHub
  Pages até ir para o domínio próprio.

## Arquitetura

`index.html` (conteúdo e dados estruturados), `styles.css`, `site.js` (no HTML com `?v=N`: suba o N a cada mudança neles)
(formulário → WhatsApp, revelação ao rolar) e `img/`. `_config.yml` lista o
que o GitHub Pages não publica.

Paleta (Herança Britânica): verde `#122B1E` (títulos, botões), conhaque
`#89532B` (detalhes, hover), marfim `#EFEAD4` (fundo), tinta `#201B17`
(texto). Logo: `img/logo-marfim.webp` (rodapé) e `img/logo-verde.webp` (reserva); o cabeçalho usa selo "JG" + nome em texto, tiradas de `logo.jpeg` (fora do git). Fontes:
Cormorant Garamond (títulos), Jost (texto).

## Ambientes

- Local: porta 4174 · Produção: https://paulohenriquel.github.io/joao-guedes-odontologia/
  (depois vai para o domínio dele; aí trocar canonical, og, sitemap, robots e
  criar `CNAME`).
- Deploy: GitHub Pages publica a raiz da branch `main` a cada push.
- Repo: PauloHenriqueL/joao-guedes-odontologia.

## Documentos

- `demandas.md` — backlog, pendências do briefing e "onde parei"
- `REVIEW.md` — checklist do revisor
