export type AuthSuccessAction = { type: 'replace'; href: '/' | '/bookings' } | { type: 'back' };

export function authSuccessAction(from?: string): AuthSuccessAction {
  if (from === 'welcome') {
    return { type: 'replace', href: '/' };
  }
  if (from === 'bookings') {
    return { type: 'replace', href: '/bookings' };
  }
  return { type: 'back' };
}
