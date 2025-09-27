-- AlterTable
ALTER TABLE "public"."posts" ADD COLUMN     "hashtags" TEXT[] DEFAULT ARRAY[]::TEXT[];
