// One-time backfill: sets iceType on every existing product that doesn't
// already have one set, based on whether "ice" appears in its flavor name.
// Products with no flavor at all (hardware like batteries, pod devices,
// empty pods) are left untouched rather than guessed at.
//
// Run from apps/api:
//   npx ts-node prisma/backfill-ice-type.ts
//
// Safe to re-run: only touches products where iceType is currently unset.

import * as fs from 'fs';
import * as path from 'path';
import { PrismaClient } from '@prisma/client';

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

async function main() {
  const products = await prisma.product.findMany({
    where: { iceType: null },
    select: { id: true, name: true, flavor: true },
  });

  let iced = 0;
  let regular = 0;
  let skipped = 0;

  for (const product of products) {
    if (!product.flavor) {
      skipped++;
      continue;
    }

    const isIce = /ice/i.test(product.flavor);
    await prisma.product.update({
      where: { id: product.id },
      data: { iceType: isIce ? 'ICE' : 'REGULAR' },
    });

    if (isIce) {
      iced++;
      console.log(`  ❄ ICE      ${product.name} (${product.flavor})`);
    } else {
      regular++;
      console.log(`    REGULAR  ${product.name} (${product.flavor})`);
    }
  }

  console.log(`\nDone. ${iced} tagged ICE, ${regular} tagged REGULAR, ${skipped} skipped (no flavor).`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
