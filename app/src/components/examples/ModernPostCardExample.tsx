"use client";

import React, { useState } from 'react';
import { ModernPostCard, Post } from '../ModernPostCard';
import { ModernPostFeed } from '../ModernPostFeed';

/**
 * Example usage of ModernPostCard and ModernPostFeed components
 *
 * This demonstrates how to integrate the Instagram/TikTok-style post cards
 * with your Web3 SNS platform's IPFS content and PST token economy.
 */

// Sample data generator - replace with your actual data from backend/IPFS
const generateSamplePosts = (count: number, startId: number = 1): Post[] => {
  const samplePosts: Post[] = [];

  for (let i = 0; i < count; i++) {
    const id = startId + i;
    samplePosts.push({
      id: `post-${id}`,
      type: Math.random() > 0.5 ? 'image' : 'video',
      // Replace these with your actual IPFS URLs
      url: `https://images.unsplash.com/photo-${1618005182384 + id}?w=400&h=800&fit=crop`,
      thumbnail: `https://images.unsplash.com/photo-${1618005182384 + id}?w=400&h=800&fit=crop`,
      user: {
        name: `Creator ${id}`,
        username: `creator${id}`,
        avatar: `https://i.pravatar.cc/150?img=${id}`,
        walletAddress: `0x${Math.random().toString(16).substr(2, 40)}`,
      },
      caption: `Amazing content from Creator ${id}! Check out this exclusive NFT on our Web3 SNS platform.`,
      hashtags: ['web3', 'nft', 'crypto', 'art'],
      likes: Math.floor(Math.random() * 50000),
      comments: Math.floor(Math.random() * 1000),
      shares: Math.floor(Math.random() * 500),
      pstPrice: Math.random() > 0.3 ? `${(Math.random() * 100).toFixed(2)}` : undefined,
      isLiked: Math.random() > 0.5,
      createdAt: new Date(Date.now() - Math.random() * 86400000).toISOString(),
      tokenId: `${id}`,
      ipfsHash: `Qm${Math.random().toString(36).substring(2, 15)}`,
    });
  }

  return samplePosts;
};

export function ModernPostCardExample() {
  const [posts, setPosts] = useState<Post[]>(generateSamplePosts(5));

  // Handle like action - integrate with your smart contract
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

    // TODO: Call your backend API to record the like
    console.log('Like post:', id);
  };

  // Handle comment action - open comment modal/page
  const handleComment = (id: string) => {
    // TODO: Navigate to comment page or open comment modal
    console.log('Comment on post:', id);
  };

  // Handle share action - Web3 social sharing
  const handleShare = async (id: string) => {
    const post = posts.find(p => p.id === id);
    if (!post) return;

    // Web Share API integration
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Post by ${post.user.name}`,
          text: post.caption,
          url: `${window.location.origin}/post/${id}`,
        });
      } catch (error) {
        console.error('Error sharing:', error);
      }
    } else {
      // Fallback: Copy link to clipboard
      const url = `${window.location.origin}/post/${id}`;
      navigator.clipboard.writeText(url);
      alert('Link copied to clipboard!');
    }
  };

  // Handle NFT purchase - integrate with your smart contract
  const handlePurchase = async (id: string) => {
    const post = posts.find(p => p.id === id);
    if (!post || !post.pstPrice) return;

    // TODO: Integrate with your Web3SNSPostsERC1155 contract
    console.log('Purchase NFT:', {
      postId: id,
      tokenId: post.tokenId,
      price: post.pstPrice,
      ipfsHash: post.ipfsHash,
    });

    // Example integration steps:
    // 1. Connect to wallet (already done via wagmi)
    // 2. Call your contract's purchase/mint function
    // 3. Transfer PST tokens to creator (90%), platform (5%), referrer (5%)
    // 4. Update UI to show purchase success

    alert(`Purchasing NFT for ${post.pstPrice} PST tokens`);
  };

  // Load more posts - integrate with your backend API
  const handleLoadMore = async (): Promise<Post[]> => {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Generate more sample posts
    const newPosts = generateSamplePosts(3, posts.length + 1);

    // TODO: Replace with actual API call
    // const response = await fetch('/api/posts?offset=' + posts.length);
    // const newPosts = await response.json();

    return newPosts;
  };

  return (
    <div className="w-full h-screen">
      {/* Full-screen feed view (Instagram Reels / TikTok style) */}
      <ModernPostFeed
        initialPosts={posts}
        onLoadMore={handleLoadMore}
        onLike={handleLike}
        onComment={handleComment}
        onShare={handleShare}
        onPurchase={handlePurchase}
      />

      {/* Alternative: Single card view for traditional feed */}
      {/*
      <div className="space-y-4 p-4">
        {posts.map((post) => (
          <ModernPostCard
            key={post.id}
            post={post}
            isActive={true}
            onLike={handleLike}
            onComment={handleComment}
            onShare={handleShare}
            onPurchase={handlePurchase}
          />
        ))}
      </div>
      */}
    </div>
  );
}

export default ModernPostCardExample;
