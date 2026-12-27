import { Component, computed, input, output } from '@angular/core';
import { MatDividerModule } from '@angular/material/divider';
import { MatMenuModule } from '@angular/material/menu';
import { TranslocoDirective } from '@jsverse/transloco';

import { Contact, accountNameOf, displayNameOf, initialsOf, isRenamed } from '../../models/contact';

@Component({
  selector: 'web-chats-contact-list-item',
  imports: [MatDividerModule, MatMenuModule, TranslocoDirective],
  templateUrl: './contact-list-item.html',
  styleUrl: './contact-list-item.scss',
})
export class ContactListItem {
  readonly details = input.required<Contact>();

  readonly editName = output<Contact>();

  readonly deleteContact = output<Contact>();

  // Derived in `computed()` rather than called from the template, so the
  // template stays declarative and each value is recomputed only when the
  // contact actually changes.
  readonly displayName = computed(() => displayNameOf(this.details()));
  readonly accountName = computed(() => accountNameOf(this.details()));
  readonly renamed = computed(() => isRenamed(this.details()));
  readonly initials = computed(() => initialsOf(this.details()));
}
