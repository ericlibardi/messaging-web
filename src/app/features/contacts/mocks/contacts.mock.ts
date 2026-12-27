import { Contact } from '../models/contact';

const daysAgo = (days: number): string =>
  new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();

/**
 * The current user's contact list.
 *
 * `userId`s line up with `MOCK_DIRECTORY` so a search correctly reports people
 * who are already added. Sophia is deliberately renamed, so the "custom name"
 * path is exercised the moment the page is opened.
 */
export const MOCK_CONTACTS: Contact[] = [
  {
    id: 'c1',
    userId: 'u1',
    email: 'alice.johnson@example.com',
    phone: '+34 600 111 222',
    photoUrl: 'https://i.pravatar.cc/150?img=5',
    status: 'online',
    firstName: 'Alice',
    lastName: 'Johnson',
    customFirstName: null,
    customLastName: null,
    addedAt: daysAgo(120),
  },
  {
    id: 'c2',
    userId: 'u2',
    email: 'john.smith@example.com',
    phone: '+34 600 333 444',
    photoUrl: 'https://i.pravatar.cc/150?img=12',
    status: 'online',
    firstName: 'John',
    lastName: 'Smith',
    customFirstName: null,
    customLastName: null,
    addedAt: daysAgo(96),
  },
  {
    id: 'c3',
    userId: 'u3',
    email: 'emma.wilson@example.com',
    phone: null,
    photoUrl: 'https://i.pravatar.cc/150?img=9',
    status: 'away',
    firstName: 'Emma',
    lastName: 'Wilson',
    customFirstName: null,
    customLastName: null,
    addedAt: daysAgo(64),
  },
  {
    id: 'c4',
    userId: 'u4',
    email: 'olivia.brown@example.com',
    phone: '+34 600 555 666',
    photoUrl: null,
    status: 'offline',
    firstName: 'Olivia',
    lastName: 'Brown',
    customFirstName: null,
    customLastName: null,
    addedAt: daysAgo(30),
  },
  {
    id: 'c5',
    userId: 'u5',
    email: 'james.taylor@example.com',
    phone: '+34 600 777 888',
    photoUrl: 'https://i.pravatar.cc/150?img=13',
    status: 'offline',
    firstName: 'James',
    lastName: 'Taylor',
    customFirstName: null,
    customLastName: null,
    addedAt: daysAgo(12),
  },
  {
    id: 'c6',
    userId: 'u6',
    email: 'sophia.martinez@example.com',
    phone: '+34 600 999 000',
    photoUrl: null,
    status: 'offline',
    firstName: 'Sophia',
    lastName: 'Martinez',
    // Renamed by the current user: the list shows "Sophie M." with "Sophia
    // Martinez" underneath.
    customFirstName: 'Sophie',
    customLastName: 'M.',
    addedAt: daysAgo(3),
  },
];
