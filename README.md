# Quiz Protocolo Titã

Quiz de vendas (19 etapas + análise + resultado + oferta). Feito com Vite. Salva nome, WhatsApp, respostas e o caminho de cada pessoa no Supabase.

## O que tem em cada pasta
- `index.html` — a página
- `src/main.js` — todas as perguntas e telas
- `src/style.css` — o visual
- `src/track.js` — **link do checkout, preço**, Supabase e Pixel
- `public/assets/` — personagem e prints do app
- `supabase/schema.sql` — as tabelas
- `supabase/admin.sql` — permissões e números do painel
- `admin.html` + `src/admin.js` — a central de admin

## Passo 1 — Rodar no seu computador
1. Instale o Node.js (nodejs.org, botão "LTS") se ainda não tiver.
2. Abra a pasta no VS Code (Arquivo → Abrir Pasta).
3. Abra o terminal do VS Code (menu Terminal → Novo Terminal) e rode:
   ```
   npm install
   npm run dev
   ```
4. Abra o endereço que aparece (`http://localhost:5173`). O quiz já funciona.
   - Pra ver a barra de pular etapas: `http://localhost:5173/?rev=1`

## Passo 2 — Supabase (JÁ ESTÁ PRONTO)
O projeto `protocolo-tita-quiz` já foi criado e as tabelas e o painel já foram instalados. O arquivo `.env` que vai junto já tem a URL e a chave pública. Você só precisa criar a senha dos admins (Passo 2.5, item 2). O texto abaixo é só pra referência, caso um dia precise refazer em outro projeto.

### Como foi feito / como refazer

1. Em supabase.com, crie um projeto (ou use um que você já tem).
2. Menu **SQL Editor** → **New query** → cole todo o conteúdo de `supabase/schema.sql` → **Run**.
3. Menu **Project Settings → API**. Copie:
   - **Project URL**
   - **anon public** key (a chave "anon", NUNCA a "service_role")
4. Na pasta do projeto, copie `.env.example` para `.env` e cole os dois valores.
5. Pare o `npm run dev` (Ctrl+C) e rode de novo. Faça o quiz até o fim e olhe no Supabase: **Table Editor → quiz_leads** (pessoas) e **quiz_events** (etapas vistas).

A chave anon só consegue **gravar**. Ninguém consegue ler os contatos pelo site. Você lê pelo painel do Supabase.

## Passo 2.5 — Central de admin (painel)
1. No Supabase, SQL Editor → New query → cole `supabase/admin.sql` → Run. (Ele já libera `dennys.mapa@gmail.com` e `karlosmelo003@gmail.com`. Pra incluir outro e-mail, edite essa lista antes de rodar.)
2. Crie a senha de cada admin: **Authentication → Users → Add user → Create new user**, coloque o e-mail e uma senha, e marque **Auto Confirm User**.
3. Abra `http://localhost:5173/admin.html` (no ar: `seusite.com/admin`) e entre.

O painel mostra: pessoas agora no quiz, acessos, quantos chegaram em cada uma das 23 etapas (com % e onde perde mais gente), contatos, cliques no checkout, de onde vêm (utm), por dia, perfil de quem deixou contato e a lista de contatos com WhatsApp. Filtro: hoje, 7 dias, 30 dias ou tudo. Atualiza sozinho a cada 30 s.

Só e-mails da lista `quiz_admins` enxergam os dados. Qualquer outro e-mail, mesmo com senha, é barrado pelo próprio banco.

## Passo 3 — GitHub
No terminal do VS Code:
```
git init
git add .
git commit -m "Quiz Protocolo Tita"
git branch -M main
git remote add origin https://github.com/odysclub/NOME-DO-REPOSITORIO.git
git push -u origin main
```
(Crie antes o repositório vazio no GitHub, sem README.) O arquivo `.env` não sobe, de propósito.

## Passo 4 — Colocar no ar (Vercel, grátis)
1. vercel.com → **Add New → Project** → escolha o repositório.
2. Em **Environment Variables**, adicione `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` (os mesmos do `.env`).
3. **Deploy**. Depois ligue seu domínio em Settings → Domains.

## Rastreamento
- Anúncio com `?utm_source=...&utm_campaign=...` no link do quiz: tudo isso é salvo no lead e repassado pro checkout da Cakto.
- Pixel do Facebook: coloque o ID em `VITE_META_PIXEL_ID` quando o Titã tiver o seu. Vazio = desligado.
- Eventos enviados: `Lead` (contato), `ViewContent` (resultado), `InitiateCheckout` (clique no botão amarelo).

## Ver o funil
No Supabase, SQL Editor:
```
select step, count(distinct session_id) pessoas
from quiz_events where event='step' group by step order by step;
```
(etapa 0 = capa, 19 = contato, 21 = resultado, 22 = oferta)

## O que ainda falta decidir
- Mandar mensagem no WhatsApp: hoje o quiz só **guarda** o contato e o aceite. O envio é outra etapa.
- Página de política de privacidade (recomendado por causa do contato coletado).
- Preço e link do checkout ficam em `src/track.js`.
