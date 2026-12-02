# Adventure of Liberty

Portal oficial do MMORPG **Adventure of Liberty (AoL)**. A primeira versão usa React, TypeScript, Vite, Supabase e Netlify, com identidade visual medieval própria baseada nos assets fornecidos pelo projeto.

## Rodar localmente

```bash
npm install
cp .env.example .env.local
npm run dev
```

Preencha no `.env.local`:

- `VITE_SUPABASE_URL`: `https://sporhpuwzllpdwtrashb.supabase.co`
- `VITE_SUPABASE_PUBLISHABLE_KEY`: chave `sb_publishable_...` do projeto
- `VITE_DISCORD_INVITE_URL`: convite oficial do Discord quando estiver disponível

A chave publishable/anon pode aparecer no navegador; a chave `secret`/`service_role` nunca deve ser adicionada ao frontend, ao GitHub ou à Netlify.

## Supabase

O schema completo está em [`supabase/schema.sql`](./supabase/schema.sql). Ele cria perfis, permissões administrativas, notícias, índices, bucket `news-media` e políticas RLS.

O schema já foi preparado para o projeto `aolonline` (`sporhpuwzllpdwtrashb`). Depois de criar um usuário em **Authentication > Users**, conceda acesso administrativo pelo SQL Editor:

```sql
insert into public.admin_permissions (user_id, role)
values ('UUID_DO_USUARIO_AUTH', 'admin');
```

O painel inicial fica em `/admin`. Notícias públicas só aparecem quando estão com `status = 'published'`. O editor inicial salva rascunhos persistentes e possui pré-visualização ao vivo; o módulo visual avançado será expandido sobre essa base.

## Netlify

O repositório já contém [`netlify.toml`](./netlify.toml):

- Branch: `main`
- Base directory: `/` (raiz)
- Build command: `npm run build`
- Publish directory: `dist`

Configure no site `aol-6cxf` as variáveis de ambiente `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` e `VITE_DISCORD_INVITE_URL`. A Netlify fará novo deploy a cada atualização da branch `main`.

## Rotas

- `/` — portal inicial
- `/jogo/sobre` — sobre o jogo
- `/jogo/regras` — regras em preparação
- `/lorepedia` — enciclopédia vazia preparada para expansão
- `/historia` — lore e história
- `/personagem` — Character Page em breve
- `/comunidade/novidades` — publicações do Supabase
- `/admin` — login e editor administrativo

## Assets

Os assets originais permanecem em `public/assets/`. A versão transparente do logo foi criada somente para uso no cabeçalho; o original também foi preservado.
