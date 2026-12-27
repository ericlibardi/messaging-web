/**
 * Whether an account is reachable right now.
 *
 * Shared rather than feature-local because two features render it: a chat row
 * and a contact row describe the same underlying account. Keeping one union
 * means `PresenceDot` can take any of them without a cast, and a future
 * `presence:changed` socket event has a single type to land on.
 */
export type PresenceStatus = 'online' | 'away' | 'offline';
