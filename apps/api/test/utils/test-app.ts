import { Test } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { AppModule } from '../../src/app.module';
import { EmailService } from '../../src/email/email.service';
import { PrismaService } from '../../src/prisma/prisma.service';

export const mockEmailService = {
  sendVerificationEmail: jest.fn().mockResolvedValue(undefined),
  sendInviteEmail: jest.fn().mockResolvedValue(undefined),
};

export async function createTestApp(): Promise<INestApplication> {
  const moduleRef = await Test.createTestingModule({
    imports: [AppModule],
  })
    .overrideProvider(EmailService)
    .useValue(mockEmailService)
    .compile();

  const app = moduleRef.createNestApplication();
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  await app.init();
  return app;
}

// Signs a real token via the app's own JwtService — identical to what /auth/login
// produces — without going through the HTTP endpoint. Use this for test fixtures
// that just need a valid token for an already-created user; reserve the real
// /auth/login call (via supertest) for tests that are actually about login itself,
// since that endpoint is rate-limited to 5/minute and fixture setup can easily
// blow past that in a file with many tests.
export function signToken(app: INestApplication, user: { id: string; role: string }): string {
  const jwtService = app.get(JwtService);
  return jwtService.sign({ sub: user.id, role: user.role });
}

// Wipes every table between tests so each test starts from a known, empty state.
// shop_settings is left alone on purpose — it's a single config row, not test fixture data.
export async function resetDb(prisma: PrismaService) {
  await prisma.$executeRawUnsafe(`
    TRUNCATE TABLE
      "coupons", "order_items", "orders", "reviews",
      "product_images", "products", "brands", "categories", "users"
    RESTART IDENTITY CASCADE
  `);
  mockEmailService.sendVerificationEmail.mockClear();
  mockEmailService.sendInviteEmail.mockClear();
}