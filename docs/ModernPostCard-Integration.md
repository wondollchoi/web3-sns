# ModernPostCard Component Integration Guide

Modern Instagram/TikTok-style post card component for your Web3 SNS platform with IPFS support and PST token integration.

## 📁 Files Created

### Core Components
- `/app/src/components/ModernPostCard.tsx` - Single post card component
- `/app/src/components/ModernPostFeed.tsx` - Full-screen scrollable feed
- `/app/src/components/ui/button.tsx` - Shadcn/ui Button component
- `/app/src/components/ui/avatar.tsx` - Shadcn/ui Avatar component
- `/app/src/components/ui/badge.tsx` - Shadcn/ui Badge component

### Utilities & Types
- `/app/src/lib/utils.ts` - Tailwind utility functions
- `/app/src/types/post.ts` - TypeScript type definitions

### Examples
- `/app/src/components/examples/ModernPostCardExample.tsx` - Usage examples

## 🎨 Features

✅ **Media Support**
- Image posts from IPFS
- Video posts with controls (play/pause, mute/unmute)
- Thumbnail support for videos
- Responsive media sizing

✅ **User Interaction**
- Like button with animation
- Comment button
- Share button with Web Share API
- PST token purchase button for NFT posts

✅ **Design**
- Modern Instagram/TikTok-style UI
- Smooth animations with Framer Motion
- Mobile-first responsive design
- Dark theme optimized
- Accessibility compliant (ARIA labels)

✅ **Web3 Integration**
- PST token pricing display
- NFT badge for tokenized posts
- Wallet address support
- IPFS hash metadata

## 📦 Dependencies Installed

```bash
pnpm add lucide-react @radix-ui/react-slot class-variance-authority @radix-ui/react-avatar clsx tailwind-merge
```

Already available:
- `framer-motion` (v12.23.22)
- `next` (15.5.3)
- `react` (19.1.0)
- `tailwindcss` (v4)

## 🚀 Quick Start

### 1. Basic Usage (Single Card)

```tsx
import { ModernPostCard, Post } from '@/components/ModernPostCard';

function MyFeedPage() {
  const post: Post = {
    id: '1',
    type: 'image',
    url: 'https://your-ipfs-gateway.io/ipfs/QmXxx...',
    user: {
      name: 'John Doe',
      username: 'johndoe',
      avatar: 'https://your-ipfs-gateway.io/ipfs/QmYyy...',
    },
    caption: 'Check out my latest NFT!',
    hashtags: ['web3', 'nft', 'art'],
    likes: 1234,
    comments: 56,
    shares: 78,
    pstPrice: '50.00', // PST tokens
    isLiked: false,
  };

  return (
    <ModernPostCard
      post={post}
      isActive={true}
      onLike={(id) => console.log('Liked:', id)}
      onComment={(id) => console.log('Comment:', id)}
      onShare={(id) => console.log('Share:', id)}
      onPurchase={(id) => console.log('Purchase:', id)}
    />
  );
}
```

### 2. Full-Screen Feed (Reels/TikTok Style)

```tsx
import { ModernPostFeed } from '@/components/ModernPostFeed';
import { Post } from '@/components/ModernPostCard';

function ReelsFeedPage() {
  const [posts, setPosts] = useState<Post[]>([...]);

  const handleLoadMore = async () => {
    const response = await fetch('/api/posts?offset=' + posts.length);
    const newPosts = await response.json();
    return newPosts;
  };

  return (
    <ModernPostFeed
      initialPosts={posts}
      onLoadMore={handleLoadMore}
      onLike={handleLike}
      onComment={handleComment}
      onShare={handleShare}
      onPurchase={handlePurchase}
    />
  );
}
```

## 🔌 Integration with Your Web3 SNS

### 1. Integrate with Your Backend API

```tsx
// app/src/lib/services/postService.ts
export async function fetchPosts(offset: number = 0, limit: number = 10) {
  const response = await fetch(`/api/posts?offset=${offset}&limit=${limit}`);
  const data = await response.json();

  return data.map((post: any) => ({
    id: post.id,
    type: post.mediaType,
    url: `https://your-ipfs-gateway.io/ipfs/${post.ipfsHash}`,
    thumbnail: post.thumbnailHash ? `https://your-ipfs-gateway.io/ipfs/${post.thumbnailHash}` : undefined,
    user: {
      name: post.creator.name,
      username: post.creator.username,
      avatar: `https://your-ipfs-gateway.io/ipfs/${post.creator.avatarHash}`,
      walletAddress: post.creator.walletAddress,
    },
    caption: post.caption,
    hashtags: post.hashtags,
    likes: post.likeCount,
    comments: post.commentCount,
    shares: post.shareCount,
    pstPrice: post.pstPrice,
    isLiked: post.isLikedByCurrentUser,
    tokenId: post.tokenId,
    ipfsHash: post.ipfsHash,
  }));
}
```

### 2. Like Functionality with Smart Contract

```tsx
import { useWriteContract, useAccount } from 'wagmi';

function useLikePost() {
  const { address } = useAccount();
  const { writeContract } = useWriteContract();

  const likePost = async (postId: string) => {
    // Update local state immediately (optimistic update)

    try {
      // Record like in backend
      await fetch('/api/posts/' + postId + '/like', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userAddress: address }),
      });

      // Optional: Interact with smart contract if needed
      // await writeContract({
      //   address: CONTRACT_ADDRESS,
      //   abi: CONTRACT_ABI,
      //   functionName: 'likePost',
      //   args: [postId],
      // });
    } catch (error) {
      console.error('Failed to like post:', error);
      // Revert optimistic update
    }
  };

  return { likePost };
}
```

### 3. NFT Purchase with PST Tokens

```tsx
import { useWriteContract, useAccount } from 'wagmi';
import { parseEther } from 'viem';

function usePurchaseNFT() {
  const { address } = useAccount();
  const { writeContract } = useWriteContract();

  const purchaseNFT = async (post: Post) => {
    if (!post.pstPrice || !post.tokenId) return;

    try {
      // 1. Approve PST token spending
      await writeContract({
        address: PST_TOKEN_ADDRESS,
        abi: ERC20_ABI,
        functionName: 'approve',
        args: [WEB3SNS_CONTRACT_ADDRESS, parseEther(post.pstPrice)],
      });

      // 2. Purchase NFT (90-5-5 distribution handled by contract)
      await writeContract({
        address: WEB3SNS_CONTRACT_ADDRESS,
        abi: WEB3SNS_ABI,
        functionName: 'purchasePost',
        args: [post.tokenId, parseEther(post.pstPrice)],
      });

      // 3. Update UI
      alert('NFT purchased successfully!');
    } catch (error) {
      console.error('Purchase failed:', error);
    }
  };

  return { purchaseNFT };
}
```

### 4. Share Functionality

```tsx
async function sharePost(post: Post) {
  const shareUrl = `${window.location.origin}/post/${post.id}`;
  const shareText = `${post.caption} by @${post.user.username}`;

  if (navigator.share) {
    // Native Web Share API
    try {
      await navigator.share({
        title: `Post by ${post.user.name}`,
        text: shareText,
        url: shareUrl,
      });

      // Record share in backend
      await fetch(`/api/posts/${post.id}/share`, { method: 'POST' });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  } else {
    // Fallback: Copy to clipboard
    await navigator.clipboard.writeText(shareUrl);
    alert('Link copied to clipboard!');
  }
}
```

## 🎨 Customization

### Modify Colors for Your Brand

Edit `/app/src/app/globals.css`:

```css
:root {
  /* Change primary color for buttons and badges */
  --primary: oklch(0.5 0.2 250); /* Blue-purple gradient */
  --primary-foreground: oklch(1 0 0); /* White text */

  /* Accent color for interactions */
  --accent: oklch(0.7 0.15 180);
  --accent-foreground: oklch(0.2 0 0);
}
```

### Adjust Card Layout

Modify the spacing in `/app/src/components/ModernPostCard.tsx`:

```tsx
// Change bottom padding for mobile navigation
<div className="absolute bottom-0 left-0 right-0 p-6 pb-20 z-10">
  {/* Content */}
</div>
```

### Add Custom Interactions

Add new buttons to the action column:

```tsx
{/* Bookmark Button */}
<motion.div whileTap={{ scale: 0.9 }} className="flex flex-col items-center gap-1">
  <Button
    size="icon"
    variant="ghost"
    className="h-14 w-14 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-sm"
    onClick={() => onBookmark(post.id)}
  >
    <Bookmark className="h-7 w-7 text-white" />
  </Button>
</motion.div>
```

## 📱 Mobile Optimization

The components are mobile-first and include:
- Touch-friendly button sizes (h-14 w-14 = 56px)
- Swipe gestures for navigation (drag to scroll)
- Snap scrolling for smooth transitions
- Optimized video playback with poster images
- Accessibility features (ARIA labels, semantic HTML)

## 🔧 Troubleshooting

### Videos Not Playing
- Check IPFS gateway CORS settings
- Ensure video format is supported (MP4 recommended)
- Add poster/thumbnail for better UX

### Styling Issues
- Clear browser cache and rebuild: `pnpm run build`
- Check Tailwind v4 compatibility
- Verify CSS variable names in globals.css

### Type Errors
- Import types from `@/components/ModernPostCard`
- Update `tsconfig.json` paths if needed

## 📚 API Integration Example

```typescript
// pages/api/posts/index.ts
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const offset = parseInt(searchParams.get('offset') || '0');
  const limit = parseInt(searchParams.get('limit') || '10');

  const posts = await prisma.post.findMany({
    skip: offset,
    take: limit,
    include: {
      creator: true,
      _count: {
        select: {
          likes: true,
          comments: true,
          shares: true,
        },
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
  });

  return Response.json(posts);
}
```

## 🎯 Next Steps

1. **Connect to Your Backend**: Replace sample data with real API calls
2. **Implement Smart Contract Interactions**: Use wagmi hooks for Web3 operations
3. **Add Comment System**: Create a comment modal/page
4. **Optimize IPFS Loading**: Implement caching and CDN
5. **Add Analytics**: Track user interactions for feed algorithm
6. **Implement Moderation**: Content filtering and reporting

## 📖 Additional Resources

- [Framer Motion Docs](https://www.framer.com/motion/)
- [Radix UI Docs](https://www.radix-ui.com/)
- [Tailwind CSS v4](https://tailwindcss.com/)
- [wagmi Docs](https://wagmi.sh/)

---

**Need help?** Check the example file at `/app/src/components/examples/ModernPostCardExample.tsx`
