import { create } from 'zustand';
import type { Profile, Post, Notification, Conversation } from '../types';

interface AppState {
  user: Profile | null;
  setUser: (user: Profile | null) => void;
  posts: Post[];
  setPosts: (posts: Post[]) => void;
  addPosts: (posts: Post[]) => void;
  notifications: Notification[];
  setNotifications: (notifications: Notification[]) => void;
  conversations: Conversation[];
  setConversations: (conversations: Conversation[]) => void;
  unreadNotifications: number;
  setUnreadNotifications: (count: number) => void;
}

export const useStore = create<AppState>((set) => ({
  user: null,
  setUser: (user) => set({ user }),
  posts: [],
  setPosts: (posts) => set({ posts }),
  addPosts: (newPosts) =>
    set((state) => ({
      posts: [...state.posts, ...newPosts],
    })),
  notifications: [],
  setNotifications: (notifications) => set({ notifications }),
  conversations: [],
  setConversations: (conversations) => set({ conversations }),
  unreadNotifications: 0,
  setUnreadNotifications: (count) => set({ unreadNotifications: count }),
}));
