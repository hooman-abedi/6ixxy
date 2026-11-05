// One-time import of 6ixxyvape.com's real category/brand/product catalog into
// this database — including downloading each product/brand image and
// re-uploading it to your own S3 bucket, so the new site owns its own copies
// rather than hotlinking to the old site.
//
// This does NOT touch your existing `npx prisma db seed` (which only creates
// the owner account) — it's a separate, one-time script.
//
// Run from apps/api:
//   npx ts-node prisma/seed-catalog.ts
//
// Safe to re-run: categories and brands are upserted by slug, and products
// that already exist (matched by slug) are skipped rather than duplicated.

import * as fs from 'fs';
import * as path from 'path';
import { PrismaClient } from '@prisma/client';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import * as crypto from 'crypto';

// ---- tiny .env loader (no new dependency needed) ----
function loadEnv() {
  const envPath = path.resolve(__dirname, '../.env');
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf-8').split('\n');
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = value;
  }
}
loadEnv();

const prisma = new PrismaClient();
const s3 = new S3Client({ region: process.env.AWS_REGION });
const bucket = process.env.AWS_S3_BUCKET!;

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

async function uploadImage(sourceUrl: string, folder: 'products' | 'brands'): Promise<string> {
  const res = await fetch(sourceUrl);
  if (!res.ok) throw new Error(`Failed to download ${sourceUrl}: ${res.status}`);
  const buffer = Buffer.from(await res.arrayBuffer());
  const extension = sourceUrl.split('.').pop()?.split('?')[0] ?? 'jpg';
  const key = `${folder}/${crypto.randomUUID()}.${extension}`;

  await s3.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: buffer,
      ContentType: extension === 'png' ? 'image/png' : 'image/jpeg',
    }),
  );

  return `https://${bucket}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;
}

// ---------- Data pulled from 6ixxyvape.com ----------

const CATEGORIES = [
  'Disposables',
  'E-Liquid Collection',
  'Pod Systems',
  'Starter Kits',
  'Vape Kit',
] as const;

type CategoryName = (typeof CATEGORIES)[number];

interface BrandSeed {
  name: string;
  logoUrl: string;
  categories: CategoryName[];
}

// PURA is left with no categories — its real product line couldn't be
// verified by research. Tag it manually in the admin once you know it.
const BRANDS: BrandSeed[] = [
  { name: 'Allo', logoUrl: 'https://6ixxyvape.com/wp-content/uploads/2024/07/allo.png', categories: ['Disposables', 'E-Liquid Collection', 'Pod Systems'] },
  { name: "Drip'n", logoUrl: 'https://6ixxyvape.com/wp-content/uploads/2024/07/dripn.png', categories: ['Disposables', 'E-Liquid Collection', 'Pod Systems'] },
  { name: 'ELFBAR', logoUrl: 'https://6ixxyvape.com/wp-content/uploads/2024/07/elfbar.png', categories: ['Disposables', 'E-Liquid Collection', 'Pod Systems'] },
  { name: 'Envi Vape', logoUrl: 'https://6ixxyvape.com/wp-content/uploads/2024/07/envi-vape.png', categories: ['Disposables'] },
  { name: 'Flavour Beast', logoUrl: 'https://6ixxyvape.com/wp-content/uploads/2024/07/flavour-beast.png', categories: ['Disposables', 'E-Liquid Collection', 'Pod Systems'] },
  { name: 'Fruitbae', logoUrl: 'https://6ixxyvape.com/wp-content/uploads/2024/07/fruitbae.png', categories: ['E-Liquid Collection'] },
  { name: 'Geek Bar', logoUrl: 'https://6ixxyvape.com/wp-content/uploads/2024/07/geek-bar.png', categories: ['Disposables', 'Pod Systems'] },
  { name: 'HQD', logoUrl: 'https://6ixxyvape.com/wp-content/uploads/2024/07/hqd.png', categories: ['Disposables'] },
  { name: 'Kapow', logoUrl: 'https://6ixxyvape.com/wp-content/uploads/2024/07/kapow.png', categories: ['E-Liquid Collection'] },
  { name: 'Kraze', logoUrl: 'https://6ixxyvape.com/wp-content/uploads/2024/07/kraze.png', categories: ['Disposables'] },
  { name: 'Lemon Drop', logoUrl: 'https://6ixxyvape.com/wp-content/uploads/2024/07/lemon-drop.png', categories: ['E-Liquid Collection'] },
  { name: 'Level X', logoUrl: 'https://6ixxyvape.com/wp-content/uploads/2024/07/level-x.png', categories: ['Pod Systems'] },
  { name: 'Lost Mary', logoUrl: 'https://6ixxyvape.com/wp-content/uploads/2024/07/lost-marry.png', categories: ['Disposables', 'E-Liquid Collection', 'Pod Systems'] },
  { name: 'SMOK', logoUrl: 'https://6ixxyvape.com/wp-content/uploads/2024/07/smok.png', categories: ['Disposables', 'Pod Systems', 'Vape Kit'] },
  { name: 'STLTH', logoUrl: 'https://6ixxyvape.com/wp-content/uploads/2024/07/stlth.png', categories: ['Disposables', 'Pod Systems'] },
  { name: 'UWELL', logoUrl: 'https://6ixxyvape.com/wp-content/uploads/2024/07/uwell.png', categories: ['Pod Systems', 'Starter Kits'] },
  { name: 'Vaporesso', logoUrl: 'https://6ixxyvape.com/wp-content/uploads/2024/07/vaporesso.png', categories: ['Pod Systems', 'Starter Kits', 'Vape Kit'] },
  { name: 'VICE', logoUrl: 'https://6ixxyvape.com/wp-content/uploads/2024/07/vice.png', categories: ['Disposables', 'Pod Systems'] },
  { name: 'FEED', logoUrl: 'https://6ixxyvape.com/wp-content/uploads/2024/08/feed.png', categories: ['Disposables', 'Pod Systems'] },
  { name: 'Funky Lands', logoUrl: 'https://6ixxyvape.com/wp-content/uploads/2024/08/funky-lands.png', categories: ['Disposables'] },
  { name: 'OXBAR', logoUrl: 'https://6ixxyvape.com/wp-content/uploads/2024/08/oxbar.png', categories: ['Disposables', 'Pod Systems'] },
  { name: 'PURA', logoUrl: 'https://6ixxyvape.com/wp-content/uploads/2024/08/pura.png', categories: [] },
  { name: 'WAKA', logoUrl: 'https://6ixxyvape.com/wp-content/uploads/2024/08/waka.png', categories: ['Disposables'] },
];

interface ProductSeed {
  name: string;
  brand: string;
  category: CategoryName;
  price: number;
  flavor?: string;
  nicotineStrengthMg?: number;
  imageUrl: string;
}

// Stock defaults to 50 for everything — adjust in the admin once you know
// real counts. Prices and flavors are what the old site showed as the
// FIRST/sample variant for each product; several of these products had more
// flavor options behind a "Select options" dropdown on the old site that
// aren't captured here (your current schema is one-flavor-per-product-row,
// so additional flavors need their own product row — duplicate in admin).
const PRODUCTS: ProductSeed[] = [
  { name: 'ALLO Ultra 1600', brand: 'Allo', category: 'Disposables', price: 24.99, flavor: 'Mixed Berries', nicotineStrengthMg: 20, imageUrl: 'https://6ixxyvape.com/wp-content/uploads/2024/07/ALLO-Ultra-1600-Mixed-Berries-20mg-Device-600x654.png' },
  { name: 'ALLO Ultra 2500', brand: 'Allo', category: 'Disposables', price: 24.99, flavor: 'Fruity Explosion', nicotineStrengthMg: 20, imageUrl: 'https://6ixxyvape.com/wp-content/uploads/2024/07/ALLO-Ultra-2500-Fruity-Explosion-20mg-Device-600x654.png' },
  { name: 'ALLO Ultra 800', brand: 'Allo', category: 'Disposables', price: 19.99, flavor: 'Blue Raspberry', nicotineStrengthMg: 20, imageUrl: 'https://6ixxyvape.com/wp-content/uploads/2024/07/ALLO-Ultra-800-Blue-Respberry-20mg-device-600x654.png' },
  { name: "DRIP'N 5K", brand: "Drip'n", category: 'Disposables', price: 23.99, flavor: 'Blue Razz', nicotineStrengthMg: 20, imageUrl: 'https://6ixxyvape.com/wp-content/uploads/2024/07/Dripn-5K-20mg-BlueRazz-600x654.png' },
  { name: "DRIP'N EVO 10K", brand: "Drip'n", category: 'Disposables', price: 36.99, flavor: 'Watermelona CG', imageUrl: 'https://6ixxyvape.com/wp-content/uploads/2024/07/Dripn-EVO-10K-WatermelonaCG-600x654.png' },
  { name: "Drip'n Level X Boost 15K", brand: "Drip'n", category: 'Pod Systems', price: 31.99, flavor: 'Blue Razz', imageUrl: 'https://6ixxyvape.com/wp-content/uploads/2024/07/Dripn-Level-X-Boost-15K-BlueRazz-600x654.png' },
  { name: 'ELFBAR BC 10K', brand: 'ELFBAR', category: 'Disposables', price: 36.99, flavor: 'Dub Dub', imageUrl: 'https://6ixxyvape.com/wp-content/uploads/2024/07/Elf-Bar-BC10000-Dub-Dub-600x654.jpg' },
  { name: 'ELFBAR BC 5K', brand: 'ELFBAR', category: 'Disposables', price: 24.99, flavor: 'Peach Mango Watermelon', imageUrl: 'https://6ixxyvape.com/wp-content/uploads/2024/07/Elf-Bar-BC5000-Peach-Mango-Watermelon-600x654.jpg' },
  { name: 'ELFBAR EW 9K', brand: 'ELFBAR', category: 'Disposables', price: 35.99, flavor: 'Blue Razz Ice', imageUrl: 'https://6ixxyvape.com/wp-content/uploads/2024/07/Elf-Bar-EW9000-Blue-Razz-Ice-600x654.jpg' },
  { name: 'ELFBAR T1000', brand: 'ELFBAR', category: 'Disposables', price: 11.99, flavor: 'Tobacco', nicotineStrengthMg: 20, imageUrl: 'https://6ixxyvape.com/wp-content/uploads/2024/07/Elf-Bar-T1000-Products-600x654.png' },
  { name: 'ENVI APEX 2500', brand: 'Envi Vape', category: 'Disposables', price: 25.99, flavor: 'Fresh Mint', nicotineStrengthMg: 20, imageUrl: 'https://6ixxyvape.com/wp-content/uploads/2024/07/Envi-Apex-2500-ENVI_APEX-APR2023-RENDER-DEV_20mg_FreshMint-600x654.png' },
  { name: 'Flavour Beast BEAST MODE MAX 18K', brand: 'Flavour Beast', category: 'Disposables', price: 34.99, flavor: 'Sic Strawberry', imageUrl: 'https://6ixxyvape.com/wp-content/uploads/2024/07/Flavour-Beast-BEAST-MODE-MAX-18K-Sic-Strawberry-600x654.png' },
  { name: 'Flavour Beast FLOW 5K', brand: 'Flavour Beast', category: 'Disposables', price: 32.99, flavor: 'Arctic Ice', imageUrl: 'https://6ixxyvape.com/wp-content/uploads/2024/07/Flavour-Beast-FLOW-5K-ArcticIce-600x654.png' },
  { name: 'Flavour Beast Salt 30ml', brand: 'Flavour Beast', category: 'E-Liquid Collection', price: 31.99, flavor: 'Gusto Green Apple', imageUrl: 'https://6ixxyvape.com/wp-content/uploads/2024/07/Flavour-Beast-Salt-30ml-GustoGreenApple-600x654.png' },
  { name: 'Flavour Beast Unleashed Boost 15K', brand: 'Flavour Beast', category: 'Pod Systems', price: 31.99, flavor: 'Epic Fruit Bomb', imageUrl: 'https://6ixxyvape.com/wp-content/uploads/2024/07/Flavour-Beast-Unleashed-Boost-15K-EpicFruitBomb-600x654.png' },
  { name: 'Fruitbae Salt 30ml', brand: 'Fruitbae', category: 'E-Liquid Collection', price: 31.99, flavor: 'Passionfruit Aloe', imageUrl: 'https://6ixxyvape.com/wp-content/uploads/2024/07/Fruitbae-Salt-Passionfruit-Aloe-600x654.png' },
  { name: 'GEEK BAR Pulse 9K', brand: 'Geek Bar', category: 'Disposables', price: 35.99, flavor: 'Grape Honeydew Ice', imageUrl: 'https://6ixxyvape.com/wp-content/uploads/2024/07/GEEK-BAR-Pulse-9K-Grape-Honeydew-Ice-600x654.png' },
  { name: 'Kapow Salt 30ml', brand: 'Kapow', category: 'E-Liquid Collection', price: 31.99, flavor: 'Squish', imageUrl: 'https://6ixxyvape.com/wp-content/uploads/2024/07/Kapow-Salt-Squish-600x654.png' },
  { name: 'KRAZE HD MEGA 20K', brand: 'Kraze', category: 'Disposables', price: 42.99, flavor: 'Triple Berry Ice', imageUrl: 'https://6ixxyvape.com/wp-content/uploads/2024/07/Kraze-HD-MEGA-20K-TripleBerryIce-600x654.png' },
  { name: 'Lemon Drop Freebase 60ml', brand: 'Lemon Drop', category: 'E-Liquid Collection', price: 49.99, flavor: 'Lemon Lime', imageUrl: 'https://6ixxyvape.com/wp-content/uploads/2024/07/Lemon-Drop-Freebase-60ml-Lemon-Lime-600x654.png' },
  { name: 'Lemon Drop Freebase ICE 60ml', brand: 'Lemon Drop', category: 'E-Liquid Collection', price: 49.99, flavor: 'Pink', imageUrl: 'https://6ixxyvape.com/wp-content/uploads/2024/07/Lemon-Drop-Ice-Pink-600x654.png' },
  { name: 'Lemon Drop Salt 30ml', brand: 'Lemon Drop', category: 'E-Liquid Collection', price: 31.99, flavor: 'Lemon Lime', imageUrl: 'https://6ixxyvape.com/wp-content/uploads/2024/07/Lemon-Drop-Salt-30-ml-Lemon-Lime-600x654.png' },
  { name: 'Lemon Drop Salt ICE 30ml', brand: 'Lemon Drop', category: 'E-Liquid Collection', price: 31.99, flavor: 'Blue Raspberry', imageUrl: 'https://6ixxyvape.com/wp-content/uploads/2024/07/Lemon-Drop-Ice-Salt-30ml-Blue-Raspberry-600x654.png' },
  { name: 'Level X 850', brand: 'Level X', category: 'Pod Systems', price: 10.99, imageUrl: 'https://6ixxyvape.com/wp-content/uploads/2024/07/LevelX-Battery-850-Metallic-Black-600x654.png' },
  { name: 'STLTH 3K', brand: 'STLTH', category: 'Disposables', price: 20.99, flavor: 'Mint', imageUrl: 'https://6ixxyvape.com/wp-content/uploads/2024/07/STLTH-3K-Mint-600x654.png' },
  { name: 'STLTH 5K', brand: 'STLTH', category: 'Disposables', price: 28.99, flavor: 'Lemon Mint', imageUrl: 'https://6ixxyvape.com/wp-content/uploads/2024/07/STLTH-5K-Lemon-Mint-600x654.png' },
  { name: 'STLTH 8K', brand: 'STLTH', category: 'Disposables', price: 35.99, flavor: 'Kiwi Dragon Berry Ice', imageUrl: 'https://6ixxyvape.com/wp-content/uploads/2024/07/STLTH-8K-KIWI-DRAGON-BERRY-ICE-600x654.png' },
  { name: 'STLTH 8K PRO', brand: 'STLTH', category: 'Disposables', price: 35.99, flavor: 'Peach Blue Razz Ice', imageUrl: 'https://6ixxyvape.com/wp-content/uploads/2024/07/STLTH-8K-PRO-Peach-Blue-Razz-Ice-600x654.png' },
  { name: 'STLTH Loop 2 Vaping Device', brand: 'STLTH', category: 'Pod Systems', price: 10.99, imageUrl: 'https://6ixxyvape.com/wp-content/uploads/2024/07/STLTH-LOOP-2-DEVICE-BLACK-600x654.png' },
  { name: 'STLTH Loop 9K', brand: 'STLTH', category: 'Pod Systems', price: 27.99, flavor: 'Punch Ice', imageUrl: 'https://6ixxyvape.com/wp-content/uploads/2024/07/STLTH-LOOP-9K-POD-PUNCH-ICE-600x654.png' },
  { name: 'STLTH Prefilled Pods – Frost Mint', brand: 'STLTH', category: 'Pod Systems', price: 21.99, flavor: 'Frost Mint', nicotineStrengthMg: 20, imageUrl: 'https://6ixxyvape.com/wp-content/uploads/2024/07/STLTH-ORIGINAL-POD-KIT-PACKAGE-FROST-MINT-20MG-600x654.png' },
  { name: 'STLTH Titan 10K', brand: 'STLTH', category: 'Disposables', price: 37.99, flavor: 'White Grape Ice', imageUrl: 'https://6ixxyvape.com/wp-content/uploads/2024/07/STLTH-TITAN-WHITE-GRAPE-ICE-600x654.png' },
  { name: 'UWELL Caliburn A2 Pods', brand: 'UWELL', category: 'Pod Systems', price: 10.99, imageUrl: 'https://6ixxyvape.com/wp-content/uploads/2024/07/UWELL-Caliburn-A2-Pod-0.9-Ohms-feature-600x654.jpg' },
  { name: 'UWELL Caliburn A3 Pods', brand: 'UWELL', category: 'Pod Systems', price: 10.99, imageUrl: 'https://6ixxyvape.com/wp-content/uploads/2024/07/UWELL-Caliburn-A3-Pods-1.0-Ohms-feature-600x654.jpg' },
  { name: 'UWELL Caliburn G2 Vaping Device Kit', brand: 'UWELL', category: 'Starter Kits', price: 43.99, imageUrl: 'https://6ixxyvape.com/wp-content/uploads/2024/07/CALIBURN-G2-Pod-System-600x654.jpg' },
  { name: 'UWELL Caliburn G3 Pods', brand: 'UWELL', category: 'Pod Systems', price: 10.99, imageUrl: 'https://6ixxyvape.com/wp-content/uploads/2024/07/UWELL-Caliburn-G3-Pod-0.6-Ohms-2.0ml-feature-600x654.jpg' },
  { name: 'VICE 2500', brand: 'VICE', category: 'Disposables', price: 19.99, flavor: 'Strawberry Orange Mango Ice', nicotineStrengthMg: 20, imageUrl: 'https://6ixxyvape.com/wp-content/uploads/2024/07/VICE-2500-Strawberry-Orange-Mango-Ice-20MG-600x654.png' },
  { name: 'VICE Box 6K', brand: 'VICE', category: 'Disposables', price: 31.99, flavor: 'Fuji Apple Ice', nicotineStrengthMg: 20, imageUrl: 'https://6ixxyvape.com/wp-content/uploads/2024/07/VICE-BOX-Fuji-Apple-Ice-20MG-600x654.png' },
  { name: 'Vice Salt 30ml', brand: 'VICE', category: 'E-Liquid Collection', price: 31.99, flavor: 'Strawberry Banana Ice', imageUrl: 'https://6ixxyvape.com/wp-content/uploads/2024/07/Vice-Salt-Strawberry-Banana-Ice-600x654.png' },
];

async function main() {
  console.log('--- Categories ---');
  const categoryIds = new Map<string, string>();
  for (const name of CATEGORIES) {
    const slug = slugify(name);
    const category = await prisma.category.upsert({
      where: { slug },
      update: {},
      create: { name, slug },
    });
    categoryIds.set(name, category.id);
    console.log(`  ✓ ${name}`);
  }

  console.log('--- Brands (downloading + uploading logos) ---');
  const brandIds = new Map<string, string>();
  for (const brand of BRANDS) {
    const slug = slugify(brand.name);
    let logoUrl: string | undefined;
    try {
      logoUrl = await uploadImage(brand.logoUrl, 'brands');
    } catch (err) {
      console.warn(`  ! Couldn't fetch logo for ${brand.name}: ${(err as Error).message}`);
    }

    const existing = await prisma.brand.findUnique({ where: { slug } });
    const record = existing
      ? await prisma.brand.update({
          where: { slug },
          data: {
            logoUrl: logoUrl ?? existing.logoUrl,
            categories: { set: brand.categories.map((c) => ({ id: categoryIds.get(c)! })) },
          },
        })
      : await prisma.brand.create({
          data: {
            name: brand.name,
            slug,
            logoUrl,
            categories: { connect: brand.categories.map((c) => ({ id: categoryIds.get(c)! })) },
          },
        });
    brandIds.set(brand.name, record.id);
    console.log(`  ✓ ${brand.name}`);
  }

  console.log('--- Products (downloading + uploading images) ---');
  for (const p of PRODUCTS) {
    const slug = slugify(p.name);
    const existing = await prisma.product.findUnique({ where: { slug } });
    if (existing) {
      console.log(`  - ${p.name} already exists, skipping`);
      continue;
    }

    const product = await prisma.product.create({
      data: {
        name: p.name,
        slug,
        price: p.price,
        stock: 50,
        brandId: brandIds.get(p.brand),
        categoryId: categoryIds.get(p.category),
        flavor: p.flavor,
        nicotineStrengthMg: p.nicotineStrengthMg,
      },
    });

    try {
      const uploadedUrl = await uploadImage(p.imageUrl, 'products');
      await prisma.productImage.create({
        data: { productId: product.id, url: uploadedUrl, position: 0 },
      });
      console.log(`  ✓ ${p.name}`);
    } catch (err) {
      console.warn(`  ! ${p.name} created, but image upload failed: ${(err as Error).message}`);
    }
  }

  console.log('\nDone.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
