import { Component, output } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';

/**
 * Shown when the user has no contacts at all — distinct from "no contact
 * matches your search", which the list renders inline.
 *
 * Kept separate from the chats empty state on purpose: that one is a "pick
 * something from the list" placeholder for an empty detail pane, this one is a
 * call to action for an empty collection. Folding them together would mean one
 * component with four inputs and two unrelated reasons to change.
 */
@Component({
  selector: 'web-chats-contacts-empty-state',
  imports: [TranslocoDirective],
  templateUrl: './contacts-empty-state.html',
  styleUrl: './contacts-empty-state.scss',
})
export class ContactsEmptyState {
  readonly addContact = output<void>();
}
