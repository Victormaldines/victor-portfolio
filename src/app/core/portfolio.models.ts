export type VerticalAnchor = 'top' | 'middle' | 'bottom';

export type ProjectSlotStatus = 'reserved' | 'published';

export interface ProjectMetadataItem {
  readonly label: string;
  readonly value: string;
  readonly href?: string;
}

export interface ProjectVisualPlate {
  readonly figure: string;
  readonly caption: string;
  readonly src: string;
  readonly width: number;
  readonly height: number;
  readonly alt: string;
  readonly layout: 'wide' | 'detail' | 'detail-left' | 'wide-right' | 'trio-a' | 'trio-b' | 'trio-c';
}

export type FeatureIconKey =
  | 'layers'
  | 'eye'
  | 'api'
  | 'grid'
  | 'zap'
  | 'sparkles'
  | 'shield'
  | 'database';

export interface ProjectFeatureCard {
  readonly icon: FeatureIconKey;
  readonly title: string;
  readonly description: string;
}

export interface ProjectHeroMedia {
  readonly src: string;
  readonly width: number;
  readonly height: number;
  readonly alt: string;
  readonly caption?: string;
}

export interface ProjectHeroCode {
  readonly title: string;
  readonly language: string;
  readonly code: string;
  readonly aspectRatio: string;
  readonly caption?: string;
}

export interface ProjectDetailContent {
  readonly headlineLines: readonly [string, string];
  readonly displayWordmark: string;
  readonly subhead: string;
  readonly description: string;
  readonly deployUrl: string;
  readonly deployHostLabel: string;
  readonly deployNote?: string;
  readonly repoUrl?: string;
  readonly repoLabel?: string;
  readonly heroMedia?: ProjectHeroMedia;
  readonly heroCode?: ProjectHeroCode;
  readonly technologies: readonly string[];
  readonly metadata: readonly ProjectMetadataItem[];
  readonly visualPlates: readonly ProjectVisualPlate[];
  readonly featuresHeading: string;
  readonly featuresSubtitle: string;
  readonly featureCards: readonly ProjectFeatureCard[];
  readonly secondarySectionTitle?: string;
  readonly secondaryBreather?: string;
  readonly secondaryPlates?: readonly ProjectVisualPlate[];
  readonly tertiarySectionTitle?: string;
  readonly tertiaryBreather?: string;
  readonly tertiaryPlates?: readonly ProjectVisualPlate[];
  readonly colophonNote?: string;
}

export interface PortfolioProjectSlot {
  readonly id: string;
  readonly indexLabel: string;
  readonly title: string;
  readonly discipline: string;
  readonly status: ProjectSlotStatus;
  readonly archivalCode: string;
  readonly ditherScreenLabel: string;
  readonly plateAsset: string;
  readonly plateWidth: number;
  readonly plateHeight: number;
  readonly plateAlt: string;
  readonly colSpan: 3 | 4 | 6;
  readonly aspectRatio: string;
  readonly anchor: VerticalAnchor;
  readonly detail?: ProjectDetailContent;
}
