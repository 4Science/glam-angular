import {
  isPlatformBrowser,
  NgIf,
} from '@angular/common';
import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  EventEmitter,
  Inject,
  Input,
  Output,
  PLATFORM_ID,
  SecurityContext,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import {DomSanitizer, SafeHtml} from '@angular/platform-browser';
import {
  ContentChange,
  QuillEditorComponent,
  QuillModules,
} from 'ngx-quill';
import unescape from 'lodash/unescape';

@Component({
  selector: 'ds-markdown-editor',
  templateUrl: './markdown-editor.component.html',
  styleUrls: ['./markdown-editor.component.scss'],
  standalone: true,
  imports: [
    FormsModule,
    QuillEditorComponent,
    NgIf,
  ],
})
export class MarkdownEditorComponent implements AfterViewInit {
  /**
   * Markdown Editor String value
   */
  @Input() set editValue(value: string) {
    if (value && !this._editValue) {
      this._editValue = value;
    }
  }

  get editValue(): string {
    return this._editValue;
  }

  private _editValue = '';
  /**
   * Indicates whether the markdown editor is required.
   */
  @Input() required: boolean;

  /**
   * Markdown Editor String value Emitter
   */
  @Output() editValueChange = new EventEmitter();

  showPreview = false;
  trustedHtml: SafeHtml;

  /**
   * Quill modules config
   */
  modules: QuillModules = {
    'toolbar': {
      container: [
        ['bold', 'italic', 'underline', 'strike'],
        ['blockquote', 'code-block', 'link'],
        [{ 'header': 1 }, { 'header': 2 }],
        [{ 'list': 'ordered'}, { 'list': 'bullet' }],
        [{ 'script': 'sub'}, { 'script': 'super' }],
        [{ 'indent': '-1'}, { 'indent': '+1' }],
        [{ 'direction': 'rtl' }],
        [{ 'size': ['small', false, 'large', 'huge'] }],
        [{ 'header': [1, 2, 3, 4, 5, 6, false] }],
        [{ 'font': [] }],
        [{ 'align': [] }],
        ['clean'],
        ['emoji'],
        ['preview'],
      ],
      handlers: {
        preview: () => this.togglePreview()
      },
    },
    clipboard: {
      matchVisual: false,
    },
    syntax: false
  };

  modulesLoaded = false;

  constructor(
    private sanitizer: DomSanitizer,
    private cdr: ChangeDetectorRef,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  async ngAfterViewInit() {
    if (isPlatformBrowser(this.platformId)) {
      try {
        const quillImport = await import('quill');
        const quill: any = quillImport.default || quillImport;

        if (!quill || typeof quill.register !== 'function') {
          console.error('Quill not loaded correctly:', quill);
          return;
        }

        // Set default block tag to DIV instead of P
        const block = quill.import('blots/block');
        block.tagName = 'DIV';
        quill.register(block, true);

        // Register custom preview icon (SVG or font icon)
        const icons = quill.import('ui/icons');
        icons.preview = `
        <svg viewBox="0 0 24 24" width="16" height="16">
          <path fill="currentColor"
            d="M12 5c-7 0-11 7-11 7s4 7 11 7 11-7 11-7-4-7-11-7zm0 12a5 5
            0 1 1 0-10 5 5 0 0 1 0 10zm0-8a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"/>
        </svg>
      `;

        // Wait for the quill-emoji module
        await import('quill-emoji');

        this.modulesLoaded = true;
        this.updateContent(this.editValue);
        this.cdr.detectChanges();
      } catch (error) {
        console.error('Error during Quill initialization:', error);
      }
    }
  }


  /**
   * Emit content update after editing
   * @param htmlContent
   */
  updateContent(htmlContent: string) {
    const sanitized = this.sanitizer.sanitize(SecurityContext.HTML, htmlContent) || '';
    const normalized = sanitized.replace(/&#160;/g, ' ');
    const unescaped = unescape(normalized);
    this.trustedHtml = this.sanitizer.bypassSecurityTrustHtml(unescaped);
    this.editValueChange.emit(unescaped);
  }
  togglePreview() {
    this.showPreview = !this.showPreview;
    this.cdr.detectChanges();
  }
}
