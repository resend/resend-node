import { pathEscape } from './path-escape';

describe('pathEscape', () => {
  it.each([
    ['team@resend.com', 'team@resend.com'],
    ['a+b@example.com', 'a+b@example.com'],
    ['sales#eu@example.com', 'sales%23eu@example.com'],
    ['sales?eu@example.com', 'sales%3Feu@example.com'],
    ['sales%eu@example.com', 'sales%25eu@example.com'],
    ['sales/eu@example.com', 'sales%2Feu@example.com'],
    [
      '3deaccfb-f47f-440a-8875-ea14b1716b43',
      '3deaccfb-f47f-440a-8875-ea14b1716b43',
    ],
  ])('escapes %s as %s', (input, expected) => {
    expect(pathEscape(input)).toBe(expected);
  });
});
