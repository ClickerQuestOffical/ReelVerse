import { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HiPlay, HiPause } from 'react-icons/hi';
import RightActionBar from '../layout/RightActionBar';
import CommentSection from './CommentSection';
import type { Post } from '../../types';

interface PostCardProps {
  post: Post;
}

export default function PostCard({ post }: PostCardProps) {
  const [showComments, setShowComments] = useState(false);
  const [muted, setMuted] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);

  const videoPost = post.media?.find((m) => m.type === 'video');
  const imagePost = post.media?.find((m) => m.type === 'image');
  const mediaUrl = videoPost?.url || imagePost?.url;

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    setMuted(!muted);
    if (videoRef.current) {
      videoRef.current.muted = !muted;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex gap-4 max-w-[900px] mx-auto py-6 px-4"
    >
      {videoPost ? (
        <div className="relative flex-1 max-w-[600px] aspect-[9/16] bg-gray-900 rounded-2xl overflow-hidden group">
          <video
            ref={videoRef}
            src={mediaUrl}
            loop
            autoPlay
            playsInline
            muted={muted}
            className="w-full h-full object-cover"
          />
          <button
            onClick={toggleMute}
            className="absolute top-4 right-4 p-2 bg-black/50 rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity"
          >
            {muted ? <HiPlay className="w-5 h-5" /> : <HiPause className="w-5 h-5" />}
          </button>
        </div>
      ) : (
        <div className="relative flex-1 max-w-[600px] bg-gray-900 rounded-2xl overflow-hidden">
          <img
            src={mediaUrl}
            alt={post.caption || 'Post'}
            className="w-full object-cover max-h-[700px]"
          />
        </div>
      )}

      <div className="flex flex-col items-center gap-4 py-4">
        <RightActionBar post={post} onCommentClick={() => setShowComments(true)} />
      </div>

      <AnimatePresence>
        {showComments && (
          <CommentSection postId={post.id} onClose={() => setShowComments(false)} />
        )}
      </AnimatePresence>
    </motion.div>
  );
}
