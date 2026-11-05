import { requireJwtSecret } from './jwt-secret';


describe('requireJwtSecret', () => {
  const ORIGINAL_ENV = process.env.JWT_SECRET;

  afterEach(() => {
    if (ORIGINAL_ENV === undefined) {
      delete process.env.JWT_SECRET;
    } else {
      process.env.JWT_SECRET = ORIGINAL_ENV;
    }
  });

  it('throws when JWT_SECRET is not set', () => {
    delete process.env.JWT_SECRET;
    expect(() => requireJwtSecret()).toThrow(/JWT_SECRET is not set/);
  });

  it('throws when JWT_SECRET is an empty string', () => {
    process.env.JWT_SECRET = '';
    expect(() => requireJwtSecret()).toThrow();
  });

  it('returns the secret when it is set', () => {
    process.env.JWT_SECRET = 'a-real-secret-value';
    expect(requireJwtSecret()).toBe('a-real-secret-value');
  });

  it('never falls back to the old hardcoded default', () => {
    process.env.JWT_SECRET = 'a-real-secret-value';
    expect(requireJwtSecret()).not.toBe('dev-secret-change-me');
  });
});