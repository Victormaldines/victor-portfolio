# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Angular v22+ (standalone components, signals, native control flow, `@Service` + `inject()`, default `OnPush`, strict TypeScript, handcrafted CSS tokens — following `/home/vitu/ppprojetos/portfolio/GEMINI.md`).

## Users

- **Primary:** Recrutadores técnicos, tech leads e gestores de engenharia no Brasil avaliando desenvolvedores focados em Java e arquitetura de sistemas.
- **Secondary:** Pessoas interessadas em conhecer os projetos, sistemas e rigor técnico de engenharia de software do autor.

## Product Purpose

Apresentar o portfólio de um estudante de Ciência da Computação e formado em Análise e Desenvolvimento de Sistemas (ADS) focado em se tornar um desenvolvedor Java de excelência. O portfólio existe para comunicar rigor técnico, clareza arquitetural e personalidade memorável desde o primeiro segundo, guiando recrutadores diretamente aos projetos e sistemas desenvolvidos.

## Positioning

Combina a disciplina tipográfica e arquitetural de um catálogo técnico de precisão com estética editorial clássica/arquival (bitmap dither, textura halftone, imagética grega e transição orgânica de tinta), diferenciando o desenvolvedor Java dos portfólios genéricos de template escuro com badges de tecnologias.

## Operating Context

Acessado por recrutadores via links de currículo, LinkedIn e GitHub, principalmente em desktop (mas também em mobile durante triagens rápidas). A primeira impressão precisa demonstrar domínio técnico e autoralidade imediatamente, permitindo navegar para os projetos sem atrito.

## Capabilities and Constraints

- Idioma da interface e copy: Português (PT-BR).
- Fluxo inicial (Fase 1): Hero de carregamento em `#0b0c0f` com logo branca do autor (`logox-white.svg`) + frase de impacto com uma única palavra de destaque em `#ec2025` → transição orgânica de tinta em `#F3F3F3` (inspirada na mecânica de `neuv.fr`) → entrada direta na aba de Projetos em `#F3F3F3`, inicialmente com slots vazios estilizados prontos para receber projetos reais posteriormente.
- Estrutura de dados dos projetos preparada em serviço Angular (`@Service` com signals) para inserção incremental de projetos reais sem retrabalho visual.
- Não fabricar projetos reais, métricas, empresas ou conquistas inexistentes; slots iniciais devem comunicar honestamente que aguardam publicação.
- Conformidade obrigatória com `GEMINI.md` (Angular v22+) e WCAG AA / AXE.

## Brand Commitments

- **Logo oficial:** `/home/vitu/ppprojetos/portfolio/references/logox-white.svg` (monograma geométrico branco; versão invertida `#0b0c0f` derivada fielmente para superfícies claras `#F3F3F3`).
- **Paleta vinculante:** `#0b0c0f` (base principal / tinta escura), `#F3F3F3` (papel arquival / tinta clara), `#ec2025` (acento brasa exclusivo — usado com extrema parcimônia, centrado em uma única palavra de destaque e sinais sutis de registro/foco).
- **Linguagem estética vinculante:** film grain, bitmap dither, mono data callouts, halftone texture, archival imagery, single ember accent word, registration marks, greek aesthetic.
- **Referência experiencial:** `https://neuv.fr/` (experiência de portal Hero → transição orgânica de tinta → galeria horizontal `Work` ancorada em grade de 12 colunas; nunca copiar o conteúdo).
- **Referências visuais locais:** `/home/vitu/ppprojetos/portfolio/references/`.

## Evidence on Hand

- `/home/vitu/ppprojetos/portfolio/references/logox-white.svg` — logo oficial do autor.
- `/home/vitu/ppprojetos/portfolio/references/bitmap_ref1.png`, `bitmap_ref2.png`, `bitmap_ref3.png`, `bitmap_ref4.png`, `element_ref1.png` — referências de tratamento bitmap dither, halftone e escultura grega arquival.
- `/home/vitu/ppprojetos/portfolio/references/ref1.png` — referência de grade arquitetural de 12 colunas e tipografia monumental escalonada.
- **Ausências declaradas (não fabricar):** lista de projetos Java concluídos, links de repositório/demo, nome completo público, links sociais e biografia detalhada (serão adicionados em etapas futuras pelo autor).

## Product Principles

1. **Rigor visível no primeiro viewport:** a própria engenharia da interface (transição procedural em canvas, grade mensurada, acessibilidade) é prova de capacidade técnica.
2. **Transição como assinatura material:** a passagem da Hero escura para o arquivo claro de projetos acontece por sangramento orgânico de tinta a partir do monograma do autor.
3. **Honestidade editorial:** slots vazios assumem o papel de pranchas arquivais reservadas, nunca placeholders genéricos ou projetos inventados.
4. **Arquitetura pronta para crescer:** cada projeto futuro entra via dados tipados reativos (signals) sem alterar a gramática da galeria.

## Accessibility & Inclusion

- WCAG 2.1 AA mínimo (contraste ≥ 4.5:1 para texto normal, ≥ 3:1 para texto grande, foco visível estilizado na paleta, semântica landmark e ARIA).
- Suporte completo a `prefers-reduced-motion: reduce` (transição direta sem distorção excessiva de movimento) e navegação integral por teclado (incluindo atalho clicável/teclável para atravessar o portal da Hero para Projetos e setas/botões na galeria).
