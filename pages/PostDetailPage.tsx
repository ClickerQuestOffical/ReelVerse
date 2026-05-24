import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { Avatar } from '../components/ui/Avatar';
import { Spinner } from '../components/ui/Spinner';
import RightActionBar from '../components/layout/RightActionBar';
import CommentSection from '../components/feed/CommentSection';
import type { Post } from '../types';
import { HiArrowLeft } from 'react-icons/hi';

export default function PostDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [showComments, setShowComments] = useState(false);

  useEffect(() => {
    if (id) fetchPost();
  }, [id]);

  const fetchPost = async () => {
    const { data } = await supabase
      .from('posts')
      .select('*, profile:profiles!user_id(*), media:post_media(*)')
      .eq('id', id)
      .single();

    if (data) {
      setPost({ ...data, has_liked: false, has_bookmarked: false } as Post);
    }
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="text-center py-20 text-gray-500">
        <p>Post not found</p>
        <Link to="/" className="text-purple-400 mt-4 inline-block">Go home</Link>
      </div>
    );
  }

  const videoPost = post.media?.find((m) => m.type === 'video');
  const imagePost = post.media?.find((m) => m.type === 'image');
  const mediaUrl = videoPost?.url || imagePost?.url;

  return (
    <div className="max-w-4xl mx-auto p-4">
      <Link to="/" className="inline-flex items-center gap-2 text-gray-400 hover:text-white mb-6">
        <HiArrowLeft className="w-5 h-5" /> Back
      </Link>

      <div className="flex gap-6">
        <div className="flex-1 max-w-[600px]">
          {videoPost ? (
            <div className="aspect-[9/16] bg-gray-900 rounded-2xl overflow-hidden">
              <video src={mediaUrl} controls autoPlay className="w-full h-full object-cover" />
            </div>
          ) : (
            <div className="bg-gray-900 rounded-2xl overflow-hidden">
              <img src={mediaUrl} alt="" className="w-full object-cover max-h-[700px]" />
            </div>
          )}
        </div>

        <div className="flex flex-col gap-4 py-4">
          <div className="flex items-center gap-3">
            <Avatar
              url={post.profile?.avatar_url}
              username={post.profile?.username}
              size="md"
            />
            <div>
              <Link to={`/profile/${post.profile?.username}`} className="font-semibold text-sm hover:underline">
                {post.profile?.display_name}
              </Link>
              <p className="text-xs text-gray-500">@{post.profile?.username}</p>
            </div>
          </div>

          {post.caption && (
            <p className="text-sm text-gray-300">{post.caption}</p>
          )}

          <RightActionBar post={post} onCommentClick={() => setShowComments(true)} />

          <div className="text-xs text-gray-600">
            {new Date(post.created_at).toLocaleDateString()}
          </div>
        </div>
      </div>

      {showComments && (
        <CommentSection postId={post.id} onClose={() => setShowComments(false)} />
      )}
    </div>
  );
}
