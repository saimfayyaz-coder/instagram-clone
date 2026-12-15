import { scrub, scrubString } from '@/shared/lib/monitoring/scrubber';

const REDACTED = '[redacted]';
const JWT = 'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjMifQ.c2lnbmF0dXJl';

describe('scrubString', () => {
  it.each([
    ['an email', 'Login failed for jane.doe@example.com', `Login failed for ${REDACTED}`],
    ['a bearer token', 'Authorization: Bearer abc.def-123', `Authorization: Bearer ${REDACTED}`],
    ['a JWT', `token was ${JWT}`, `token was ${REDACTED}`],
    ['a token query param', '/reset?token=abc123&lang=en', `/reset?token=${REDACTED}&lang=en`],
    ['an otp query param', '/verify?id=7&otp=123456', `/verify?id=7&otp=${REDACTED}`],
  ])('removes %s', (_case, input, expected) => {
    expect(scrubString(input)).toBe(expected);
  });

  it('leaves ordinary text alone', () => {
    const text = 'GET /posts/feed -> 500 in 420ms at 1765790000000';
    expect(scrubString(text)).toBe(text);
  });
});

describe('scrub', () => {
  it('redacts sensitive keys at any depth', () => {
    const input = {
      userId: '6741',
      password: 'hunter2',
      user: { email: 'a@b.co', phone: '+923001234567', profile: { accessToken: 'x' } },
      headers: { Authorization: 'Bearer y' },
    };

    expect(scrub(input)).toEqual({
      userId: '6741',
      password: REDACTED,
      user: { email: REDACTED, phone: REDACTED, profile: { accessToken: REDACTED } },
      headers: { Authorization: REDACTED },
    });
  });

  it('scrubs strings inside arrays', () => {
    expect(scrub(['ok', 'mail me at a@b.co'])).toEqual(['ok', `mail me at ${REDACTED}`]);
  });

  it('keeps an Error an Error and scrubs its message', () => {
    const result = scrub(new TypeError('no user a@b.co'));

    expect(result).toBeInstanceOf(Error);
    expect(result.name).toBe('TypeError');
    expect(result.message).toBe(`no user ${REDACTED}`);
  });

  it('does not change the input', () => {
    const input = { password: 'hunter2' };
    scrub(input);
    expect(input.password).toBe('hunter2');
  });

  it('handles circular references', () => {
    const input: Record<string, unknown> = { name: 'post' };
    input.self = input;

    expect(scrub(input)).toEqual({ name: 'post', self: '[circular]' });
  });

  it('passes primitives through', () => {
    expect(scrub(42)).toBe(42);
    expect(scrub(null)).toBeNull();
    expect(scrub(undefined)).toBeUndefined();
  });
});
