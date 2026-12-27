import { PresenceStatus } from '../../../shared/models/presence-status';

/**
 * Somebody the current user has added.
 *
 * The account's own name and the user's private relabelling are kept side by
 * side on purpose. Overwriting `firstName`/`lastName` in place would be a
 * smaller model but would throw away three things: the ability to show whose
 * account this really is, "reset to original", and any future server-side
 * profile change for contacts the user never renamed.
 */
export interface Contact {
  /** Id of the link between the current user and this contact — not a user id. */
  id: string;
  /** The account behind the contact. Used to dedupe search results. */
  userId: string;

  email: string;
  phone: string | null;
  photoUrl: string | null;
  status: PresenceStatus;

  /** Name on the contact's own account. Server-owned; never edited from this app. */
  firstName: string;
  lastName: string;

  /** Private relabelling. `null` means "fall back to the account name". */
  customFirstName: string | null;
  customLastName: string | null;

  /** ISO 8601 instant. Raw, never a formatted label — same rule as `Chat.lastMessageAt`. */
  addedAt: string;
}

/** The editable half of a contact: what the rename dialog sends back. */
export interface ContactNameOverride {
  customFirstName: string | null;
  customLastName: string | null;
}

/** The name to show: the user's own label when set, the account name otherwise. */
export const resolvedName = (contact: Contact): { firstName: string; lastName: string } => ({
  firstName: contact.customFirstName ?? contact.firstName,
  lastName: contact.customLastName ?? contact.lastName,
});

export const displayNameOf = (contact: Contact): string => {
  const { firstName, lastName } = resolvedName(contact);
  return `${firstName} ${lastName}`.trim();
};

export const accountNameOf = (contact: Contact): string =>
  `${contact.firstName} ${contact.lastName}`.trim();

export const isRenamed = (contact: Contact): boolean =>
  contact.customFirstName !== null || contact.customLastName !== null;

/** Up to two letters, derived from the *resolved* name so it follows a rename. */
export const initialsOf = (contact: Contact): string => {
  const { firstName, lastName } = resolvedName(contact);
  return [firstName, lastName]
    .map((part) => part.trim().charAt(0))
    .filter(Boolean)
    .join('')
    .toUpperCase();
};
