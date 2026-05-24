import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { supabase } from '../lib/supabase';
import { useStore } from '../lib/store';
import { Avatar } from '../components/ui/Avatar';
import { Spinner } from '../components/ui/Spinner';
import { useNavigate } from 'react-router-dom';
import type { Notification } from '../types';
import { HiHeart, HiUserAdd, HiChat, HiPhotograph } from 'react-icons/hi';

export default function NotificationsPage() {
  const user = useStore((s) => s.user);
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) fetchNotifications();
  }, [user]);

  const fetchNotifications = async () => {
    const { data } = await supabase
      .from('notifications')
      .select('*, from_user:profiles!from_user_id(*)')
      .eq('user_id', user!.id)
      .order('created_at', { ascending: false })
      .limit(50);

    if (data) {
      setNotifications(data as unknown as Notification[]);
      markRead();
    }
    setLoading(false);
  };

  const markRead = async () => {
    await supabase
      .from('notifications')
      .update({ read: true })
      .eq('user_id', user!.id)
      .eq('read', false);
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'like': return <HiHeart className="w-5 h-5 text-red-500" />;
      case 'follow': return <HiUserAdd className="w-5 h-5 text-blue-500" />;
      case 'comment': return <HiChat className="w-5 h-5 text-green-500" />;
      default: return <HiPhotograph className="w-5 h-5 text-purple-500" />;
    }
  };

  const getText = (notif: Notification) => {
    switch (notif.type) {
      case 'like': return 'liked your post';
      case 'comment': return 'commented on your post';
      case 'follow': return 'started following you';
      case 'post': return 'shared a new post';
      default: return '';
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto p-4">
      <h1 className="text-2xl font-bold mb-6">Notifications</h1>

      {notifications.length === 0 ? (
        <p className="text-center text-gray-500 py-12">No notifications yet</p>
      ) : (
        <div className="space-y-2">
          {notifications.map((notif) => (
            <motion.div
              key={notif.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              onClick={() => {
                if (notif.type === 'follow') {
                  navigate(`/profile/${notif.from_user?.username}`);
                } else if (notif.post_id) {
                  navigate(`/post/${notif.post_id}`);
                }
              }}
              className={`flex items-center gap-3 p-4 rounded-xl cursor-pointer transition-colors ${
                notif.read ? 'hover:bg-gray-900' : 'bg-gray-900'
              }`}
            >
              <Avatar
                url={notif.from_user?.avatar_url}
                username={notif.from_user?.username}
                size="md"
              />
              <div className="flex-1">
                <p className="text-sm">
                  <span className="font-semibold">{notif.from_user?.display_name || 'user'}</span>
                  {' '}{getText(notif)}
                </p>
                <p className="text-xs text-gray-500 mt-0.5">
                  {new Date(notif.created_at).toLocaleDateString()}
                </p>
              </div>
              <div className="flex-shrink-0">
                {getIcon(notif.type)}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
