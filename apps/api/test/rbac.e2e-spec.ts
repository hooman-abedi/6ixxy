import { INestApplication } from '@nestjs/common';
import request = require('supertest');
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../src/prisma/prisma.service';
import { createTestApp, resetDb, signToken } from './utils/test-app';

type Method = 'post' | 'patch' | 'delete' | 'get';

describe('Role-based access control (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let ownerToken: string;
  let customerToken: string;
  let categoryId: string;
  let brandId: string;
  let otherUserId: string;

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
    const passwordHash = await bcrypt.hash('password123', 10);

    const owner = await prisma.user.create({
      data: { email: 'owner@test.com', name: 'Owner', passwordHash, role: 'OWNER', emailVerified: true },
    });
    const customer = await prisma.user.create({
      data: { email: 'customer@test.com', name: 'Customer', passwordHash, role: 'CUSTOMER', emailVerified: true },
    });
    otherUserId = customer.id;

    const category = await prisma.category.create({ data: { name: 'Test Category', slug: 'test-category' } });
    categoryId = category.id;
    const brand = await prisma.brand.create({ data: { name: 'Test Brand', slug: 'test-brand' } });
    brandId = brand.id;

    // Minted directly rather than via the real (rate-limited) /auth/login endpoint —
    // this file logs in for every one of its ~30 tests, which would trip the 5/minute
    // login throttle almost immediately. Login itself has its own dedicated test in
    // auth.e2e-spec.ts.
    ownerToken = signToken(app, owner);
    customerToken = signToken(app, customer);
  });

  const ownerOnlyRoutes: Array<{ name: string; method: Method; path: () => string; body?: object }> = [
    { name: 'create category', method: 'post', path: () => '/categories', body: { name: 'New Category' } },
    { name: 'update category', method: 'patch', path: () => `/categories/${categoryId}`, body: { name: 'Renamed' } },
    { name: 'delete category', method: 'delete', path: () => `/categories/${categoryId}` },
    { name: 'create brand', method: 'post', path: () => '/brands', body: { name: 'New Brand' } },
    { name: 'update brand', method: 'patch', path: () => `/brands/${brandId}`, body: { name: 'Renamed' } },
    { name: 'delete brand', method: 'delete', path: () => `/brands/${brandId}` },
    { name: 'invite customer', method: 'post', path: () => '/users', body: { email: 'invitee@test.com', name: 'Invitee' } },
    { name: 'list customers', method: 'get', path: () => '/users' },
    { name: 'delete customer', method: 'delete', path: () => `/users/${otherUserId}` },
    { name: 'update shop settings', method: 'patch', path: () => '/shop-settings', body: { name: 'New Shop Name' } },
    { name: 'list all coupons', method: 'get', path: () => '/coupons' },
  ];

  it.each(ownerOnlyRoutes)('blocks an unauthenticated request to $name', async ({ method, path }) => {
    const res = await (request(server()) as any)[method](path());
    expect(res.status).toBe(401);
  });

  it.each(ownerOnlyRoutes)('blocks a logged-in CUSTOMER from $name', async ({ method, path, body }) => {
    const res = await (request(server()) as any)
      [method](path())
      .set('Authorization', `Bearer ${customerToken}`)
      .send(body ?? {});
    expect(res.status).toBe(403);
  });

  it.each(ownerOnlyRoutes)('allows the OWNER to $name', async ({ method, path, body }) => {
    const res = await (request(server()) as any)
      [method](path())
      .set('Authorization', `Bearer ${ownerToken}`)
      .send(body ?? {});
    expect(res.status).toBeLessThan(400);
  });

  // Regression test for the exact bug found and fixed today: this route was
  // briefly missing @UseGuards entirely, which meant anyone — logged in or not —
  // could upload an image to any product.
  it('blocks an unauthenticated upload to the product image route', async () => {
    const product = await prisma.product.create({ data: { name: 'Test Product', slug: 'test-product', price: 9.99 } });

    const res = await request(server())
      .post(`/products/${product.id}/images`)
      .attach('file', Buffer.from('not a real image'), 'test.png');

    expect(res.status).toBe(401);
  });

  it('blocks a logged-in CUSTOMER from uploading a product image', async () => {
    const product = await prisma.product.create({ data: { name: 'Test Product 2', slug: 'test-product-2', price: 9.99 } });

    const res = await request(server())
      .post(`/products/${product.id}/images`)
      .set('Authorization', `Bearer ${customerToken}`)
      .attach('file', Buffer.from('not a real image'), 'test.png');

    expect(res.status).toBe(403);
  });
});