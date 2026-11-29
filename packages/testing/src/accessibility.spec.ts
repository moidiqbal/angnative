// Accessibility attribute contract — Node-only, no device accessibility claim.
// Import the harness first so the JIT compiler is loaded before @angnative/common.

import { mountNativeComponent } from './component-harness';
import { Component } from '@angular/core';
import { NaButtonComponent, NaViewComponent } from '@angnative/common';
import { describe, expect, it } from 'vitest';

@Component({
  standalone: true,
  imports: [NaViewComponent, NaButtonComponent],
  template: `
    <na-view>
      <na-button [attr.aria-label]="label" [attr.role]="role" [attr.hint]="hint">Save</na-button>
    </na-view>
  `,
})
class A11yHost {
  label = 'Save item';
  role = 'button';
  hint = 'Saves the current item';
}

describe('accessibility attribute contract', () => {
  it('emits aria-label, role and hint as native SetProperty mutations', () => {
    const h = mountNativeComponent(A11yHost);
    try {
      h.detectChanges();
      const buttons = h.findNodes((n) => n.nodeType === 'Button');
      expect(buttons.length).toBe(1);
      expect(buttons[0]!.properties.get('attr:aria-label')).toBe('Save item');
      expect(buttons[0]!.properties.get('attr:role')).toBe('button');
      expect(buttons[0]!.properties.get('attr:hint')).toBe('Saves the current item');
      expect(h.mutationKinds).toContain('SetProperty');
    } finally { h.destroy(); }
  });
});
