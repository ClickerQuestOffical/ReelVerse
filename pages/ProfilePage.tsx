import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { supabase } from '../lib/supabase';
import { useStore } from '../lib/store';
import { Avatar } from '../components/ui/Avatar';
import { Spinner } from '../components/ui/Spinner';
import EditProfileModal from '../components/profile/EditProfileModal';
import type { Profile, Post } from '../types';
import { HiCog, HiUserAdd, HiUserRemove, HiLogout } from 'react-icons/hi';
import { useAuth } from '../hooks/useAuth';

export default function ProfilePage() {
  const { username } = useParams<{ username: string }>();
  const navigate = useNavigate();
  const currentUser = useStore((s) => s.user);
  const { signOut } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [activeTab, setActiveTab] = useState<'posts' | 'saved'>('posts');

  const isOwner = currentUser?.username === username;

  useEffect(() => {
    if (username) fetchProfile();
  }, [username]);

  const fetchProfile = async () => {
    setLoading(true);
    const { data: profileData } = await supabase
      .from('profiles')
      .select('*')
      .eq('username', username)
      .single();

    if (!profileData) {
      setLoading(false);
      return;
    }

    setProfile(profileData as Profile);

    const { data: postsData } = await supabase
      .from('posts')
      .select('*, profile:profiles!user_id(*), media:post_media(*)')
      .eq('user_id', profileData.id)
      .order('created_at', { ascending: false });

    if (postsData) setPosts(postsData as Post[]);

    if (currentUser && currentUser.id !== profileData.id) {
      const { data: followData } = await supabase
        .from('follows')
        .select('id')
        .eq('follower_id', currentUser.id)
        .eq('following_id', profileData.id)
        .single();
      setIsFollowing(!!followData);
    }

    setLoading(false);
  };

  const handleFollow = async () => {
    if (!currentUser || !profile) return;
    if (isFollowing) {
      await supabase
        .from('follows')
        .delete()
        .eq('follower_id', currentUser.id)
        .eq('following_id', profile.id);
      setIsFollowing(false);
      setProfile((p) => p ? { ...p, followers_count: Math.max(0, p.followers_count - 1) } : p);
    } else {
      await supabase
        .from('follows')
        .insert({ follower_id: currentUser.id, following_id: profile.id });
      setIsFollowing(true);
      setProfile((p) => p ? { ...p, followers_count: p.followers_count + 1 } : p);
    }
  };

  const handleLogout = async () => {
    await signOut();
    navigate('/login');
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="text-center py-20 text-gray-500">
        <p>User not found</p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto p-4">
      <div className="flex items-start gap-6 mb-8">
        <Avatar url={profile.avatar_url} username={profile.username} size="xl" />

        <div className="flex-1">
          <div className="flex items-center gap-4 mb-4">
            <h1 className="text-xl font-bold">{profile.display_name}</h1>
            {isOwner ? (
              <div className="flex gap-2">
                <button
                  onClick={() => setShowEdit(true)}
                  className="flex items-center gap-1 px-4 py-1.5 bg-gray-800 rounded-lg text-sm hover:bg-gray-700"
                >
                  <HiCog className="w-4 h-4" /> Edit
                </button>
                <button
                  onClick={handleLogout}
                  className="p-1.5 bg-gray-800 rounded-lg hover:bg-gray-700"
                >
                  <HiLogout className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={handleFollow}
                className={`flex items-center gap-1 px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  isFollowing
                    ? 'bg-gray-800 hover:bg-gray-700'
                    : 'bg-gradient-to-r from-purple-600 to-pink-600 hover:opacity-90'
                }`}
              >
                {isFollowing ? (
                  <><HiUserRemove className="w-4 h-4" /> Following</>
                ) : (
                  <><HiUserAdd className="w-4 h-4" /> Follow</>
                )}
              </button>
            )}
          </div>

          <div className="flex gap-6 mb-4">
            <span><strong>{profile.posts_count}</strong> <span className="text-gray-500">posts</span></span>
            <span><strong>{profile.followers_count}</strong> <span className="text-gray-500">followers</span></span>
            <span><strong>{profile.following_count}</strong> <span className="text-gray-500">following</span></span>
          </div>

          <p className="text-sm text-gray-400">@{profile.username}</p>
          {profile.bio && <p className="text-sm mt-2">{profile.bio}</p>}
        </div>
      </div>

      <div className="flex gap-6 border-t border-gray-800 pt-4 mb-4">
        <button
          onClick={() => setActiveTab('posts')}
          className={`text-sm font-medium pb-2 ${
            activeTab === 'posts' ? 'text-white border-b-2 border-purple-500' : 'text-gray-500'
          }`}
        >
          Posts
        </button>
        {isOwner && (
          <button
            onClick={() => setActiveTab('saved')}
            className={`text-sm font-medium pb-2 ${
              activeTab === 'saved' ? 'text-white border-b-2 border-purple-500' : 'text-gray-500'
            }`}
          >
            Saved
          </button>
        )}
      </div>

      <div className="grid grid-cols-3 gap-1 md:gap-2">
        {posts.map((post) => (
          <motion.div
            key={post.id}
            whileHover={{ scale: 1.02 }}
            onClick={() => navigate(`/post/${post.id}`)}
            className="aspect-square bg-gray-900 rounded-lg overflow-hidden cursor-pointer"
          >
            {post.media?.[0]?.type === 'video' ? (
              <video src={post.media[0].url} className="w-full h-full object-cover" />
            ) : (
              <img src={post.media?.[0]?.url || ''} alt="" className="w-full h-full object-cover" />
            )}
          </motion.div>
        ))}
      </div>

      {showEdit && profile && (
        <EditProfileModal
          profile={profile}
          onClose={() => setShowEdit(false)}
          onUpdate={(updated) => setProfile(updated)}
        />
      )}
    </div>
  );
}
