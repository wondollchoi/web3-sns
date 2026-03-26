/*
  Warnings:

  - You are about to drop the column `token_id` on the `comments` table. All the data in the column will be lost.
  - You are about to drop the column `user_address` on the `comments` table. All the data in the column will be lost.
  - You are about to drop the column `creator_address` on the `creator_royalty_earnings` table. All the data in the column will be lost.
  - You are about to drop the column `user_address` on the `feed_cache` table. All the data in the column will be lost.
  - You are about to drop the column `follower_address` on the `follows` table. All the data in the column will be lost.
  - You are about to drop the column `following_address` on the `follows` table. All the data in the column will be lost.
  - You are about to drop the column `actor_address` on the `notifications` table. All the data in the column will be lost.
  - You are about to drop the column `related_token_id` on the `notifications` table. All the data in the column will be lost.
  - You are about to drop the column `user_address` on the `notifications` table. All the data in the column will be lost.
  - You are about to drop the column `creator_address` on the `post_ad_revenue` table. All the data in the column will be lost.
  - You are about to drop the column `owner_address` on the `post_ad_revenue` table. All the data in the column will be lost.
  - You are about to drop the column `token_id` on the `post_ad_revenue` table. All the data in the column will be lost.
  - You are about to drop the column `owner_address` on the `post_investment_analysis` table. All the data in the column will be lost.
  - You are about to drop the column `token_id` on the `post_investment_analysis` table. All the data in the column will be lost.
  - You are about to drop the column `token_id` on the `post_likes` table. All the data in the column will be lost.
  - You are about to drop the column `user_address` on the `post_likes` table. All the data in the column will be lost.
  - You are about to drop the column `token_id` on the `post_price_history` table. All the data in the column will be lost.
  - You are about to drop the column `buyer_address` on the `post_secondary_trades` table. All the data in the column will be lost.
  - You are about to drop the column `creator_address` on the `post_secondary_trades` table. All the data in the column will be lost.
  - You are about to drop the column `seller_address` on the `post_secondary_trades` table. All the data in the column will be lost.
  - You are about to drop the column `token_id` on the `post_secondary_trades` table. All the data in the column will be lost.
  - The primary key for the `posts` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `creator_address` on the `posts` table. All the data in the column will be lost.
  - You are about to drop the column `current_owner` on the `posts` table. All the data in the column will be lost.
  - You are about to alter the column `price` on the `posts` table. The data in that column could be lost. The data in that column will be cast from `Decimal(65,0)` to `Decimal(65,8)`.
  - You are about to drop the column `related_token_id` on the `pst_transactions` table. All the data in the column will be lost.
  - You are about to drop the column `user_address` on the `pst_transactions` table. All the data in the column will be lost.
  - You are about to drop the column `reporter_address` on the `reports` table. All the data in the column will be lost.
  - You are about to drop the column `target_address` on the `reports` table. All the data in the column will be lost.
  - You are about to drop the column `token_id` on the `reports` table. All the data in the column will be lost.
  - The primary key for the `users` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `token_id` on the `view_logs` table. All the data in the column will be lost.
  - You are about to drop the column `user_address` on the `view_logs` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[creator_id,period_type,period_date]` on the table `creator_royalty_earnings` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[follower_id,following_id]` on the table `follows` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[post_id,date]` on the table `post_ad_revenue` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[post_id,owner_id,purchase_date]` on the table `post_investment_analysis` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[user_id,post_id]` on the table `post_likes` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[token_id]` on the table `posts` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[kakao_id]` on the table `users` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[google_id]` on the table `users` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[naver_id]` on the table `users` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[apple_id]` on the table `users` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[email]` on the table `users` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[phone_number]` on the table `users` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[wallet_address]` on the table `users` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `post_id` to the `comments` table without a default value. This is not possible if the table is not empty.
  - Added the required column `user_id` to the `comments` table without a default value. This is not possible if the table is not empty.
  - Added the required column `creator_id` to the `creator_royalty_earnings` table without a default value. This is not possible if the table is not empty.
  - Added the required column `user_id` to the `feed_cache` table without a default value. This is not possible if the table is not empty.
  - Added the required column `follower_id` to the `follows` table without a default value. This is not possible if the table is not empty.
  - Added the required column `following_id` to the `follows` table without a default value. This is not possible if the table is not empty.
  - Added the required column `user_id` to the `notifications` table without a default value. This is not possible if the table is not empty.
  - Added the required column `creator_id` to the `post_ad_revenue` table without a default value. This is not possible if the table is not empty.
  - Added the required column `owner_id` to the `post_ad_revenue` table without a default value. This is not possible if the table is not empty.
  - Added the required column `post_id` to the `post_ad_revenue` table without a default value. This is not possible if the table is not empty.
  - Added the required column `owner_id` to the `post_investment_analysis` table without a default value. This is not possible if the table is not empty.
  - Added the required column `post_id` to the `post_investment_analysis` table without a default value. This is not possible if the table is not empty.
  - Added the required column `post_id` to the `post_likes` table without a default value. This is not possible if the table is not empty.
  - Added the required column `user_id` to the `post_likes` table without a default value. This is not possible if the table is not empty.
  - Added the required column `post_id` to the `post_price_history` table without a default value. This is not possible if the table is not empty.
  - Added the required column `buyer_id` to the `post_secondary_trades` table without a default value. This is not possible if the table is not empty.
  - Added the required column `creator_id` to the `post_secondary_trades` table without a default value. This is not possible if the table is not empty.
  - Added the required column `post_id` to the `post_secondary_trades` table without a default value. This is not possible if the table is not empty.
  - Added the required column `seller_id` to the `post_secondary_trades` table without a default value. This is not possible if the table is not empty.
  - Added the required column `creator_id` to the `posts` table without a default value. This is not possible if the table is not empty.
  - The required column `id` was added to the `posts` table with a prisma-level default value. This is not possible if the table is not empty. Please add this column as optional, then populate it before making it required.
  - Added the required column `user_id` to the `pst_transactions` table without a default value. This is not possible if the table is not empty.
  - Added the required column `reporter_id` to the `reports` table without a default value. This is not possible if the table is not empty.
  - The required column `id` was added to the `users` table with a prisma-level default value. This is not possible if the table is not empty. Please add this column as optional, then populate it before making it required.
  - Added the required column `post_id` to the `view_logs` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "public"."comments" DROP CONSTRAINT "comments_token_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."comments" DROP CONSTRAINT "comments_user_address_fkey";

-- DropForeignKey
ALTER TABLE "public"."follows" DROP CONSTRAINT "follows_follower_address_fkey";

-- DropForeignKey
ALTER TABLE "public"."follows" DROP CONSTRAINT "follows_following_address_fkey";

-- DropForeignKey
ALTER TABLE "public"."post_ad_revenue" DROP CONSTRAINT "post_ad_revenue_token_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."post_investment_analysis" DROP CONSTRAINT "post_investment_analysis_token_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."post_likes" DROP CONSTRAINT "post_likes_token_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."post_likes" DROP CONSTRAINT "post_likes_user_address_fkey";

-- DropForeignKey
ALTER TABLE "public"."post_price_history" DROP CONSTRAINT "post_price_history_token_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."post_secondary_trades" DROP CONSTRAINT "post_secondary_trades_token_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."posts" DROP CONSTRAINT "posts_creator_address_fkey";

-- DropForeignKey
ALTER TABLE "public"."reports" DROP CONSTRAINT "reports_reporter_address_fkey";

-- DropForeignKey
ALTER TABLE "public"."reports" DROP CONSTRAINT "reports_target_address_fkey";

-- DropForeignKey
ALTER TABLE "public"."reports" DROP CONSTRAINT "reports_token_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."view_logs" DROP CONSTRAINT "view_logs_token_id_fkey";

-- DropIndex
DROP INDEX "public"."comments_token_id_created_at_idx";

-- DropIndex
DROP INDEX "public"."creator_royalty_earnings_creator_address_period_date_idx";

-- DropIndex
DROP INDEX "public"."creator_royalty_earnings_creator_address_period_type_period_key";

-- DropIndex
DROP INDEX "public"."feed_cache_user_address_feed_type_idx";

-- DropIndex
DROP INDEX "public"."follows_follower_address_following_address_key";

-- DropIndex
DROP INDEX "public"."notifications_user_address_is_read_created_at_idx";

-- DropIndex
DROP INDEX "public"."post_ad_revenue_creator_address_date_idx";

-- DropIndex
DROP INDEX "public"."post_ad_revenue_owner_address_date_idx";

-- DropIndex
DROP INDEX "public"."post_ad_revenue_token_id_date_key";

-- DropIndex
DROP INDEX "public"."post_investment_analysis_owner_address_roi_percentage_idx";

-- DropIndex
DROP INDEX "public"."post_investment_analysis_token_id_owner_address_purchase_da_key";

-- DropIndex
DROP INDEX "public"."post_investment_analysis_token_id_purchase_date_idx";

-- DropIndex
DROP INDEX "public"."post_likes_user_address_token_id_key";

-- DropIndex
DROP INDEX "public"."post_price_history_token_id_created_at_idx";

-- DropIndex
DROP INDEX "public"."post_secondary_trades_buyer_address_created_at_idx";

-- DropIndex
DROP INDEX "public"."post_secondary_trades_creator_address_royalty_paid_idx";

-- DropIndex
DROP INDEX "public"."post_secondary_trades_seller_address_created_at_idx";

-- DropIndex
DROP INDEX "public"."post_secondary_trades_token_id_created_at_idx";

-- DropIndex
DROP INDEX "public"."posts_creator_address_idx";

-- DropIndex
DROP INDEX "public"."pst_transactions_related_token_id_idx";

-- DropIndex
DROP INDEX "public"."pst_transactions_user_address_created_at_idx";

-- DropIndex
DROP INDEX "public"."view_logs_token_id_viewed_at_idx";

-- DropIndex
DROP INDEX "public"."view_logs_user_address_viewed_at_idx";

-- AlterTable
ALTER TABLE "comments" DROP COLUMN "token_id",
DROP COLUMN "user_address",
ADD COLUMN     "post_id" TEXT NOT NULL,
ADD COLUMN     "user_id" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "creator_royalty_earnings" DROP COLUMN "creator_address",
ADD COLUMN     "creator_id" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "feed_cache" DROP COLUMN "user_address",
ADD COLUMN     "user_id" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "follows" DROP COLUMN "follower_address",
DROP COLUMN "following_address",
ADD COLUMN     "follower_id" TEXT NOT NULL,
ADD COLUMN     "following_id" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "notifications" DROP COLUMN "actor_address",
DROP COLUMN "related_token_id",
DROP COLUMN "user_address",
ADD COLUMN     "actor_id" TEXT,
ADD COLUMN     "related_post_id" TEXT,
ADD COLUMN     "user_id" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "post_ad_revenue" DROP COLUMN "creator_address",
DROP COLUMN "owner_address",
DROP COLUMN "token_id",
ADD COLUMN     "creator_id" TEXT NOT NULL,
ADD COLUMN     "owner_id" TEXT NOT NULL,
ADD COLUMN     "post_id" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "post_investment_analysis" DROP COLUMN "owner_address",
DROP COLUMN "token_id",
ADD COLUMN     "owner_id" TEXT NOT NULL,
ADD COLUMN     "post_id" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "post_likes" DROP COLUMN "token_id",
DROP COLUMN "user_address",
ADD COLUMN     "post_id" TEXT NOT NULL,
ADD COLUMN     "user_id" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "post_price_history" DROP COLUMN "token_id",
ADD COLUMN     "post_id" TEXT NOT NULL,
ALTER COLUMN "triggered_by_user" SET DATA TYPE TEXT;

-- AlterTable
ALTER TABLE "post_secondary_trades" DROP COLUMN "buyer_address",
DROP COLUMN "creator_address",
DROP COLUMN "seller_address",
DROP COLUMN "token_id",
ADD COLUMN     "buyer_id" TEXT NOT NULL,
ADD COLUMN     "creator_id" TEXT NOT NULL,
ADD COLUMN     "post_id" TEXT NOT NULL,
ADD COLUMN     "seller_id" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "posts" DROP CONSTRAINT "posts_pkey",
DROP COLUMN "creator_address",
DROP COLUMN "current_owner",
ADD COLUMN     "creator_id" TEXT NOT NULL,
ADD COLUMN     "current_owner_id" TEXT,
ADD COLUMN     "id" TEXT NOT NULL,
ALTER COLUMN "token_id" DROP NOT NULL,
ALTER COLUMN "price" SET DATA TYPE DECIMAL(65,8),
ADD CONSTRAINT "posts_pkey" PRIMARY KEY ("id");

-- AlterTable
ALTER TABLE "pst_transactions" DROP COLUMN "related_token_id",
DROP COLUMN "user_address",
ADD COLUMN     "related_post_id" TEXT,
ADD COLUMN     "user_id" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "reports" DROP COLUMN "reporter_address",
DROP COLUMN "target_address",
DROP COLUMN "token_id",
ADD COLUMN     "post_id" TEXT,
ADD COLUMN     "reporter_id" TEXT NOT NULL,
ADD COLUMN     "target_id" TEXT,
ALTER COLUMN "resolved_by" SET DATA TYPE TEXT;

-- AlterTable
ALTER TABLE "users" DROP CONSTRAINT "users_pkey",
ADD COLUMN     "apple_id" VARCHAR(100),
ADD COLUMN     "battle_wins" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "email" VARCHAR(255),
ADD COLUMN     "google_id" VARCHAR(100),
ADD COLUMN     "id" TEXT NOT NULL,
ADD COLUMN     "kakao_id" VARCHAR(100),
ADD COLUMN     "marketing_agreed" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "naver_id" VARCHAR(100),
ADD COLUMN     "password_hash" VARCHAR(255),
ADD COLUMN     "phone_number" VARCHAR(20),
ADD COLUMN     "phone_verified" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "phone_verified_at" TIMESTAMP(3),
ADD COLUMN     "points_balance" DECIMAL(10,2) NOT NULL DEFAULT 0,
ADD COLUMN     "privacy_agreed_at" TIMESTAMP(3),
ADD COLUMN     "pst_balance" DECIMAL(65,0) NOT NULL DEFAULT 0,
ADD COLUMN     "street_dance_styles" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "terms_agreed_at" TIMESTAMP(3),
ADD COLUMN     "total_earnings" DECIMAL(10,2) NOT NULL DEFAULT 0,
ADD COLUMN     "usdc_balance" DECIMAL(65,0) NOT NULL DEFAULT 0,
ALTER COLUMN "wallet_address" DROP NOT NULL,
ADD CONSTRAINT "users_pkey" PRIMARY KEY ("id");

-- AlterTable
ALTER TABLE "view_logs" DROP COLUMN "token_id",
DROP COLUMN "user_address",
ADD COLUMN     "post_id" TEXT NOT NULL,
ADD COLUMN     "user_id" TEXT;

-- CreateTable
CREATE TABLE "bookmarks" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "post_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "bookmarks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sms_verifications" (
    "id" TEXT NOT NULL,
    "phone_number" VARCHAR(20) NOT NULL,
    "code" VARCHAR(6) NOT NULL,
    "is_verified" BOOLEAN NOT NULL DEFAULT false,
    "expires_at" TIMESTAMP(3) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "verified_at" TIMESTAMP(3),
    "attempt_count" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "sms_verifications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "battles" (
    "id" TEXT NOT NULL,
    "week_number" INTEGER NOT NULL,
    "title" VARCHAR(200) NOT NULL,
    "description" TEXT,
    "start_date" TIMESTAMP(3) NOT NULL,
    "end_date" TIMESTAMP(3) NOT NULL,
    "voting_start" TIMESTAMP(3) NOT NULL,
    "voting_end" TIMESTAMP(3) NOT NULL,
    "status" VARCHAR(20) NOT NULL DEFAULT 'upcoming',
    "entry_fee" INTEGER NOT NULL DEFAULT 5000,
    "prize_1st" INTEGER NOT NULL DEFAULT 100000,
    "prize_2nd" INTEGER NOT NULL DEFAULT 50000,
    "prize_3rd" INTEGER NOT NULL DEFAULT 30000,
    "total_participants" INTEGER NOT NULL DEFAULT 0,
    "total_votes" INTEGER NOT NULL DEFAULT 0,
    "total_prize_pool" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "battles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "battle_participants" (
    "id" TEXT NOT NULL,
    "battle_id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "video_url" TEXT NOT NULL,
    "thumbnail_url" TEXT NOT NULL,
    "title" VARCHAR(200),
    "description" TEXT,
    "duration" INTEGER,
    "entry_fee_paid" INTEGER NOT NULL DEFAULT 5000,
    "like_count" INTEGER NOT NULL DEFAULT 0,
    "pass_count" INTEGER NOT NULL DEFAULT 0,
    "total_votes" INTEGER NOT NULL DEFAULT 0,
    "rank" INTEGER,
    "prize_amount" INTEGER NOT NULL DEFAULT 0,
    "prize_paid" BOOLEAN NOT NULL DEFAULT false,
    "prize_paid_at" TIMESTAMP(3),
    "status" VARCHAR(20) NOT NULL DEFAULT 'active',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "battle_participants_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "battle_votes" (
    "id" TEXT NOT NULL,
    "battle_id" TEXT NOT NULL,
    "participant_id" TEXT NOT NULL,
    "voter_id" TEXT NOT NULL,
    "vote_type" VARCHAR(10) NOT NULL,
    "bonus_earned" INTEGER NOT NULL DEFAULT 500,
    "bonus_paid" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "battle_votes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "point_transactions" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "type" VARCHAR(50) NOT NULL,
    "amount" INTEGER NOT NULL,
    "description" TEXT NOT NULL,
    "related_battle_id" TEXT,
    "related_participant_id" TEXT,
    "related_withdrawal_id" TEXT,
    "balance_before" INTEGER NOT NULL,
    "balance_after" INTEGER NOT NULL,
    "status" VARCHAR(20) NOT NULL DEFAULT 'completed',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "point_transactions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "withdrawals" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "amount" INTEGER NOT NULL,
    "fee" INTEGER NOT NULL,
    "actual_amount" INTEGER NOT NULL,
    "bank_name" VARCHAR(100) NOT NULL,
    "account_number" VARCHAR(100) NOT NULL,
    "account_holder" VARCHAR(100) NOT NULL,
    "status" VARCHAR(20) NOT NULL DEFAULT 'pending',
    "admin_note" TEXT,
    "processed_by" TEXT,
    "processed_at" TIMESTAMP(3),
    "transaction_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "withdrawals_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "hashtag_stats" (
    "id" TEXT NOT NULL,
    "tag" VARCHAR(100) NOT NULL,
    "post_count" INTEGER NOT NULL DEFAULT 0,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "hashtag_stats_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "bookmarks_user_id_post_id_key" ON "bookmarks"("user_id", "post_id");

-- CreateIndex
CREATE INDEX "sms_verifications_phone_number_created_at_idx" ON "sms_verifications"("phone_number", "created_at");

-- CreateIndex
CREATE INDEX "sms_verifications_expires_at_idx" ON "sms_verifications"("expires_at");

-- CreateIndex
CREATE UNIQUE INDEX "battles_week_number_key" ON "battles"("week_number");

-- CreateIndex
CREATE INDEX "battles_status_voting_start_idx" ON "battles"("status", "voting_start");

-- CreateIndex
CREATE INDEX "battles_week_number_idx" ON "battles"("week_number");

-- CreateIndex
CREATE INDEX "battle_participants_battle_id_like_count_idx" ON "battle_participants"("battle_id", "like_count");

-- CreateIndex
CREATE INDEX "battle_participants_user_id_created_at_idx" ON "battle_participants"("user_id", "created_at");

-- CreateIndex
CREATE INDEX "battle_participants_battle_id_user_id_idx" ON "battle_participants"("battle_id", "user_id");

-- CreateIndex
CREATE INDEX "battle_votes_voter_id_battle_id_idx" ON "battle_votes"("voter_id", "battle_id");

-- CreateIndex
CREATE INDEX "battle_votes_participant_id_vote_type_idx" ON "battle_votes"("participant_id", "vote_type");

-- CreateIndex
CREATE UNIQUE INDEX "battle_votes_battle_id_participant_id_voter_id_key" ON "battle_votes"("battle_id", "participant_id", "voter_id");

-- CreateIndex
CREATE INDEX "point_transactions_user_id_created_at_idx" ON "point_transactions"("user_id", "created_at");

-- CreateIndex
CREATE INDEX "point_transactions_type_created_at_idx" ON "point_transactions"("type", "created_at");

-- CreateIndex
CREATE INDEX "point_transactions_status_idx" ON "point_transactions"("status");

-- CreateIndex
CREATE INDEX "withdrawals_user_id_created_at_idx" ON "withdrawals"("user_id", "created_at");

-- CreateIndex
CREATE INDEX "withdrawals_status_created_at_idx" ON "withdrawals"("status", "created_at");

-- CreateIndex
CREATE UNIQUE INDEX "hashtag_stats_tag_key" ON "hashtag_stats"("tag");

-- CreateIndex
CREATE INDEX "hashtag_stats_post_count_idx" ON "hashtag_stats"("post_count");

-- CreateIndex
CREATE INDEX "comments_post_id_created_at_idx" ON "comments"("post_id", "created_at");

-- CreateIndex
CREATE INDEX "creator_royalty_earnings_creator_id_period_date_idx" ON "creator_royalty_earnings"("creator_id", "period_date");

-- CreateIndex
CREATE UNIQUE INDEX "creator_royalty_earnings_creator_id_period_type_period_date_key" ON "creator_royalty_earnings"("creator_id", "period_type", "period_date");

-- CreateIndex
CREATE INDEX "feed_cache_user_id_feed_type_idx" ON "feed_cache"("user_id", "feed_type");

-- CreateIndex
CREATE UNIQUE INDEX "follows_follower_id_following_id_key" ON "follows"("follower_id", "following_id");

-- CreateIndex
CREATE INDEX "notifications_user_id_is_read_created_at_idx" ON "notifications"("user_id", "is_read", "created_at");

-- CreateIndex
CREATE INDEX "post_ad_revenue_owner_id_date_idx" ON "post_ad_revenue"("owner_id", "date");

-- CreateIndex
CREATE INDEX "post_ad_revenue_creator_id_date_idx" ON "post_ad_revenue"("creator_id", "date");

-- CreateIndex
CREATE UNIQUE INDEX "post_ad_revenue_post_id_date_key" ON "post_ad_revenue"("post_id", "date");

-- CreateIndex
CREATE INDEX "post_investment_analysis_owner_id_roi_percentage_idx" ON "post_investment_analysis"("owner_id", "roi_percentage");

-- CreateIndex
CREATE INDEX "post_investment_analysis_post_id_purchase_date_idx" ON "post_investment_analysis"("post_id", "purchase_date");

-- CreateIndex
CREATE UNIQUE INDEX "post_investment_analysis_post_id_owner_id_purchase_date_key" ON "post_investment_analysis"("post_id", "owner_id", "purchase_date");

-- CreateIndex
CREATE UNIQUE INDEX "post_likes_user_id_post_id_key" ON "post_likes"("user_id", "post_id");

-- CreateIndex
CREATE INDEX "post_price_history_post_id_created_at_idx" ON "post_price_history"("post_id", "created_at");

-- CreateIndex
CREATE INDEX "post_secondary_trades_post_id_created_at_idx" ON "post_secondary_trades"("post_id", "created_at");

-- CreateIndex
CREATE INDEX "post_secondary_trades_seller_id_created_at_idx" ON "post_secondary_trades"("seller_id", "created_at");

-- CreateIndex
CREATE INDEX "post_secondary_trades_buyer_id_created_at_idx" ON "post_secondary_trades"("buyer_id", "created_at");

-- CreateIndex
CREATE INDEX "post_secondary_trades_creator_id_royalty_paid_idx" ON "post_secondary_trades"("creator_id", "royalty_paid");

-- CreateIndex
CREATE UNIQUE INDEX "posts_token_id_key" ON "posts"("token_id");

-- CreateIndex
CREATE INDEX "posts_creator_id_idx" ON "posts"("creator_id");

-- CreateIndex
CREATE INDEX "pst_transactions_user_id_created_at_idx" ON "pst_transactions"("user_id", "created_at");

-- CreateIndex
CREATE INDEX "pst_transactions_related_post_id_idx" ON "pst_transactions"("related_post_id");

-- CreateIndex
CREATE UNIQUE INDEX "users_kakao_id_key" ON "users"("kakao_id");

-- CreateIndex
CREATE UNIQUE INDEX "users_google_id_key" ON "users"("google_id");

-- CreateIndex
CREATE UNIQUE INDEX "users_naver_id_key" ON "users"("naver_id");

-- CreateIndex
CREATE UNIQUE INDEX "users_apple_id_key" ON "users"("apple_id");

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "users_phone_number_key" ON "users"("phone_number");

-- CreateIndex
CREATE UNIQUE INDEX "users_wallet_address_key" ON "users"("wallet_address");

-- CreateIndex
CREATE INDEX "view_logs_post_id_viewed_at_idx" ON "view_logs"("post_id", "viewed_at");

-- CreateIndex
CREATE INDEX "view_logs_user_id_viewed_at_idx" ON "view_logs"("user_id", "viewed_at");

-- AddForeignKey
ALTER TABLE "posts" ADD CONSTRAINT "posts_creator_id_fkey" FOREIGN KEY ("creator_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "follows" ADD CONSTRAINT "follows_follower_id_fkey" FOREIGN KEY ("follower_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "follows" ADD CONSTRAINT "follows_following_id_fkey" FOREIGN KEY ("following_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "post_likes" ADD CONSTRAINT "post_likes_post_id_fkey" FOREIGN KEY ("post_id") REFERENCES "posts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "post_likes" ADD CONSTRAINT "post_likes_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bookmarks" ADD CONSTRAINT "bookmarks_post_id_fkey" FOREIGN KEY ("post_id") REFERENCES "posts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bookmarks" ADD CONSTRAINT "bookmarks_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "comments" ADD CONSTRAINT "comments_post_id_fkey" FOREIGN KEY ("post_id") REFERENCES "posts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "comments" ADD CONSTRAINT "comments_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "view_logs" ADD CONSTRAINT "view_logs_post_id_fkey" FOREIGN KEY ("post_id") REFERENCES "posts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reports" ADD CONSTRAINT "reports_reporter_id_fkey" FOREIGN KEY ("reporter_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reports" ADD CONSTRAINT "reports_target_id_fkey" FOREIGN KEY ("target_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reports" ADD CONSTRAINT "reports_post_id_fkey" FOREIGN KEY ("post_id") REFERENCES "posts"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "post_price_history" ADD CONSTRAINT "post_price_history_post_id_fkey" FOREIGN KEY ("post_id") REFERENCES "posts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "post_ad_revenue" ADD CONSTRAINT "post_ad_revenue_post_id_fkey" FOREIGN KEY ("post_id") REFERENCES "posts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "post_secondary_trades" ADD CONSTRAINT "post_secondary_trades_post_id_fkey" FOREIGN KEY ("post_id") REFERENCES "posts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "post_investment_analysis" ADD CONSTRAINT "post_investment_analysis_post_id_fkey" FOREIGN KEY ("post_id") REFERENCES "posts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "battle_participants" ADD CONSTRAINT "battle_participants_battle_id_fkey" FOREIGN KEY ("battle_id") REFERENCES "battles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "battle_participants" ADD CONSTRAINT "battle_participants_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "battle_votes" ADD CONSTRAINT "battle_votes_battle_id_fkey" FOREIGN KEY ("battle_id") REFERENCES "battles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "battle_votes" ADD CONSTRAINT "battle_votes_participant_id_fkey" FOREIGN KEY ("participant_id") REFERENCES "battle_participants"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "battle_votes" ADD CONSTRAINT "battle_votes_voter_id_fkey" FOREIGN KEY ("voter_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "point_transactions" ADD CONSTRAINT "point_transactions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "withdrawals" ADD CONSTRAINT "withdrawals_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
