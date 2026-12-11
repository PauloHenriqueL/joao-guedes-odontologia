# REVIEW — joao-guedes-odontologia

Checklist do revisor. Confira só os itens cujo gatilho o diff aciona.

- [mexeu em texto visível ou meta tags] → conferir: segue "acadêmico de Odontologia"; sem "Dr.", "dentista" como título, "especialista", preço, agendamento, depoimento, antes/depois ou promessa de resultado (origem: kit, publicidade CFO)
- [adicionou arquivo na raiz que não é do site] → conferir: entrou no `exclude` do `_config.yml` (origem: kit)
- [link ou imagem com caminho absoluto `/...`] → conferir: o site roda em subcaminho do GitHub Pages; use caminho relativo (origem: D-001)
- [mexeu em `styles.css` ou `site.js`] → conferir: subiu o `?v=N` no `index.html`; o GitHub Pages deixa o navegador com o arquivo antigo por 10 min e a página quebra (origem: D-003, foto fora da moldura)
