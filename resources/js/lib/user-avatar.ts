import { type User } from '@/types';

/**
 * A coach's real "profile picture" lives on their CoachProfile (uploaded from
 * the Coach Profile page), not on the base User account — `user.avatar` is
 * starter-kit scaffolding with no backing upload flow, so it's always empty.
 * Prefer the coach profile photo where one exists, and fall back to
 * `user.avatar` in case that ever gets a real source later.
 */
export function userAvatarUrl(user: User): string | undefined {
    return user.coach_profile?.profile_photo_url ?? user.avatar ?? undefined;
}
