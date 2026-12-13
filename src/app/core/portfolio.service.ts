import { computed, Injectable, signal } from '@angular/core';
import { PortfolioProjectSlot } from './portfolio.models';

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
        {
          label: 'DEPLOY AO VIVO',
          value: 'kinoxwebadministrativo.onrender.com ↗',
          href: 'https://kinoxwebadministrativo.onrender.com/',
        },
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
      featuresHeading: 'Arquitetura, usabilidade e operação',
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
    id: 'slot-02',
    indexLabel: '02',
    title: 'PROJETO EM BREVE',
    discipline: 'ARQUITETURA BACK-END · AGUARDANDO PUBLICAÇÃO',
    status: 'reserved',
    archivalCode: 'PRANCHA 02 // RESERVADA',
    ditherScreenLabel: 'MEIO-TOM DIAGONAL',
    plateAsset: 'assets/greek-plate-02.png',
    plateWidth: 276,
    plateHeight: 408,
    plateAlt: 'Busto escultórico clássico em retícula halftone diagonal',
    colSpan: 4,
    aspectRatio: '1 / 1',
    anchor: 'bottom',
  },
  {
    id: 'slot-03',
    indexLabel: '03',
    title: 'PROJETO EM BREVE',
    discipline: 'API & DOMÍNIO · AGUARDANDO PUBLICAÇÃO',
    status: 'reserved',
    archivalCode: 'PRANCHA 03 // RESERVADA',
    ditherScreenLabel: 'MATRIZ BAYER 4×4',
    plateAsset: 'assets/greek-plate-03.png',
    plateWidth: 276,
    plateHeight: 408,
    plateAlt: 'Busto escultórico clássico em dither ordenado matriz Bayer',
    colSpan: 3,
    aspectRatio: '1443 / 2000',
    anchor: 'top',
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
