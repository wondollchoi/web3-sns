/**
 * 🔗 컨트랙트-DB 동기화 스크립트
 * 
 * 스마트 컨트랙트의 게시물을 DB에 동기화
 * - 컨트랙트에서 게시물 정보 읽기
 * - DB에 게시물 생성/업데이트
 * - 중복 방지 및 데이터 검증
 */

import { PrismaClient } from '@prisma/client';
import { ethers } from 'ethers';

const prisma = new PrismaClient();

// 컨트랙트 ABI (필요한 함수들만)
const CONTRACT_ABI = [
  "function currentTokenId() view returns (uint256)",
  "function posts(uint256) view returns (address creator, string memory contentURI, uint256 currentPrice, bool isForSale, bool isActive, uint256 createdAt, uint256 totalSupply, uint256 totalAdRevenue, uint256 dailyViews, uint256 lastRevenueUpdate)",
  "event PostCreated(uint256 indexed tokenId, address indexed creator, string contentURI, uint256 price)",
  "event PostUpdated(uint256 indexed tokenId, uint256 newPrice, bool isForSale)"
];

// 컨트랙트 주소 (Sepolia)
const CONTRACT_ADDRESS = '0xdd05858c9d60f4aaf001b1b965063494b4856ca9';
const RPC_URL = 'https://ethereum-sepolia-rpc.publicnode.com';

async function syncContractPosts() {
  try {
    console.log('🔗 Starting contract-DB synchronization...');
    
    // Provider 연결
    const provider = new ethers.JsonRpcProvider(RPC_URL);
    const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider);
    
    // 현재 토큰 ID 가져오기
    const currentTokenId = await contract.currentTokenId();
    console.log(`📊 Current token ID in contract: ${currentTokenId.toString()}`);
    
    // 각 토큰 ID에 대해 게시물 정보 가져오기
    for (let tokenId = 1; tokenId <= Number(currentTokenId); tokenId++) {
      try {
        console.log(`\n🔍 Processing token ID: ${tokenId}`);
        
        // 컨트랙트에서 게시물 정보 가져오기
        const postData = await contract.posts(tokenId);
        
        // 사용자가 존재하는지 확인하고 없으면 생성
        const existingUser = await prisma.user.findUnique({
          where: { wallet_address: postData.creator.toLowerCase() }
        });
        
        if (!existingUser) {
          console.log(`👤 Creating user: ${postData.creator}`);
          await prisma.user.create({
            data: {
              wallet_address: postData.creator.toLowerCase(),
              nickname: `user_${postData.creator.slice(-6)}`,
              display_name: `User ${postData.creator.slice(0, 6)}...${postData.creator.slice(-4)}`,
              bio: 'Contract user',
              is_verified: false,
              is_admin: false,
              reputation: 50,
              followers_count: 0,
              following_count: 0,
              posts_count: 0,
              is_public: true,
              allow_dm: true,
              created_at: new Date(),
              updated_at: new Date(),
              last_active_at: new Date()
            }
          });
        }
        
        const post = {
          token_id: BigInt(tokenId),
          creator_address: postData.creator,
          current_owner: postData.creator, // 초기에는 창작자가 소유자
          title: `Post ${tokenId}`, // 기본 제목
          description: `Content from contract token ${tokenId}`,
          content_type: 'text',
          ipfs_hash: postData.contentURI.replace('ipfs://', ''),
          metadata_uri: postData.contentURI,
          price: Number(postData.currentPrice.toString()) / 1e6, // USDC 6 decimals
          is_for_sale: postData.isForSale,
          total_supply: Number(postData.totalSupply.toString()),
          view_count: Number(postData.dailyViews),
          like_count: 0,
          comment_count: 0,
          share_count: 0,
          quality_score: 0.5,
          engagement_rate: 0.0,
          hashtags: [],
          moderation_status: 'active',
          moderation_reason: null,
          created_at: new Date(Number(postData.createdAt) * 1000),
          updated_at: new Date()
        };
        
        console.log(`📝 Post data:`, {
          tokenId: post.token_id.toString(),
          creator: post.creator_address,
          price: post.price.toString(),
          isForSale: post.is_for_sale,
          createdAt: post.created_at
        });
        
        // DB에 게시물 생성/업데이트
        const existingPost = await prisma.post.findUnique({
          where: { token_id: post.token_id }
        });
        
        if (existingPost) {
          console.log(`🔄 Updating existing post: ${tokenId}`);
          await prisma.post.update({
            where: { token_id: post.token_id },
            data: {
              creator_address: post.creator_address,
              current_owner: post.current_owner,
              title: post.title,
              description: post.description,
              content_type: post.content_type,
              ipfs_hash: post.ipfs_hash,
              metadata_uri: post.metadata_uri,
              price: post.price,
              is_for_sale: post.is_for_sale,
              total_supply: post.total_supply,
              view_count: post.view_count,
              updated_at: post.updated_at
            }
          });
        } else {
          console.log(`➕ Creating new post: ${tokenId}`);
          await prisma.post.create({
            data: {
              token_id: post.token_id,
              creator_address: post.creator_address,
              current_owner: post.current_owner,
              title: post.title,
              description: post.description,
              content_type: post.content_type,
              ipfs_hash: post.ipfs_hash,
              metadata_uri: post.metadata_uri,
              price: post.price,
              is_for_sale: post.is_for_sale,
              total_supply: post.total_supply,
              view_count: post.view_count,
              like_count: post.like_count,
              comment_count: post.comment_count,
              share_count: post.share_count,
              quality_score: post.quality_score,
              engagement_rate: post.engagement_rate,
              hashtags: post.hashtags,
              moderation_status: post.moderation_status,
              moderation_reason: post.moderation_reason,
              created_at: post.created_at,
              updated_at: post.updated_at
            }
          });
        }
        
        console.log(`✅ Successfully synced token ID: ${tokenId}`);
        
      } catch (error) {
        console.error(`❌ Error processing token ID ${tokenId}:`, error);
      }
    }
    
    console.log('\n🎉 Contract-DB synchronization completed!');
    
    // 최종 상태 확인
    const dbPostCount = await prisma.post.count();
    console.log(`📊 Total posts in DB: ${dbPostCount}`);
    
  } catch (error) {
    console.error('❌ Synchronization failed:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// 스크립트 실행
if (require.main === module) {
  syncContractPosts();
}

export { syncContractPosts };
