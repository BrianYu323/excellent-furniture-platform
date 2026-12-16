-- AlterTable
ALTER TABLE "products"
  ALTER COLUMN "description_en" DROP NOT NULL,
  ADD COLUMN "height_mm" INTEGER,
  ADD COLUMN "length_mm" INTEGER,
  ADD COLUMN "width_mm" INTEGER,
  ADD COLUMN "cover_image_key" TEXT;

-- AlterTable
ALTER TABLE "case_studies"
  ALTER COLUMN "summary_en" DROP NOT NULL,
  DROP COLUMN "completed_at",
  ADD COLUMN "location_region" TEXT,
  ADD COLUMN "location_district" TEXT,
  ADD COLUMN "cover_image_key" TEXT;
