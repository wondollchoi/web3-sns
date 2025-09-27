-- CreateTable
CREATE TABLE "public"."users" (
    "wallet_address" VARCHAR(42) NOT NULL,
    "nickname" VARCHAR(50) NOT NULL,
    "display_name" VARCHAR(100),
    "bio" TEXT,
    "profile_image" TEXT,
    "cover_image" TEXT,
    "is_verified" BOOLEAN NOT NULL DEFAULT false,
    "is_admin" BOOLEAN NOT NULL DEFAULT false,
    "reputation" INTEGER NOT NULL DEFAULT 50,
    "followers_count" INTEGER NOT NULL DEFAULT 0,
    "following_count" INTEGER NOT NULL DEFAULT 0,
    "posts_count" INTEGER NOT NULL DEFAULT 0,
    "is_public" BOOLEAN NOT NULL DEFAULT true,
    "allow_dm" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "last_active_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "users_pkey" PRIMARY KEY ("wallet_address")
);

-- CreateTable
CREATE TABLE "public"."posts" (
    "token_id" BIGINT NOT NULL,
    "creator_address" VARCHAR(42) NOT NULL,
    "current_owner" VARCHAR(42) NOT NULL,
    "title" VARCHAR(200) NOT NULL,
    "description" TEXT,
    "content_type" VARCHAR(20) NOT NULL,
    "ipfs_hash" VARCHAR(100) NOT NULL,
    "metadata_uri" TEXT NOT NULL,
    "price" BIGINT,
    "is_for_sale" BOOLEAN NOT NULL DEFAULT false,
    "total_supply" INTEGER NOT NULL DEFAULT 1,
    "view_count" INTEGER NOT NULL DEFAULT 0,
    "like_count" INTEGER NOT NULL DEFAULT 0,
    "comment_count" INTEGER NOT NULL DEFAULT 0,
    "share_count" INTEGER NOT NULL DEFAULT 0,
    "quality_score" DOUBLE PRECISION NOT NULL DEFAULT 0.5,
    "engagement_rate" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "moderation_status" TEXT NOT NULL DEFAULT 'active',
    "moderation_reason" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "posts_pkey" PRIMARY KEY ("token_id")
);

-- CreateTable
CREATE TABLE "public"."follows" (
    "id" TEXT NOT NULL,
    "follower_address" VARCHAR(42) NOT NULL,
    "following_address" VARCHAR(42) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "follows_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."post_likes" (
    "id" TEXT NOT NULL,
    "user_address" VARCHAR(42) NOT NULL,
    "token_id" BIGINT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "post_likes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."comments" (
    "id" TEXT NOT NULL,
    "user_address" VARCHAR(42) NOT NULL,
    "token_id" BIGINT NOT NULL,
    "parent_id" TEXT,
    "content" TEXT NOT NULL,
    "like_count" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "comments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."view_logs" (
    "id" TEXT NOT NULL,
    "user_address" VARCHAR(42),
    "token_id" BIGINT NOT NULL,
    "ip_address" VARCHAR(45),
    "user_agent" TEXT,
    "viewed_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "view_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."reports" (
    "id" TEXT NOT NULL,
    "reporter_address" VARCHAR(42) NOT NULL,
    "target_address" VARCHAR(42),
    "token_id" BIGINT,
    "reason" VARCHAR(50) NOT NULL,
    "details" TEXT,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "admin_notes" TEXT,
    "resolved_by" VARCHAR(42),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "resolved_at" TIMESTAMP(3),

    CONSTRAINT "reports_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."feed_cache" (
    "id" TEXT NOT NULL,
    "user_address" VARCHAR(42) NOT NULL,
    "feed_type" VARCHAR(20) NOT NULL,
    "post_ids" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expires_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "feed_cache_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."post_price_history" (
    "id" TEXT NOT NULL,
    "token_id" BIGINT NOT NULL,
    "price_usdc" BIGINT NOT NULL,
    "price_pst" BIGINT NOT NULL,
    "trade_volume_24h" BIGINT NOT NULL DEFAULT 0,
    "market_cap" BIGINT NOT NULL DEFAULT 0,
    "price_change_reason" VARCHAR(50) NOT NULL,
    "triggered_by_user" VARCHAR(42),
    "engagement_score" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "quality_multiplier" DOUBLE PRECISION NOT NULL DEFAULT 1.0,
    "time_decay_factor" DOUBLE PRECISION NOT NULL DEFAULT 1.0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "post_price_history_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."post_ad_revenue" (
    "id" TEXT NOT NULL,
    "token_id" BIGINT NOT NULL,
    "owner_address" VARCHAR(42) NOT NULL,
    "creator_address" VARCHAR(42) NOT NULL,
    "date" DATE NOT NULL,
    "views_count" INTEGER NOT NULL,
    "total_revenue_pst" BIGINT NOT NULL,
    "revenue_usdc_equivalent" BIGINT NOT NULL,
    "cpm_rate" DOUBLE PRECISION NOT NULL,
    "engagement_bonus" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "quality_bonus" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "creator_share_pst" BIGINT NOT NULL,
    "owner_share_pst" BIGINT NOT NULL,
    "network_share_pst" BIGINT NOT NULL,
    "creator_claimed" BOOLEAN NOT NULL DEFAULT false,
    "owner_claimed" BOOLEAN NOT NULL DEFAULT false,
    "network_claimed" BOOLEAN NOT NULL DEFAULT false,
    "creator_claimed_at" TIMESTAMP(3),
    "owner_claimed_at" TIMESTAMP(3),
    "network_claimed_at" TIMESTAMP(3),
    "creator_tx_hash" VARCHAR(66),
    "owner_tx_hash" VARCHAR(66),
    "network_tx_hash" VARCHAR(66),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "post_ad_revenue_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."pst_transactions" (
    "id" TEXT NOT NULL,
    "user_address" VARCHAR(42) NOT NULL,
    "transaction_type" VARCHAR(20) NOT NULL,
    "pst_amount" BIGINT NOT NULL,
    "usdc_amount" BIGINT NOT NULL,
    "exchange_rate" DOUBLE PRECISION NOT NULL,
    "fee_pst" BIGINT NOT NULL DEFAULT 0,
    "fee_usdc" BIGINT NOT NULL DEFAULT 0,
    "related_token_id" BIGINT,
    "related_action" VARCHAR(50),
    "tx_hash" VARCHAR(66),
    "block_number" BIGINT,
    "gas_used" BIGINT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pst_transactions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."post_secondary_trades" (
    "id" TEXT NOT NULL,
    "token_id" BIGINT NOT NULL,
    "seller_address" VARCHAR(42) NOT NULL,
    "buyer_address" VARCHAR(42) NOT NULL,
    "creator_address" VARCHAR(42) NOT NULL,
    "total_price" BIGINT NOT NULL,
    "seller_revenue" BIGINT NOT NULL,
    "creator_royalty" BIGINT NOT NULL,
    "network_fee" BIGINT NOT NULL,
    "payment_method" VARCHAR(20) NOT NULL,
    "pst_amount" BIGINT,
    "usdc_amount" BIGINT,
    "exchange_rate" DOUBLE PRECISION,
    "seller_paid" BOOLEAN NOT NULL DEFAULT false,
    "royalty_paid" BOOLEAN NOT NULL DEFAULT false,
    "network_paid" BOOLEAN NOT NULL DEFAULT false,
    "seller_paid_at" TIMESTAMP(3),
    "royalty_paid_at" TIMESTAMP(3),
    "network_paid_at" TIMESTAMP(3),
    "seller_tx_hash" VARCHAR(66),
    "royalty_tx_hash" VARCHAR(66),
    "network_tx_hash" VARCHAR(66),
    "trade_tx_hash" VARCHAR(66),
    "block_number" BIGINT,
    "gas_fee" BIGINT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "post_secondary_trades_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."creator_royalty_earnings" (
    "id" TEXT NOT NULL,
    "creator_address" VARCHAR(42) NOT NULL,
    "period_type" VARCHAR(10) NOT NULL,
    "period_date" DATE NOT NULL,
    "ad_revenue_pst" BIGINT NOT NULL DEFAULT 0,
    "ad_revenue_count" INTEGER NOT NULL DEFAULT 0,
    "royalty_revenue_usdc" BIGINT NOT NULL DEFAULT 0,
    "royalty_count" INTEGER NOT NULL DEFAULT 0,
    "total_revenue_pst" BIGINT NOT NULL DEFAULT 0,
    "total_revenue_usdc" BIGINT NOT NULL DEFAULT 0,
    "total_revenue_usdc_equivalent" BIGINT NOT NULL DEFAULT 0,
    "last_updated" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "creator_royalty_earnings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."post_investment_analysis" (
    "id" TEXT NOT NULL,
    "token_id" BIGINT NOT NULL,
    "owner_address" VARCHAR(42) NOT NULL,
    "purchase_price" BIGINT NOT NULL,
    "purchase_date" TIMESTAMP(3) NOT NULL,
    "purchase_tx_hash" VARCHAR(66),
    "total_ad_revenue" BIGINT NOT NULL DEFAULT 0,
    "unrealized_gain" BIGINT NOT NULL DEFAULT 0,
    "realized_gain" BIGINT NOT NULL DEFAULT 0,
    "roi_percentage" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "holding_period_days" INTEGER NOT NULL DEFAULT 0,
    "daily_yield" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "annualized_return" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "sale_price" BIGINT,
    "sale_date" TIMESTAMP(3),
    "sale_tx_hash" VARCHAR(66),
    "last_calculated" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "is_active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "post_investment_analysis_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."daily_platform_stats" (
    "id" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "pst_total_supply" BIGINT NOT NULL,
    "pst_circulating_supply" BIGINT NOT NULL,
    "pst_burned_today" BIGINT NOT NULL DEFAULT 0,
    "pst_minted_today" BIGINT NOT NULL DEFAULT 0,
    "usdc_volume_24h" BIGINT NOT NULL,
    "usdc_liquidity_pool" BIGINT NOT NULL,
    "active_users_24h" INTEGER NOT NULL,
    "new_users_24h" INTEGER NOT NULL,
    "posts_created_24h" INTEGER NOT NULL,
    "nft_trades_24h" INTEGER NOT NULL,
    "total_ad_revenue_24h" BIGINT NOT NULL,
    "pst_usdc_rate_open" DOUBLE PRECISION NOT NULL,
    "pst_usdc_rate_close" DOUBLE PRECISION NOT NULL,
    "pst_usdc_rate_high" DOUBLE PRECISION NOT NULL,
    "pst_usdc_rate_low" DOUBLE PRECISION NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "daily_platform_stats_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."notifications" (
    "id" TEXT NOT NULL,
    "user_address" VARCHAR(42) NOT NULL,
    "actor_address" VARCHAR(42),
    "type" VARCHAR(20) NOT NULL,
    "title" VARCHAR(100) NOT NULL,
    "message" TEXT NOT NULL,
    "related_token_id" BIGINT,
    "amount_pst" BIGINT,
    "amount_usdc" BIGINT,
    "is_read" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notifications_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_nickname_key" ON "public"."users"("nickname");

-- CreateIndex
CREATE INDEX "posts_creator_address_idx" ON "public"."posts"("creator_address");

-- CreateIndex
CREATE INDEX "posts_created_at_idx" ON "public"."posts"("created_at");

-- CreateIndex
CREATE INDEX "posts_quality_score_created_at_idx" ON "public"."posts"("quality_score", "created_at");

-- CreateIndex
CREATE UNIQUE INDEX "follows_follower_address_following_address_key" ON "public"."follows"("follower_address", "following_address");

-- CreateIndex
CREATE UNIQUE INDEX "post_likes_user_address_token_id_key" ON "public"."post_likes"("user_address", "token_id");

-- CreateIndex
CREATE INDEX "comments_token_id_created_at_idx" ON "public"."comments"("token_id", "created_at");

-- CreateIndex
CREATE INDEX "view_logs_token_id_viewed_at_idx" ON "public"."view_logs"("token_id", "viewed_at");

-- CreateIndex
CREATE INDEX "view_logs_user_address_viewed_at_idx" ON "public"."view_logs"("user_address", "viewed_at");

-- CreateIndex
CREATE INDEX "reports_status_created_at_idx" ON "public"."reports"("status", "created_at");

-- CreateIndex
CREATE INDEX "feed_cache_user_address_feed_type_idx" ON "public"."feed_cache"("user_address", "feed_type");

-- CreateIndex
CREATE INDEX "feed_cache_expires_at_idx" ON "public"."feed_cache"("expires_at");

-- CreateIndex
CREATE INDEX "post_price_history_token_id_created_at_idx" ON "public"."post_price_history"("token_id", "created_at");

-- CreateIndex
CREATE INDEX "post_price_history_created_at_idx" ON "public"."post_price_history"("created_at");

-- CreateIndex
CREATE INDEX "post_ad_revenue_owner_address_date_idx" ON "public"."post_ad_revenue"("owner_address", "date");

-- CreateIndex
CREATE INDEX "post_ad_revenue_creator_address_date_idx" ON "public"."post_ad_revenue"("creator_address", "date");

-- CreateIndex
CREATE INDEX "post_ad_revenue_date_creator_claimed_owner_claimed_idx" ON "public"."post_ad_revenue"("date", "creator_claimed", "owner_claimed");

-- CreateIndex
CREATE UNIQUE INDEX "post_ad_revenue_token_id_date_key" ON "public"."post_ad_revenue"("token_id", "date");

-- CreateIndex
CREATE INDEX "pst_transactions_user_address_created_at_idx" ON "public"."pst_transactions"("user_address", "created_at");

-- CreateIndex
CREATE INDEX "pst_transactions_transaction_type_created_at_idx" ON "public"."pst_transactions"("transaction_type", "created_at");

-- CreateIndex
CREATE INDEX "pst_transactions_related_token_id_idx" ON "public"."pst_transactions"("related_token_id");

-- CreateIndex
CREATE INDEX "post_secondary_trades_token_id_created_at_idx" ON "public"."post_secondary_trades"("token_id", "created_at");

-- CreateIndex
CREATE INDEX "post_secondary_trades_seller_address_created_at_idx" ON "public"."post_secondary_trades"("seller_address", "created_at");

-- CreateIndex
CREATE INDEX "post_secondary_trades_buyer_address_created_at_idx" ON "public"."post_secondary_trades"("buyer_address", "created_at");

-- CreateIndex
CREATE INDEX "post_secondary_trades_creator_address_royalty_paid_idx" ON "public"."post_secondary_trades"("creator_address", "royalty_paid");

-- CreateIndex
CREATE INDEX "post_secondary_trades_seller_paid_royalty_paid_network_paid_idx" ON "public"."post_secondary_trades"("seller_paid", "royalty_paid", "network_paid");

-- CreateIndex
CREATE INDEX "creator_royalty_earnings_creator_address_period_date_idx" ON "public"."creator_royalty_earnings"("creator_address", "period_date");

-- CreateIndex
CREATE INDEX "creator_royalty_earnings_period_type_period_date_idx" ON "public"."creator_royalty_earnings"("period_type", "period_date");

-- CreateIndex
CREATE UNIQUE INDEX "creator_royalty_earnings_creator_address_period_type_period_key" ON "public"."creator_royalty_earnings"("creator_address", "period_type", "period_date");

-- CreateIndex
CREATE INDEX "post_investment_analysis_owner_address_roi_percentage_idx" ON "public"."post_investment_analysis"("owner_address", "roi_percentage");

-- CreateIndex
CREATE INDEX "post_investment_analysis_token_id_purchase_date_idx" ON "public"."post_investment_analysis"("token_id", "purchase_date");

-- CreateIndex
CREATE INDEX "post_investment_analysis_is_active_roi_percentage_idx" ON "public"."post_investment_analysis"("is_active", "roi_percentage");

-- CreateIndex
CREATE UNIQUE INDEX "post_investment_analysis_token_id_owner_address_purchase_da_key" ON "public"."post_investment_analysis"("token_id", "owner_address", "purchase_date");

-- CreateIndex
CREATE UNIQUE INDEX "daily_platform_stats_date_key" ON "public"."daily_platform_stats"("date");

-- CreateIndex
CREATE INDEX "daily_platform_stats_date_idx" ON "public"."daily_platform_stats"("date");

-- CreateIndex
CREATE INDEX "notifications_user_address_is_read_created_at_idx" ON "public"."notifications"("user_address", "is_read", "created_at");

-- AddForeignKey
ALTER TABLE "public"."posts" ADD CONSTRAINT "posts_creator_address_fkey" FOREIGN KEY ("creator_address") REFERENCES "public"."users"("wallet_address") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."follows" ADD CONSTRAINT "follows_follower_address_fkey" FOREIGN KEY ("follower_address") REFERENCES "public"."users"("wallet_address") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."follows" ADD CONSTRAINT "follows_following_address_fkey" FOREIGN KEY ("following_address") REFERENCES "public"."users"("wallet_address") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."post_likes" ADD CONSTRAINT "post_likes_user_address_fkey" FOREIGN KEY ("user_address") REFERENCES "public"."users"("wallet_address") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."post_likes" ADD CONSTRAINT "post_likes_token_id_fkey" FOREIGN KEY ("token_id") REFERENCES "public"."posts"("token_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."comments" ADD CONSTRAINT "comments_user_address_fkey" FOREIGN KEY ("user_address") REFERENCES "public"."users"("wallet_address") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."comments" ADD CONSTRAINT "comments_token_id_fkey" FOREIGN KEY ("token_id") REFERENCES "public"."posts"("token_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."comments" ADD CONSTRAINT "comments_parent_id_fkey" FOREIGN KEY ("parent_id") REFERENCES "public"."comments"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."view_logs" ADD CONSTRAINT "view_logs_token_id_fkey" FOREIGN KEY ("token_id") REFERENCES "public"."posts"("token_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."reports" ADD CONSTRAINT "reports_reporter_address_fkey" FOREIGN KEY ("reporter_address") REFERENCES "public"."users"("wallet_address") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."reports" ADD CONSTRAINT "reports_target_address_fkey" FOREIGN KEY ("target_address") REFERENCES "public"."users"("wallet_address") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."reports" ADD CONSTRAINT "reports_token_id_fkey" FOREIGN KEY ("token_id") REFERENCES "public"."posts"("token_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."post_price_history" ADD CONSTRAINT "post_price_history_token_id_fkey" FOREIGN KEY ("token_id") REFERENCES "public"."posts"("token_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."post_ad_revenue" ADD CONSTRAINT "post_ad_revenue_token_id_fkey" FOREIGN KEY ("token_id") REFERENCES "public"."posts"("token_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."post_secondary_trades" ADD CONSTRAINT "post_secondary_trades_token_id_fkey" FOREIGN KEY ("token_id") REFERENCES "public"."posts"("token_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."post_investment_analysis" ADD CONSTRAINT "post_investment_analysis_token_id_fkey" FOREIGN KEY ("token_id") REFERENCES "public"."posts"("token_id") ON DELETE RESTRICT ON UPDATE CASCADE;
