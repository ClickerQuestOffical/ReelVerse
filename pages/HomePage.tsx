import { useEffect, useState } from 'react';
import { useInView } from 'react-intersection-observer';
import PostCard from '../components/feed/PostCard';
import CreatePostModal from '../components/feed/CreatePostModal';
import { usePosts } from '../hooks/usePosts';
import { Spinner } from '../components/ui/Spinner';
import { HiPlus } from 'react-icons/hi';
import { AnimatePresence, motion } from 'framer-motion';
export default function HomePage() {
  const { posts, loading, hasMore, fetchPosts, refresh } = usePosts();
  const [showCreate, setShowCreate] = useState(false);
  const [initialLoad, setInitialLoad] = useState(true);

  const { ref } = useInView({
    threshold: 0.1,
    onChange: (inView) => {
      if (inView && hasMore && !loading) {
        fetchPosts();
      }
    },
  });

  useEffect(() => {
    if (initialLoad) {
      fetchPosts(true);
      setInitialLoad(false);
    }
  }, [initialLoad]);

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex items-center gap-3 p-4 overflow-x-auto hide-scrollbar border-b border-gray-800">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setShowCreate(true)}
          className="flex-shrink-0 w-16 h-16 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center"
        >
          <HiPlus className="w-6 h-6" />
        </motion.button>
        <div className="flex gap-3 flex-shrink-0">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="flex flex-col items-center gap-1">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-500/50 to-pink-500/50 p-[2px]">
                <div className="w-full h-full rounded-full bg-gray-800 flex items-center justify-center text-sm text-gray-500">
                  U{i + 1}
                </div>
              </div>
              <span className="text-xs text-gray-500 truncate w-16 text-center">user_{i + 1}</span>
            </div>
          ))}
        </div>
      </div>

      {posts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}

      <div ref={ref} className="flex justify-center py-8">
        {loading && <Spinner size="lg" />}
        {!hasMore && posts.length > 0 && (
          <p className="text-gray-600 text-sm">You're all caught up</p>
        )}
      </div>

      <AnimatePresence>
        {showCreate && (
          <CreatePostModal
            onClose={() => setShowCreate(false)}
            onSuccess={refresh}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
