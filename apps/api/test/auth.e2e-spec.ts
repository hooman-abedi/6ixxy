import { INestApplication } from '@nestjs/common';
import request = require('supertest');
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../src/prisma/prisma.service';
import { createTestApp, mockEmailService, resetDb } from './utils/test-app';

describe('Auth flow (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  const server = () => app.getHttpServer();

  beforeAll(async () => {
    app = await createTestApp();
    prisma = app.get(PrismaService);
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(async () => {
    await resetDb(prisma);
  });

  it('registers a new customer as unverified, with no login token in the response', async () => {
    const res = await request(server())
      .post('/auth/register')
      .send({ email: 'new@customer.com', password: 'password123', name: 'New Customer' })
      .expect(201);

    expect(res.body).not.toHaveProperty('accessToken');
    expect(mockEmailService.sendVerificationEmail).toHaveBeenCalledTimes(1);

    const user = await prisma.user.findUnique({ where: { email: 'new@customer.com' } });
    expect(user?.emailVerified).toBe(false);
  });

  it('refuses to log in before the email is verified', async () => {
    await request(server())
      .post('/auth/register')
      .send({ email: 'unverified@customer.com', password: 'password123', name: 'Not Verified' })
      .expect(201);

    await request(server())
      .post('/auth/login')
      .send({ email: 'unverified@customer.com', password: 'password123' })
      .expect(401);
  });

  it('logs in successfully once the emailed verification link is used', async () => {
    await request(server())
      .post('/auth/register')
      .send({ email: 'verifyme@customer.com', password: 'password123', name: 'Verify Me' })
      .expect(201);

    // Pull the token straight out of the mocked email call instead of a real inbox
    const [, , token] = mockEmailService.sendVerificationEmail.mock.calls[0];

    const verifyRes = await request(server())
      .post('/auth/verify-email')
      .send({ token })
      .expect(201);
    expect(verifyRes.body).toHaveProperty('accessToken');

    const loginRes = await request(server())
      .post('/auth/login')
      .send({ email: 'verifyme@customer.com', password: 'password123' })
      .expect(201);
    expect(loginRes.body).toHaveProperty('accessToken');
  });

  it('rejects an invalid verification token', async () => {
    await request(server())
      .post('/auth/verify-email')
      .send({ token: 'not-a-real-token' })
      .expect(401);
  });

  it('rejects a wrong password', async () => {
    await prisma.user.create({
      data: {
        email: 'realuser@customer.com',
        name: 'Real User',
        passwordHash: await bcrypt.hash('correct-password', 10),
        role: 'CUSTOMER',
        emailVerified: true,
      },
    });

    await request(server())
      .post('/auth/login')
      .send({ email: 'realuser@customer.com', password: 'wrong-password' })
      .expect(401);
  });
});

// Separate describe block with its own fresh app instance, so this test's request
// count starts at zero — the rate limiter's counter is shared across every call
// made against one app instance, and this test needs an exact count to be meaningful.
describe('Auth rate limiting (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  const server = () => app.getHttpServer();

  beforeAll(async () => {
    app = await createTestApp();
    prisma = app.get(PrismaService);
    await resetDb(prisma);
  });

  afterAll(async () => {
    await app.close();
  });

  it('blocks a 6th login attempt within the same minute', async () => {
    const attempt = () =>
      request(server()).post('/auth/login').send({ email: 'nobody@nowhere.com', password: 'whatever' });

    const statuses: number[] = [];
    for (let i = 0; i < 6; i++) {
      const res = await attempt();
      statuses.push(res.status);
    }

    expect(statuses.slice(0, 5).every((s) => s === 401)).toBe(true);
    expect(statuses[5]).toBe(429);
  });
});