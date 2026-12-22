/*
  Warnings:

  - A unique constraint covering the columns `[tableCode]` on the table `Table` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "Table" ADD COLUMN     "tableCode" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Table_tableCode_key" ON "Table"("tableCode");
