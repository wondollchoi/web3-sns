"use client";

import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Heart, MessageCircle, Share2, ShoppingCart, Play, Pause, Volume2, VolumeX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';

export interface Post {
  id: string;
  type: 'video' | 'image';
  url: string;
  thumbnail?: string;
  user: {
    name: string;
    username: string;
    avatar: string;
  };
  caption: string;
  hashtags?: string[];
  likes: number;
  comments: number;
  shares: number;
  pstPrice?: string;
  isLiked?: boolean;
}

interface ModernPostCardProps {
  post: Post;
  isActive?: boolean;
  onLike: (id: string) => void;
  onComment: (id: string) => void;
  onShare: (id: string) => void;
  onPurchase: (id: string) => void;
}

export function ModernPostCard({
  post,
  isActive = true,
  onLike,
  onComment,
  onShare,
  onPurchase,
}: ModernPostCardProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current && post.type === 'video') {
      if (isActive) {
        videoRef.current.play().catch(() => {});
        setIsPlaying(true);
      } else {
        videoRef.current.pause();
        setIsPlaying(false);
      }
    }
  }, [isActive, post.type]);

  const togglePlayPause = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const formatNumber = (num: number): string => {
    if (num >= 1000000) {
      return `${(num / 1000000).toFixed(1)}M`;
    }
    if (num >= 1000) {
      return `${(num / 1000).toFixed(1)}K`;
    }
    return num.toString();
  };

  return (
    <div className="relative w-full h-screen snap-start snap-always overflow-hidden bg-black">
      {/* Media Content */}
      {post.type === 'video' ? (
        <>
          <video
            ref={videoRef}
            src={post.url}
            className="absolute inset-0 w-full h-full object-cover"
            loop
            muted={isMuted}
            playsInline
            poster={post.thumbnail}
            aria-label={`Video post by ${post.user.name}`}
          />
          <div className="absolute top-4 right-4 z-20 flex gap-2">
            <Button
              size="icon"
              variant="ghost"
              className="bg-black/40 hover:bg-black/60 text-white rounded-full"
              onClick={togglePlayPause}
              aria-label={isPlaying ? 'Pause video' : 'Play video'}
            >
              {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
            </Button>
            <Button
              size="icon"
              variant="ghost"
              className="bg-black/40 hover:bg-black/60 text-white rounded-full"
              onClick={toggleMute}
              aria-label={isMuted ? 'Unmute video' : 'Mute video'}
            >
              {isMuted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
            </Button>
          </div>
        </>
      ) : (
        <img
          src={post.url}
          alt={post.caption}
          className="absolute inset-0 w-full h-full object-cover"
        />
      )}

      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/80" />

      {/* Content Overlay */}
      <div className="absolute bottom-0 left-0 right-0 p-6 pb-8 z-10">
        <div className="flex items-end justify-between gap-4">
          {/* Left Content */}
          <div className="flex-1 space-y-4 max-w-[calc(100%-80px)]">
            {/* User Info */}
            <div className="flex items-center gap-3">
              <Avatar className="h-12 w-12 border-2 border-white">
                <AvatarImage src={post.user.avatar} alt={post.user.name} />
                <AvatarFallback>{post.user.name[0]}</AvatarFallback>
              </Avatar>
              <div className="overflow-hidden">
                <h3 className="text-white font-semibold text-lg truncate">
                  {post.user.name}
                </h3>
                <p className="text-white/80 text-sm truncate">@{post.user.username}</p>
              </div>
            </div>

            {/* Caption */}
            <p className="text-white text-sm line-clamp-2">{post.caption}</p>

            {/* Hashtags */}
            {post.hashtags && post.hashtags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {post.hashtags.map((tag, index) => (
                  <span key={index} className="text-blue-400 text-sm hover:underline cursor-pointer">
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            {/* PST Price Badge */}
            {post.pstPrice && (
              <Badge className="bg-gradient-to-r from-blue-500 to-purple-600 text-white border-0">
                NFT • {post.pstPrice} PST
              </Badge>
            )}
          </div>

          {/* Right Action Buttons */}
          <div className="flex flex-col gap-4 items-center">
            {/* Like Button */}
            <motion.div
              whileTap={{ scale: 0.9 }}
              className="flex flex-col items-center gap-1"
            >
              <Button
                size="icon"
                variant="ghost"
                className="h-14 w-14 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-sm"
                onClick={() => onLike(post.id)}
                aria-label={post.isLiked ? 'Unlike post' : 'Like post'}
              >
                <Heart
                  className={`h-7 w-7 ${
                    post.isLiked ? 'fill-red-500 text-red-500' : 'text-white'
                  }`}
                />
              </Button>
              <span className="text-white text-xs font-medium">
                {formatNumber(post.likes)}
              </span>
            </motion.div>

            {/* Comment Button */}
            <motion.div
              whileTap={{ scale: 0.9 }}
              className="flex flex-col items-center gap-1"
            >
              <Button
                size="icon"
                variant="ghost"
                className="h-14 w-14 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-sm"
                onClick={() => onComment(post.id)}
                aria-label="View comments"
              >
                <MessageCircle className="h-7 w-7 text-white" />
              </Button>
              <span className="text-white text-xs font-medium">
                {formatNumber(post.comments)}
              </span>
            </motion.div>

            {/* Share Button */}
            <motion.div
              whileTap={{ scale: 0.9 }}
              className="flex flex-col items-center gap-1"
            >
              <Button
                size="icon"
                variant="ghost"
                className="h-14 w-14 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-sm"
                onClick={() => onShare(post.id)}
                aria-label="Share post"
              >
                <Share2 className="h-7 w-7 text-white" />
              </Button>
              <span className="text-white text-xs font-medium">
                {formatNumber(post.shares)}
              </span>
            </motion.div>

            {/* Purchase Button (if NFT) */}
            {post.pstPrice && (
              <motion.div whileTap={{ scale: 0.9 }}>
                <Button
                  size="icon"
                  className="h-14 w-14 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white"
                  onClick={() => onPurchase(post.id)}
                  aria-label={`Purchase NFT for ${post.pstPrice} PST`}
                >
                  <ShoppingCart className="h-7 w-7" />
                </Button>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ModernPostCard;
