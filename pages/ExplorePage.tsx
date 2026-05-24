import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { supabase } from '../lib/supabase';
import { useDebounce } from '../hooks/useDebounce';
import { Avatar } from '../components/ui/Avatar';
import { Spinner } from '../components/ui/Spinner';
import type { Profile, Post } from '../types';
import { HiSearch } from 'react-icons/hi';

export default function ExplorePage() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [users, setUsers] = useState<Profile[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState<'explore' | 'search'>('explore');
  const debouncedQuery = useDebounce(query, 300);

  useEffect(() => {
    if (debouncedQuery.trim()) {
      search();
    } else {
      setUsers([]);
      setPosts([]);
    }
  }, [debouncedQuery]);

  useEffect(() => {
    if (tab === 'explore') fetchExplore();
  }, [tab]);

  const search = async () => {
    setLoading(true);
    const [userRes, postRes] = await Promise.all([
      supabase
        .from('profiles')
        .select('*')
        .ilike('username', `%${debouncedQuery}%`)
        .limit(20),
      supabase
        .from('posts')
        .select('*, profile:profiles!user_id(*), media:post_media(*)')
        .ilike('caption', `%${debouncedQuery}%`)
        .limit(20),
    ]);
    if (userRes.data) setUsers(userRes.data as Profile[]);
    if (postRes.data) setPosts(postRes.data as Post[]);
    setLoading(false);
  };

  const fetchExplore = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('posts')
      .select('*, profile:profiles!user_id(*), media:post_media(*)')
      .limit(30);
    if (data) setPosts(data as Post[]);
    setLoading(false);
  };

  return (
    <div className="max-w-4xl mx-auto p-4">
      <div className="relative mb-6">
        <HiSearch className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            if (e.target.value.trim()) setTab('search');
            else setTab('explore');
          }}
          placeholder="Search users and posts..."
          className="w-full bg-gray-900 border border-gray-800 rounded-xl pl-12 pr-4 py-3 text-sm focus:outline-none focus:border-purple-500 transition-colors"
        />
      </div>

      <div className="flex gap-4 mb-6 border-b border-gray-800">
        <button
          onClick={() => setTab('explore')}
          className={`pb-3 text-sm font-medium transition-colors ${
            tab === 'explore' ? 'text-white border-b-2 border-purple-500' : 'text-gray-500'
          }`}
        >
          Explore
        </button>
        {debouncedQuery.trim() && (
          <button
            onClick={() => setTab('search')}
            className={`pb-3 text-sm font-medium transition-colors ${
              tab === 'search' ? 'text-white border-b-2 border-purple-500' : 'text-gray-500'
            }`}
          >
            Search Results
          </button>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <Spinner size="lg" />
        </div>
      ) : tab === 'search' && users.length > 0 ? (
        <div className="space-y-3 mb-8">
          <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Users</h3>
          {users.map((profile) => (
            <motion.div
              key={profile.id}
              whileHover={{ scale: 1.01 }}
              onClick={() => navigate(`/profile/${profile.username}`)}
              className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-900 cursor-pointer"
            >
              <Avatar url={profile.avatar_url} username={profile.username} size="md" />
              <div>
                <p className="font-medium">{profile.display_name}</p>
                <p className="text-sm text-gray-500">@{profile.username}</p>
              </div>
            </motion.div>
          ))}
        </div>
      ) : null}

      {tab === 'search' && posts.length > 0 ? (
        <div>
          <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">Posts</h3>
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
                  <img
                    src={post.media?.[0]?.url || ''}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                )}
              </motion.div>
            ))}
          </div>
        </div>
      ) : tab === 'explore' ? (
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
                <img
                  src={post.media?.[0]?.url || ''}
                  alt=""
                  className="w-full h-full object-cover"
                />
              )}
            </motion.div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
