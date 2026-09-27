/*
  Warnings:

  - You are about to drop the column `couponId` on the `orders` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "orders" DROP CONSTRAINT "orders_couponId_fkey";

-- AlterTable
ALTER TABLE "coupons" ADD COLUMN     "orderId" TEXT;

-- AlterTable
ALTER TABLE "orders" DROP COLUMN "couponId";

-- AddForeignKey
ALTER TABLE "coupons" ADD CONSTRAINT "coupons_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "orders"("id") ON DELETE SET NULL ON UPDATE CASCADE;
