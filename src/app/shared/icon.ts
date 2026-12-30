import { Component, computed, input } from '@angular/core';
import { iconParts } from '@geeth.io/icons';

/** An icon from Geeth Icons. It is part of the prerendered HTML and follows the icon style of the theme. */
@Component({
  selector: 'app-icon',
  host: { 'aria-hidden': 'true' },
  template: `
    <svg class="g-glyph" viewBox="0 0 24 24" width="24" height="24">
      @for (part of parts(); track $index) {
        <path [attr.data-part]="part[0]" [attr.d]="part[1]" />
      }
    </svg>
  `,
})
export class Icon {
  readonly name = input.required<string>();
  protected readonly parts = computed(() => iconParts(this.name()));
}
