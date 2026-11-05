import { INestApplication } from '@nestjs/common';
import request = require('supertest');
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../src/prisma/prisma.service';
import { createTestApp, resetDb, signToken } from './utils/test-app';

describe('Orders (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let customerAToken: string;
  let customerBToken: string;
  let ownerToken: string;
  let productId: string;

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

    const owner = await prisma.user.create({ data: { email: 'owner@test.com', name: 'Owner', passwordHash, role: 'OWNER', emailVerified: true } });
    const customerA = await prisma.user.create({ data: { email: 'customerA@test.com', name: 'Customer A', passwordHash, role: 'CUSTOMER', emailVerified: true } });
    const customerB = await prisma.user.create({ data: { email: 'customerB@test.com', name: 'Customer B', passwordHash, role: 'CUSTOMER', emailVerified: true } });

    const product = await prisma.product.create({ data: { name: 'Test Vape', slug: 'test-vape', price: 19.99, stock: 10 } });
    productId = product.id;

    // Minted directly rather than via the real (rate-limited) /auth/login endpoint —
    // this file logs in 3 users per test, which would trip the 5/minute login throttle
    // after just 2 tests. Login itself has its own dedicated test in auth.e2e-spec.ts.
    ownerToken = signToken(app, owner);
    customerAToken = signToken(app, customerA);
    customerBToken = signToken(app, customerB);
  });

  it('decrements stock when an order is placed', async () => {
    const res = await request(server())
      .post('/orders')
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({ items: [{ productId, quantity: 3 }] })
      .expect(201);

    expect(Number(res.body.total)).toBeCloseTo(59.97, 2);

    const product = await prisma.product.findUnique({ where: { id: productId } });
    expect(product?.stock).toBe(7);
  });

  it('refuses an order that exceeds available stock, and leaves stock untouched', async () => {
    await request(server())
      .post('/orders')
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({ items: [{ productId, quantity: 999 }] })
      .expect(400);

    const product = await prisma.product.findUnique({ where: { id: productId } });
    expect(product?.stock).toBe(10);
  });

  it("does not let a customer view another customer's order", async () => {
    const orderRes = await request(server())
      .post('/orders')
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({ items: [{ productId, quantity: 1 }] })
      .expect(201);

    await request(server())
      .get(`/orders/${orderRes.body.id}`)
      .set('Authorization', `Bearer ${customerBToken}`)
      .expect(403);

    await request(server())
      .get(`/orders/${orderRes.body.id}`)
      .set('Authorization', `Bearer ${customerAToken}`)
      .expect(200);
  });

  it('lets the OWNER view any order', async () => {
    const orderRes = await request(server())
      .post('/orders')
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({ items: [{ productId, quantity: 1 }] })
      .expect(201);

    await request(server())
      .get(`/orders/${orderRes.body.id}`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .expect(200);
  });

  it("only returns a customer's own orders from /orders/mine", async () => {
    await request(server()).post('/orders').set('Authorization', `Bearer ${customerAToken}`).send({ items: [{ productId, quantity: 1 }] }).expect(201);
    await request(server()).post('/orders').set('Authorization', `Bearer ${customerBToken}`).send({ items: [{ productId, quantity: 1 }] }).expect(201);

    const res = await request(server())
      .get('/orders/mine')
      .set('Authorization', `Bearer ${customerAToken}`)
      .expect(200);

    expect(res.body).toHaveLength(1);
  });

  it('blocks a CUSTOMER from listing all orders', async () => {
    await request(server())
      .get('/orders')
      .set('Authorization', `Bearer ${customerAToken}`)
      .expect(403);
  });
});