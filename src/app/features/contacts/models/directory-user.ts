/**
 * An account returned by a people search — someone who may or may not already
 * be a contact.
 *
 * `isContact` is computed by the server rather than cross-referenced on the
 * client: the search can return people the contact list has not loaded, and a
 * stale local list would offer "Add" for somebody already added.
 */
export interface DirectoryUser {
  /** The account id. Becomes `Contact.userId` once added. */
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  photoUrl: string | null;
  isContact: boolean;
}

export const directoryUserName = (user: DirectoryUser): string =>
  `${user.firstName} ${user.lastName}`.trim();
