# Phase 0.5 Backend API Documentation

**Weekly Dance Battle MVP - API Reference**

Base URL: `https://api.wdb.com` (or `http://localhost:3000` for development)

---

## Authentication

All authenticated endpoints require a Bearer token in the Authorization header:

```
Authorization: Bearer <jwt_token>
```

Get the token from `/api/auth/login` or `/api/auth/social/*` endpoints.

---

## Battle APIs

### GET /api/battles/current
현재 진행 중인 배틀 목록 조회

**Request**
```http
GET /api/battles/current
```

**Response**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "weekNumber": 1,
      "title": "Week 1 Dance Battle",
      "description": "첫 주차 댄스 배틀",
      "startDate": "2025-10-20T00:00:00Z",
      "endDate": "2025-10-26T23:59:59Z",
      "votingStart": "2025-10-25T00:00:00Z",
      "votingEnd": "2025-10-26T23:59:59Z",
      "status": "active",
      "entryFee": 5000,
      "prizes": {
        "first": 100000,
        "second": 50000,
        "third": 30000
      },
      "stats": {
        "totalParticipants": 42,
        "totalVotes": 1250,
        "totalPrizePool": 210000
      }
    }
  ]
}
```

---

### GET /api/battles/:id
특정 배틀 상세 정보

**Request**
```http
GET /api/battles/abc-123-def
```

**Response**
```json
{
  "success": true,
  "data": {
    "id": "abc-123-def",
    "weekNumber": 1,
    "title": "Week 1 Dance Battle",
    ...
  }
}
```

---

### GET /api/battles/:id/videos
특정 배틀의 참가 영상 목록

**Headers**
```
Authorization: Bearer <token>
```

**Request**
```http
GET /api/battles/abc-123-def/videos
```

**Response**
```json
{
  "success": true,
  "data": [
    {
      "id": "participant-uuid",
      "battleId": "abc-123-def",
      "videoUrl": "https://cdn.wdb.com/battles/video.mp4",
      "thumbnailUrl": "https://cdn.wdb.com/thumbnails/thumb.jpg",
      "title": "My Dance Performance",
      "description": "힙합 댄스",
      "duration": 45,
      "stats": {
        "likeCount": 120,
        "passCount": 15,
        "totalVotes": 135
      },
      "rank": null,
      "prizeAmount": 0,
      "user": {
        "id": "user-uuid",
        "nickname": "dancer123",
        "displayName": "댄스킹",
        "profileImage": "https://cdn.wdb.com/profiles/avatar.jpg",
        "battleWins": 3
      },
      "userVote": "like",
      "createdAt": "2025-10-21T10:30:00Z"
    }
  ]
}
```

---

### POST /api/battles/:id/participate
배틀 참가 (5,000P 차감)

**Headers**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request**
```http
POST /api/battles/abc-123-def/participate
```

```json
{
  "videoUrl": "https://cdn.wdb.com/battles/1729512000-abc123.mp4",
  "thumbnailUrl": "https://cdn.wdb.com/thumbnails/1729512000-abc123.jpg",
  "title": "My Dance",
  "description": "힙합 댄스 퍼포먼스",
  "duration": 45
}
```

**Response - Success**
```json
{
  "success": true,
  "message": "Successfully joined the battle",
  "data": {
    "participant": {
      "id": "participant-uuid",
      "battleId": "abc-123-def",
      "videoUrl": "...",
      "thumbnailUrl": "...",
      "title": "My Dance",
      "description": "..."
    },
    "pointsBalance": 25000,
    "entryFeePaid": 5000
  }
}
```

**Response - Insufficient Balance**
```json
{
  "success": false,
  "error": "Insufficient points",
  "data": {
    "required": 5000,
    "current": 3000,
    "needed": 2000
  }
}
```

---

### POST /api/battles/:id/vote
투표하기 (500P 보너스 지급)

**Headers**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request**
```http
POST /api/battles/abc-123-def/vote
```

```json
{
  "participantId": "participant-uuid",
  "voteType": "like"
}
```

**Vote Types**: `"like"` | `"pass"`

**Response**
```json
{
  "success": true,
  "message": "Vote recorded successfully",
  "data": {
    "voteType": "like",
    "bonusEarned": 500,
    "participantId": "participant-uuid"
  }
}
```

**Error - Already Voted**
```json
{
  "success": false,
  "error": "You have already voted for this video"
}
```

---

### GET /api/battles/my-votes/:battleId
내가 투표한 영상 목록

**Headers**
```
Authorization: Bearer <token>
```

**Request**
```http
GET /api/battles/my-votes/abc-123-def
```

**Response**
```json
{
  "success": true,
  "data": [
    {
      "id": "vote-uuid",
      "voteType": "like",
      "bonusEarned": 500,
      "createdAt": "2025-10-25T14:30:00Z",
      "participant": {
        "id": "participant-uuid",
        "videoUrl": "...",
        "thumbnailUrl": "...",
        "title": "...",
        "stats": {
          "likeCount": 120,
          "passCount": 15
        },
        "user": { ... }
      }
    }
  ]
}
```

---

## Wallet APIs

### GET /api/wallet/balance
포인트 잔액 조회

**Headers**
```
Authorization: Bearer <token>
```

**Response**
```json
{
  "success": true,
  "data": {
    "pointsBalance": 125000,
    "canWithdraw": true,
    "withdrawalMinimum": 50000
  }
}
```

---

### GET /api/wallet/transactions
포인트 거래 내역

**Headers**
```
Authorization: Bearer <token>
```

**Query Parameters**
- `type` (optional): `"income"` | `"expense"` | `"all"`
- `limit` (optional): default 20
- `offset` (optional): default 0

**Request**
```http
GET /api/wallet/transactions?type=all&limit=10&offset=0
```

**Response**
```json
{
  "success": true,
  "data": {
    "transactions": [
      {
        "id": "tx-uuid",
        "type": "battle_entry_fee",
        "amount": -5000,
        "description": "Week 1 배틀 참가 비용",
        "balanceBefore": 30000,
        "balanceAfter": 25000,
        "status": "completed",
        "createdAt": "2025-10-21T10:30:00Z"
      },
      {
        "id": "tx-uuid-2",
        "type": "signup_bonus",
        "amount": 30000,
        "description": "첫 가입 보너스",
        "balanceBefore": 0,
        "balanceAfter": 30000,
        "status": "completed",
        "createdAt": "2025-10-21T09:00:00Z"
      }
    ],
    "pagination": {
      "total": 15,
      "limit": 10,
      "offset": 0,
      "hasMore": true
    }
  }
}
```

**Transaction Types**:
- `battle_entry_fee`: 배틀 참가 비용 (-5000P)
- `battle_prize`: 배틀 상금 (+100000P, +50000P, +30000P)
- `signup_bonus`: 가입 보너스 (+30000P)
- `voting_bonus`: 투표 참여 보너스 (+500P)
- `withdrawal`: 출금 (-50000P~)
- `deposit`: 충전 (+...)

---

### POST /api/wallet/withdraw
출금 신청

**Headers**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request**
```http
POST /api/wallet/withdraw
```

```json
{
  "amount": 100000,
  "bankName": "국민은행",
  "accountNumber": "12345678901234",
  "accountHolder": "홍길동"
}
```

**Response - Success**
```json
{
  "success": true,
  "message": "Withdrawal request submitted successfully",
  "data": {
    "withdrawalId": "withdrawal-uuid",
    "amount": 100000,
    "fee": 3000,
    "actualAmount": 97000,
    "bankName": "국민은행",
    "accountNumber": "12345678901234",
    "accountHolder": "홍길동",
    "status": "pending",
    "newBalance": 25000,
    "estimatedProcessingDays": "3-5 영업일"
  }
}
```

**Error - Insufficient Balance**
```json
{
  "success": false,
  "error": "Insufficient balance",
  "data": {
    "requested": 100000,
    "current": 45000,
    "needed": 55000
  }
}
```

**Error - Below Minimum**
```json
{
  "success": false,
  "error": "Minimum withdrawal amount is 50000P",
  "data": {
    "minimum": 50000,
    "requested": 30000
  }
}
```

---

### GET /api/wallet/withdrawals
출금 신청 내역

**Headers**
```
Authorization: Bearer <token>
```

**Query Parameters**
- `status` (optional): `"pending"` | `"processing"` | `"completed"` | `"rejected"` | `"cancelled"`
- `limit` (optional): default 10
- `offset` (optional): default 0

**Response**
```json
{
  "success": true,
  "data": {
    "withdrawals": [
      {
        "id": "withdrawal-uuid",
        "amount": 100000,
        "fee": 3000,
        "actualAmount": 97000,
        "bankName": "국민은행",
        "accountNumber": "12345678901234",
        "accountHolder": "홍길동",
        "status": "pending",
        "adminNote": null,
        "createdAt": "2025-10-21T14:00:00Z",
        "processedAt": null
      }
    ],
    "pagination": {
      "total": 5,
      "limit": 10,
      "offset": 0,
      "hasMore": false
    }
  }
}
```

---

### POST /api/wallet/withdrawal/:id/cancel
출금 취소 (pending 상태만 가능)

**Headers**
```
Authorization: Bearer <token>
```

**Request**
```http
POST /api/wallet/withdrawal/withdrawal-uuid/cancel
```

**Response**
```json
{
  "success": true,
  "message": "Withdrawal cancelled successfully"
}
```

---

## Upload APIs

### POST /api/upload/presigned-url
비디오 업로드용 Presigned URL 생성

**Headers**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request**
```json
{
  "fileName": "my-dance-video.mp4",
  "fileType": "video/mp4",
  "fileSize": 15728640
}
```

**Response**
```json
{
  "success": true,
  "data": {
    "presignedUrl": "https://upload.wdb.com/battles/1729512000-abc123def456.mp4?signature=...",
    "publicUrl": "https://cdn.wdb.com/battles/1729512000-abc123def456.mp4",
    "fileName": "battles/1729512000-abc123def456.mp4",
    "expiresIn": 3600
  }
}
```

**사용 방법**:
1. 이 API로 presigned URL 받기
2. `presignedUrl`로 PUT 요청으로 파일 업로드
3. `publicUrl`을 배틀 참가 API에 전달

---

### POST /api/upload/thumbnail
썸네일 업로드용 Presigned URL 생성

**Request**
```json
{
  "fileName": "thumbnail.jpg",
  "fileType": "image/jpeg"
}
```

**Response**
```json
{
  "success": true,
  "data": {
    "presignedUrl": "https://upload.wdb.com/thumbnails/1729512000-abc123.jpg?signature=...",
    "publicUrl": "https://cdn.wdb.com/thumbnails/1729512000-abc123.jpg",
    "fileName": "thumbnails/1729512000-abc123.jpg",
    "expiresIn": 3600
  }
}
```

---

## Search APIs

### GET /api/search/users
사용자 검색

**Query Parameters**
- `q` (required): 검색어
- `limit` (optional): default 20

**Request**
```http
GET /api/search/users?q=dancer&limit=10
```

**Response**
```json
{
  "success": true,
  "data": [
    {
      "id": "user-uuid",
      "nickname": "dancer123",
      "displayName": "댄스킹",
      "profileImage": "https://cdn.wdb.com/profiles/avatar.jpg",
      "battleWins": 5,
      "isVerified": true
    }
  ]
}
```

---

### GET /api/search/hashtags
해시태그 검색

**Query Parameters**
- `q` (required): 검색어
- `limit` (optional): default 10

**Request**
```http
GET /api/search/hashtags?q=hiphop&limit=5
```

**Response**
```json
{
  "success": true,
  "data": [
    {
      "tag": "hiphop",
      "postCount": 124
    },
    {
      "tag": "hiphopculture",
      "postCount": 45
    }
  ]
}
```

---

### GET /api/search/trending
인기 해시태그

**Query Parameters**
- `limit` (optional): default 10

**Request**
```http
GET /api/search/trending?limit=6
```

**Response**
```json
{
  "success": true,
  "data": [
    { "tag": "hiphop", "postCount": 124 },
    { "tag": "popping", "postCount": 89 },
    { "tag": "breaking", "postCount": 76 },
    { "tag": "krump", "postCount": 54 },
    { "tag": "waacking", "postCount": 43 },
    { "tag": "house", "postCount": 38 }
  ]
}
```

---

## Error Responses

All error responses follow this format:

```json
{
  "success": false,
  "error": "Error message description"
}
```

**Common HTTP Status Codes**:
- `400`: Bad Request - Invalid input
- `401`: Unauthorized - Missing or invalid token
- `403`: Forbidden - Insufficient permissions
- `404`: Not Found - Resource doesn't exist
- `500`: Internal Server Error - Server error

---

## Rate Limiting

- **General APIs**: 100 requests per minute per IP
- **Upload APIs**: 10 requests per minute per user
- **Vote APIs**: 50 votes per minute per user

---

## Mobile App Integration

### Full Upload Flow Example

```javascript
// 1. Get presigned URLs
const videoResponse = await fetch('/api/upload/presigned-url', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    fileName: 'video.mp4',
    fileType: 'video/mp4',
    fileSize: videoFile.size
  })
});

const { data: videoData } = await videoResponse.json();

const thumbResponse = await fetch('/api/upload/thumbnail', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    fileName: 'thumb.jpg',
    fileType: 'image/jpeg'
  })
});

const { data: thumbData } = await thumbResponse.json();

// 2. Upload files to presigned URLs
await fetch(videoData.presignedUrl, {
  method: 'PUT',
  body: videoFile,
  headers: {
    'Content-Type': 'video/mp4'
  }
});

await fetch(thumbData.presignedUrl, {
  method: 'PUT',
  body: thumbnailFile,
  headers: {
    'Content-Type': 'image/jpeg'
  }
});

// 3. Participate in battle
const participateResponse = await fetch(`/api/battles/${battleId}/participate`, {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    videoUrl: videoData.publicUrl,
    thumbnailUrl: thumbData.publicUrl,
    title: 'My Dance',
    description: 'Hip hop performance',
    duration: 45
  })
});
```

---

## Database Migration

Before using these APIs, run the database migration:

```bash
cd backend
npx prisma migrate dev --name add_phase_0_5_tables
npx prisma generate
```

---

## Environment Variables Required

```env
DATABASE_URL=postgresql://...
JWT_SECRET=your-secret-key
AWS_ACCESS_KEY_ID=... # or Cloudflare R2
AWS_SECRET_ACCESS_KEY=...
AWS_REGION=ap-northeast-2
S3_BUCKET=wdb-videos
```

---

## Next Steps

1. Implement actual S3/R2 presigned URL generation
2. Set up prize distribution cron job
3. Implement battle status auto-update
4. Add admin endpoints for withdrawal processing
5. Implement video moderation system
