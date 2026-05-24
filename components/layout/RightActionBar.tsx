import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HiHeart, HiChat, HiShare, HiBookmark, HiOutlineHeart, HiOutlineBookmark } from 'react-icons/hi';
import { supabase } from '../../lib/supabase';
import { useStore } from '../../lib/store';
import toast from 'react-hot-toast';
import type { Post } from '../../types';

interface RightActionBarProps {
  post: Post;
  onCommentClick: () => void;
}

export default function RightActionBar({ post, onCommentClick }: RightActionBarProps) {
  const user = useStore((s) => s.user);
  const [liked, setLiked] = useState(post.has_liked);
  const [saved, setSaved] = useState(post.has_bookmarked);
  const [likesCount, setLikesCount] = useState(post.likes_count);

  const handleLike = async () => {
    if (!user) return;
    setLiked(!liked);
    setLikesCount((c) => (liked ? c - 1 : c + 1));

    if (liked) {
      await supabase.from('likes').delete().eq('user_id', user.id).eq('post_id', post.id);
    } else {
      await supabase.from('likes').insert({ user_id: user.id, post_id: post.id });
    }
  };

  const handleSave = async () => {
    if (!user) return;
    setSaved(!saved);

    if (saved) {
      await supabase.from('bookmarks').delete().eq('user_id', user.id).eq('post_id', post.id);
    } else {
      await supabase.from('bookmarks').insert({ user_id: user.id, post_id: post.id });
    }
  };

  const handleShare = () => {
    navigator.clipboard?.writeText(`${window.location.origin}/post/${post.id}`);
    toast.success('Link copied to clipboard');
  };

  const actions = [
    {
      icon: liked ? HiHeart : HiOutlineHeart,
      activeIcon: HiHeart,
      label: 'Like',
      count: likesCount,
      active: liked,
      onClick: handleLike,
      color: 'text-red-500',
    },
    {
      icon: HiChat,
      label: 'Comment',
      count: post.comments_count,
      onClick: onCommentClick,
    },
    {
      icon: HiShare,
      label: 'Share',
      onClick: handleShare,
    },
    {
      icon: saved ? HiBookmark : HiOutlineBookmark,
      activeIcon: HiBookmark,
      label: 'Save',
      active: saved,
      onClick: handleSave,
      color: 'text-yellow-500',
    },
  ];

  return (
    <div className="flex flex-col items-center gap-4 py-4">
      <AnimatePresence mode="popLayout">
        {actions.map((action) => {
          const Icon = action.icon;
          const isActive = action.active;
          return (
            <motion.div
              key={action.label}
              layout
              className="flex flex-col items-center gap-1"
            >
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.85 }}
                onClick={action.onClick}
                className={`p-2 rounded-full transition-colors hover:bg-gray-800 ${
                  isActive ? action.color || 'text-white' : 'text-gray-300'
                }`}
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={isActive ? 'active' : 'inactive'}
                    initial={{ scale: 0.5 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0.5 }}
                  >
                    <Icon className="w-7 h-7" />
                  </motion.div>
                </AnimatePresence>
              </motion.button>
              {'count' in action && action.count !== undefined && (
                <span className="text-xs text-gray-400 font-medium">
                  {action.count > 999 ? `${(action.count / 1000).toFixed(1)}k` : action.count}
                </span>
              )}
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
