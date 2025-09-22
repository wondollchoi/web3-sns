/**
 * 🎯 Web3SNSPostsERC1155 컨트랙트 ABI
 * 
 * 왜 이 파일이 필요한가?
 * 1. 스마트 컨트랙트의 함수들과 통신하기 위한 인터페이스 정의
 * 2. TypeScript 타입 안전성 확보 (자동완성, 에러 검출)
 * 3. wagmi hooks가 이 ABI를 사용해서 컨트랙트 호출
 * 
 * 주요 함수들:
 * - createPost: 게시물 NFT 생성 + PST 보상
 * - enableSale/disableSale: 판매 활성화/비활성화
 * - buyPostWithPST/buyPostWithMixed: PST 또는 혼합 결제로 구매
 * - getPostInfo/getPostPrices: 게시물 정보 조회
 */

export const Web3SNSPostsERC1155Abi = [
  // 📝 게시물 생성 (PST 보상 포함)
  { 
    "type": "function",
    "name": "createPost",
    "inputs": [
      { "name": "contentURI", "type": "string" },
      { "name": "contentType", "type": "uint8" }  // 0=텍스트, 1=이미지, 2=비디오 등
    ],
    "outputs": [{ "type": "uint256" }],  // tokenId 반환
    "stateMutability": "nonpayable"
  },
  
  // 🛒 구매 관련 함수들
  { 
    "type": "function",
    "name": "buyPostWithPST",
    "inputs": [{ "name": "tokenId", "type": "uint256" }],
    "outputs": [],
    "stateMutability": "nonpayable"
  },
  { 
    "type": "function",
    "name": "buyPostWithMixed",
    "inputs": [
      { "name": "tokenId", "type": "uint256" },
      { "name": "pstAmount", "type": "uint256" },
      { "name": "usdcAmount", "type": "uint256" }
    ],
    "outputs": [],
    "stateMutability": "nonpayable"
  },
  
  // 💰 판매 관리
  { 
    "type": "function",
    "name": "enableSale",
    "inputs": [
      { "name": "tokenId", "type": "uint256" },
      { "name": "price", "type": "uint256" }
    ],
    "outputs": [],
    "stateMutability": "nonpayable"
  },
  { 
    "type": "function",
    "name": "disableSale",
    "inputs": [{ "name": "tokenId", "type": "uint256" }],
    "outputs": [],
    "stateMutability": "nonpayable"
  },
  { 
    "type": "function",
    "name": "updateSalePrice",
    "inputs": [
      { "name": "tokenId", "type": "uint256" },
      { "name": "newPrice", "type": "uint256" }
    ],
    "outputs": [],
    "stateMutability": "nonpayable"
  },
  
  // 📊 정보 조회 (실제 컨트랙트와 정확히 일치)
  { 
    "type": "function",
    "name": "getPostInfo",
    "inputs": [{ "name": "tokenId", "type": "uint256" }],
    "outputs": [
      { "name": "creator", "type": "address" },
      { "name": "owner", "type": "address" },
      { "name": "contentURI", "type": "string" },
      { "name": "currentPrice", "type": "uint256" },
      { "name": "isActive", "type": "bool" },
      { "name": "volume", "type": "uint256" },
      { "name": "totalSupply", "type": "uint256" }
    ],
    "stateMutability": "view"
  },
  { 
    "type": "function",
    "name": "getPostPrices",
    "inputs": [{ "name": "tokenId", "type": "uint256" }],
    "outputs": [
      { "name": "usdcPrice", "type": "uint256" },
      { "name": "pstPrice", "type": "uint256" },
      { "name": "pstRate", "type": "uint256" }
    ],
    "stateMutability": "view"
  },
  
  // 🎭 ERC1155 표준 함수들
  { 
    "type": "function",
    "name": "uri",
    "inputs": [{ "name": "tokenId", "type": "uint256" }],
    "outputs": [{ "type": "string" }],
    "stateMutability": "view"
  },
  { 
    "type": "function",
    "name": "balanceOf",
    "inputs": [
      { "name": "account", "type": "address" },
      { "name": "id", "type": "uint256" }
    ],
    "outputs": [{ "type": "uint256" }],
    "stateMutability": "view"
  },
  { 
    "type": "function",
    "name": "isApprovedForAll",
    "inputs": [
      { "name": "account", "type": "address" },
      { "name": "operator", "type": "address" }
    ],
    "outputs": [{ "type": "bool" }],
    "stateMutability": "view"
  },
  { 
    "type": "function",
    "name": "setApprovalForAll",
    "inputs": [
      { "name": "operator", "type": "address" },
      { "name": "approved", "type": "bool" }
    ],
    "outputs": [],
    "stateMutability": "nonpayable"
  },
  
  // 📈 PST 관련 함수들
  { 
    "type": "function",
    "name": "addViewsAndDistributePST",
    "inputs": [
      { "name": "tokenId", "type": "uint256" },
      { "name": "revenueAmount", "type": "uint256" },
      { "name": "views", "type": "uint256" }
    ],
    "outputs": [],
    "stateMutability": "nonpayable"
  },
  { 
    "type": "function",
    "name": "claimAdRevenue",
    "inputs": [{ "name": "tokenId", "type": "uint256" }],
    "outputs": [],
    "stateMutability": "nonpayable"
  }
] as const;

/**
 * 🔄 이벤트들 (필요시 추가)
 * 
 * PostCreated, PostSold, PostEnabledForSale 등의 이벤트들을
 * 프론트엔드에서 실시간으로 감지하고 싶을 때 사용
 */
