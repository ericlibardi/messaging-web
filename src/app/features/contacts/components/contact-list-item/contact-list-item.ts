import { Component, computed, input, output } from '@angular/core';
import { TranslocoDirective, TranslocoPipe } from '@jsverse/transloco';

import { Contact, accountNameOf, displayNameOf, initialsOf, isRenamed } from '../../models/contact';
import { PresenceDot } from '../../../../shared/ui/presence-dot/presence-dot';

@Component({
  selector: 'web-chats-contact-list-item',
  imports: [PresenceDot, TranslocoDirective, TranslocoPipe],
  templateUrl: './contact-list-item.html',
  styleUrl: './contact-list-item.scss',
})
export class ContactListItem {
  readonly details = input.required<Contact>();

  readonly editName = output<Contact>();

  // Derived in `computed()` rather than called from the template, so the
  // template stays declarative and each value is recomputed only when the
  // contact actually changes.
  readonly displayName = computed(() => displayNameOf(this.details()));
  readonly accountName = computed(() => accountNameOf(this.details()));
  readonly renamed = computed(() => isRenamed(this.details()));
  readonly initials = computed(() => initialsOf(this.details()));
}
