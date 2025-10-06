'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';

interface Post {
  id: string;
  content: string;
  mediaUrl: string;
  mediaType: 'image' | 'video';
  creator: {
    address: string;
    username?: string;
    profileImage?: string;
  };
  price?: string;
  likes: number;
  comments: number;
  isLiked?: boolean;
}

export function ReelsFeed() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRefs = useRef<{ [key: string]: HTMLVideoElement }>({});

  useEffect(() => {
    fetchPosts();
  }, []);

  useEffect(() => {
    // Auto-play current video
    if (posts[currentIndex]?.mediaType === 'video') {
      const video = videoRefs.current[posts[currentIndex].id];
      video?.play();
    }

    // Pause other videos
    posts.forEach((post, idx) => {
      if (idx !== currentIndex && post.mediaType === 'video') {
        const video = videoRefs.current[post.id];
        video?.pause();
      }
    });
  }, [currentIndex, posts]);

  const fetchPosts = async () => {
    try {
      const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/api/posts/feed`);
      setPosts(response.data.posts || []);
    } catch (error) {
      console.error('Failed to fetch posts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleScroll = (direction: 'up' | 'down') => {
    if (direction === 'down' && currentIndex < posts.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else if (direction === 'up' && currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const handleLike = async (postId: string) => {
    try {
      await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/posts/${postId}/like`);
      setPosts(posts.map(p =>
        p.id === postId
          ? { ...p, isLiked: !p.isLiked, likes: p.isLiked ? p.likes - 1 : p.likes + 1 }
          : p
      ));
    } catch (error) {
      console.error('Failed to like post:', error);
    }
  };

  const handlePurchase = async (postId: string) => {
    // Handle NFT purchase
    console.log('Purchase post:', postId);
  };

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-black">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  const currentPost = posts[currentIndex];

  return (
    <div
      ref={containerRef}
      className="relative h-screen w-full overflow-hidden bg-black snap-y snap-mandatory"
    >
      {/* Navigation Overlay */}
      <div className="absolute inset-0 z-10 pointer-events-none">
        <button
          onClick={() => handleScroll('up')}
          className="absolute top-8 left-1/2 -translate-x-1/2 pointer-events-auto text-white/50 hover:text-white transition-colors"
          disabled={currentIndex === 0}
        >
          <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
          </svg>
        </button>
        <button
          onClick={() => handleScroll('down')}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 pointer-events-auto text-white/50 hover:text-white transition-colors"
          disabled={currentIndex === posts.length - 1}
        >
          <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>
      </div>

      {/* Post Container */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentPost?.id}
          initial={{ opacity: 0, y: 100 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -100 }}
          transition={{ duration: 0.3 }}
          className="relative h-full w-full"
        >
          {/* Media */}
          <div className="absolute inset-0">
            {currentPost?.mediaType === 'video' ? (
              <video
                ref={(el) => {
                  if (el) videoRefs.current[currentPost.id] = el;
                }}
                src={currentPost.mediaUrl}
                className="w-full h-full object-cover"
                loop
                muted
                playsInline
              />
            ) : (
              <img
                src={currentPost?.mediaUrl}
                alt="Post"
                className="w-full h-full object-cover"
              />
            )}
            {/* Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
          </div>

          {/* Action Buttons */}
          <div className="absolute right-4 bottom-32 flex flex-col gap-6 z-20">
            {/* Like Button */}
            <button
              onClick={() => handleLike(currentPost?.id)}
              className="flex flex-col items-center gap-1 text-white"
            >
              <motion.div
                whileTap={{ scale: 1.2 }}
                className={`w-12 h-12 rounded-full flex items-center justify-center ${
                  currentPost?.isLiked ? 'bg-red-500' : 'bg-white/20'
                }`}
              >
                <svg className="w-6 h-6" fill={currentPost?.isLiked ? 'currentColor' : 'none'} viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </motion.div>
              <span className="text-xs font-medium">{currentPost?.likes || 0}</span>
            </button>

            {/* Comment Button */}
            <button className="flex flex-col items-center gap-1 text-white">
              <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>
              <span className="text-xs font-medium">{currentPost?.comments || 0}</span>
            </button>

            {/* Share Button */}
            <button className="flex flex-col items-center gap-1 text-white">
              <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                </svg>
              </div>
              <span className="text-xs font-medium">Share</span>
            </button>

            {/* Purchase Button */}
            {currentPost?.price && (
              <button
                onClick={() => handlePurchase(currentPost.id)}
                className="flex flex-col items-center gap-1 text-white"
              >
                <motion.div
                  whileTap={{ scale: 1.2 }}
                  className="w-12 h-12 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center"
                >
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </motion.div>
                <span className="text-xs font-medium">{currentPost.price} ETH</span>
              </button>
            )}
          </div>

          {/* Bottom Info */}
          <div className="absolute bottom-0 left-0 right-0 p-6 z-20 text-white">
            {/* User Info */}
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                {currentPost?.creator.profileImage ? (
                  <img src={currentPost.creator.profileImage} alt="Profile" className="w-full h-full rounded-full object-cover" />
                ) : (
                  <span className="text-sm font-bold">
                    {currentPost?.creator.username?.[0] || currentPost?.creator.address.slice(0, 2)}
                  </span>
                )}
              </div>
              <div>
                <p className="font-semibold">
                  {currentPost?.creator.username || `${currentPost?.creator.address.slice(0, 6)}...${currentPost?.creator.address.slice(-4)}`}
                </p>
                <p className="text-xs text-white/60">{currentPost?.creator.address.slice(0, 10)}...</p>
              </div>
              <button className="ml-auto px-4 py-1.5 rounded-full bg-white/20 backdrop-blur-sm text-sm font-medium hover:bg-white/30 transition-colors">
                Follow
              </button>
            </div>

            {/* Caption */}
            <p className="text-sm line-clamp-2 mb-2">{currentPost?.content}</p>

            {/* Progress Indicator */}
            <div className="flex gap-1 mt-4">
              {posts.map((_, idx) => (
                <div
                  key={idx}
                  className={`h-0.5 flex-1 rounded-full transition-all ${
                    idx === currentIndex ? 'bg-white' : 'bg-white/30'
                  }`}
                />
              ))}
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
