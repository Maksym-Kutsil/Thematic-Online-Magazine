import { AppConfig } from './app-config.js';

describe('AppConfig (Singleton)', () => {
  it('returns the exact same instance on every call', () => {
    process.env.JWT_SECRET = process.env.JWT_SECRET ?? 'test-secret-for-unit-tests';

    const first = AppConfig.getInstance();
    const second = AppConfig.getInstance();

    expect(first).toBe(second);
  });

  it('exposes typed, defaulted configuration', () => {
    const config = AppConfig.getInstance();

    expect(typeof config.port).toBe('number');
    expect(typeof config.jwtExpiresInSeconds).toBe('number');
    expect(config.postgres).toMatchObject({
      host: expect.any(String),
      port: expect.any(Number),
      username: expect.any(String),
      password: expect.any(String),
      database: expect.any(String),
    });
    expect(config.jwtSecret.length).toBeGreaterThan(0);
  });
});
