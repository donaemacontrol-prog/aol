# Adventure of Liberty

Portal oficial do MMORPG **Adventure of Liberty (AoL)**, reformulado a partir da estrutura editorial do template Game Warrior e implementado com React 18, TypeScript, Vite, Supabase e Netlify.

## Direção visual AOL

A interface usa cabeçalho flutuante com blur, hero cinematográfico, ticker de novidades, cards editoriais, seção animada de melhorias, evento, lore e footer modular. O tema escuro é o padrão, com tema claro completo, suporte responsivo e `prefers-reduced-motion`.

A especificação de marca está em [`brand-spec.md`](./brand-spec.md). O arquivo recebido `melhorias.rar` foi preservado fora do código da aplicação e analisado como referência; o portal não depende de jQuery ou Bootstrap do template original.

## Funcionalidades públicas

- Menu fixo/flutuante, transparente e responsivo, com dropdown por hover/clique, ESC e clique externo.
- **Novidades** fica como aba principal independente, fora do dropdown Comunidade, sem duplicação.
- Hero com imagem AOL, emblema luminoso persistente e sombra de leitura reforçada.
- Emblema do hero otimizado com animação CSS GPU-friendly, sem listener contínuo de scroll, acompanhando a página com posicionamento fixo.
- Ticker editorial, cards de mundo, seção **Melhorias** com animação letra a letra e bloco de evento.
- Notícias públicas do Supabase, com apenas as três mais recentes na homepage.
- Cookie banner com “Aceitar todos”, “Só o necessário” e “Negar tudo”.
- Tema claro/escuro persistente.
- Trocas de rota pelo menu sempre reposicionam a página no topo.
- Todas as rotas existentes preservadas.

## CMS administrativo

Acesse `/admin` com uma conta autorizada no Supabase Auth. O campo de usuário começa vazio; quando digitado sem e-mail, o portal converte internamente para `usuario@aol.local`.

O painel possui:

- aba **Páginas** para editar caminho, rótulo, eyebrow, título, subtítulo, imagem hero, texto principal e seções JSON;
- criação de novas páginas diretamente no painel, com rotas para Classes, Mundo e Design notes;
- configurações globais para separar menu **Jogo** e **Comunidade**, status Online/Offline/Manutenção, hero global e footer;
- salvar rascunho ou publicar página;
- preview do conteúdo e atualização via Supabase Realtime;
- canais Realtime isolados por inscrição, com degradação segura para leitura normal quando o serviço ao vivo estiver indisponível;
- **News Studio** para criar/editar/publicar diários de desenvolvimento, subir imagens, reordená-las por arrastar e inserir links em palavras;
- configuração da versão Alpha exibida na homepage;
- Realtime para páginas, notícias e `site_settings`.

As imagens locais geradas ficam em `public/assets/aol-generated/` em WebP otimizado e podem ser substituídas no CMS por upload, caminho local ou URL pública. O schema também inclui `site_media` para evoluir o gerenciador de mídia sem alterar a estrutura pública.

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

## Supabase

O schema versionado está em [`supabase/schema.sql`](./supabase/schema.sql). O projeto utiliza:

- `profiles`, `admin_permissions`, `news_posts` e `site_settings`;
- `site_pages` para o CMS editorial de todas as rotas;
- `site_media` para catálogo de mídia editável;
- RLS com leitura pública somente de conteúdo publicado/ativo;
- políticas administrativas baseadas em `public.is_aol_admin()`;
- bucket público `news-media` para uploads de notícias;
- Realtime em notícias, configurações e páginas/mídia.

Para liberar um administrador criado em **Authentication → Users**:

```sql
insert into public.admin_permissions (user_id, role)
values ('UUID_DO_USUARIO_AUTH', 'admin');
```

A migration CMS já foi aplicada ao projeto `aolonline` e o schema local permanece versionado para auditoria/reprodução.

## Netlify e GitHub

O [`netlify.toml`](./netlify.toml) define:

- build: `npm run build`;
- publish: `dist`;
- fallback SPA para rotas internas.

A branch `main` está conectada ao Netlify e o deploy ocorre automaticamente depois de cada push. Site de produção: <https://adventureofliberty.netlify.app>.

## Rotas

- `/` — homepage
- `/jogo/sobre`
- `/jogo/regras`
- `/lorepedia`
- `/historia`
- `/personagem`
- `/classes`
- `/mundo`
- `/design-notes`
- `/comunidade/novidades`
- `/comunidade/novidades/:slug`
- `/admin`
- `/privacidade`

## Verificações executadas

```bash
npm run build
git diff --check
# validação headless do DOM e do console JavaScript
```
