-- AlterTable
ALTER TABLE "comments" ADD COLUMN "page_id" TEXT;

-- DropIndex
DROP INDEX "comments_site_id_idx";

-- CreateIndex
CREATE INDEX "comments_site_id_page_id_idx" ON "comments"("site_id", "page_id");
