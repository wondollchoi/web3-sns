/**
 * 📍 스마트 컨트랙트 주소 관리
 * 
 * 왜 이 파일이 필요한가?
 * 1. 배포된 컨트랙트 주소들을 중앙에서 관리
 * 2. 환경별로 다른 주소 사용 (개발/스테이징/프로덕션)
 * 3. TypeScript 타입 안전성 확보
 * 4. 주소 변경 시 한 곳에서만 수정하면 됨
 */

// 🏭 메인 컨트랙트 주소들
export const CONTRACT = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS as `0x${string}`;
export const USDC = process.env.NEXT_PUBLIC_USDC_ADDRESS as `0x${string}`;
export const PST = process.env.NEXT_PUBLIC_PST_ADDRESS as `0x${string}`;

/**
 * 📋 현재 배포된 주소들 (Sepolia 테스트넷)
 * 
 * 이전 배포 기록:
 * CONTRACT (Web3SNSPostsERC1155): 0x3a7a0ab865cee201345c2537a5a2c47961947f98
 * USDC (MockUSDC): 0x27b2F283A1d94011c0f21B63FD5535be0Dcbd83E
 * PST (PostShareToken): 아직 배포 안됨 (최신 버전)
 */

// 🔍 주소 유효성 검사
const validateAddress = (address: string | undefined, name: string): `0x${string}` => {
  if (!address) {
    throw new Error(`❌ ${name} 주소가 설정되지 않았습니다. .env.local을 확인하세요.`);
  }
  
  if (!address.startsWith('0x') || address.length !== 42) {
    throw new Error(`❌ ${name} 주소 형식이 잘못되었습니다: ${address}`);
  }
  
  return address as `0x${string}`;
};

// 🛡️ 안전한 주소 검증 (개발 모드에서만)
if (process.env.NODE_ENV === 'development') {
  try {
    validateAddress(CONTRACT, 'CONTRACT');
    validateAddress(USDC, 'USDC');
    // PST는 아직 배포 안됐을 수 있으므로 선택적 검증
    if (PST) validateAddress(PST, 'PST');
    
    console.log('✅ 모든 컨트랙트 주소 유효성 검사 통과');
  } catch (error) {
    console.warn('⚠️ 컨트랙트 주소 검증 실패:', error);
  }
}

/**
 * 🔄 추후 멀티체인 지원 시 사용할 구조
 * 
 * export const ADDRESSES = {
 *   [sepolia.id]: { CONTRACT: '0x...', USDC: '0x...', PST: '0x...' },
 *   [baseSepolia.id]: { CONTRACT: '0x...', USDC: '0x...', PST: '0x...' }
 * };
 */
