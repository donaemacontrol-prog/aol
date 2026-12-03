# Adventure of Liberty — Brand spec

## Direção

Redesign editorial de MMORPG inspirado na arquitetura do template Game Warrior: cabeçalho fixo flutuante, hero cinematográfico, ticker editorial, cards em camadas, blocos de eventos e um painel CMS com linguagem de estúdio. A marca deve parecer medieval/fantástica sem cair em neon ou fantasia genérica.

## Ativos

- Logo de navegação: `public/assets/aol-logo-header.png`
- Logo transparente: `public/assets/aol-logo-transparent.png`
- Referência visual existente: `public/assets/aol-banner.png`
- Hero gerado: `public/assets/aol-generated/hero-realms.webp`
- Cards gerados: `feature-kingdom.webp`, `feature-classes.webp`, `feature-lore.webp`
- Evento gerado: `event-frontier.webp`

As imagens geradas são assets locais para que possam ser trocadas pelo CMS futuramente. URLs públicas também são aceitas nos campos `hero_image_url` e `sections[].image`.

## Paleta

| Token | Hex | Uso |
| --- | --- | --- |
| `--bg` | `#111315` / derivado no tema atual | fundo principal |
| `--surface` | `#242526` | cards e painéis |
| `--text` | `#F1E8D8` | títulos e texto principal |
| `--muted` | `#A9A398` | texto secundário |
| `--gold` | `#C8953E` | marca, links e estados ativos |
| `--gold-light` | `#E3B864` | chamadas e destaques |
| `--petrol` | `#315F63` | atmosferas e seção Melhorias |

## Tipografia

- Display: Cinzel, com caixa alta moderada e contraste editorial.
- Texto: Manrope, leitura compacta e contemporânea.
- Código/JSON do CMS: fonte monoespaçada do sistema.

## Componentes e motion

- Menu fixo com transparência, blur, dropdown ao passar o mouse ou clicar, fechamento via ESC e navegação mobile.
- Hero com imagem em `--hero-image`, emblema construído por anéis e fragmentos, e progresso controlado pelo scroll.
- Ticker contínuo de baixa intensidade.
- Cards com zoom de imagem no hover.
- Seção Melhorias com palavras animadas letra a letra e suporte a `prefers-reduced-motion`.
- Atualizações de páginas, notícias e versão via Supabase Realtime.

## Regras de conteúdo

Todo texto público editável deve viver em `site_pages`, `news_posts` ou `site_settings`. Os valores locais em `src/lib/siteContent.ts` são apenas fallback para o site continuar navegável se a API estiver indisponível.
