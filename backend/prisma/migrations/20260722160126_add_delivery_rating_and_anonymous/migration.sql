-- AlterTable
ALTER TABLE "Rating" ADD COLUMN     "deliveryRating" INTEGER,
ADD COLUMN     "isAnonymous" BOOLEAN NOT NULL DEFAULT false;
