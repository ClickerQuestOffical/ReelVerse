import { useState } from 'react';
import CreatePostModal from '../components/feed/CreatePostModal';
import { motion } from 'framer-motion';
import { HiPhotograph, HiVideoCamera, HiArrowLeft } from 'react-icons/hi';
import { Link } from 'react-router-dom';

export default function CreatePage() {
  const [showModal, setShowModal] = useState(false);

  return (
    <div className="max-w-2xl mx-auto p-4">
      <Link to="/" className="inline-flex items-center gap-2 text-gray-400 hover:text-white mb-6">
        <HiArrowLeft className="w-5 h-5" /> Back
      </Link>

      <h1 className="text-2xl font-bold mb-8">Create</h1>

      <div className="grid grid-cols-2 gap-4">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setShowModal(true)}
          className="aspect-square rounded-2xl bg-gradient-to-br from-purple-900/50 to-purple-600/50 border border-purple-800/50 flex flex-col items-center justify-center gap-4"
        >
          <HiPhotograph className="w-12 h-12 text-purple-400" />
          <span className="font-medium">New Post</span>
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setShowModal(true)}
          className="aspect-square rounded-2xl bg-gradient-to-br from-pink-900/50 to-pink-600/50 border border-pink-800/50 flex flex-col items-center justify-center gap-4"
        >
          <HiVideoCamera className="w-12 h-12 text-pink-400" />
          <span className="font-medium">New Reel</span>
        </motion.button>
      </div>

      {showModal && (
        <CreatePostModal
          onClose={() => setShowModal(false)}
          onSuccess={() => {}}
        />
      )}
    </div>
  );
}
