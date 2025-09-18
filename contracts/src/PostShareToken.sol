// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Burnable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";

/**
 * @title PostShare Token (PST)
 * @notice 플랫폼 내 게임 머니로 시작해서 나중에 실제 토큰으로 상장하는 하이브리드 토큰
 */
contract PostShareToken is ERC20, ERC20Burnable, Ownable, Pausable {
    
    // 초기 공급량: 1억 개, 최대 3억까지 확장 가능
    uint256 public MAX_SUPPLY = 100_000_000 * 10**18;
    uint256 public constant ABSOLUTE_MAX_SUPPLY = 300_000_000 * 10**18; // 절대 한계
    
    // 교환소 관련
    uint256 public pstPerUSDC = 100; // 1 USDC = 100 PST (초기 환율)
    uint256 public exchangeFeeRate = 500; // 5% (10000 = 100%)
    
    // 보상 풀
    uint256 public dailyRewardPool = 54_794 * 10**18; // 일일 보상량 (54,794 PST)
    uint256 public totalRewardsDistributed; // 총 분배된 보상
    
    // 분배 비율
    mapping(address => bool) public authorizedRewardDistributors; // 보상 분배 권한
    mapping(address => uint256) public userTotalRewards; // 사용자별 총 획득 보상
    
    // 공급량 확장 및 소각 관련
    uint256 public totalBurned; // 총 소각량
    uint256 public lastSupplyExpansion; // 마지막 공급량 확장 시점
    bool public emergencyMode; // 긴급 모드 (보상 일시 중단)
    
    // 이벤트
    event ExchangeRateUpdated(uint256 newRate, uint256 oldRate);
    event RewardDistributed(address indexed user, uint256 amount, string reason);
    event TokensExchanged(address indexed user, uint256 pstAmount, uint256 usdcAmount, bool isPSTToUSDC);
    event RewardDistributorAdded(address indexed distributor);
    event RewardDistributorRemoved(address indexed distributor);
    event SupplyExpanded(uint256 newMaxSupply, uint256 addedAmount, string reason);
    event TokensBurned(uint256 amount, uint256 totalBurnedNow, string reason);
    event EmergencyModeToggled(bool enabled);
    
    constructor() ERC20("PostShare Token", "PST") Ownable(msg.sender) {
        // 초기 발행 (팀, 개발, 마케팅용)
        _mint(msg.sender, 40_000_000 * 10**18); // 40% (40M PST)
        
        // 나머지는 보상으로 점진적 발행
        authorizedRewardDistributors[msg.sender] = true;
    }
    
    // ============ 보상 시스템 ============
    
    /**
     * @notice 조회수 기반 PST 보상 지급
     * @param user 보상받을 사용자
     * @param views 조회수
     * @param tokenId 게시물 토큰 ID (로그용)
     */
    function distributeViewReward(address user, uint256 views, uint256 tokenId) 
        external 
        onlyAuthorizedDistributor 
        whenNotPaused 
    {
        require(user != address(0), "Invalid user address");
        require(views > 0, "Views must be positive");
        
        uint256 reward = calculateViewReward(views);
        require(reward > 0, "No reward to distribute");
        
        // 공급량 체크 (긴급 모드 시 보상 중단)
        require(!emergencyMode, "Emergency mode: rewards paused");
        require(totalSupply() + reward <= MAX_SUPPLY, "Exceeds max supply");
        
        // PST 민팅 및 지급
        _mint(user, reward);
        
        // 통계 업데이트
        totalRewardsDistributed += reward;
        userTotalRewards[user] += reward;
        
        emit RewardDistributed(user, reward, string(abi.encodePacked("Views: ", toString(views), " TokenID: ", toString(tokenId))));
    }
    
    /**
     * @notice 게시물 생성 보상 지급
     * @param user 보상받을 사용자
     * @param contentType 콘텐츠 타입 (0=텍스트, 1=이미지, 2=비디오, 3=인터랙티브)
     */
    function distributeCreationReward(address user, uint8 contentType) 
        external 
        onlyAuthorizedDistributor 
        whenNotPaused 
    {
        require(user != address(0), "Invalid user address");
        require(contentType <= 3, "Invalid content type");
        
        uint256 reward = getCreationReward(contentType);
        require(totalSupply() + reward <= MAX_SUPPLY, "Exceeds max supply");
        
        _mint(user, reward);
        
        totalRewardsDistributed += reward;
        userTotalRewards[user] += reward;
        
        string memory contentTypeName = getContentTypeName(contentType);
        emit RewardDistributed(user, reward, string(abi.encodePacked("Creation: ", contentTypeName)));
    }
    
    /**
     * @notice 일일 소유자 보상 지급
     * @param user 보상받을 사용자
     * @param tokenId 소유 중인 게시물 토큰 ID
     */
    function distributeDailyOwnerReward(address user, uint256 tokenId) 
        external 
        onlyAuthorizedDistributor 
        whenNotPaused 
    {
        require(user != address(0), "Invalid user address");
        
        uint256 reward = 50 * 10**18; // 기본 일일 소유자 보상 50 PST
        require(totalSupply() + reward <= MAX_SUPPLY, "Exceeds max supply");
        
        _mint(user, reward);
        
        totalRewardsDistributed += reward;
        userTotalRewards[user] += reward;
        
        emit RewardDistributed(user, reward, string(abi.encodePacked("Daily Owner TokenID: ", toString(tokenId))));
    }
    
    // ============ 보상 계산 함수들 ============
    
    /**
     * @notice 조회수 기반 보상 계산
     * @param views 조회수
     * @return reward PST 보상량
     */
    function calculateViewReward(uint256 views) public pure returns (uint256 reward) {
        if (views >= 100000) {
            // 10만 조회수 이상: 1,500 PST (50% 보너스)
            reward = 1500 * 10**18;
        } else if (views >= 10000) {
            // 1만 조회수 이상: 120 PST (20% 보너스)
            reward = 120 * 10**18;
        } else if (views >= 1000) {
            // 1천 조회수 이상: 10 PST (기본)
            reward = (views * 10 * 10**18) / 1000;
        } else {
            // 1천 미만: 소량 보상
            reward = (views * 10**18) / 1000;
        }
    }
    
    /**
     * @notice 게시물 생성 보상 계산
     * @param contentType 콘텐츠 타입
     * @return reward PST 보상량
     */
    function getCreationReward(uint8 contentType) public pure returns (uint256 reward) {
        if (contentType == 0) {
            reward = 10 * 10**18; // 텍스트: 10 PST
        } else if (contentType == 1) {
            reward = 20 * 10**18; // 이미지: 20 PST
        } else if (contentType == 2) {
            reward = 50 * 10**18; // 비디오: 50 PST
        } else if (contentType == 3) {
            reward = 100 * 10**18; // 인터랙티브: 100 PST
        }
    }
    
    // ============ 교환소 기능 ============
    
    /**
     * @notice PST/USDC 환율 업데이트 (관리자만)
     * @param newRate 새로운 환율 (1 USDC당 PST 개수)
     */
    function updateExchangeRate(uint256 newRate) external onlyOwner {
        require(newRate > 0, "Rate must be positive");
        require(newRate <= 1000, "Rate too high"); // 최대 1 USDC = 1000 PST
        
        uint256 oldRate = pstPerUSDC;
        pstPerUSDC = newRate;
        
        emit ExchangeRateUpdated(newRate, oldRate);
    }
    
    /**
     * @notice PST → USDC 환산 가격 계산
     * @param pstAmount PST 수량
     * @return usdcAmount USDC 수량 (수수료 제외)
     */
    function calculatePSTToUSDC(uint256 pstAmount) public view returns (uint256 usdcAmount) {
        usdcAmount = (pstAmount * 10**6) / (pstPerUSDC * 10**18); // USDC는 6 decimals
        
        // 수수료 차감
        uint256 fee = (usdcAmount * exchangeFeeRate) / 10000;
        usdcAmount = usdcAmount - fee;
    }
    
    /**
     * @notice USDC → PST 환산 가격 계산
     * @param usdcAmount USDC 수량
     * @return pstAmount PST 수량 (수수료 제외)
     */
    function calculateUSDCToPST(uint256 usdcAmount) public view returns (uint256 pstAmount) {
        // 수수료 선차감
        uint256 fee = (usdcAmount * exchangeFeeRate) / 10000;
        uint256 netUSDC = usdcAmount - fee;
        
        pstAmount = (netUSDC * pstPerUSDC * 10**18) / 10**6; // USDC 6 decimals → PST 18 decimals
    }
    
    // ============ NFT 가격 계산용 ============
    
    /**
     * @notice USDC 가격을 PST 가격으로 변환 (5% 할인 적용)
     * @param usdcPrice USDC 가격
     * @return pstPrice PST 가격 (할인 적용)
     */
    function convertUSDCToPSTPrice(uint256 usdcPrice) external view returns (uint256 pstPrice) {
        pstPrice = (usdcPrice * pstPerUSDC * 10**18) / 10**6; // USDC → PST 변환
        
        // 5% PST 결제 할인
        uint256 discount = (pstPrice * 500) / 10000; // 5%
        pstPrice = pstPrice - discount;
    }
    
    /**
     * @notice PST 보상을 가상 USDC 수익으로 변환 (NFT 가격 반영용)
     * @param pstAmount PST 수량
     * @return usdcEquivalent USDC 환산 금액
     */
    function convertPSTToFakeUSDCRevenue(uint256 pstAmount) external view returns (uint256 usdcEquivalent) {
        usdcEquivalent = (pstAmount * 10**6) / (pstPerUSDC * 10**18);
    }
    
    // ============ 관리 기능 ============
    
    /**
     * @notice 보상 분배 권한 추가
     * @param distributor 권한을 받을 주소 (보통 Web3SNSPostsERC1155 컨트랙트)
     */
    function addRewardDistributor(address distributor) external onlyOwner {
        require(distributor != address(0), "Invalid distributor");
        authorizedRewardDistributors[distributor] = true;
        emit RewardDistributorAdded(distributor);
    }
    
    /**
     * @notice 보상 분배 권한 제거
     * @param distributor 권한을 제거할 주소
     */
    function removeRewardDistributor(address distributor) external onlyOwner {
        authorizedRewardDistributors[distributor] = false;
        emit RewardDistributorRemoved(distributor);
    }
    
    /**
     * @notice 일일 보상 풀 업데이트
     * @param newDailyPool 새로운 일일 보상량
     */
    function updateDailyRewardPool(uint256 newDailyPool) external onlyOwner {
        dailyRewardPool = newDailyPool;
    }
    
    /**
     * @notice 교환 수수료율 업데이트
     * @param newFeeRate 새로운 수수료율 (10000 = 100%)
     */
    function updateExchangeFeeRate(uint256 newFeeRate) external onlyOwner {
        require(newFeeRate <= 1000, "Fee rate too high"); // 최대 10%
        exchangeFeeRate = newFeeRate;
    }
    
    /**
     * @notice 🚀 공급량 확장 (성장에 따른 동적 확장)
     * @param additionalSupply 추가할 공급량
     * @param reason 확장 사유
     */
    function expandSupply(uint256 additionalSupply, string memory reason) external onlyOwner {
        require(additionalSupply > 0, "Amount must be positive");
        require(MAX_SUPPLY + additionalSupply <= ABSOLUTE_MAX_SUPPLY, "Exceeds absolute max");
        require(block.timestamp >= lastSupplyExpansion + 90 days, "Too frequent expansion");
        
        uint256 oldMaxSupply = MAX_SUPPLY;
        MAX_SUPPLY += additionalSupply;
        lastSupplyExpansion = block.timestamp;
        
        emit SupplyExpanded(MAX_SUPPLY, additionalSupply, reason);
    }
    
    /**
     * @notice 🔥 플랫폼 수익으로 토큰 소각 (디플레이션)
     * @param amount 소각할 토큰 수량
     * @param reason 소각 사유
     */
    function burnFromRevenue(uint256 amount, string memory reason) external onlyOwner {
        require(amount > 0, "Amount must be positive");
        require(balanceOf(owner()) >= amount, "Insufficient balance to burn");
        
        _burn(owner(), amount);
        totalBurned += amount;
        
        emit TokensBurned(amount, totalBurned, reason);
    }
    
    /**
     * @notice ⚠️ 긴급 모드 토글 (보상 일시 중단)
     * @param enabled 긴급 모드 활성화 여부
     */
    function toggleEmergencyMode(bool enabled) external onlyOwner {
        emergencyMode = enabled;
        emit EmergencyModeToggled(enabled);
    }
    
    /**
     * @notice 📊 자동 공급량 확장 체크 (조건 만족 시 자동 실행)
     * @param userCount 현재 사용자 수
     * @param dailyVolume 일일 거래량 (USDC)
     */
    function checkAutoExpansion(uint256 userCount, uint256 dailyVolume) external onlyOwner {
        bool shouldExpand = false;
        uint256 expandAmount = 0;
        string memory reason = "";
        
        // 조건 1: 사용자 10만명 달성
        if (userCount >= 100000 && MAX_SUPPLY < 150_000_000 * 10**18) {
            shouldExpand = true;
            expandAmount = 20_000_000 * 10**18; // 20M PST 추가
            reason = "100K users milestone reached";
        }
        // 조건 2: 일일 거래량 $1M 달성  
        else if (dailyVolume >= 1_000_000 * 10**6 && MAX_SUPPLY < 200_000_000 * 10**18) {
            shouldExpand = true;
            expandAmount = 30_000_000 * 10**18; // 30M PST 추가
            reason = "$1M daily volume milestone reached";
        }
        
        if (shouldExpand && block.timestamp >= lastSupplyExpansion + 90 days) {
            MAX_SUPPLY += expandAmount;
            lastSupplyExpansion = block.timestamp;
            emit SupplyExpanded(MAX_SUPPLY, expandAmount, reason);
        }
    }
    
    /**
     * @notice 💰 수수료 수익으로 자동 소각
     * @param feeAmount 수수료 수익 (PST)
     */
    function autoBurnFromFees(uint256 feeAmount) external onlyOwner {
        if (feeAmount > 0 && balanceOf(owner()) >= feeAmount) {
            uint256 burnAmount = (feeAmount * 30) / 100; // 수수료의 30% 소각
            
            if (burnAmount > 0) {
                _burn(owner(), burnAmount);
                totalBurned += burnAmount;
                emit TokensBurned(burnAmount, totalBurned, "Auto-burn from fees");
            }
        }
    }
    
    function pause() external onlyOwner { _pause(); }
    function unpause() external onlyOwner { _unpause(); }
    
    // ============ View 함수들 ============
    
    /**
     * @notice 사용자의 보상 통계 조회
     * @param user 조회할 사용자 주소
     * @return totalRewards 총 획득 보상
     * @return currentBalance 현재 PST 잔고
     * @return rewardCount 보상 받은 횟수 (추정)
     */
    function getUserRewardStats(address user) external view returns (
        uint256 totalRewards,
        uint256 currentBalance,
        uint256 rewardCount
    ) {
        totalRewards = userTotalRewards[user];
        currentBalance = balanceOf(user);
        rewardCount = totalRewards > 0 ? totalRewards / (10 * 10**18) : 0; // 대략적 계산
    }
    
    /**
     * @notice 플랫폼 통계 조회 (확장된 버전)
     * @return totalSupply_ 현재 총 공급량
     * @return maxSupply_ 현재 최대 공급량
     * @return absoluteMaxSupply_ 절대 최대 공급량 (3억)
     * @return totalRewards 총 분배된 보상
     * @return totalBurned_ 총 소각량
     * @return currentRate 현재 환율
     * @return emergencyMode_ 긴급 모드 여부
     */
    function getPlatformStats() external view returns (
        uint256 totalSupply_,
        uint256 maxSupply_,
        uint256 absoluteMaxSupply_,
        uint256 totalRewards,
        uint256 totalBurned_,
        uint256 currentRate,
        bool emergencyMode_
    ) {
        totalSupply_ = totalSupply();
        maxSupply_ = MAX_SUPPLY;
        absoluteMaxSupply_ = ABSOLUTE_MAX_SUPPLY;
        totalRewards = totalRewardsDistributed;
        totalBurned_ = totalBurned;
        currentRate = pstPerUSDC;
        emergencyMode_ = emergencyMode;
    }
    
    /**
     * @notice 🔥 소각 및 확장 통계
     * @return netSupply 순 공급량 (총공급량 - 총소각량)
     * @return burnRate 소각률 (총소각량 / 초기공급량 * 100)
     * @return supplyUtilization 공급량 사용률 (현재공급량 / 최대공급량 * 100)
     * @return nextExpansionTime 다음 확장 가능 시점
     */
    function getSupplyMetrics() external view returns (
        uint256 netSupply,
        uint256 burnRate,
        uint256 supplyUtilization,
        uint256 nextExpansionTime
    ) {
        netSupply = totalSupply() > totalBurned ? totalSupply() - totalBurned : 0;
        burnRate = totalBurned * 10000 / (100_000_000 * 10**18); // 100배수 (초기 1억 기준)
        supplyUtilization = totalSupply() * 10000 / MAX_SUPPLY; // 100배수
        nextExpansionTime = lastSupplyExpansion + 90 days;
    }
    
    // ============ 내부 함수들 ============
    
    modifier onlyAuthorizedDistributor() {
        require(authorizedRewardDistributors[msg.sender], "Not authorized distributor");
        _;
    }
    
    function getContentTypeName(uint8 contentType) internal pure returns (string memory) {
        if (contentType == 0) return "Text";
        if (contentType == 1) return "Image";
        if (contentType == 2) return "Video";
        if (contentType == 3) return "Interactive";
        return "Unknown";
    }
    
    function toString(uint256 value) internal pure returns (string memory) {
        if (value == 0) return "0";
        
        uint256 temp = value;
        uint256 digits;
        while (temp != 0) {
            digits++;
            temp /= 10;
        }
        
        bytes memory buffer = new bytes(digits);
        while (value != 0) {
            digits -= 1;
            buffer[digits] = bytes1(uint8(48 + uint256(value % 10)));
            value /= 10;
        }
        
        return string(buffer);
    }
    
    // ============ 오버라이드 ============
    
    function _update(address from, address to, uint256 value)
        internal
        override
        whenNotPaused
    {
        super._update(from, to, value);
    }
}
