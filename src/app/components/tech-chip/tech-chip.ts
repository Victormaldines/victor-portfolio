import { Component, computed, input } from '@angular/core';

export type TechIconKey =
  | 'angular'
  | 'typescript'
  | 'api-rest'
  | 'antigravity'
  | 'java'
  | 'spring'
  | 'security'
  | 'jwt'
  | 'bcrypt'
  | 'database'
  | 'flyway'
  | 'docker'
  | 'maven'
  | 'nodejs'
  | 'react'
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
    if (normalized.includes('react')) return 'react';
    if (normalized.includes('node')) return 'nodejs';
    if (normalized.includes('typescript') || normalized === 'ts') return 'typescript';
    if (normalized.includes('rest') || normalized.includes('api')) return 'api-rest';
    if (normalized.includes('antigravity') || normalized.includes('ai')) return 'antigravity';
    if (normalized.includes('java') && !normalized.includes('javascript')) return 'java';
    if (normalized.includes('security')) return 'security';
    if (normalized.includes('spring')) return 'spring';
    if (normalized.includes('jwt')) return 'jwt';
    if (normalized.includes('bcrypt') || normalized.includes('crypt')) return 'bcrypt';
    if (normalized.includes('flyway') || normalized.includes('migration')) return 'flyway';
    if (normalized.includes('maven')) return 'maven';
    if (
      normalized.includes('sql') ||
      normalized.includes('postgres') ||
      normalized.includes('mariadb') ||
      normalized.includes('maria') ||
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
