-- ============================================
-- WDB Database Reset Script
-- ============================================
-- 기존 테이블 모두 삭제 (순서 중요 - 외래키 제약 때문)

DROP TABLE IF EXISTS "sms_verifications" CASCADE;
DROP TABLE IF EXISTS "notifications" CASCADE;
DROP TABLE IF EXISTS "daily_platform_stats" CASCADE;
DROP TABLE IF EXISTS "post_investment_analysis" CASCADE;
DROP TABLE IF EXISTS "creator_royalty_earnings" CASCADE;
DROP TABLE IF EXISTS "post_secondary_trades" CASCADE;
DROP TABLE IF EXISTS "pst_transactions" CASCADE;
DROP TABLE IF EXISTS "post_ad_revenue" CASCADE;
DROP TABLE IF EXISTS "post_price_history" CASCADE;
DROP TABLE IF EXISTS "feed_cache" CASCADE;
DROP TABLE IF EXISTS "reports" CASCADE;
DROP TABLE IF EXISTS "view_logs" CASCADE;
DROP TABLE IF EXISTS "comments" CASCADE;
DROP TABLE IF EXISTS "bookmarks" CASCADE;
DROP TABLE IF EXISTS "post_likes" CASCADE;
DROP TABLE IF EXISTS "follows" CASCADE;
DROP TABLE IF EXISTS "posts" CASCADE;
DROP TABLE IF EXISTS "users" CASCADE;

-- Prisma migration 테이블도 삭제
DROP TABLE IF EXISTS "_prisma_migrations" CASCADE;

-- 완료 메시지
SELECT 'All tables dropped successfully. Ready for fresh migration.' as status;
