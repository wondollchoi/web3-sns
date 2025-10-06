"use client";

/**
 * Test page for ModernPostCard component
 *
 * Visit: http://localhost:3000/test-post-card
 *
 * This page demonstrates the ModernPostCard and ModernPostFeed components
 * with sample data. Use this to verify the components work correctly
 * before integrating with your real data.
 */

import React, { useState } from 'react';
import { ModernPostFeed } from '@/components/ModernPostFeed';
import { Post } from '@/components/ModernPostCard';

export default function TestPostCardPage() {
  const [posts, setPosts] = useState<Post[]>([
    {
      id: '1',
      type: 'image',
      url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400&h=800&fit=crop',
      user: {
        name: 'Sarah Johnson',
        username: 'sarahj',
        avatar: 'https://i.pravatar.cc/150?img=1',
      },
      caption: 'Amazing sunset vibes 🌅 Check out this exclusive NFT collection!',
      hashtags: ['sunset', 'nft', 'web3', 'art'],
      likes: 12500,
      comments: 342,
      shares: 89,
      pstPrice: '50.00',
      isLiked: false,
    },
    {
      id: '2',
      type: 'image',
      url: 'https://images.unsplash.com/photo-1618556450994-a6a128ef0d9d?w=400&h=800&fit=crop',
      user: {
        name: 'Alex Chen',
        username: 'alexc',
        avatar: 'https://i.pravatar.cc/150?img=2',
      },
      caption: 'Digital art meets reality ✨ Limited edition NFT available now!',
      hashtags: ['digitalart', 'nft', 'crypto'],
      likes: 8900,
      comments: 234,
      shares: 56,
      pstPrice: '120.00',
      isLiked: false,
    },
    {
      id: '3',
      type: 'image',
      url: 'https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?w=400&h=800&fit=crop',
      user: {
        name: 'Maria Garcia',
        username: 'mariag',
        avatar: 'https://i.pravatar.cc/150?img=3',
      },
      caption: 'Exploring the metaverse 🚀 Join me on this journey!',
      hashtags: ['metaverse', 'web3', 'virtual'],
      likes: 15600,
      comments: 567,
      shares: 123,
      isLiked: true,
    },
    {
      id: '4',
      type: 'image',
      url: 'https://images.unsplash.com/photo-1620641788421-7a1c342ea42e?w=400&h=800&fit=crop',
      user: {
        name: 'David Kim',
        username: 'davidk',
        avatar: 'https://i.pravatar.cc/150?img=4',
      },
      caption: 'New collection dropping soon! Stay tuned 🎨',
      hashtags: ['collection', 'nft', 'art'],
      likes: 23400,
      comments: 891,
      shares: 234,
      pstPrice: '200.00',
      isLiked: false,
    },
    {
      id: '5',
      type: 'image',
      url: 'https://images.unsplash.com/photo-1618005198919-d3d4b5a92ead?w=400&h=800&fit=crop',
      user: {
        name: 'Emily Zhang',
        username: 'emilyz',
        avatar: 'https://i.pravatar.cc/150?img=5',
      },
      caption: 'Abstract vibes in the blockchain world 🌐',
      hashtags: ['abstract', 'blockchain', 'web3'],
      likes: 7800,
      comments: 156,
      shares: 45,
      isLiked: false,
    },
  ]);

  // Handle like - updates local state
  const handleLike = (id: string) => {
    setPosts((prev) =>
      prev.map((post) =>
        post.id === id
          ? {
              ...post,
              isLiked: !post.isLiked,
              likes: post.isLiked ? post.likes - 1 : post.likes + 1,
            }
          : post
      )
    );
    console.log('✅ Liked post:', id);
  };

  // Handle comment - log to console
  const handleComment = (id: string) => {
    console.log('💬 Comment on post:', id);
    alert(`Comment functionality - Post ID: ${id}\n\nTODO: Implement comment modal or navigate to comment page`);
  };

  // Handle share - Web Share API or clipboard
  const handleShare = async (id: string) => {
    const post = posts.find(p => p.id === id);
    if (!post) return;

    const shareUrl = `${window.location.origin}/post/${id}`;
    const shareText = `${post.caption} by @${post.user.username}`;

    console.log('🔗 Share post:', id);

    if (navigator.share) {
      try {
        await navigator.share({
          title: `Post by ${post.user.name}`,
          text: shareText,
          url: shareUrl,
        });
        console.log('✅ Shared successfully via Web Share API');
      } catch (error) {
        if ((error as Error).name !== 'AbortError') {
          console.error('Share failed:', error);
        }
      }
    } else {
      // Fallback: Copy to clipboard
      try {
        await navigator.clipboard.writeText(shareUrl);
        alert('Link copied to clipboard!');
        console.log('✅ Link copied to clipboard');
      } catch (error) {
        console.error('Clipboard failed:', error);
      }
    }
  };

  // Handle purchase - mock NFT purchase
  const handlePurchase = (id: string) => {
    const post = posts.find(p => p.id === id);
    if (!post || !post.pstPrice) return;

    console.log('🛒 Purchase NFT:', {
      postId: id,
      price: post.pstPrice,
      creator: post.user.username,
    });

    alert(
      `NFT Purchase\n\n` +
      `Post ID: ${id}\n` +
      `Price: ${post.pstPrice} PST\n` +
      `Creator: @${post.user.username}\n\n` +
      `TODO: Implement smart contract integration\n` +
      `1. Approve PST token spending\n` +
      `2. Call purchasePost(tokenId, amount)\n` +
      `3. Update UI on success`
    );
  };

  // Load more posts - generate sample data
  const handleLoadMore = async (): Promise<Post[]> => {
    console.log('📥 Loading more posts...');

    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Generate new sample posts
    const newPosts: Post[] = [
      {
        id: `${posts.length + 1}`,
        type: 'image',
        url: `https://images.unsplash.com/photo-${1618005182384 + posts.length}?w=400&h=800&fit=crop`,
        user: {
          name: `Creator ${posts.length + 1}`,
          username: `creator${posts.length + 1}`,
          avatar: `https://i.pravatar.cc/150?img=${posts.length + 1}`,
        },
        caption: `Fresh content just for you! Post #${posts.length + 1} 🎉`,
        hashtags: ['new', 'fresh', 'web3'],
        likes: Math.floor(Math.random() * 50000),
        comments: Math.floor(Math.random() * 1000),
        shares: Math.floor(Math.random() * 500),
        pstPrice: Math.random() > 0.3 ? `${(Math.random() * 300).toFixed(2)}` : undefined,
        isLiked: false,
      },
    ];

    console.log('✅ Loaded', newPosts.length, 'new posts');
    return newPosts;
  };

  return (
    <div className="relative">
      {/* Info Banner - Remove in production */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-50 max-w-md mx-auto px-4">
        <div className="bg-blue-600 text-white text-sm px-4 py-2 rounded-lg shadow-lg text-center">
          🧪 Test Mode - Check browser console for interaction logs
        </div>
      </div>

      {/* Full-screen feed */}
      <ModernPostFeed
        initialPosts={posts}
        onLoadMore={handleLoadMore}
        onLike={handleLike}
        onComment={handleComment}
        onShare={handleShare}
        onPurchase={handlePurchase}
      />
    </div>
  );
}
