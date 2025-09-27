/**
 * 🧪 데이터베이스 연결 테스트 스크립트
 * 
 * 사용법: npm run test:db
 */

import { testDatabaseConnection, getDatabaseInfo, prisma } from '../utils/database';
import dotenv from 'dotenv';

// 환경변수 로드
dotenv.config();

async function main() {
  console.log('\n🚀 Starting Database Connection Test\n');
  
  // 1. 환경변수 확인
  console.log('📋 Environment Check:');
  console.log(`   DATABASE_URL: ${process.env.DATABASE_URL ? '✅ Set' : '❌ Missing'}`);
  console.log(`   NODE_ENV: ${process.env.NODE_ENV || 'development'}`);
  console.log('');
  
  // 2. 연결 테스트
  const isConnected = await testDatabaseConnection();
  
  if (!isConnected) {
    console.log('\n❌ Connection failed. Please check:');
    console.log('   1. DATABASE_URL is correct');
    console.log('   2. Supabase password is correct');
    console.log('   3. Network connection is available');
    process.exit(1);
  }
  
  // 3. 데이터베이스 정보 조회
  console.log('\n📊 Database Information:');
  const dbInfo = await getDatabaseInfo();
  
  if (dbInfo) {
    console.log(`   PostgreSQL Version: ${dbInfo.version.split(' ')[1] || 'Unknown'}`);
    console.log(`   Tables Count: ${dbInfo.tableCount}`);
    
    if (dbInfo.tables.length > 0) {
      console.log('   Available Tables:');
      dbInfo.tables.forEach(table => {
        console.log(`     - ${table}`);
      });
    } else {
      console.log('   ⚠️  No tables found - migration needed!');
    }
  }
  
  // 4. 마이그레이션 상태 확인
  console.log('\n🔄 Migration Status:');
  try {
    const migrations = await prisma.$queryRaw`
      SELECT * FROM _prisma_migrations 
      ORDER BY finished_at DESC 
      LIMIT 5
    ` as any[];
    
    if (migrations.length > 0) {
      console.log('   Recent Migrations:');
      migrations.forEach((migration: any) => {
        const status = migration.finished_at ? '✅ Completed' : '🔄 Running';
        console.log(`     ${status} ${migration.migration_name}`);
      });
    } else {
      console.log('   ⚠️  No migrations found - need to run migration!');
    }
  } catch (error) {
    console.log('   ⚠️  Migration table not found - need to run first migration!');
  }
  
  console.log('\n🎉 Database test completed!');
  
  // 5. 연결 정리
  await prisma.$disconnect();
}

// 스크립트 실행
main()
  .catch((error) => {
    console.error('\n💥 Test failed:', error);
    process.exit(1);
  });
