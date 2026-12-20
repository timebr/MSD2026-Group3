import { authSuccessAction } from '@/utils/auth-navigation';

describe('authSuccessAction', () => {
  it('replaces the welcome screen with the car list', () => {
    expect(authSuccessAction('welcome')).toEqual({ type: 'replace', href: '/' });
  });

  it('replaces the login screen with my bookings', () => {
    expect(authSuccessAction('bookings')).toEqual({ type: 'replace', href: '/bookings' });
  });

  it('goes back for car list and checkout', () => {
    expect(authSuccessAction('car-list')).toEqual({ type: 'back' });
    expect(authSuccessAction('checkout')).toEqual({ type: 'back' });
    expect(authSuccessAction()).toEqual({ type: 'back' });
  });
});
