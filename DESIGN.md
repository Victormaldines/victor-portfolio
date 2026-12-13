---
name: Portfólio Engenharia Java
description: Portal arquival de engenharia de software com transição orgânica de tinta, dither 1-bit clássico grego e grade arquitetural de 12 colunas.
colors:
  charcoal-ink: "#0b0c0f"
  charcoal-deep: "#060709"
  archival-paper: "#f3f3f3"
  archival-paper-warm: "#eaeaea"
  ember-accent: "#ec2025"
  ember-deep: "#c9181c"
  hairline-dark: "rgba(243, 243, 243, 0.11)"
  hairline-light: "rgba(11, 12, 15, 0.13)"
typography:
  display:
    fontFamily: "'Archivo Variable', 'Archivo', system-ui, sans-serif"
    fontSize: "4.9rem"
    fontWeight: 900
    lineHeight: 0.89
    letterSpacing: "-0.03em"
    fontVariation: "'wdth' 86"
  mono-callout:
    fontFamily: "'JetBrains Mono Variable', 'JetBrains Mono', ui-monospace, monospace"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.35
    letterSpacing: "0.14em"
    fontFeature: "'tnum' 1"
  mono-micro:
    fontFamily: "'JetBrains Mono Variable', 'JetBrains Mono', ui-monospace, monospace"
    fontSize: "0.625rem"
    fontWeight: 500
    lineHeight: 1.35
    letterSpacing: "0.14em"
    fontFeature: "'tnum' 1"
rounded:
  none: "0px"
spacing:
  gutter-mobile: "20px"
  gutter-desktop: "32px"
  nav-height-mobile: "56px"
  nav-height-desktop: "64px"
components:
  scroll-trigger:
    backgroundColor: "{colors.charcoal-ink}"
    textColor: "{colors.archival-paper}"
    typography: "{typography.mono-callout}"
    rounded: "{rounded.none}"
    padding: "10px 14px"
  gallery-control:
    backgroundColor: "{colors.archival-paper}"
    textColor: "{colors.charcoal-ink}"
    rounded: "{rounded.none}"
    size: "44px"
  slot-plate:
    backgroundColor: "{colors.archival-paper-warm}"
    textColor: "{colors.charcoal-ink}"
    rounded: "{rounded.none}"
  top-nav:
    backgroundColor: "{colors.archival-paper}"
    textColor: "{colors.charcoal-ink}"
    height: "{spacing.nav-height-desktop}"
---

# Design System: Portfólio Engenharia Java

## Overview
**Creative North Star: "Prancha Arquival de Engenharia"**

O sistema visual une a disciplina mensurada de uma prancha técnica de impressão com a presença escultórica da estatuária clássica grega tratada em bitmap dither 1-bit. A abertura nasce em carvão profundo (`#0b0c0f`) com grão fílmico fino e transita por um sangramento orgânico de tinta em papel arquival (`#f3f3f3`) diretamente para a galeria horizontal de projetos.

A linguagem recusa conscientemente o template padrão de portfólios de desenvolvimento (cards escuros idênticos com ícones e nuvens de badges de tecnologia, gradientes decorativos ou sombras suaves genéricas), substituindo ornamento por geometria de grade, textura de impressão (halftone, bitmap dither, film grain) e movimento material guiado pelo monograma oficial do autor.

**Key Characteristics:**
- Polaridade dupla de alto contraste: Hero em carvão (`#0b0c0f`) sangrando tinta clara (`#f3f3f3`) até a galeria clara de projetos.
- Assinatura material de impressão arquival: grão fílmico sutil, retículas halftone, esculturas gregas em bitmap dither 1-bit e marcas de registro (`+`, colchetes de corte `⌜ ⌝ ⌞ ⌟`).
- Acento cirúrgico único em brasa (`#ec2025`): reservado à única palavra-chave de destaque na Hero (`SOLUÇÕES`) e micro-indicadores de estado/foco.
- Grade arquitetural viva de 12 colunas com leitura métrica em tempo real (`GRID · 12 × N PX`).

## Colors
Uma paleta rigorosamente contida em três tintas: carvão arquitetural, papel arquival e uma única brasa escarlate usada com disciplina absoluta.

### Primary
- **Ember Accent** (`#ec2025`): Acento brasa exclusivo para a única palavra de destaque na Hero (`SOLUÇÕES`), o indicador de aba ativa, a barra `/` do contador de projetos, o selo de prancha reservada, seleção de texto e anéis de foco de teclado.
- **Ember Deep** (`#c9181c`): Variação mais fechada do acento para reforço de contraste quando necessário.

### Neutral
- **Charcoal Ink** (`#0b0c0f`): Fundo principal da Hero e tinta tipográfica primária sobre superfícies claras.
- **Charcoal Deep** (`#060709`): Profundidade auxiliar para separação sutil sobre base escura.
- **Archival Paper** (`#f3f3f3`): Tinta da logo/tipografia na Hero, fluido orgânico da transição de tinta e fundo principal da galeria de projetos.
- **Archival Paper Warm** (`#eaeaea`): Base tonal das pranchas arquivais de projeto dentro da galeria clara.
- **Hairline on Dark** (`rgba(243, 243, 243, 0.11)`): Linhas estruturais da grade de 12 colunas sobre `#0b0c0f`.
- **Hairline on Light** (`rgba(11, 12, 15, 0.13)`): Linhas estruturais da grade de 12 colunas sobre `#f3f3f3`.

### Named Rules
**The Single Ember Rule.** O vermelho `#ec2025` nunca pinta fundos inteiros nem frases longas; ele acende uma única palavra monumental na Hero (`SOLUÇÕES`) e micro-marcas estruturais (`5–6px`, setas em hover e foco `:focus-visible`).

**The Ink Polarity Rule.** A transição entre o universo escuro (`#0b0c0f`) e o universo claro (`#f3f3f3`) nunca ocorre por corte seco ou gradiente linear; ela acontece por expansão orgânica da silhueta do monograma oficial.

## Typography
**Display Font:** `'Archivo Variable'` (self-hosted via `@fontsource-variable/archivo/wdth.css`, eixo de peso `100..900` e largura `62%..125%`). Traz peso monumental condensado com precisão suíça para declarações escalonadas na grade.

**Label-Mono Font:** `'JetBrains Mono Variable'` (self-hosted via `@fontsource-variable/jetbrains-mono`, numerais tabulares `tabular-nums`). Cumpre o papel estrito de coordenadas de grade, contadores de catálogo, legendas de prancha e metadados técnicos.

### Hierarchy
- **Display** (`900`, `clamp(2.25rem, 5.1vw, 4.9rem)`, largura `86%`, altura de linha `0.89`, tracking `-0.03em`, caixa alta): Declaração escalonada em três linhas na Hero (`ENGENHARIA DE / SOLUÇÕES / COM PRECISÃO`).
- **Mono Callout** (`500`, `0.75rem`, altura de linha `1.35`, tracking `0.14em`, caixa alta, `tabular-nums`): Navegação superior, cabeçalho da galeria (`PROJETOS SELECIONADOS`), contadores (`01 / 05`), títulos de legenda de projeto e botão de entrada.
- **Mono Micro** (`500`, `0.625rem`, altura de linha `1.35`, tracking `0.14em`, caixa alta): Coordenadas de coluna (`COL 01`, `COL 12`), marcas de prancha (`PRANCHA 01 // RESERVADA`) e especificação de retícula (`MATRIZ BAYER 4×4`).

## Layout
- **Grade Arquitetural:** 12 colunas fluídas com margens laterais (`32px` no desktop, `20px` abaixo de `768px`) e três eixos horizontais de ancoragem (`14%`, `50%`, `86%` da altura do viewport).
- **Portal de Rolagem:** Pista vertical dedicada (`270dvh` no desktop, `230dvh` no mobile, `165dvh` com `prefers-reduced-motion: reduce`) contendo um palco `sticky` de `100dvh` que sincroniza Hero, shader WebGL de tinta e galeria.
- **Galeria Horizontal Escalonada:** No desktop, os slots ocupam larguras variadas (`3`, `4` e `6` colunas) ancorados alternadamente nos eixos superior (`top`), inferior (`bottom`) e central (`middle`), alinhando o slot ativo exatamente na margem esquerda (`COL 01`). No mobile (`≤ 767px`), todos os slots convergem para um eixo central único com largura de `80vw` e recorte lateral do próximo item.

## Elevation & Depth
O sistema é **intencionalmente plano (zero sombras projetadas)**; profundidade nasce exclusivamente da sobreposição material de camadas: grade arquitetural em hairline `1px`, estatuária grega em bitmap dither 1-bit, textura halftone (`6px × 6px`), sangramento orgânico em WebGL e camada global de grão fílmico (`opacity: 0.055`, `mix-blend-mode: overlay`).

**The Zero Drop-Shadow Rule.** Nenhum card, botão ou barra de navegação usa `box-shadow` difuso; hierarquia e estado ativo se comunicam por contraste de borda `1px`, preenchimento tonal (`#eaeaea` sobre `#f3f3f3`) e micro-marcas `#ec2025`.

## Shapes
- **Cantos vivos absolutos (`0px` radius):** Todos os quadros de projeto, selos arquivais, controles de navegação e botões usam geometria ortogonal pura (`0px`), harmonizando com as marcas de corte (`⌜ ⌝ ⌞ ⌟`) e cruzes de registro (`+`).
- **Contornos:** Bordas finas de `1px solid` (`rgba(11, 12, 15, 0.28)` em repouso sobre claro, endurecendo para `#0b0c0f` no estado ativo/hover e `#ec2025` nos controles interativos).

## Components
- **Hero Ink Portal (`<app-hero-ink-portal>`):** Palco de abertura em `#0b0c0f` com monograma oficial em WebGL/Canvas (textura multi-canal `1024px` gerada de `logo-white.png`), busto grego dither 1-bit à direita, declaração escalonada com palavra-brasa à esquerda e botão `ROLE PARA PROJETOS ↓` (`min-height: 44px`, borda `1px`, hover em `#ec2025`).
- **Top Navigation (`<app-top-nav>`):** Barra fixa de `64px` (`56px` no mobile) em `#f3f3f3` translúcido (`92%`), revelada quando o sangramento atinge `≥ 86%` ou por foco de teclado (`:focus-visible`). Traz `logo-dark.png` à esquerda e botões `PROJETOS` (com ponto `#ec2025`) e `INÍCIO` à direita.
- **Project Slot Card (`<app-project-slot-card>`):** Prancha arquival sem arredondamento (`#eaeaea`) com retícula halftone, 4 colchetes de registro nos cantos, imagem grega dither 1-bit com paralaxe horizontal suave, selo `SLOT RESERVADO` e legenda monoespaçada em duas linhas com seta `→` que desliza `+4px` em `#ec2025` no hover/foco.
- **Gallery Controls (`<app-projects-gallery>`):** Rodapé dedicado com leitura `GRID · 12 × N PX` à esquerda e botões `←` / `→` de `44×44px` + indicação `ARRASTE · ← →` à direita; aceita arraste por ponteiro, roda horizontal/vertical e setas do teclado.

## Do's and Don'ts

### Do:
- **Do** preservar a paleta exata `#0b0c0f`, `#f3f3f3` e `#ec2025`, mantendo contraste WCAG AA (`≥ 4.5:1`) em todos os textos e callouts monoespaçados.
- **Do** usar `JetBrains Mono Variable` apenas para dados, coordenadas de grade, contadores, índices e metadados técnicos (nunca como corpo de parágrafo longo).
- **Do** manter cantos vivos (`0px`), marcas de registro e alinhamento real às colunas da grade ao adicionar projetos reais no `PortfolioService`.
- **Do** respeitar `prefers-reduced-motion: reduce` em qualquer nova animação ou transição entre pranchas e páginas de detalhe de projeto.

### Don't:
- **Don't** aplicar `#ec2025` em blocos grandes de fundo, múltiplas palavras no mesmo título ou badges decorativos de tecnologias.
- **Don't** introduzir `border-radius` arredondado, sombras difusas (`box-shadow`), glassmorphism decorativo ou gradientes coloridos sobre a estética arquival.
- **Don't** substituir as fontes self-hosted (`Archivo Variable` e `JetBrains Mono Variable`) por fontes padrão do sistema ou famílias genéricas.
- **Don't** fabricar projetos, métricas ou links inexistentes nos slots antes que o autor forneça os sistemas reais.
