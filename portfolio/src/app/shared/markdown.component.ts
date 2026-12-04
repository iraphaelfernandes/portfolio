import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  input,
} from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { marked } from 'marked';
import { createHighlighterCore } from 'shiki/core';
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript';
import bash from 'shiki/dist/langs/bash.mjs';
import css from 'shiki/dist/langs/css.mjs';
import html from 'shiki/dist/langs/html.mjs';
import java from 'shiki/dist/langs/java.mjs';
import javascript from 'shiki/dist/langs/javascript.mjs';
import json from 'shiki/dist/langs/json.mjs';
import python from 'shiki/dist/langs/python.mjs';
import typescript from 'shiki/dist/langs/typescript.mjs';
import yaml from 'shiki/dist/langs/yaml.mjs';
import githubDark from 'shiki/dist/themes/github-dark.mjs';

let highlighterPromise: ReturnType<typeof createHighlighterCore> | undefined;
const supportedLanguages = new Set([
  'bash',
  'css',
  'html',
  'java',
  'javascript',
  'json',
  'python',
  'typescript',
  'yaml',
]);

@Component({
  selector: 'app-markdown',
  template: `<div class="markdown" [innerHTML]="renderedHtml()"></div>`,
  styleUrl: './markdown.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MarkdownComponent {
  readonly markdown = input.required<string>();
  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly sanitizer = inject(DomSanitizer);
  protected readonly renderedHtml = computed<SafeHtml>(() => {
    const html = marked.parse(this.markdown(), { async: false }) as string;
    return this.sanitizer.bypassSecurityTrustHtml(html);
  });

  constructor() {
    afterRenderEffect(() => {
      this.markdown();
      void this.highlightCodeBlocks();
    });
  }

  private async highlightCodeBlocks(): Promise<void> {
    const blocks = this.host.nativeElement.querySelectorAll(
      '.markdown pre:not([data-shiki-highlighted])',
    ) as NodeListOf<HTMLPreElement>;

    for (const pre of blocks) {
      pre.dataset['shikiHighlighted'] = 'true';
      const code = pre.querySelector('code');
      if (!code) continue;

      const languageClass = [...code.classList].find((className) =>
        className.startsWith('language-'),
      );
      const language = languageClass?.slice('language-'.length) || 'text';
      if (!supportedLanguages.has(language)) continue;

      highlighterPromise ??= createHighlighterCore({
        themes: [githubDark],
        langs: [bash, css, html, java, javascript, json, python, typescript, yaml],
        engine: createJavaScriptRegexEngine(),
      });
      const highlighter = await highlighterPromise;
      const highlighted = highlighter.codeToHtml(code.textContent ?? '', {
        lang: language,
        theme: 'github-dark',
      });
      pre.outerHTML = highlighted;
    }
  }
}
