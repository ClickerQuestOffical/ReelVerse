import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  HiHome,
  HiSearch,
  HiPlusCircle,
  HiBell,
  HiUser,
} from 'react-icons/hi';
import { useStore } from '../../lib/store';

export default function MobileNav() {
  const location = useLocation();
  const user = useStore((s) => s.user);

  const items = [
    { path: '/', icon: HiHome, label: 'Home' },
    { path: '/explore', icon: HiSearch, label: 'Search' },
    { path: '/create', icon: HiPlusCircle, label: 'Create' },
    { path: '/notifications', icon: HiBell, label: 'Alerts' },
    {
      path: user ? `/profile/${user.username}` : '/login',
      icon: HiUser,
      label: 'Profile',
    },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-black border-t border-gray-800 z-30 safe-area-bottom">
      <div className="flex items-center justify-around h-14">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <Link key={item.label} to={item.path} className="relative">
              <motion.div
                whileTap={{ scale: 0.85 }}
                className={`p-2 rounded-lg transition-colors ${
                  isActive ? 'text-white' : 'text-gray-500'
                }`}
              >
                <Icon className="w-6 h-6" />
              </motion.div>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
