-- CreateEnum
CREATE TYPE "IceType" AS ENUM ('ICE', 'REGULAR');

-- AlterTable
ALTER TABLE "products" ADD COLUMN     "brand" TEXT,
ADD COLUMN     "flavor" TEXT,
ADD COLUMN     "iceType" "IceType",
ADD COLUMN     "nicotineStrengthMg" INTEGER,
ADD COLUMN     "puffCount" INTEGER;
