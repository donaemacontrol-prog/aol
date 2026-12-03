# Adventure of Liberty

Portal oficial do MMORPG **Adventure of Liberty (AoL)**, feito com React, TypeScript, Vite, Supabase e Netlify.

## O que já está implementado

- Identidade medieval/fantástica baseada no logo e no banner fornecidos.
- Cabeçalho fixo e flutuante com blur, versão compacta ao rolar e navegação responsiva.
- Dropdowns com abertura por hover, permanência por clique, fechamento ao sair com o mouse, clique fora e tecla ESC.
- Tema escuro padrão e tema claro completo, com preferência salva no navegador.
- Banner de cookies com “Aceitar todos”, “Só o necessário”, “Negar tudo” e Portal da Privacidade.
- Hero com texto reforçado por sombra e animação de montagem/desmontagem de um emblema relacionado ao logo durante o scroll.
- Homepage, Sobre, Regras, Lorepedia, História, Character Page, Privacidade e 404.
- Notícias públicas vindas do Supabase, com página individual e atualização em tempo real.
- Apenas as três publicações publicadas mais recentes aparecem na homepage.
- Painel administrativo em `/admin` com login, criação/edição/exclusão, rascunho, publicação, upload de capa, tags, autor, versão pública e troca de senha.
- Versão “Alpha” editável no painel e refletida no site em tempo real.
- Convite do Discord configurado em `VITE_DISCORD_INVITE_URL`.

## Rodar localmente

```bash
npm install
cp .env.example .env.local
npm run dev
```

Variáveis necessárias:

```env
VITE_SUPABASE_URL=https://sporhpuwzllpdwtrashb.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=
VITE_DISCORD_INVITE_URL=https://discord.gg/ZjH4KqzK9
```

Nunca coloque a chave `secret`/`service_role` no frontend, no GitHub ou na Netlify.

## Painel administrativo

Acesse `/admin` com o usuário configurado no projeto. O login usa o usuário informado e converte internamente para a identidade segura do Supabase Auth. A senha pode ser alterada em **Configurações → Alterar senha**; o Supabase salva apenas o hash, nunca a senha em texto puro.

O painel permite:

- criar, editar e excluir notícias;
- salvar rascunhos e publicar/despublicar;
- enviar imagens para o bucket `news-media`;
- definir tags, resumo, capa e slug;
- atualizar nome, cargo e avatar do autor;
- alterar a versão pública do jogo;
- trocar a senha da conta autenticada.

As alterações publicadas são enviadas por realtime para a homepage, a listagem e as páginas individuais.

## Supabase

O schema completo está em [`supabase/schema.sql`](./supabase/schema.sql). Ele cria:

- `profiles`;
- `admin_permissions`;
- `news_posts`;
- `site_settings`;
- índices;
- políticas RLS;
- bucket `news-media`;
- publicação realtime de notícias e configurações.

Para liberar um novo administrador depois de criar o usuário em **Authentication → Users**:

```sql
insert into public.admin_permissions (user_id, role)
values ('UUID_DO_USUARIO_AUTH', 'admin');
```

## Netlify

O [`netlify.toml`](./netlify.toml) define:

- comando de build: `npm run build`;
- diretório de publicação: `dist`;
- fallback SPA para as rotas internas.

O projeto conectado ao GitHub publica automaticamente a branch `main`. As variáveis públicas do Supabase e o convite do Discord estão configuradas no ambiente do site.

## Rotas

- `/` — homepage
- `/jogo/sobre`
- `/jogo/regras`
- `/lorepedia`
- `/historia`
- `/personagem`
- `/comunidade/novidades`
- `/comunidade/novidades/:slug`
- `/admin`
- `/privacidade`

## Assets

Os arquivos originais permanecem em `public/assets/`. O cabeçalho usa `aol-logo-header.png`, uma versão recortada, transparente e levemente realçada para melhor nitidez em tamanhos menores.
