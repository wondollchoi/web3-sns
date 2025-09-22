/**
 * 💰 ERC20 토큰 표준 ABI
 * 
 * 왜 이 파일이 필요한가?
 * 1. USDC와 PST 모두 ERC20 표준을 따름
 * 2. approve, transfer, balanceOf 등 공통 함수들 사용
 * 3. 재사용 가능한 ABI로 코드 중복 방지
 * 
 * 주요 사용 사례:
 * - USDC approve: 컨트랙트가 사용자 USDC를 사용할 수 있게 승인
 * - PST approve: 컨트랙트가 사용자 PST를 사용할 수 있게 승인
 * - 잔고 조회: 사용자의 USDC/PST 보유량 확인
 */

export const ERC20Abi = [
  // 💸 전송 관련
  { 
    "type": "function",
    "name": "transfer",
    "inputs": [
      { "name": "to", "type": "address" },
      { "name": "amount", "type": "uint256" }
    ],
    "outputs": [{ "type": "bool" }],
    "stateMutability": "nonpayable"
  },
  { 
    "type": "function",
    "name": "transferFrom",
    "inputs": [
      { "name": "from", "type": "address" },
      { "name": "to", "type": "address" },
      { "name": "amount", "type": "uint256" }
    ],
    "outputs": [{ "type": "bool" }],
    "stateMutability": "nonpayable"
  },
  
  // 🔓 승인 관련 (가장 중요!)
  { 
    "type": "function",
    "name": "approve",
    "inputs": [
      { "name": "spender", "type": "address" },
      { "name": "amount", "type": "uint256" }
    ],
    "outputs": [{ "type": "bool" }],
    "stateMutability": "nonpayable"
  },
  { 
    "type": "function",
    "name": "allowance",
    "inputs": [
      { "name": "owner", "type": "address" },
      { "name": "spender", "type": "address" }
    ],
    "outputs": [{ "type": "uint256" }],
    "stateMutability": "view"
  },
  
  // 📊 정보 조회
  { 
    "type": "function",
    "name": "balanceOf",
    "inputs": [{ "name": "account", "type": "address" }],
    "outputs": [{ "type": "uint256" }],
    "stateMutability": "view"
  },
  { 
    "type": "function",
    "name": "totalSupply",
    "inputs": [],
    "outputs": [{ "type": "uint256" }],
    "stateMutability": "view"
  },
  { 
    "type": "function",
    "name": "decimals",
    "inputs": [],
    "outputs": [{ "type": "uint8" }],
    "stateMutability": "view"
  },
  { 
    "type": "function",
    "name": "symbol",
    "inputs": [],
    "outputs": [{ "type": "string" }],
    "stateMutability": "view"
  },
  { 
    "type": "function",
    "name": "name",
    "inputs": [],
    "outputs": [{ "type": "string" }],
    "stateMutability": "view"
  }
] as const;

/**
 * 🔍 ERC20 approve 플로우 설명:
 * 
 * 1. 사용자가 "USDC로 NFT 구매" 버튼 클릭
 * 2. 먼저 allowance 확인: 컨트랙트가 얼마나 사용할 수 있는지
 * 3. 부족하면 approve 호출: "컨트랙트야, 내 USDC 100개까지 써도 돼"
 * 4. 그 다음에 buyPost 호출: 컨트랙트가 사용자 USDC를 가져가서 거래 처리
 * 
 * 이 과정이 필요한 이유:
 * - ERC20 보안 표준: 임의로 토큰을 가져갈 수 없음
 * - 사용자가 명시적으로 승인해야만 거래 가능
 * - 한 번 approve하면 여러 번 거래 가능 (가스비 절약)
 */
