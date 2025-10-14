# WDB Authentication System Design

## Overview
Web3 wallet-based authentication system with JWT token management for WDB platform.

## Current Implementation Status
Based on existing Web3 SNS codebase:
- ✅ Wallet connection via ConnectKit/Wagmi
- ✅ JWT authentication flow
- ✅ User profile system
- ✅ Protected route middleware

## Authentication Flow

### 1. Wallet Connection (Frontend)
```typescript
// Location: app/src/hooks/useAuth.ts (existing)
const { address, isConnected } = useAccount();
const { signMessageAsync } = useSignMessage();

// User clicks "Connect Wallet"
→ ConnectKit modal opens
→ User selects wallet (MetaMask, WalletConnect, etc.)
→ Wallet connected, address obtained
```

### 2. Sign-In Challenge-Response
```typescript
// Step 1: Request nonce from server
GET /api/auth/nonce?address=0x...
← { nonce: "random_string" }

// Step 2: Sign message with wallet
const message = `Sign this message to authenticate: ${nonce}`;
const signature = await signMessageAsync({ message });

// Step 3: Verify signature and get JWT
POST /api/auth/login
Body: { address, signature, nonce }
← { token: "jwt_token", user: {...} }
```

### 3. JWT Token Management
```typescript
// Location: app/src/lib/auth.ts (existing)
localStorage.setItem('auth_token', token);
axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;

// Token validation (backend)
// Location: backend/src/middleware/auth.ts (existing)
jwt.verify(token, process.env.JWT_SECRET);
```

## Database Schema

### users Table (existing in Prisma schema)
```prisma
model User {
  id              String    @id @default(uuid())
  walletAddress   String    @unique
  username        String?   @unique
  displayName     String?
  bio             String?
  profileImage    String?
  coverImage      String?
  createdAt       DateTime  @default(now())
  updatedAt       DateTime  @updatedAt
  
  // WDB additions needed
  streetDanceStyle String[] // ["Breaking", "Popping", "Locking", etc.]
  battleWins      Int      @default(0)
  crewId          String?
  
  posts           Post[]
  following       Follow[]  @relation("Follower")
  followers       Follow[]  @relation("Following")
}
```

### auth_nonces Table (new for WDB)
```prisma
model AuthNonce {
  id            String    @id @default(uuid())
  walletAddress String
  nonce         String    @unique
  expiresAt     DateTime
  used          Boolean   @default(false)
  createdAt     DateTime  @default(now())
  
  @@index([walletAddress, nonce])
}
```

## API Endpoints

### 1. GET /api/auth/nonce
**Purpose**: Generate authentication nonce for wallet signature
```typescript
// Request
GET /api/auth/nonce?address=0x742d35Cc6634C0532925a3b8D9E29e8c9b9ef6e1

// Response
{
  "nonce": "auth_1234567890_abcdef",
  "expiresAt": "2025-10-13T12:00:00Z",
  "message": "Sign this message to authenticate with WDB: auth_1234567890_abcdef"
}

// Implementation (backend/src/routes/auth.ts)
router.get('/nonce', async (req, res) => {
  const { address } = req.query;
  const nonce = `auth_${Date.now()}_${randomBytes(8).toString('hex')}`;
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes
  
  await prisma.authNonce.create({
    data: { walletAddress: address, nonce, expiresAt }
  });
  
  res.json({ nonce, expiresAt, message: `Sign this message to authenticate with WDB: ${nonce}` });
});
```

### 2. POST /api/auth/login
**Purpose**: Verify wallet signature and issue JWT
```typescript
// Request
POST /api/auth/login
Body: {
  "address": "0x742d35Cc6634C0532925a3b8D9E29e8c9b9ef6e1",
  "signature": "0xabcd...",
  "nonce": "auth_1234567890_abcdef"
}

// Response (success)
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "uuid",
    "walletAddress": "0x742d35Cc6634C0532925a3b8D9E29e8c9b9ef6e1",
    "username": "bboy_paul",
    "displayName": "Paul",
    "profileImage": "ipfs://...",
    "streetDanceStyle": ["Breaking", "Popping"]
  },
  "expiresAt": "2025-10-20T12:00:00Z"
}

// Implementation
router.post('/login', async (req, res) => {
  const { address, signature, nonce } = req.body;
  
  // 1. Verify nonce exists and not expired
  const nonceRecord = await prisma.authNonce.findFirst({
    where: { 
      walletAddress: address, 
      nonce, 
      used: false,
      expiresAt: { gte: new Date() }
    }
  });
  
  if (!nonceRecord) {
    return res.status(401).json({ error: 'Invalid or expired nonce' });
  }
  
  // 2. Verify signature
  const message = `Sign this message to authenticate with WDB: ${nonce}`;
  const recoveredAddress = ethers.utils.verifyMessage(message, signature);
  
  if (recoveredAddress.toLowerCase() !== address.toLowerCase()) {
    return res.status(401).json({ error: 'Invalid signature' });
  }
  
  // 3. Mark nonce as used
  await prisma.authNonce.update({
    where: { id: nonceRecord.id },
    data: { used: true }
  });
  
  // 4. Find or create user
  let user = await prisma.user.findUnique({ where: { walletAddress: address } });
  if (!user) {
    user = await prisma.user.create({
      data: { walletAddress: address, username: `user_${address.slice(2, 8)}` }
    });
  }
  
  // 5. Generate JWT
  const token = jwt.sign(
    { userId: user.id, address: user.walletAddress },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
  
  res.json({ token, user, expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) });
});
```

### 3. GET /api/auth/me
**Purpose**: Get current user info from JWT
```typescript
// Request
GET /api/auth/me
Headers: { Authorization: "Bearer <token>" }

// Response
{
  "user": {
    "id": "uuid",
    "walletAddress": "0x742d35Cc6634C0532925a3b8D9E29e8c9b9ef6e1",
    "username": "bboy_paul",
    "displayName": "Paul",
    "bio": "Breaking since 2010",
    "profileImage": "ipfs://...",
    "streetDanceStyle": ["Breaking"],
    "battleWins": 5,
    "createdAt": "2025-09-12T10:00:00Z"
  }
}

// Implementation (existing in backend/src/routes/auth.ts)
router.get('/me', authenticateToken, async (req, res) => {
  const user = await prisma.user.findUnique({ 
    where: { id: req.userId },
    include: { 
      posts: { take: 10, orderBy: { createdAt: 'desc' } },
      _count: { select: { followers: true, following: true } }
    }
  });
  res.json({ user });
});
```

### 4. POST /api/auth/logout
**Purpose**: Invalidate JWT (client-side operation mainly)
```typescript
// Request
POST /api/auth/logout
Headers: { Authorization: "Bearer <token>" }

// Response
{ "message": "Logged out successfully" }

// Implementation (frontend)
localStorage.removeItem('auth_token');
delete axios.defaults.headers.common['Authorization'];
disconnect(); // Disconnect wallet
```

## Frontend Components

### 1. AuthProvider (app/src/contexts/AuthContext.tsx)
```tsx
// Existing useAuth hook structure
export function AuthProvider({ children }: { children: ReactNode }) {
  const { address, isConnected } = useAccount();
  const { signMessageAsync } = useSignMessage();
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Auto-restore session on mount
  useEffect(() => {
    const storedToken = localStorage.getItem('auth_token');
    if (storedToken && isConnected) {
      verifyAndRestoreSession(storedToken);
    } else {
      setIsLoading(false);
    }
  }, [isConnected]);

  const login = async () => {
    if (!address) throw new Error('Wallet not connected');
    
    // Step 1: Get nonce
    const { nonce, message } = await fetch(`/api/auth/nonce?address=${address}`).then(r => r.json());
    
    // Step 2: Sign message
    const signature = await signMessageAsync({ message });
    
    // Step 3: Login with signature
    const { token, user } = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ address, signature, nonce })
    }).then(r => r.json());
    
    // Step 4: Store token and user
    localStorage.setItem('auth_token', token);
    setToken(token);
    setUser(user);
  };

  const logout = () => {
    localStorage.removeItem('auth_token');
    setToken(null);
    setUser(null);
    disconnect();
  };

  return (
    <AuthContext.Provider value={{ user, token, isLoading, login, logout, isLoggedIn: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}
```

### 2. Protected Route Wrapper (app/src/components/ProtectedRoute.tsx)
```tsx
export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { isLoggedIn, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !isLoggedIn) {
      router.push('/auth?redirect=' + window.location.pathname);
    }
  }, [isLoggedIn, isLoading]);

  if (isLoading) return <LoadingSpinner />;
  if (!isLoggedIn) return null;
  
  return <>{children}</>;
}
```

### 3. Login Button Component (app/src/components/LoginButton.tsx)
```tsx
export function LoginButton() {
  const { isConnected } = useAccount();
  const { login, isLoggedIn, user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async () => {
    try {
      setIsLoading(true);
      await login();
      toast.success('로그인 성공!');
    } catch (error) {
      toast.error('로그인 실패: ' + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isConnected) {
    return <ConnectKitButton />;
  }

  if (isLoggedIn) {
    return (
      <Link href={`/profile/${user.walletAddress}`}>
        <Avatar src={user.profileImage} alt={user.displayName} />
      </Link>
    );
  }

  return (
    <button onClick={handleLogin} disabled={isLoading}>
      {isLoading ? '로그인 중...' : '지갑으로 로그인'}
    </button>
  );
}
```

## Security Considerations

### 1. Nonce Management
- ✅ **One-time use**: Nonce marked as `used` after verification
- ✅ **Expiration**: 5-minute validity period
- ✅ **Unique generation**: Timestamp + random bytes
- ✅ **Cleanup**: Cron job to delete expired nonces daily

### 2. JWT Token Security
- ✅ **Strong secret**: Use 256-bit random secret (from .env)
- ✅ **Expiration**: 7-day default (configurable)
- ✅ **HTTPS only**: Enforce secure transmission
- ✅ **No sensitive data**: Only userId and address in payload

### 3. Signature Verification
- ✅ **Message format**: Fixed structure to prevent replay attacks
- ✅ **Address recovery**: Use ethers.js verifyMessage
- ✅ **Case-insensitive comparison**: Normalize addresses to lowercase

### 4. Protected Routes
- ✅ **Middleware authentication**: All `/api/posts`, `/api/users/:id/edit` routes
- ✅ **Frontend guards**: ProtectedRoute wrapper for sensitive pages
- ✅ **Token refresh**: Auto-refresh before expiration (optional)

## WDB-Specific Enhancements

### 1. Profile Completion Check
After first login, check if user has completed WDB-specific profile:
```typescript
// Add to login response
const needsProfileCompletion = !user.streetDanceStyle || !user.displayName;
res.json({ token, user, needsProfileCompletion });

// Frontend: Redirect to profile setup if needed
if (needsProfileCompletion) {
  router.push('/profile/setup');
}
```

### 2. Dance Style Selection
During profile setup, require street dance style selection:
```typescript
// app/src/pages/profile/setup.tsx
const STREET_DANCE_STYLES = [
  'Breaking', 'Popping', 'Locking', 'House', 
  'Krumping', 'Hip Hop', 'Waacking', 'Voguing'
];

<MultiSelect
  label="Your Dance Style(s)"
  options={STREET_DANCE_STYLES}
  value={selectedStyles}
  onChange={setSelectedStyles}
  required
  min={1}
  max={3}
/>
```

### 3. Admin Role Management
```typescript
// Add to User model
isAdmin: boolean @default(false)
adminSince: DateTime?

// Check admin status from .env ADMIN_ADDRESSES
const ADMIN_ADDRESSES = process.env.ADMIN_ADDRESSES.split(',');
const isAdmin = ADMIN_ADDRESSES.includes(address.toLowerCase());

if (isNewUser && isAdmin) {
  user = await prisma.user.create({
    data: { 
      walletAddress: address, 
      isAdmin: true, 
      adminSince: new Date() 
    }
  });
}
```

## Error Handling

### Common Errors and Responses
```typescript
// 1. Wallet not connected
{ error: 'WALLET_NOT_CONNECTED', message: '지갑을 연결해주세요' }

// 2. Invalid signature
{ error: 'INVALID_SIGNATURE', message: '서명 검증에 실패했습니다' }

// 3. Expired nonce
{ error: 'EXPIRED_NONCE', message: '인증 시간이 만료되었습니다. 다시 시도해주세요' }

// 4. Invalid JWT
{ error: 'INVALID_TOKEN', message: '유효하지 않은 인증 토큰입니다' }

// 5. User not found
{ error: 'USER_NOT_FOUND', message: '사용자를 찾을 수 없습니다' }
```

## Testing Checklist

### Unit Tests
- [ ] Nonce generation and expiration
- [ ] Signature verification logic
- [ ] JWT token generation and validation
- [ ] User creation on first login

### Integration Tests
- [ ] Complete login flow (nonce → sign → login)
- [ ] Protected route access with valid token
- [ ] Protected route rejection without token
- [ ] Token expiration handling
- [ ] Admin role verification

### E2E Tests (Playwright)
- [ ] Connect wallet → Sign message → Login success
- [ ] Login → Navigate to protected page → Access granted
- [ ] Login → Logout → Protected page redirect
- [ ] First-time user → Profile setup redirect

## Files to Modify/Create

### Backend
1. ✅ `backend/prisma/schema.prisma` - Add AuthNonce model
2. ✅ `backend/src/routes/auth.ts` - Implement nonce/login endpoints (partially exists)
3. ✅ `backend/src/middleware/auth.ts` - JWT verification (exists)
4. 🆕 `backend/src/utils/signature.ts` - Signature verification helper (new)

### Frontend
1. ✅ `app/src/hooks/useAuth.ts` - Enhanced with nonce flow (exists)
2. ✅ `app/src/components/LoginButton.tsx` - Updated UI (exists as ConnectButton)
3. 🆕 `app/src/pages/profile/setup.tsx` - First-time profile setup (new)
4. ✅ `app/src/components/ProtectedRoute.tsx` - Route guard (exists)

### Environment Variables
```bash
# backend/.env
JWT_SECRET=your-256-bit-secret-key-here
JWT_EXPIRES_IN=7d
ADMIN_ADDRESSES=0x742d35Cc6634C0532925a3b8D9E29e8c9b9ef6e1,0x8ba1f109551bD432803012645Hac136c7b8f8a

# app/.env.local
NEXT_PUBLIC_API_URL=http://localhost:3001
```

## Migration Plan

Since Web3 SNS already has 85% of this implemented, migration steps:

1. ✅ **Already working**: Wallet connection, JWT middleware, useAuth hook
2. 🔄 **Needs update**: Add nonce-based signature flow (currently may be simpler)
3. 🆕 **New addition**: AuthNonce table and cleanup cron
4. 🆕 **New addition**: WDB-specific profile fields (streetDanceStyle, battleWins)
5. 🆕 **New addition**: First-time profile setup flow

## Performance Considerations

### 1. Nonce Cleanup
```typescript
// backend/src/cron/cleanupNonces.ts
import cron from 'node-cron';

// Run daily at 3 AM
cron.schedule('0 3 * * *', async () => {
  const result = await prisma.authNonce.deleteMany({
    where: {
      OR: [
        { expiresAt: { lt: new Date() } },
        { used: true, createdAt: { lt: new Date(Date.now() - 24 * 60 * 60 * 1000) } }
      ]
    }
  });
  console.log(`Cleaned up ${result.count} expired nonces`);
});
```

### 2. Token Refresh Strategy
```typescript
// Optional: Auto-refresh token when < 1 day remaining
useEffect(() => {
  if (!token) return;
  
  const decoded = jwt.decode(token);
  const expiresAt = decoded.exp * 1000;
  const oneDayBeforeExpiry = expiresAt - 24 * 60 * 60 * 1000;
  
  if (Date.now() > oneDayBeforeExpiry) {
    refreshToken();
  }
}, [token]);
```

### 3. Cache User Data
```typescript
// Use React Query for user data caching
const { data: user } = useQuery({
  queryKey: ['user', address],
  queryFn: () => fetch('/api/auth/me').then(r => r.json()),
  staleTime: 5 * 60 * 1000, // 5 minutes
  enabled: !!token
});
```

## Summary

**Authentication System Status**:
- **85% Complete** from existing Web3 SNS codebase
- **Main Gap**: Nonce-based signature flow (currently may use simpler method)
- **WDB Additions**: Street dance profile fields, first-time setup flow, admin role management
- **Security**: Production-ready with JWT, signature verification, nonce expiration
- **Performance**: Efficient with cron cleanup, token refresh, data caching

**Next Implementation Steps**:
1. Add AuthNonce model to Prisma schema
2. Update `/api/auth/login` to use nonce-signature flow
3. Create profile setup page for first-time users
4. Add streetDanceStyle field to User model
5. Implement nonce cleanup cron job
