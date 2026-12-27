import { DirectoryUser } from '../models/directory-user';

/**
 * Every account that can be found by a people search.
 *
 * `isContact` is left out here and filled in by `ContactsApi` against the live
 * contact list, so a user added during the session stops showing an "Add"
 * button on the next search.
 */
export type DirectoryRecord = Omit<DirectoryUser, 'isContact'>;

export const MOCK_DIRECTORY: DirectoryRecord[] = [
  {
    id: 'u1',
    firstName: 'Alice',
    lastName: 'Johnson',
    email: 'alice.johnson@example.com',
    phone: '+34 600 111 222',
    photoUrl: 'https://i.pravatar.cc/150?img=5',
  },
  {
    id: 'u2',
    firstName: 'John',
    lastName: 'Smith',
    email: 'john.smith@example.com',
    phone: '+34 600 333 444',
    photoUrl: 'https://i.pravatar.cc/150?img=12',
  },
  {
    id: 'u6',
    firstName: 'Sophia',
    lastName: 'Martinez',
    email: 'sophia.martinez@example.com',
    phone: '+34 600 999 000',
    photoUrl: null,
  },
  {
    id: 'u7',
    firstName: 'Liam',
    lastName: 'Davis',
    email: 'liam.davis@example.com',
    phone: '+34 611 222 333',
    photoUrl: 'https://i.pravatar.cc/150?img=33',
  },
  {
    id: 'u8',
    firstName: 'Noah',
    lastName: 'Garcia',
    email: 'noah.garcia@example.com',
    phone: '+34 611 444 555',
    photoUrl: 'https://i.pravatar.cc/150?img=52',
  },
  {
    id: 'u9',
    firstName: 'Mia',
    lastName: 'Rodriguez',
    email: 'mia.rodriguez@example.com',
    phone: '+34 611 666 777',
    photoUrl: null,
  },
];
