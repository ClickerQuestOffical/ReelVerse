import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { HiPhotograph, HiVideoCamera, HiX, HiUpload } from 'react-icons/hi';
import { supabase } from '../../lib/supabase';
import { useStore } from '../../lib/store';
import { Spinner } from '../ui/Spinner';
import toast from 'react-hot-toast';

interface CreatePostModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

export default function CreatePostModal({ onClose, onSuccess }: CreatePostModalProps) {
  const user = useStore((s) => s.user);
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [caption, setCaption] = useState('');
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files || []);
    if (selected.length === 0) return;

    const newPreviews = selected.map((f) => URL.createObjectURL(f));
    setFiles((prev) => [...prev, ...selected]);
    setPreviews((prev) => [...prev, ...newPreviews]);
  };

  const removeFile = (index: number) => {
    URL.revokeObjectURL(previews[index]);
    setFiles((prev) => prev.filter((_, i) => i !== index));
    setPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUpload = async () => {
    if (!user || files.length === 0) return;
    setUploading(true);
    setProgress(0);

    try {
      const { data: post, error: postError } = await supabase
        .from('posts')
        .insert({ user_id: user.id, caption: caption.trim() || null })
        .select()
        .single();

      if (postError || !post) throw postError || new Error('Failed to create post');

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const ext = file.name.split('.').pop();
        const fileName = `${post.id}/${Date.now()}_${i}.${ext}`;
        const isVideo = file.type.startsWith('video/');

        const { error: uploadError } = await supabase.storage
          .from('post-media')
          .upload(fileName, file);

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from('post-media')
          .getPublicUrl(fileName);

        await supabase.from('post_media').insert({
          post_id: post.id,
          url: publicUrl,
          type: isVideo ? 'video' : 'image',
        });

        setProgress(((i + 1) / files.length) * 100);
      }

      toast.success('Post created!');
      onSuccess();
      onClose();
    } catch (err: any) {
      toast.error(err.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-gray-900 rounded-2xl w-full max-w-lg max-h-[80vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4 border-b border-gray-800">
          <h2 className="text-xl font-semibold">Create Post</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <HiX className="w-6 h-6" />
          </button>
        </div>

        <div className="p-4 space-y-4">
          {previews.length === 0 ? (
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-gray-700 rounded-2xl p-12 text-center cursor-pointer hover:border-purple-500 transition-colors"
            >
              <HiUpload className="w-12 h-12 mx-auto text-gray-500 mb-4" />
              <p className="text-gray-400">Click to select images or videos</p>
              <div className="flex justify-center gap-4 mt-4 text-gray-500">
                <span className="flex items-center gap-1"><HiPhotograph /> Image</span>
                <span className="flex items-center gap-1"><HiVideoCamera /> Video</span>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-2">
              {previews.map((url, i) => (
                <div key={i} className="relative aspect-square rounded-lg overflow-hidden bg-gray-800">
                  {files[i]?.type.startsWith('video/') ? (
                    <video src={url} className="w-full h-full object-cover" />
                  ) : (
                    <img src={url} className="w-full h-full object-cover" />
                  )}
                  <button
                    onClick={() => removeFile(i)}
                    className="absolute top-1 right-1 p-1 bg-black/60 rounded-full"
                  >
                    <HiX className="w-4 h-4" />
                  </button>
                </div>
              ))}
              <div
                onClick={() => fileInputRef.current?.click()}
                className="aspect-square rounded-lg border-2 border-dashed border-gray-700 flex items-center justify-center cursor-pointer hover:border-purple-500"
              >
                <HiPhotograph className="w-8 h-8 text-gray-500" />
              </div>
            </div>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,video/*"
            multiple
            onChange={handleFileSelect}
            className="hidden"
          />

          <textarea
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Write a caption..."
            rows={3}
            className="w-full bg-gray-800 rounded-xl p-3 text-sm focus:outline-none focus:ring-1 focus:ring-purple-500 resize-none"
          />

          {uploading && (
            <div className="space-y-2">
              <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="text-xs text-gray-500 text-center">Uploading... {Math.round(progress)}%</p>
            </div>
          )}

          <button
            onClick={handleUpload}
            disabled={files.length === 0 || uploading}
            className="w-full py-3 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl font-semibold disabled:opacity-50 hover:opacity-90 transition-opacity"
          >
            {uploading ? <Spinner size="sm" /> : 'Share'}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
