import { Component, computed, DestroyRef, inject, input, signal } from '@angular/core';

export type CodeTokenKind = 'property' | 'string' | 'number' | 'keyword' | 'punctuation' | 'plain';

export interface CodeToken {
  readonly kind: CodeTokenKind;
  readonly text: string;
}

export interface HighlightedLine {
  readonly number: number;
  readonly tokens: readonly CodeToken[];
}

const JSON_TOKEN_RE =
  /("(?:\\.|[^"\\])*"(?=\s*:))|("(?:\\.|[^"\\])*")|(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)|\b(true|false|null)\b|([{}[\]:,])|(\s+|[^\s"{}[\]:,]+)/g;

function tokenizeJsonLine(line: string): readonly CodeToken[] {
  if (line.length === 0) return [];
  const tokens: CodeToken[] = [];
  let match: RegExpExecArray | null;
  JSON_TOKEN_RE.lastIndex = 0;

  while ((match = JSON_TOKEN_RE.exec(line)) !== null) {
    if (match[1] !== undefined) {
      tokens.push({ kind: 'property', text: match[1] });
    } else if (match[2] !== undefined) {
      tokens.push({ kind: 'string', text: match[2] });
    } else if (match[3] !== undefined) {
      tokens.push({ kind: 'number', text: match[3] });
    } else if (match[4] !== undefined) {
      tokens.push({ kind: 'keyword', text: match[4] });
    } else if (match[5] !== undefined) {
      tokens.push({ kind: 'punctuation', text: match[5] });
    } else {
      tokens.push({ kind: 'plain', text: match[0] });
    }
  }

  return tokens;
}

@Component({
  selector: 'app-code-block',
  templateUrl: './code-block.html',
  styleUrl: './code-block.css',
})
export class CodeBlock {
  private readonly destroyRef = inject(DestroyRef);

  readonly code = input.required<string>();
  readonly title = input<string>('');
  readonly language = input<string>('json');
  readonly hasLineNumbers = input<boolean>(true);
  readonly aspectRatio = input<string>('16 / 10');

  protected readonly copyState = signal<'idle' | 'copied' | 'error'>('idle');
  private resetTimer: ReturnType<typeof setTimeout> | null = null;

  protected readonly headerLabel = computed(() => {
    const t = this.title().trim();
    const lang = this.language().trim();
    if (t && lang) return `${t} — ${lang}`;
    return t || lang;
  });

  protected readonly lines = computed<readonly HighlightedLine[]>(() => {
    const rawLines = this.code().replace(/\r\n/g, '\n').split('\n');
    const isJson = this.language().trim().toLowerCase() === 'json';
    return rawLines.map((line, idx) => ({
      number: idx + 1,
      tokens: isJson ? tokenizeJsonLine(line) : [{ kind: 'plain', text: line }],
    }));
  });

  protected readonly gutterChars = computed(() => {
    const count = this.lines().length;
    return Math.max(2, String(count).length);
  });

  protected readonly copyAriaLabel = computed(() => {
    const state = this.copyState();
    if (state === 'copied') return 'Código copiado';
    if (state === 'error') return 'Falha ao copiar código';
    return 'Copiar código';
  });

  constructor() {
    this.destroyRef.onDestroy(() => {
      if (this.resetTimer !== null) {
        clearTimeout(this.resetTimer);
      }
    });
  }

  protected async onCopy(): Promise<void> {
    const text = this.code();
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        this.fallbackCopy(text);
      }
      this.setTemporaryState('copied');
    } catch {
      try {
        this.fallbackCopy(text);
        this.setTemporaryState('copied');
      } catch {
        this.setTemporaryState('error');
      }
    }
  }

  private fallbackCopy(text: string): void {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    if (!ok) {
      throw new Error('Copy command failed');
    }
  }

  private setTemporaryState(state: 'copied' | 'error'): void {
    this.copyState.set(state);
    if (this.resetTimer !== null) {
      clearTimeout(this.resetTimer);
    }
    this.resetTimer = setTimeout(() => {
      this.copyState.set('idle');
      this.resetTimer = null;
    }, 2000);
  }
}
