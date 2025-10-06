"use client";

import React, { useState, useRef, useEffect } from 'react';
import { motion, PanInfo } from 'framer-motion';
import { ModernPostCard, Post } from './ModernPostCard';

interface ModernPostFeedProps {
  initialPosts: Post[];
  onLoadMore?: () => Promise<Post[]>;
  onLike: (id: string) => void;
  onComment: (id: string) => void;
  onShare: (id: string) => void;
  onPurchase: (id: string) => void;
}

export function ModernPostFeed({
  initialPosts,
  onLoadMore,
  onLike,
  onComment,
  onShare,
  onPurchase,
}: ModernPostFeedProps) {
  const [posts, setPosts] = useState<Post[]>(initialPosts);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const fetchMorePosts = async () => {
    if (isLoading || !onLoadMore) return;
    setIsLoading(true);

    try {
      const newPosts = await onLoadMore();
      setPosts((prev) => [...prev, ...newPosts]);
    } catch (error) {
      console.error('Failed to load more posts:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const container = e.currentTarget;
    const scrollTop = container.scrollTop;
    const itemHeight = container.clientHeight;
    const newIndex = Math.round(scrollTop / itemHeight);

    if (newIndex !== currentIndex) {
      setCurrentIndex(newIndex);
    }

    // Load more when approaching the end
    if (newIndex >= posts.length - 2 && !isLoading && onLoadMore) {
      fetchMorePosts();
    }
  };

  const handleDragEnd = (event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const threshold = 50;
    const container = containerRef.current;
    if (!container) return;

    if (info.offset.y < -threshold && currentIndex < posts.length - 1) {
      // Swipe up - next post
      const nextIndex = currentIndex + 1;
      container.scrollTo({
        top: nextIndex * container.clientHeight,
        behavior: 'smooth',
      });
      setCurrentIndex(nextIndex);
    } else if (info.offset.y > threshold && currentIndex > 0) {
      // Swipe down - previous post
      const prevIndex = currentIndex - 1;
      container.scrollTo({
        top: prevIndex * container.clientHeight,
        behavior: 'smooth',
      });
      setCurrentIndex(prevIndex);
    }
  };

  return (
    <div className="relative w-full h-screen overflow-hidden bg-black">
      {/* Scrollable Feed Container */}
      <motion.div
        ref={containerRef}
        className="w-full h-screen overflow-y-scroll snap-y snap-mandatory scrollbar-hide"
        onScroll={handleScroll}
        style={{
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
        }}
      >
        <style jsx>{`
          .scrollbar-hide::-webkit-scrollbar {
            display: none;
          }
        `}</style>

        {/* Post Cards */}
        {posts.map((post, index) => (
          <motion.div
            key={post.id}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={0.2}
            onDragEnd={handleDragEnd}
          >
            <ModernPostCard
              post={post}
              isActive={index === currentIndex}
              onLike={onLike}
              onComment={onComment}
              onShare={onShare}
              onPurchase={onPurchase}
            />
          </motion.div>
        ))}

        {/* Loading Indicator */}
        {isLoading && (
          <div className="w-full h-screen flex items-center justify-center bg-black">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-white" role="status" aria-label="Loading more posts"></div>
          </div>
        )}
      </motion.div>

      {/* Progress Indicator Dots */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 flex gap-1" role="navigation" aria-label="Post progress indicator">
        {posts.slice(0, Math.min(5, posts.length)).map((_, index) => (
          <div
            key={index}
            className={`h-1 rounded-full transition-all duration-300 ${
              index === currentIndex
                ? 'w-8 bg-white'
                : 'w-1 bg-white/40'
            }`}
            aria-label={`Post ${index + 1} ${index === currentIndex ? '(current)' : ''}`}
          />
        ))}
      </div>
    </div>
  );
}

export default ModernPostFeed;
