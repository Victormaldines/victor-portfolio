import { computed, Injectable, signal } from '@angular/core';
import { PortfolioProjectSlot } from './portfolio.models';

const KINOX_API_FILMES_RESPONSE = `[
  {
    "id": 1,
    "duracao": 120,
    "sinopse": "V de Vingança conta a história de uma pacata jovem chamada Evey, que é resgatada de uma situação de vida e morte por um homem mascarado, conhecido apenas como 'V'.",
    "nome": "V de Vingança",
    "classificacaoIndicativa": 12,
    "diretor": "James McTeigue",
    "imagemUrl": "https://br.web.img3.acsta.net/c_310_420/pictures/210/506/21050637_20131017235623573.jpg",
    "generos": [
      {
        "id": 4,
        "nome": "Suspense"
      },
      {
        "id": 5,
        "nome": "Ficção Científica"
      }
    ]
  },
  {
    "id": 5,
    "duracao": 136,
    "sinopse": "acompanha Thomas Anderson, um programador de dia e hacker conhecido como Neo à noite, que descobre que o mundo ao seu redor é uma simulação criada por máquinas para controlar a humanidade.",
    "nome": "Matrix",
    "classificacaoIndicativa": 14,
    "diretor": "Lana Wachowski",
    "imagemUrl": "https://ingresso-a.akamaihd.net/prd/img/movie/matrix/12aa381c-42ca-495c-a807-fb13e2016c8c.webp",
    "generos": [
      {
        "id": 5,
        "nome": "Ficção Científica"
      },
      {
        "id": 7,
        "nome": "Ação"
      }
    ]
  },
  {
    "id": 3,
    "duracao": 106,
    "sinopse": "A história acompanha Gemma (Amelia Eve), uma jovem mãe que cria a filha Maya (Island Austin) na casa onde cresceu e descobre que pode viajar para O Além (The Further). Ao perceber que consegue trazer entidades desse reino para o mundo real, ela precisa proteger a família quando demônios passam a explorar essa habilidade.",
    "nome": "Sobrenatural: Agora Entre Nós",
    "classificacaoIndicativa": 18,
    "diretor": "Jacob Chase",
    "imagemUrl": "https://br.web.img3.acsta.net/c_310_420/img/e4/46/e446620e62a245dc6f6e54073e3c859b.jpg",
    "generos": [
      {
        "id": 3,
        "nome": "Terror"
      },
      {
        "id": 4,
        "nome": "Suspense"
      }
    ]
  },
  {
    "id": 2,
    "duracao": 148,
    "sinopse": "Cobb é um fugitivo internacional impedido de retornar aos Estados Unidos, onde deixou os filhos. Em troca da chance de limpar seu nome e voltar para a família, ele aceita uma missão quase impossível proposta pelo empresário Saito (Ken Watanabe): em vez de roubar uma informação, deve plantar uma ideia na mente de Robert/Richard Fischer (Cillian Murphy), herdeiro de um império econômico.",
    "nome": "A Origem",
    "classificacaoIndicativa": 14,
    "diretor": "Christopher Nolan",
    "imagemUrl": "https://play-lh.googleusercontent.com/XSiqk-Szslzm7pKddsewFcWgPLjMh0MmOqqN6-22fDUDxdOBuMRuRT-Sr2e-KlzNZ8hRlCzorAjQ4WR72r-r",
    "generos": [
      {
        "id": 5,
        "nome": "Ficção Científica"
      },
      {
        "id": 7,
        "nome": "Ação"
      }
    ]
  },
  {
    "id": 4,
    "duracao": 132,
    "sinopse": "Em X-Men: Dias de um Futuro Esquecido (2014), os mutantes sobreviventes enviam a consciência de Wolverine de volta a 1973 para impedir que Mística assassine Bolívar Trask, evento que dá origem aos robôs caçadores Sentinelas e leva à extinção da espécie no futuro",
    "nome": "X-Men: Days of Future Past",
    "classificacaoIndicativa": 12,
    "diretor": "Bryan Singer",
    "imagemUrl": "https://upload.wikimedia.org/wikipedia/en/0/0c/X-Men_Days_of_Future_Past_poster.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original",
    "generos": [
      {
        "id": 5,
        "nome": "Ficção Científica"
      },
      {
        "id": 7,
        "nome": "Ação"
      }
    ]
  }
]`;

const INITIAL_PROJECT_SLOTS: readonly PortfolioProjectSlot[] = [
  {
    id: 'kinox-web-admin',
    indexLabel: '01',
    title: 'WEB ADMINISTRATIVO KINOX',
    discipline: 'ANGULAR · TYPESCRIPT · API REST · AI ANTIGRAVITY',
    status: 'published',
    archivalCode: 'PRANCHA 01 // PUBLICADA',
    ditherScreenLabel: 'DEPLOY · RENDER',
    plateAsset: 'assets/projects/kinox-web-cover.png',
    plateWidth: 848,
    plateHeight: 1200,
    plateAlt: 'Prancha editorial do painel Web Administrativo Kinox em funcionamento',
    colSpan: 3,
    aspectRatio: '1414 / 2000',
    anchor: 'top',
    detail: {
      headlineLines: ['WEB ADMINISTRATIVO', 'KINOX'],
      displayWordmark: 'KINOX ADMIN',
      subhead: 'Gestão operacional de cinema guiada por usabilidade e rigor técnico.',
      description:
        'Painel administrativo Web desenvolvido em Angular para gerenciar filmes, salas, sessões e usuários consumindo diretamente a Kinox API. Construído com foco em usabilidade (heurísticas de Nielsen) e consistência visual com o app Mobile, aliando IA no fluxo de desenvolvimento com revisão técnica rigorosa. Hospedado no Render (o primeiro acesso pode levar alguns segundos).',
      deployUrl: 'https://kinoxwebadministrativo.onrender.com/',
      deployHostLabel: 'kinoxwebadministrativo.onrender.com',
      deployNote: 'HOSPEDADO NO RENDER · O PRIMEIRO ACESSO PODE LEVAR ALGUNS SEGUNDOS',
      repoUrl: 'https://github.com/Victormaldines/kinoxWebAdministrativo',
      repoLabel: 'github.com/Victormaldines/kinoxWebAdministrativo',
      heroMedia: {
        src: 'assets/projects/web-administrativo-kinox.gif',
        width: 1280,
        height: 664,
        alt: 'Demonstração animada da interface do Web Administrativo Kinox em execução',
        caption: 'PREVIEW EM EXECUÇÃO // WEB ADMINISTRATIVO KINOX',
      },
      technologies: ['Angular', 'TypeScript', 'API REST', 'AI Antigravity'],
      metadata: [
        { label: 'STACK PRINCIPAL', value: 'Angular · TypeScript · API REST · AI Antigravity' },
        { label: 'DOMÍNIO', value: 'Filmes · Salas · Sessões · Usuários' },
        { label: 'INTEGRAÇÃO', value: 'Kinox API (REST)' },
      ],
      visualPlates: [
        {
          figure: 'FIG. 01',
          caption: 'CENTRAL ADMINISTRATIVA · SESSÃO JWT ATIVA',
          src: 'assets/projects/kinox-central-auth.png',
          width: 2048,
          height: 1280,
          alt: 'Central Administrativa autenticada do Web Administrativo Kinox com status JWT ativo, métricas operacionais e módulos',
          layout: 'wide',
        },
        {
          figure: 'FIG. 02',
          caption: 'ROTA /FILMES · CATÁLOGO, BUSCA & FILTROS',
          src: 'assets/projects/kinox-filmes.png',
          width: 2048,
          height: 1280,
          alt: 'Tela /filmes do Web Administrativo Kinox exibindo catálogo sincronizado com GET /filmes, filtros por gênero e ações CRUD',
          layout: 'detail',
        },
      ],
      secondaryBreather:
        'FIG. 03–04 — FLUXOS OPERACIONAIS: CADASTRO DE CATÁLOGO (POST /FILMES) E MAPA DE OCUPAÇÃO (/SESSOES)',
      secondaryPlates: [
        {
          figure: 'FIG. 03',
          caption: 'POST /FILMES · MODAL DE NOVO FILME',
          src: 'assets/projects/kinox-modal-filme.png',
          width: 2048,
          height: 1280,
          alt: 'Drawer modal de cadastro de novo filme (POST /filmes) com título, diretor, duração, classificação, pôster, gêneros e sinopse',
          layout: 'detail-left',
        },
        {
          figure: 'FIG. 04',
          caption: 'ROTA /SESSOES · MAPA DE OCUPAÇÃO DE ASSENTOS',
          src: 'assets/projects/kinox-mapa-ocupacao.png',
          width: 2048,
          height: 1280,
          alt: 'Mapa interativo de ocupação de assentos dentro de /sessoes exibindo tela de projeção, grade A-G, assentos livres e ocupados',
          layout: 'wide-right',
        },
      ],
      featuresHeading: 'Usabilidade e operação',
      featuresSubtitle:
        'Decisões técnicas e de experiência aplicadas no painel administrativo em integração direta com a Kinox API.',
      featureCards: [
        {
          icon: 'layers',
          title: 'Central operacional unificada',
          description:
            'Painel administrativo Web em Angular para gerenciar filmes, salas, sessões e usuários consumindo diretamente a Kinox API.',
        },
        {
          icon: 'eye',
          title: 'Usabilidade (heurísticas de Nielsen)',
          description:
            'Visibilidade clara do status de API e JWT, consistência visual com o app Mobile, filtros rápidos por domínio e prevenção de erros.',
        },
        {
          icon: 'api',
          title: 'Integração direta via API REST',
          description:
            'Aplicação SPA em Angular e TypeScript organizada por domínios (/filmes, /generos, /salas, /sessoes) sobre contratos REST tipados.',
        },
        {
          icon: 'grid',
          title: 'Mapa de ocupação de assentos',
          description:
            'Visualização em grade (A–G) vinculada a cada sessão com tela de projeção, contagem de livres/ocupados e lotação em tempo real.',
        },
        {
          icon: 'zap',
          title: 'Performance e fluidez operacional',
          description:
            'Renderização enxuta e busca/filtragem ágil para operar o catálogo de filmes e a grade diária de sessões sem atrito.',
        },
        {
          icon: 'sparkles',
          title: 'Fluxo com IA e revisão rigorosa',
          description:
            'Desenvolvimento acelerado com AI Antigravity combinado com revisão técnica criteriosa de arquitetura, tipagem e padrões de código.',
        },
      ],
    },
  },
  {
    id: 'kinox-api',
    indexLabel: '02',
    title: 'KINOX CINEMA API',
    discipline: 'JAVA · SPRING BOOT · SECURITY · POSTGRESQL · DOCKER',
    status: 'published',
    archivalCode: 'PRANCHA 02 // PUBLICADA',
    ditherScreenLabel: 'SWAGGER · OAS 3.1',
    plateAsset: 'assets/projects/kinox-api-cover.png',
    plateWidth: 1200,
    plateHeight: 1200,
    plateAlt: 'Prancha editorial da documentação OpenAPI 3.1 Swagger UI da Kinox Cinema API',
    colSpan: 4,
    aspectRatio: '1 / 1',
    anchor: 'bottom',
    detail: {
      headlineLines: ['KINOX CINEMA', 'API'],
      displayWordmark: 'KINOX CINEMA API',
      subhead: 'Núcleo REST em Java e Spring Boot para o ecossistema de gestão de cinema.',
      description:
        'API REST desenvolvida para o ecossistema de gestão de cinema Kinox, integrando aplicações Web, Mobile e banco PostgreSQL. Gerencia clientes, administradores, filmes, salas e sessões com autenticação JWT, criptografia BCrypt, arquitetura em camadas, versionamento com Flyway e Docker. Hospedada no Render (a primeira requisição pode levar alguns segundos para iniciar).',
      deployUrl: 'https://kinoxapi.onrender.com/swagger-ui.html',
      deployHostLabel: 'kinoxapi.onrender.com/swagger-ui.html',
      deployNote:
        'SWAGGER UI · HOSPEDADA NO RENDER — A PRIMEIRA REQUISIÇÃO PODE LEVAR ALGUNS SEGUNDOS',
      repoUrl: 'https://github.com/Victormaldines/kinoxApi',
      repoLabel: 'github.com/Victormaldines/kinoxApi',
      heroCode: {
        title: 'GET /filmes',
        language: 'json',
        aspectRatio: '16 / 10',
        code: KINOX_API_FILMES_RESPONSE,
        caption: 'HTTP 200 OK // AMOSTRA DE RESPOSTA GET /FILMES · KINOX CINEMA API',
      },
      technologies: [
        'Java',
        'Spring Boot',
        'API REST',
        'Spring Web Security',
        'JWT',
        'BCrypt',
        'PostgreSQL',
        'Flyway',
        'Docker',
        'Maven',
      ],
      metadata: [
        { label: 'STACK PRINCIPAL', value: 'Java · Spring Boot · Spring Web Security · Maven' },
        { label: 'DADOS & INFRA', value: 'PostgreSQL · Flyway · Docker · Render' },
        { label: 'CONTRATO OPENAPI', value: 'OAS 3.1 · 11 módulos · 42 endpoints · 22 DTOs' },
      ],
      visualPlates: [
        {
          figure: 'FIG. 01',
          caption: 'SWAGGER UI · VISÃO GERAL & 11 CONTROLADORES',
          src: 'assets/projects/kinox-api-overview.png',
          width: 2048,
          height: 1280,
          alt: 'Visão geral do Swagger UI da Kinox Cinema API 1.0.0 OAS 3.1 listando controladores de administradores, assentos, autenticação, clientes, compras, filmes, gêneros e ingressos',
          layout: 'wide',
        },
        {
          figure: 'FIG. 02',
          caption: 'SEGURANÇA · MODAL BEARERAUTH (JWT)',
          src: 'assets/projects/kinox-api-auth.png',
          width: 2048,
          height: 1280,
          alt: 'Modal de autorização Swagger UI exibindo o esquema bearerAuth HTTP Bearer para inserção do token JWT obtido em POST /auth/login',
          layout: 'detail',
        },
      ],
      secondaryBreather:
        'FIG. 03–04 — CONTRATOS REST: ROTAS DOCUMENTADAS (/FILMES) E SCHEMAS TIPADOS (OPENAPI 3.1)',
      secondaryPlates: [
        {
          figure: 'FIG. 03',
          caption: 'GET & DELETE /FILMES/{ID} · PARÂMETROS E RESPOSTA',
          src: 'assets/projects/kinox-api-endpoints.png',
          width: 2048,
          height: 1280,
          alt: 'Rotas documentadas do controlador Filmes no Swagger UI com DELETE protegido por cadeado e GET /filmes/{id} expandido com exemplo JSON de resposta 200 OK',
          layout: 'detail-left',
        },
        {
          figure: 'FIG. 04',
          caption: 'SCHEMAS OPENAPI · DTOS DE REQUEST E RESPONSE',
          src: 'assets/projects/kinox-api-schemas.png',
          width: 2048,
          height: 1280,
          alt: 'Seção Schemas do Swagger UI exibindo DTOs tipados FilmeResponse e ClienteResponse com tipos int64, int32, string e date',
          layout: 'wide-right',
        },
      ],
      featuresHeading: 'Arquitetura, segurança e persistência',
      featuresSubtitle:
        'Engenharia back-end em Java e Spring Boot estruturada para integrar Web, Mobile e PostgreSQL com consistência.',
      featureCards: [
        {
          icon: 'layers',
          title: 'Arquitetura em camadas',
          description:
            'Separação clara entre controladores REST, serviços de domínio, DTOs tipados (Request/Response) e repositórios gerenciados com Maven.',
        },
        {
          icon: 'shield',
          title: 'Segurança com JWT e BCrypt',
          description:
            'Spring Web Security com autenticação stateless Bearer JWT (POST /auth/login), rotas públicas vs. administrativas e senhas com hash BCrypt.',
        },
        {
          icon: 'api',
          title: 'Ecossistema integrado (42 endpoints)',
          description:
            'Contratos OpenAPI 3.1 servindo os apps Web e Mobile para clientes, administradores, filmes, gêneros, salas, sessões, compras e ingressos.',
        },
        {
          icon: 'database',
          title: 'PostgreSQL e migrações Flyway',
          description:
            'Persistência relacional em PostgreSQL com evolução de banco versionada, auditável e reproduzível via scripts Flyway.',
        },
        {
          icon: 'grid',
          title: 'Domínio completo de cinema',
          description:
            'Modelagem de salas físicas, ocupação de assentos por sessão (PATCH /sessoes_assentos/{id}), pedidos de compra e ingressos emitidos.',
        },
        {
          icon: 'zap',
          title: 'Containerização com Docker',
          description:
            'Empacotamento reproduzível em Docker garantindo paridade de ambiente entre desenvolvimento local e deploy contínuo no Render.',
        },
      ],
    },
  },
  {
    id: 'la-pizza',
    indexLabel: '03',
    title: 'LAPIZZA',
    discipline: 'NODE.JS · REACT · MARIADB · CRUD FULL-STACK',
    status: 'published',
    archivalCode: 'PRANCHA 03 // PUBLICADA',
    ditherScreenLabel: 'DEPLOY · VERCEL',
    plateAsset: 'assets/projects/lapizza-cover.png',
    plateWidth: 866,
    plateHeight: 1200,
    plateAlt: 'Prancha editorial da aplicação web LaPizza exibindo vitrine inicial e cardápio',
    colSpan: 3,
    aspectRatio: '1443 / 2000',
    anchor: 'top',
    detail: {
      headlineLines: ['LA', 'PIZZA'],
      displayWordmark: 'LAPIZZA',
      subhead: 'Gestão completa de pizzaria em sistema CRUD full-stack.',
      description:
        'Projeto de estudo para gerenciar uma pizzaria. Sistema é capaz de gerenciar usuários (clientes e administradores), pedidos e produtos em um sistema CRUD. O projeto hospedado precisou ter algumas tecnologias alteradas a fim de obter uma hospedagem com o menor custo possível, todas tecnologias originais estão disponíveis no repositório disponibilizado logo abaixo.',
      deployUrl: 'https://la-pizza-forget.vercel.app/',
      deployHostLabel: 'la-pizza-forget.vercel.app',
      deployNote: 'HOSPEDADO NA VERCEL · STACK ADAPTADA PARA MENOR CUSTO DE HOSPEDAGEM',
      repoUrl: 'https://github.com/Victormaldines/laPizza',
      repoLabel: 'github.com/Victormaldines/laPizza',
      heroMedia: {
        src: 'assets/projects/lapizza-home.png',
        width: 2048,
        height: 1280,
        alt: 'Tela inicial da aplicação LaPizza com identidade visual, slogan e painel de localização',
        caption: 'VITRINE & LOCALIZAÇÃO // LAPIZZA EM EXECUÇÃO',
      },
      technologies: ['Node.js', 'React', 'MariaDB'],
      metadata: [
        { label: 'STACK ORIGINAL', value: 'Node.js · React · MariaDB' },
        { label: 'DOMÍNIO CRUD', value: 'Usuários (Clientes & Admins) · Pedidos · Produtos' },
        { label: 'MODELO', value: 'Projeto de estudo · Full-Stack Web' },
      ],
      visualPlates: [
        {
          figure: 'FIG. 01',
          caption: 'ROTA / · VITRINE PRINCIPAL & LOCALIZAÇÃO',
          src: 'assets/projects/lapizza-home.png',
          width: 2048,
          height: 1280,
          alt: 'Tela inicial da LaPizza com navegação superior, slogan em destaque e card de localização com horários e link para o mapa',
          layout: 'wide',
        },
        {
          figure: 'FIG. 02',
          caption: 'ROTA /MENU · CARDÁPIO DINÂMICO DE PRODUTOS',
          src: 'assets/projects/lapizza-cardapio.png',
          width: 2048,
          height: 1280,
          alt: 'Cardápio da LaPizza listando produtos cadastrados com ingredientes, descrição e preços em layout alternado',
          layout: 'detail',
        },
      ],
      secondarySectionTitle: 'Telas administrativas',
      secondaryBreather:
        'FIG. 03–04 — LISTAGEM COM ALTERAR/DELETAR (/MENU) E EDIÇÃO DE PRODUTO (/PRODUCT/:ID/EDIT)',
      secondaryPlates: [
        {
          figure: 'FIG. 03',
          caption: 'PAINEL ADMIN · LISTAGEM COM ALTERAR E DELETAR',
          src: 'assets/projects/lapizza-admin-listagem.png',
          width: 2048,
          height: 1280,
          alt: 'Listagem administrativa do cardápio na LaPizza exibindo produtos cadastrados com botões de editar e deletar para administradores',
          layout: 'detail-left',
        },
        {
          figure: 'FIG. 04',
          caption: 'ROTA /PRODUCT/:ID/EDIT · EDIÇÃO DE PRODUTO',
          src: 'assets/projects/lapizza-admin-edicao.png',
          width: 2048,
          height: 1280,
          alt: 'Tela administrativa Atualizar Pizza da LaPizza com upload de imagem e campos de nome, ingredientes, descrição e preço preenchidos',
          layout: 'wide-right',
        },
      ],
      tertiarySectionTitle: 'Telas para clientes',
      tertiaryBreather:
        'FIG. 05–07 — LISTAGEM COM CARRINHO (/MENU), MEU CARRINHO (/CART) E MEUS PEDIDOS (/MY-ORDERS)',
      tertiaryPlates: [
        {
          figure: 'FIG. 05',
          caption: 'ROTA /MENU · LISTAGEM DO CLIENTE',
          src: 'assets/projects/lapizza-cliente-listagem.png',
          width: 2048,
          height: 1280,
          alt: 'Cardápio da LaPizza na visão de cliente autenticado exibindo botões de adicionar (+) e remover (-) itens no carrinho',
          layout: 'trio-a',
        },
        {
          figure: 'FIG. 06',
          caption: 'ROTA /CART · MEU CARRINHO & PEDIDO',
          src: 'assets/projects/lapizza-cliente-carrinho.png',
          width: 2048,
          height: 1280,
          alt: 'Tela Meu Carrinho da LaPizza listando itens selecionados, quantidades, total acumulado e botão Fazer pedido',
          layout: 'trio-b',
        },
        {
          figure: 'FIG. 07',
          caption: 'ROTA /MY-ORDERS · MEUS PEDIDOS & STATUS',
          src: 'assets/projects/lapizza-cliente-pedidos.png',
          width: 2048,
          height: 1280,
          alt: 'Tela Meus Pedidos da LaPizza exibindo histórico de pedidos com número, quantidade de pizzas, data, status e valor total',
          layout: 'trio-c',
        },
      ],
      featuresHeading: 'Funcionalidades e operação',
      featuresSubtitle:
        'Fluxo completo de gerenciamento de pizzaria estruturado em operações CRUD para clientes, administradores, produtos e pedidos.',
      featureCards: [
        {
          icon: 'layers',
          title: 'Gestão completa de produtos (CRUD)',
          description:
            'Cadastro, listagem dinâmica no cardápio (/menu), atualização e remoção de pizzas com ingredientes, descrições e preços.',
        },
        {
          icon: 'shield',
          title: 'Usuários: clientes e administradores',
          description:
            'Fluxos de registro (/register) e login (/login) distinguindo a experiência do cliente do gerenciamento administrativo da pizzaria.',
        },
        {
          icon: 'grid',
          title: 'Controle de pedidos e rotas protegidas',
          description:
            'Gerenciamento de pedidos e proteção de acesso a rotas autenticadas como o carrinho (/cart), redirecionando usuários não logados.',
        },
        {
          icon: 'api',
          title: 'Back-end estruturado em Node.js',
          description:
            'Regras de negócio e endpoints REST em Node.js sustentando o ciclo completo de criação, leitura, atualização e exclusão.',
        },
        {
          icon: 'database',
          title: 'Persistência relacional em MariaDB',
          description:
            'Modelagem original em MariaDB para estruturar relacionamentos entre usuários, catálogo de produtos e pedidos registrados.',
        },
        {
          icon: 'zap',
          title: 'Front-end React e deploy enxuto',
          description:
            'Interface em React com identidade visual própria e adaptação pragmática da stack publicada na Vercel para operar com menor custo.',
        },
      ],
    },
  },
  {
    id: 'slot-04',
    indexLabel: '04',
    title: 'PROJETO EM BREVE',
    discipline: 'ENGENHARIA DE DADOS · AGUARDANDO PUBLICAÇÃO',
    status: 'reserved',
    archivalCode: 'PRANCHA 04 // RESERVADA',
    ditherScreenLabel: 'GRAVURA HORIZONTAL',
    plateAsset: 'assets/greek-plate-04.png',
    plateWidth: 275,
    plateHeight: 398,
    plateAlt: 'Busto escultórico clássico em gravura de linhas horizontais',
    colSpan: 4,
    aspectRatio: '1920 / 2150',
    anchor: 'bottom',
  },
  {
    id: 'slot-05',
    indexLabel: '05',
    title: 'PROJETO EM BREVE',
    discipline: 'SISTEMA DISTRIBUÍDO · AGUARDANDO PUBLICAÇÃO',
    status: 'reserved',
    archivalCode: 'PRANCHA 05 // RESERVADA',
    ditherScreenLabel: 'ARQUIVO PONTILHADO',
    plateAsset: 'assets/greek-plate-05.png',
    plateWidth: 254,
    plateHeight: 462,
    plateAlt: 'Colagem arquival clássica grega em bitmap dither pontilhado',
    colSpan: 6,
    aspectRatio: '2880 / 1800',
    anchor: 'middle',
  },
];

@Injectable({ providedIn: 'root' })
export class PortfolioService {
  readonly projects = signal<readonly PortfolioProjectSlot[]>(INITIAL_PROJECT_SLOTS);
  readonly portalProgress = signal(0);
  readonly activeProjectIndex = signal(0);
  readonly gridCellPx = signal(115);
  readonly selectedNotice = signal<string | null>(null);
  readonly inspectedProject = signal<PortfolioProjectSlot | null>(null);

  readonly totalProjects = computed(() => this.projects().length);
  readonly isFirstProject = computed(() => this.activeProjectIndex() <= 0);
  readonly isLastProject = computed(() => this.activeProjectIndex() >= this.totalProjects() - 1);
  readonly isModalOpen = computed(() => this.inspectedProject() !== null);

  readonly formattedCounter = computed(() => {
    const current = String(this.activeProjectIndex() + 1).padStart(2, '0');
    const total = String(this.totalProjects()).padStart(2, '0');
    return { current, total };
  });

  readonly isGalleryVisible = computed(() => this.portalProgress() >= 0.76);
  readonly isNavVisible = computed(() => this.portalProgress() >= 0.82 && !this.isModalOpen());
  readonly isGalleryInteractive = computed(
    () => this.portalProgress() >= 0.92 && !this.isModalOpen()
  );

  setPortalProgress(value: number): void {
    const clamped = Math.max(0, Math.min(1, value));
    if (Math.abs(clamped - this.portalProgress()) > 0.0004 || clamped === 0 || clamped === 1) {
      this.portalProgress.set(clamped);
    }
  }

  setGridCellPx(viewportWidth: number): void {
    const gutter = viewportWidth <= 767 ? 20 : 32;
    const usable = Math.max(240, viewportWidth - gutter * 2);
    this.gridCellPx.set(Math.round(usable / 12));
  }

  setActiveProjectIndex(index: number): void {
    const count = this.totalProjects();
    if (count === 0) return;
    const clamped = Math.max(0, Math.min(count - 1, index));
    this.activeProjectIndex.set(clamped);
  }

  openProjectDetail(slot: PortfolioProjectSlot): void {
    if (slot.status !== 'published' || !slot.detail) {
      this.announceReservedSlot(slot);
      return;
    }
    this.clearNotice();
    this.inspectedProject.set(slot);
  }

  closeProjectDetail(): void {
    this.inspectedProject.set(null);
  }

  announceReservedSlot(slot: PortfolioProjectSlot): void {
    this.selectedNotice.set(
      `${slot.indexLabel} — Prancha reservada para projeto em preparação.`
    );
  }

  clearNotice(): void {
    this.selectedNotice.set(null);
  }
}
