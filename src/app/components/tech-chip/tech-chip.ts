import { Component, computed, input } from '@angular/core';

export type TechIconKey =
  | 'angular'
  | 'typescript'
  | 'api-rest'
  | 'antigravity'
  | 'java'
  | 'spring'
  | 'database'
  | 'docker'
  | 'python'
  | 'code';

@Component({
  selector: 'app-tech-chip',
  templateUrl: './tech-chip.html',
  styleUrl: './tech-chip.css',
})
export class TechChip {
  readonly label = input.required<string>();

  protected readonly iconKey = computed<TechIconKey>(() => {
    const normalized = this.label().trim().toLowerCase();
    if (normalized.includes('angular')) return 'angular';
    if (normalized.includes('typescript') || normalized === 'ts') return 'typescript';
    if (normalized.includes('rest') || normalized.includes('api')) return 'api-rest';
    if (normalized.includes('antigravity') || normalized.includes('ai')) return 'antigravity';
    if (normalized.includes('java') && !normalized.includes('javascript')) return 'java';
    if (normalized.includes('spring')) return 'spring';
    if (
      normalized.includes('sql') ||
      normalized.includes('postgres') ||
      normalized.includes('mongo') ||
      normalized.includes('redis')
    ) {
      return 'database';
    }
    if (normalized.includes('docker') || normalized.includes('container')) return 'docker';
    if (normalized.includes('python')) return 'python';
    return 'code';
  });
}
