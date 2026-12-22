import { TRANSITIONS, canTransition } from './transitions.js';

describe('Order status transitions', () => {
  const statuses = [
    'PENDING',
    'PREPARING',
    'ON_THE_WAY',
    'DELIVERED',
    'CANCELLED',
  ] as const;

  const expected = [
    ['PENDING', 'PREPARING'],
    ['PENDING', 'CANCELLED'],
    ['PREPARING', 'ON_THE_WAY'],
    ['PREPARING', 'CANCELLED'],
    ['ON_THE_WAY', 'DELIVERED'],
  ];

  it.each(
    statuses.flatMap((from) =>
      statuses.map((to) => [from, to] as const),
    ),
  )('%s -> %s transition should match the transition table', (from, to) => {
    const exists = TRANSITIONS[from].some((transition) => transition.to === to);
    const shouldExist = expected.some(
      ([expectedFrom, expectedTo]) =>
        expectedFrom === from && expectedTo === to,
    );

    expect(exists).toBe(shouldExist);
  });

  it('should define exactly five allowed status transitions', () => {
    const count = Object.values(TRANSITIONS).reduce(
      (total, transitions) => total + transitions.length,
      0,
    );

    expect(count).toBe(5);
  });

  it('should assign the required roles to each allowed transition', () => {
    expect(TRANSITIONS.PENDING).toEqual([
      { to: 'PREPARING', roles: ['restaurant'] },
      { to: 'CANCELLED', roles: ['customer', 'restaurant'] },
    ]);

    expect(TRANSITIONS.PREPARING).toEqual([
      { to: 'ON_THE_WAY', roles: ['courier'] },
      { to: 'CANCELLED', roles: ['restaurant'] },
    ]);

    expect(TRANSITIONS.ON_THE_WAY).toEqual([
      { to: 'DELIVERED', roles: ['courier'] },
    ]);

    expect(TRANSITIONS.DELIVERED).toEqual([]);
    expect(TRANSITIONS.CANCELLED).toEqual([]);
  });
});

describe('Order transition authorization', () => {
  it('should allow restaurant to move PENDING to PREPARING', () => {
    expect(canTransition('PENDING', 'PREPARING', 'restaurant')).toBe(true);
  });

  it('should allow customer to cancel PENDING order', () => {
    expect(canTransition('PENDING', 'CANCELLED', 'customer')).toBe(true);
  });

  it('should allow restaurant to cancel PENDING order', () => {
    expect(canTransition('PENDING', 'CANCELLED', 'restaurant')).toBe(true);
  });

  it('should allow courier to move PREPARING to ON_THE_WAY', () => {
    expect(canTransition('PREPARING', 'ON_THE_WAY', 'courier')).toBe(true);
  });

  it('should allow restaurant to cancel PREPARING order', () => {
    expect(canTransition('PREPARING', 'CANCELLED', 'restaurant')).toBe(true);
  });

  it('should allow courier to deliver ON_THE_WAY order', () => {
    expect(canTransition('ON_THE_WAY', 'DELIVERED', 'courier')).toBe(true);
  });

  it('should allow staff to perform any transition', () => {
    expect(canTransition('PENDING', 'DELIVERED', 'staff')).toBe(true);
  });

  it('should reject a role that is not authorized', () => {
    expect(canTransition('PENDING', 'PREPARING', 'customer')).toBe(false);
  });
});

