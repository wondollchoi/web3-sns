/**
 * 🗄️ 데이터베이스 연결 및 유틸리티
 * 
 * Prisma Client 설정과 데이터베이스 연결 테스트
 */

import { PrismaClient } from '@prisma/client';

// 전역 Prisma 클라이언트 인스턴스 (개발환경에서 Hot Reload 최적화)
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma = globalForPrisma.prisma ?? new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
});

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

/**
 * 🔍 데이터베이스 연결 테스트
 * 
 * 왜 필요한가?
 * - 서버 시작 시 DB 연결 상태 확인
 * - 환경변수 설정 검증
 * - 스키마 동기화 상태 확인
 */
export async function testDatabaseConnection(): Promise<boolean> {
  try {
    console.log('🔍 Testing database connection...');
    
    // 간단한 쿼리로 연결 테스트
    await prisma.$queryRaw`SELECT 1 as test`;
    
    console.log('✅ Database connection successful!');
    return true;
  } catch (error) {
    console.error('❌ Database connection failed:', error);
    return false;
  }
}

/**
 * 📊 데이터베이스 상태 확인
 * 
 * 개발 중 유용한 디버깅 정보 제공
 */
export async function getDatabaseInfo() {
  try {
    // 데이터베이스 버전 확인
    const versionResult = await prisma.$queryRaw`SELECT version() as version` as any[];
    
    // 테이블 존재 확인
    const tablesResult = await prisma.$queryRaw`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
    ` as any[];
    
    return {
      version: versionResult[0]?.version || 'Unknown',
      tables: tablesResult.map(t => t.table_name),
      tableCount: tablesResult.length
    };
  } catch (error) {
    console.error('Error getting database info:', error);
    return null;
  }
}

/**
 * 🧹 개발용 데이터베이스 리셋
 * 
 * 주의: 개발환경에서만 사용!
 */
export async function resetDatabase() {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Cannot reset database in production!');
  }
  
  try {
    console.log('🧹 Resetting database...');
    
    // 모든 데이터 삭제 (외래키 순서 고려)
    await prisma.notification.deleteMany();
    await prisma.dailyPlatformStats.deleteMany();
    await prisma.creatorRoyaltyEarnings.deleteMany();
    await prisma.postInvestmentAnalysis.deleteMany();
    await prisma.postSecondaryTrade.deleteMany();
    await prisma.pSTTransaction.deleteMany();
    await prisma.postAdRevenue.deleteMany();
    await prisma.postPriceHistory.deleteMany();
    await prisma.feedCache.deleteMany();
    await prisma.report.deleteMany();
    await prisma.viewLog.deleteMany();
    await prisma.comment.deleteMany();
    await prisma.postLike.deleteMany();
    await prisma.follow.deleteMany();
    await prisma.post.deleteMany();
    await prisma.user.deleteMany();
    
    console.log('✅ Database reset completed!');
  } catch (error) {
    console.error('❌ Database reset failed:', error);
    throw error;
  }
}

/**
 * 🔌 Graceful shutdown
 * 
 * 서버 종료 시 데이터베이스 연결 정리
 */
export async function disconnectDatabase() {
  await prisma.$disconnect();
}

// 프로세스 종료 시 연결 정리
process.on('beforeExit', async () => {
  await disconnectDatabase();
});
