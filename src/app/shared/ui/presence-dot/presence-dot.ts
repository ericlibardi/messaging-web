import { Component, input } from '@angular/core';

import { PresenceStatus } from '../../models/presence-status';

/**
 * The coloured availability dot shown over an avatar.
 *
 * Template-less on purpose: the component *is* the dot, so everything lives in
 * host bindings and the parent positions it. `typeCheckHostBindings` checks
 * these expressions, so a typo in `status()` fails the build like any template.
 *
 * `label` is the already-translated status name. Keeping Transloco out of a
 * shared presentational component means it never owns an i18n key namespace
 * belonging to a feature.
 */
@Component({
  selector: 'web-chats-presence-dot',
  template: '',
  host: {
    role: 'img',
    '[attr.aria-label]': 'label()',
    class: 'block size-3 rounded-full border-2 border-surface',
    '[class.bg-online]': "status() === 'online'",
    '[class.bg-away]': "status() === 'away'",
    '[class.bg-offline]': "status() === 'offline'",
  },
})
export class PresenceDot {
  readonly status = input.required<PresenceStatus>();

  /** Translated status name, e.g. "Online". Announced to screen readers. */
  readonly label = input.required<string>();
}
