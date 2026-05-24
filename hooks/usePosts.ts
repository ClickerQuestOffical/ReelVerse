import { useState, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useStore } from '../lib/store';
import type { Post } from '../types';

const POSTS_PER_PAGE = 10;

export function usePosts() {
  const { posts, setPosts, addPosts } = useStore();
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(0);

  const fetchPosts = useCallback(async (reset = false) => {
    if (loading) return;
    setLoading(true);

    const from = reset ? 0 : page * POSTS_PER_PAGE;
    const to = from + POSTS_PER_PAGE - 1;

    const { data: { user } } = await supabase.auth.getUser();

    const { data, error } = await supabase
      .from('posts')
      .select(`
        *,
        profile:profiles!user_id(*),
        media:post_media(*),
        has_liked:likes!inner(user_id)
      `)
      .order('created_at', { ascending: false })
      .range(from, to);

    if (error) {
      console.error(error);
      setLoading(false);
      return;
    }

    const processedPosts = (data || []).map((post: any) => ({
      ...post,
      has_liked: post.has_liked?.some((l: any) => l.user_id === user?.id) ?? false,
      has_bookmarked: false,
    })) as Post[];

    if (reset) {
      setPosts(processedPosts);
    } else {
      addPosts(processedPosts);
    }

    setHasMore((data || []).length === POSTS_PER_PAGE);
    setPage(reset ? 1 : page + 1);
    setLoading(false);
  }, [page, loading, posts]);

  const refresh = useCallback(() => {
    setPage(0);
    setHasMore(true);
    fetchPosts(true);
  }, []);

  return { posts, loading, hasMore, fetchPosts, refresh };
}
