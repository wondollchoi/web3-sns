// 🎯 우리 프로젝트에 맞춘 컨트랙트 설정
export const POSTS_ADDR = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS as `0x${string}`;
export const PST_ADDR   = process.env.NEXT_PUBLIC_PST_ADDRESS as `0x${string}`;
export const USDC_ADDR  = process.env.NEXT_PUBLIC_USDC_ADDRESS as `0x${string}`;

// 최소 ABI (우리가 호출/조회하는 함수만)
export const ERC20_ABI = [
  { type:"function", name:"approve", inputs:[{name:"spender",type:"address"},{name:"value",type:"uint256"}], outputs:[{type:"bool"}], stateMutability:"nonpayable" },
  { type:"function", name:"allowance", inputs:[{name:"owner",type:"address"},{name:"spender",type:"address"}], outputs:[{type:"uint256"}], stateMutability:"view" },
  { type:"function", name:"decimals", inputs:[], outputs:[{type:"uint8"}], stateMutability:"view" },
  { type:"function", name:"balanceOf", inputs:[{name:"owner",type:"address"}], outputs:[{type:"uint256"}], stateMutability:"view" },
  { type:"function", name:"symbol", inputs:[], outputs:[{type:"string"}], stateMutability:"view" },
] as const;

export const ERC1155_ABI = [
  { type:"function", name:"setApprovalForAll", inputs:[{name:"operator",type:"address"},{name:"approved",type:"bool"}], outputs:[], stateMutability:"nonpayable" },
  { type:"function", name:"isApprovedForAll", inputs:[{name:"account",type:"address"},{name:"operator",type:"address"}], outputs:[{type:"bool"}], stateMutability:"view" },
] as const;

// 🚨 우리 컨트랙트에 맞춘 실제 ABI
export const POSTS_ABI = [
  // 📊 읽기 함수들
  { type:"function", name:"currentTokenId", inputs:[], outputs:[{type:"uint256"}], stateMutability:"view" },
  { type:"function", name:"getPostInfo", inputs:[{name:"tokenId",type:"uint256"}],
    outputs:[
      {name:"creator",type:"address"},
      {name:"owner",type:"address"},
      {name:"contentURI",type:"string"},
      {name:"currentPrice",type:"uint256"},
      {name:"isActive",type:"bool"},
      {name:"volume",type:"uint256"},
      {name:"totalSupply",type:"uint256"},
    ], stateMutability:"view"
  },
  { type:"function", name:"getPostPrices", inputs:[{name:"tokenId",type:"uint256"}],
    outputs:[
      {name:"usdcPrice",type:"uint256"},
      {name:"pstPrice",type:"uint256"},
      {name:"pstRate",type:"uint256"},
    ], stateMutability:"view"
  },
  { type:"function", name:"checkTradeable", inputs:[{name:"tokenId",type:"uint256"}],
    outputs:[
      {name:"isTradeable",type:"bool"},
      {name:"owner",type:"address"},
      {name:"needsApproval",type:"bool"},
    ], stateMutability:"view"
  },

  // 🛒 판매 관리 (creator-owned 모델)
  { type:"function", name:"enableSale",   inputs:[{name:"tokenId",type:"uint256"},{name:"price",type:"uint256"}], outputs:[], stateMutability:"nonpayable" },
  { type:"function", name:"disableSale",  inputs:[{name:"tokenId",type:"uint256"}], outputs:[], stateMutability:"nonpayable" },
  { type:"function", name:"updateSalePrice", inputs:[{name:"tokenId",type:"uint256"},{name:"newPrice",type:"uint256"}], outputs:[], stateMutability:"nonpayable" },

  // 💰 구매 (1차/2차 구분 없이 통일된 인터페이스)
  { type:"function", name:"buyPostWithPST", inputs:[{name:"tokenId",type:"uint256"}], outputs:[], stateMutability:"nonpayable" },
  { type:"function", name:"buyPostWithMixed", inputs:[
      {name:"tokenId",type:"uint256"},
      {name:"pstAmount",type:"uint256"},
      {name:"usdcAmount",type:"uint256"}
    ], outputs:[], stateMutability:"nonpayable" },

  // 📝 게시물 생성
  { type:"function", name:"createPost", inputs:[
      {name:"contentURI",type:"string"},
      {name:"contentType",type:"uint8"}
    ], outputs:[{type:"uint256"}], stateMutability:"nonpayable" },

  // 📡 이벤트들
  { type:"event", name:"PostCreated", inputs:[
      {name:"tokenId",type:"uint256",indexed:true},
      {name:"creator",type:"address",indexed:true},
      {name:"contentURI",type:"string",indexed:false}
    ] },
] as const;

/**
 * 🔄 우리 프로젝트의 거래 플로우:
 * 
 * 1. 창작자: createPost() → 바로 소유자가 됨
 * 2. 판매 시작: enableSale(tokenId, price)
 * 3. 구매자: PST 또는 혼합 결제로 구매
 * 4. 판매 완료: 자동으로 소유권 이전 + 판매 상태 비활성화
 */

// 숫자 단위
export const USDC_DECIMALS = 6;  // 1 USDC = 1,000,000
export const PST_DECIMALS = 18;  // 1 PST = 1,000,000,000,000,000,000
export const USDC_DEC = 10n ** 6n;
export const PST_DEC = 10n ** 18n;
