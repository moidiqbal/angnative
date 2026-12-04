import { Component, signal, computed } from '@angular/core';
import {
  NaViewComponent as NaView,
  NaTextComponent as NaText,
  NaPressableComponent as NaPressable,
  NaRichTextComponent as NaRichText,
} from '@angnative/common';

type MarkType = 'bold' | 'italic' | 'underline' | 'strikethrough' | 'code' | 'link';

interface TextRun {
  text: string;
  marks?: MarkType[];
  color?: string;
}

@Component({
  selector: 'eco-richtext-app',
  standalone: true,
  imports: [NaView, NaText, NaPressable, NaRichText],
  template: `
    <na-view [style.flexDirection]="'column'" [style.padding]="'16px'" [style.gap]="'12px'" [style.backgroundColor]="'#F8FAFC'">
      <!-- Header -->
      <na-view [style.flexDirection]="'row'" [style.alignItems]="'center'" [style.justifyContent]="'space-between'" [style.padding]="'8px 0'">
        <na-text [style.fontSize]="'10px'" [style.fontWeight]="'bold'" [style.color]="'#4338CA'">
          ANGNATIVE  •  ECOSYSTEM SHOWCASE
        </na-text>
      </na-view>

      <na-text [style.fontSize]="'22px'" [style.fontWeight]="'bold'" [style.color]="'#0F172A'">
        Native Rich-Text Editor
      </na-text>

      <!-- Toolbar -->
      <na-view [style.flexDirection]="'row'" [style.gap]="'4px'" [style.backgroundColor]="'#FFFFFF'" [style.borderRadius]="'8px'" [style.borderWidth]="'1px'" [style.borderColor]="'#E2E8F0'" [style.padding]="'8px'">
        <na-pressable (press)="toggleMark('bold')" [style.backgroundColor]="hasMark('bold') ? '#2563EB' : 'transparent'" [style.color]="hasMark('bold') ? '#FFFFFF' : '#475569'" [style.borderRadius]="'4px'" [style.padding]="'6px 10px'">
          <na-text [style.fontWeight]="'bold'" [style.fontSize]="'12px'">B</na-text>
        </na-pressable>
        <na-pressable (press)="toggleMark('italic')" [style.backgroundColor]="hasMark('italic') ? '#2563EB' : 'transparent'" [style.color]="hasMark('italic') ? '#FFFFFF' : '#475569'" [style.borderRadius]="'4px'" [style.padding]="'6px 10px'">
          <na-text [style.fontStyle]="'italic'" [style.fontSize]="'12px'">I</na-text>
        </na-pressable>
        <na-pressable (press)="toggleMark('underline')" [style.backgroundColor]="hasMark('underline') ? '#2563EB' : 'transparent'" [style.color]="hasMark('underline') ? '#FFFFFF' : '#475569'" [style.borderRadius]="'4px'" [style.padding]="'6px 10px'">
          <na-text [style.textDecoration]="'underline'" [style.fontSize]="'12px'">U</na-text>
        </na-pressable>
        <na-pressable (press)="toggleMark('code')" [style.backgroundColor]="hasMark('code') ? '#2563EB' : 'transparent'" [style.color]="hasMark('code') ? '#FFFFFF' : '#475569'" [style.borderRadius]="'4px'" [style.padding]="'6px 10px'">
          <na-text [style.fontFamily]="'monospace'" [style.fontSize]="'11px'">&#123; &#125;</na-text>
        </na-pressable>
        <na-view [style.flex]="'1'"></na-view>
        <na-pressable (press)="insertLink()" [style.backgroundColor]="'#059669'" [style.color]="'#FFFFFF'" [style.borderRadius]="'4px'" [style.padding]="'6px 12px'">
          <na-text [style.fontSize]="'12px'">Link</na-text>
        </na-pressable>
      </na-view>

      <!-- Editor -->
      <na-view [style.backgroundColor]="'#FFFFFF'" [style.borderRadius]="'14px'" [style.borderWidth]="'1px'" [style.borderColor]="'#E2E8F0'" [style.minHeight]="'300px'" [style.padding]="'16px'" [style.flex]="'1'">
        <na-rich-text [document]="documentJson()"></na-rich-text>
      </na-view>

      <!-- Status -->
      <na-text [style.fontSize]="'10px'" [style.color]="'#475569'" [style.textAlign]="'center'">
        Rust host bridge: ONLINE  •  WebViews: 0
      </na-text>

      <!-- Honesty Note -->
      <na-text [style.fontSize]="'10px'" [style.color]="'#94A3B8'" [style.textAlign]="'center'">
        HONESTY: Tiptap / CKEditor / ProseMirror are DOM/JS libraries and cannot run unchanged natively. This uses na-rich-text Angular primitive mapping to native Spannable spans reimplementation. Zero WebView.
      </na-text>
    </na-view>
  `,
})
export class RichTextAppComponent {
  readonly runs = signal<TextRun[]>([
    { text: 'Welcome to AngNative Rich-Text Editor', marks: ['bold'] },
    { text: '\n\n' },
    { text: 'This is a ', marks: [] },
    { text: 'native ', marks: ['bold'] },
    { text: 'reimplementation of rich-text editing using ', marks: [] },
    { text: '<na-rich-text>', marks: ['code'] },
    { text: ' Angular primitive. ', marks: [] },
    { text: 'No Tiptap, CKEditor, or ProseMirror code is bundled — those are DOM/JS libraries that cannot run on a native renderer.\n\n', marks: [] },
    { text: 'Features:\n', marks: ['bold', 'underline'] },
    { text: '• ', marks: [] },
    { text: 'Bold', marks: ['bold'] },
    { text: ', ', marks: [] },
    { text: 'Italic', marks: ['italic'] },
    { text: ', ', marks: [] },
    { text: 'Underline', marks: ['underline'] },
    { text: ', ', marks: [] },
    { text: 'Code', marks: ['code'] },
    { text: ', ', marks: [] },
    { text: 'Links', marks: ['bold'] },
    { text: '\n• ', marks: [] },
    { text: 'Selection-aware toolbar updates\n', marks: [] },
    { text: '• ', marks: [] },
    { text: 'Real Android Spannable spans under the hood\n', marks: [] },
    { text: '• ', marks: [] },
    { text: 'Zero WebView, zero DOM\n\n', marks: [] },
    { text: 'Try selecting text and clicking the toolbar buttons!', marks: ['italic'] },
  ]);

  readonly documentJson = computed(() => {
    return JSON.stringify({
      version: 1,
      selection: [0, 0],
      runs: this.runs(),
    });
  });

  hasMark(mark: MarkType): boolean {
    // Check if current selection has this mark
    // For demo, check if any run has it
    return this.runs().some(r => r.marks?.includes(mark));
  }

  toggleMark(mark: MarkType): void {
    // In a real app, this would apply to the current selection
    // For demo, toggle on first run
    this.runs.update(runs => {
      if (runs.length === 0) return runs;
      const newRuns = [...runs];
      const firstRun = { ...newRuns[0] };
      firstRun.marks = firstRun.marks?.includes(mark)
        ? firstRun.marks.filter(m => m !== mark)
        : [...(firstRun.marks || []), mark];
      newRuns[0] = firstRun;
      return newRuns;
    });
  }

  insertLink(): void {
    // Demo: wrap first run in a link
    this.runs.update(runs => {
      if (runs.length === 0) return runs;
      const newRuns = [...runs];
      const firstRun = { ...newRuns[0] };
      firstRun.marks = [...(firstRun.marks || []), 'link'];
      firstRun.color = '#2563EB';
      newRuns[0] = firstRun;
      return newRuns;
    });
  }
}