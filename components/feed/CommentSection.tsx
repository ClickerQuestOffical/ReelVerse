import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { supabase } from '../../lib/supabase';
import { Avatar } from '../ui/Avatar';
import { Spinner } from '../ui/Spinner';
import type { Comment } from '../../types';
import { HiArrowUp } from 'react-icons/hi';
import { useStore } from '../../lib/store';
import toast from 'react-hot-toast';

interface CommentSectionProps {
  postId: string;
  onClose: () => void;
}

export default function CommentSection({ postId, onClose }: CommentSectionProps) {
  const user = useStore((s) => s.user);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [content, setContent] = useState('');
  const [sending, setSending] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchComments();
    inputRef.current?.focus();
  }, [postId]);

  const fetchComments = async () => {
    const { data } = await supabase
      .from('comments')
      .select('*, profile:profiles!user_id(*)')
      .eq('post_id', postId)
      .order('created_at', { ascending: false });
    if (data) setComments(data as unknown as Comment[]);
    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() || !user) return;
    setSending(true);

    const { error } = await supabase.from('comments').insert({
      post_id: postId,
      user_id: user.id,
      content: content.trim(),
    });

    if (error) {
      toast.error('Failed to send comment');
    } else {
      setContent('');
      fetchComments();
    }
    setSending(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 100 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 100 }}
      className="fixed right-0 top-0 h-full w-80 bg-gray-900 border-l border-gray-800 z-40 flex flex-col"
    >
      <div className="flex items-center justify-between p-4 border-b border-gray-800">
        <h3 className="font-semibold text-lg">Comments</h3>
        <button onClick={onClose} className="text-gray-400 hover:text-white text-xl">
          &times;
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {loading ? (
          <div className="flex justify-center pt-8">
            <Spinner />
          </div>
        ) : comments.length === 0 ? (
          <p className="text-center text-gray-500 pt-8">No comments yet</p>
        ) : (
          comments.map((comment) => (
            <div key={comment.id} className="flex gap-3">
              <Avatar
                url={comment.profile?.avatar_url}
                username={comment.profile?.username}
                size="sm"
              />
              <div>
                <div className="flex items-baseline gap-2">
                  <span className="font-semibold text-sm">
                    {comment.profile?.display_name || 'user'}
                  </span>
                  <span className="text-xs text-gray-500">
                    {new Date(comment.created_at).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-sm text-gray-300">{comment.content}</p>
              </div>
            </div>
          ))
        )}
      </div>

      <form onSubmit={handleSubmit} className="p-4 border-t border-gray-800 flex gap-2">
        <input
          ref={inputRef}
          type="text"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Add a comment..."
          className="flex-1 bg-gray-800 rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-purple-500"
        />
        <button
          type="submit"
          disabled={!content.trim() || sending}
          className="p-2 bg-purple-600 rounded-full text-white disabled:opacity-50"
        >
          {sending ? <Spinner size="sm" /> : <HiArrowUp className="w-5 h-5" />}
        </button>
      </form>
    </motion.div>
  );
}
