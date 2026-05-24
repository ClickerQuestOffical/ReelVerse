import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useStore } from '../../lib/store';
import { Avatar } from '../ui/Avatar';
import {
  HiHome,
  HiSearch,
  HiFire,
  HiPlay,
  HiChat,
  HiBell,
  HiPlusCircle,
} from 'react-icons/hi';

const navItems = [
  { path: '/', label: 'Home', icon: HiHome },
  { path: '/explore', label: 'Search', icon: HiSearch },
  { path: '/explore', label: 'Explore', icon: HiFire },
  { path: '/', label: 'Reels', icon: HiPlay },
  { path: '/messages', label: 'Messages', icon: HiChat },
  { path: '/notifications', label: 'Notifications', icon: HiBell },
  { path: '/create', label: 'Create', icon: HiPlusCircle },
];

export default function Sidebar() {
  const location = useLocation();
  const user = useStore((s) => s.user);

  return (
    <aside className="fixed left-0 top-0 h-full w-[var(--sidebar-width)] border-r border-gray-800 bg-black hidden md:flex flex-col z-30">
      <div className="p-6 pb-4">
        <h1 className="text-2xl font-bold tracking-tight">
          <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
            ReelVerse
          </span>
        </h1>
      </div>

      <nav className="flex-1 px-3 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <Link key={item.label} to={item.path}>
              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={`flex items-center gap-4 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-gray-800 text-white'
                    : 'text-gray-400 hover:text-white hover:bg-gray-900'
                }`}
              >
                <Icon className="w-6 h-6" />
                <span>{item.label}</span>
              </motion.div>
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-gray-800 mt-auto">
        {user && (
          <Link to={`/profile/${user.username}`}>
            <div className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-gray-900 transition-colors">
              <Avatar url={user.avatar_url} username={user.username} size="sm" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{user.display_name}</p>
                <p className="text-xs text-gray-500 truncate">@{user.username}</p>
              </div>
            </div>
          </Link>
        )}
      </div>
    </aside>
  );
}
