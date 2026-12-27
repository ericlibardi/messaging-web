import { Component, model, input } from '@angular/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

/**
 * The rounded search box used by every list in the app.
 *
 * Promoted out of the chats feature when contacts became the second consumer.
 * It is deliberately i18n-free: `placeholder` arrives already translated, so
 * the component never reaches into a feature's key namespace.
 *
 * `value` is a `model()`, so a consumer backed by a plain signal can bind it
 * two-way with `[(value)]`, while a consumer backed by a store — whose state is
 * read-only by design — binds `[value]` in and handles `(valueChange)` out.
 */
@Component({
  selector: 'web-chats-search-input',
  imports: [MatFormFieldModule, MatInputModule],
  templateUrl: './search-input.html',
  styleUrl: './search-input.scss',
})
export class SearchInput {
  readonly value = model<string>('');

  /** Already-translated placeholder text. Doubles as the accessible name. */
  readonly placeholder = input.required<string>();

  protected onInput(event: Event): void {
    this.value.set((event.target as HTMLInputElement).value);
  }
}
