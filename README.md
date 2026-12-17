# Belíssima Spa — Landing Page + Agendamento

Landing page profissional e responsiva para um estúdio/spa de estética, com:

- Apresentação do negócio
- Serviços e preçário completo
- Galeria com fotografias de pessoas negras
- Horários e localização
- Formulário de pedido de agendamento
- Contacto direto pelo WhatsApp: **+244 936 468 635**
- Painel administrativo em `admin/index.html`
- Backend com Google Apps Script + Google Sheets

Tecnologias: **HTML5 + CSS3 + JavaScript puro**, sem frameworks.

## Estrutura

```
.
├── index.html
├── admin/
│   └── index.html
├── css/
│   ├── style.css
│   └── admin.css
├── js/
│   ├── script.js
│   └── admin.js
├── assets/
│   └── images/ (9 fotografias fornecidas, uma por secção)
├── google-apps-script.gs
└── README.md
```

## Fotografias

Cada imagem fornecida é usada uma única vez, no local correspondente:

| Ficheiro | Onde aparece |
|---|---|
| `hero-spa-black-woman.jpg` | Imagem principal (hero) |
| `service-massagem.jpg` | Serviço de massagens |
| `service-facial.jpg` | Serviço de estética facial |
| `service-corporal.jpg` | Serviço de estética corporal |
| `service-epilacao.jpg` | Serviço de epilação |
| `3.jpg` | Foto principal da secção Sobre |
| `2.jpg` | Foto pequena da secção Sobre |
| `galeria-detalhe.jpg` | Galeria (imagem quadrada fornecida com nome longo) |
| `1.jpg` | Galeria (imagem paisagem) |

Os enquadramentos (`object-position`) estão definidos em `css/style.css`.

Para substituir uma foto, troque o ficheiro pelo mesmo nome em `assets/images/`.

## WhatsApp

O número já está configurado:

```js
const WHATSAPP_NUMBER = '244936468635';
```

## Apps Script

URL já configurado no site:

```
https://script.google.com/macros/s/AKfycbxI74D6L7-ejGmkTZzAr2ZYTn9f-kAQqJIIQQ-3-863_ip3ka6WPQbalvySgOSWMbIwRA/exec
```

Para gravar e gerir agendamentos, o Apps Script precisa de:

1. `SPREADSHEET_ID` real da folha de cálculo.
2. Código atualizado de `google-apps-script.gs` colado no projeto Apps Script.
3. Nova implementação/atualização da aplicação Web.

## Painel administrativo

Aceda a:

```
admin/index.html
```

Depois de publicado:

```
https://SEU-SITE.vercel.app/admin/
```

Palavra-passe padrão (também no Apps Script):

```
adminbelissima2026
```

Altere-a em:

- `admin/js/admin.js` → `ADMIN_PASSWORD`
- `google-apps-script.gs` → `ADMIN_PASSWORD`

O painel permite:

- Ver total de pedidos, pendentes, confirmados e cancelados
- Filtrar por estado, data ou pesquisa
- Confirmar pedidos
- Cancelar pedidos
- Marcar como concluídos
- Abrir WhatsApp da cliente

## Como funciona

1. A cliente preenche o formulário no site.
2. O JavaScript envia os dados para o Apps Script.
3. O Apps Script grava os dados no Google Sheets.
4. A profissional entra em `admin/index.html`.
5. O painel lê os dados do Sheets via Apps Script.
6. A profissional confirma, cancela ou conclui cada pedido.

## Google Sheets

Cabeçalhos usados:

```
dataHora | nome | telefone | servico | dataPretendida | horaPretendida | observacoes | estado | origem
```

Estados:

```
Pendente | Confirmado | Cancelado | Concluído
```

## Colocar no Git / GitHub

Na pasta do projeto:

```bash
git init
git add .
git commit -m "Belíssima Spa - landing page e agendamento"
git branch -M main
git remote add origin https://github.com/SEU-UTILIZADOR/SEU-REPO.git
git push -u origin main
```

O `.gitignore` já exclui os backups `*.bak.*`, `.env`, `.vercel` e `node_modules`.

Recomendo criar o repositório como **privado**, porque o URL do Apps Script e a palavra-passe do painel estão no código entregue ao browser.

## Publicar na Vercel

1. Criar conta em https://vercel.com/
2. **Add New → Project** e importar o repositório GitHub.
3. Framework: `Other` / `Static`.
4. Build Command: vazio.
5. Output Directory: `.` (raiz).
6. Deploy.

Depois de cada `git push`, a Vercel publica automaticamente a nova versão.

Alternativas gratuitas: Cloudflare Pages ou Netlify.

## Nota importante

O painel usa uma palavra-passe simples enviada ao Apps Script. Para um sistema mais seguro no futuro, usar autenticação com Google Sign-In ou um backend com sessões.
